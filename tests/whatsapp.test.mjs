import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

function setup({ token = "os-session", response = { status: "OK", data: {} } } = {}) {
  const requests = [];
  const exports = {};
  const source = readFileSync(new URL("../apis/whatsapp.ts", import.meta.url), "utf8");
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(output, {
    exports,
    require(name) {
      if (name === "server-only") return {};
      if (name === "./session") return { getSessionToken: async () => token };
      if (name === "./api") return { callApi: async (path, options) => { requests.push({ path, ...options }); return response; } };
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  return { api: exports, requests };
}

test("every WhatsApp operation uses Go v2 with the OS session and default API_BASE_URL", async () => {
  const app = setup();
  const range = { start_date: "2026-12-01", end_date: "2026-12-10", tenant_id: "trc" };
  await app.api.getWhatsAppWorkspace();
  await app.api.getWhatsAppAnalytics(range);
  await app.api.getWhatsAppUnanswered(range, 2);
  await app.api.listWhatsAppConversations(2, "  Alpha  ");
  await app.api.listWhatsAppChats("conv-a", 2);
  await app.api.markWhatsAppRead("conv-a");
  await app.api.sendWhatsAppMessage("conv-a", "Hello", "chat-a");
  await app.api.getWhatsAppLead("conv-a");
  await app.api.changeWhatsAppMode("conv-a", "human");
  await app.api.updateWhatsAppLead("conv-a", { note: null });
  await app.api.listWhatsAppLeadStages(2);
  assert.equal(app.requests.length, 11);
  for (const request of app.requests) {
    assert.ok(request.path.startsWith("/api/v2/whatsapp/"));
    assert.equal(request.token, "os-session");
    assert.equal(request.baseUrl, undefined);
    assert.equal(request.body?.tenant_id, undefined);
  }
  assert.deepEqual(Object.keys(app.requests[1].body).sort(), ["end_date", "start_date"]);
  assert.equal(app.requests[3].body.keyword, "Alpha");
  assert.equal(app.requests[3].body.page, 2);
  assert.equal(app.requests[6].body.reply_to_id, "chat-a");
  assert.equal(app.requests[6].timeoutMs, 30_000);
  assert.equal(app.requests[9].body.note, null);
  assert.equal("stage_id" in app.requests[9].body, false);
});

test("OS session rejections are preserved without WhatsApp-specific credentials", async () => {
  const response = { status: "UNAUTHORIZED", message: "Session expired" };
  const app = setup({ token: undefined, response });
  assert.equal(await app.api.getWhatsAppAnalytics({ start_date: "2026-12-01", end_date: "2026-12-10" }), response);
  assert.equal(app.requests.length, 1);
});

test("empty keyword does not add a search filter", async () => {
  const app = setup();
  await app.api.listWhatsAppConversations(1, "  ");
  assert.equal("keyword" in app.requests[0].body, false);
});
