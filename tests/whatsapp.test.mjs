import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const sharedUser = { id: "wa-owner", email: "owner@example.com", tenants: [
  { id: "trc", name: "TRC", slug: "trc" },
  { id: "allowed", name: "Ailene", slug: "ailene" },
  { id: "pureva", name: "Pureva", slug: "pureva" },
] };

function setup({ user = { email: "staff@example.com" }, sessionError = null, whatsapp = { status: "OK", data: sharedUser }, networkError = false, onRequest = async () => undefined } = {}) {
  const requests = [];
  const exports = {};
  const source = readFileSync(new URL("../apis/whatsapp.ts", import.meta.url), "utf8");
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(output, {
    exports,
    process: { env: { WHATSAPP_BASE_URL: "https://whatsapp.example.com", WHATSAPP_JWT: "shared-server-token", WHATSAPP_CLIENT_SECRET: "stats-server-secret" } },
    require(name) {
      if (name === "server-only") return {};
      if (name === "react") return { cache: (fn) => fn };
      if (name === "./session") return { getSession: async () => ({ user, error: sessionError }) };
      if (name === "@/lib/status_code") return {
        STATUS_OK: "OK", STATUS_UNAUTHORIZED: "UNAUTHORIZED", STATUS_FORBIDDEN: "FORBIDDEN", STATUS_INTERNAL_SERVER_ERROR: "INTERNAL_SERVER_ERROR",
        isSuccessStatus: (status) => status === "OK",
      };
      if (name === "./api") return { callApi: async (path, options) => {
        requests.push({ path, ...options });
        if (networkError) throw new Error("Network unavailable");
        const override = await onRequest(path, options);
        if (override) return override;
        if (path === "/api/v1/auth/check-session" || (options.token === "shared-server-token" && whatsapp.status !== "OK")) return whatsapp;
        return { status: "OK", data: { list: [] } };
      } };
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  return { api: exports, requests };
}

test("different OS accounts use the same server-side WhatsApp session", async () => {
  for (const email of ["staff@example.com", "other@company.com"]) {
    const app = setup({ user: { email } });
    const session = await app.api.getWhatsAppSession();
    assert.equal(session.status, "OK");
    assert.equal(session.data.email, sharedUser.email);
    assert.equal(JSON.stringify(session).includes("shared-server-token"), false);
    await app.api.listWhatsAppConversations("allowed");
    assert.equal(app.requests.at(-1).token, "shared-server-token");
  }
});

test("missing or unavailable OS sessions cannot use the shared JWT", async () => {
  for (const options of [{ user: null }, { sessionError: "OS unavailable" }]) {
    const app = setup(options);
    const result = await app.api.listWhatsAppConversations("allowed");
    assert.notEqual(result.status, "OK");
    assert.equal(app.requests.length, 0);
  }
});

test("expired or revoked WhatsApp sessions block inbox access", async () => {
  const app = setup({ whatsapp: { status: "UNAUTHORIZED", message: "Invalid session" } });
  assert.equal((await app.api.listWhatsAppConversations("allowed")).status, "UNAUTHORIZED");
  assert.equal(app.requests.length, 1);
  assert.equal(app.requests[0].path, "/api/v1/whatsapp/conversations");
});

test("inbox requests avoid a redundant WhatsApp session round trip", async () => {
  const app = setup();
  await app.api.listWhatsAppConversations("allowed");
  await app.api.listWhatsAppChats("conversation");
  assert.deepEqual(app.requests.map(({ path }) => path), ["/api/v1/whatsapp/conversations", "/api/v1/whatsapp/chats"]);
});

test("analytics validates once and starts all three widgets concurrently", async () => {
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  let started = 0;
  const app = setup({ onRequest: async (path) => {
    if (path.startsWith("/api/v1/stats/")) { started++; await gate; }
  } });
  const loading = app.api.getWhatsAppAnalytics({ tenant_id: "allowed", start_date: "2026-12-01", end_date: "2026-12-10" });
  await new Promise((resolve) => setImmediate(resolve));
  const concurrent = started;
  release();
  const result = await loading;
  assert.equal(concurrent, 3);
  assert.equal(app.requests.filter(({ path }) => path === "/api/v1/auth/check-session").length, 1);
  assert.equal(result.status, "OK");
  assert.equal(result.data.summary.status, "OK");
  assert.equal(result.data.volume.status, "OK");
  assert.equal(result.data.unanswered.status, "OK");
  assert.equal(JSON.stringify(result).includes("stats-server-secret"), false);
});

test("one failed analytics widget preserves the other two results", async () => {
  const app = setup({ onRequest: async (path) => path === "/api/v1/stats/chats-volume" ? { status: "SERVICE_UNAVAILABLE", message: "Volume unavailable" } : undefined });
  const result = await app.api.getWhatsAppAnalytics({ tenant_id: "allowed", start_date: "2026-12-01", end_date: "2026-12-10" });
  assert.equal(result.data.summary.status, "OK");
  assert.equal(result.data.volume.status, "SERVICE_UNAVAILABLE");
  assert.equal(result.data.unanswered.status, "OK");
});

test("batched analytics never requests statistics for an unauthorized tenant", async () => {
  const app = setup();
  assert.equal((await app.api.getWhatsAppAnalytics({ tenant_id: "foreign", start_date: "2026-12-01", end_date: "2026-12-10" })).status, "FORBIDDEN");
  assert.equal(app.requests.length, 1);
});

test("WhatsApp network failures block inbox access", async () => {
  const app = setup({ networkError: true });
  assert.equal((await app.api.listWhatsAppConversations("allowed")).status, "INTERNAL_SERVER_ERROR");
  assert.equal(app.requests.length, 1);
});

test("analytics stays restricted to the shared account's tenants", async () => {
  const app = setup();
  const range = { tenant_id: "foreign", start_date: "2026-12-01", end_date: "2026-12-10" };
  assert.equal((await app.api.getWhatsAppSummary(range)).status, "FORBIDDEN");
  assert.equal(app.requests.length, 1);
  assert.equal((await app.api.getWhatsAppSummary({ ...range, tenant_id: "allowed" })).status, "OK");
  assert.equal(app.requests.at(-1).token, "stats-server-secret");
  assert.equal(app.requests.at(-1).body.tenant_id, "allowed");
});

test("workspace session exposes only Ailene and analytics rejects TRC and Pureva", async () => {
  const app = setup();
  const session = await app.api.getWhatsAppSession();
  assert.deepEqual(Array.from(session.data.tenants, ({ id }) => id), ["allowed"]);
  for (const tenant_id of ["trc", "pureva"]) {
    const result = await app.api.getWhatsAppAnalytics({ tenant_id, start_date: "2026-12-01", end_date: "2026-12-10" });
    assert.equal(result.status, "FORBIDDEN");
  }
  assert.equal(app.requests.some(({ path }) => path.startsWith("/api/v1/stats/")), false);
});

test("a shared account without Ailene access never falls back to another workspace", async () => {
  const app = setup({ whatsapp: { status: "OK", data: { ...sharedUser, tenants: sharedUser.tenants.filter(({ id }) => id !== "allowed") } } });
  assert.equal((await app.api.getWhatsAppSession()).data.tenants.length, 0);
});
