import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const sharedUser = { id: "wa-owner", email: "owner@example.com", tenants: [{ id: "allowed" }] };

function setup({ user = { email: "staff@example.com" }, sessionError = null, whatsapp = { status: "OK", data: sharedUser }, networkError = false } = {}) {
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
        STATUS_UNAUTHORIZED: "UNAUTHORIZED", STATUS_FORBIDDEN: "FORBIDDEN", STATUS_INTERNAL_SERVER_ERROR: "INTERNAL_SERVER_ERROR",
        isSuccessStatus: (status) => status === "OK",
      };
      if (name === "./api") return { callApi: async (path, options) => {
        requests.push({ path, ...options });
        if (networkError) throw new Error("Network unavailable");
        return path === "/api/v1/auth/check-session" ? whatsapp : { status: "OK", data: { list: [] } };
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
