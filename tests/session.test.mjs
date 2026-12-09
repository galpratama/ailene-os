import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const root = path.resolve(import.meta.dirname, "..");
const nativeRequire = createRequire(import.meta.url);
const user = { id: "user-1", email: "user@example.com", role: "administrator", status: "active" };

// Run the actual API, session and route modules against HTTP and cookie fakes.
function app({ status = 200, body = { success: true, data: { user } }, networkError = false, token = "valid-session" } = {}) {
  const deleted = [];
  const requests = [];
  const modules = new Map();
  const cookieStore = { get: () => token ? { value: token } : undefined, delete: (options) => deleted.push(options), set() {} };
  const redirect = (destination) => { throw Object.assign(new Error("redirect"), { destination }); };
  function load(filename) {
    let file = filename.startsWith("@/") ? path.join(root, filename.slice(2)) : filename;
    if (!path.extname(file)) file += existsSync(`${file}.ts`) ? ".ts" : ".tsx";
    if (modules.has(file)) return modules.get(file).exports;
    const loadedModule = { exports: {} };
    modules.set(file, loadedModule);
    const require = (name) => {
      if (name === "server-only") return {};
      if (name === "react") return { cache: (fn) => fn };
      if (name === "react/jsx-runtime") return nativeRequire(name);
      if (name === "next/headers") return { cookies: async () => cookieStore };
      if (name === "next/navigation") return { redirect };
      if (name === "next/server") return { NextResponse: { redirect: (url, init) => Response.redirect(url, init?.status ?? 307) } };
      if (name === "@/apis/realtime") return { sealUnreadNotificationCount: async () => null, getRealtimeUrl: () => undefined };
      if (name.startsWith("@/components/") || name.startsWith("@/contexts/") || name === "next-themes") return new Proxy({}, { get: (_, key) => key === "__esModule" ? true : name });
      if (name === "@/lib/os-fonts") return { osTypeClassName: "os-font" };
      if (name.startsWith("@/")) return load(name);
      if (name.startsWith(".")) return load(path.resolve(path.dirname(file), name));
      throw new Error(`Unmocked dependency: ${name}`);
    };
    const output = ts.transpileModule(readFileSync(file, "utf8"), { fileName: file, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
    vm.runInNewContext(output, {
      require, exports: loadedModule.exports, module: loadedModule, URL, AbortSignal,
      process: { env: { API_BASE_URL: "https://api.example.com", DOMAIN_MODE: "local" } },
      fetch: async (url, options) => {
        requests.push({ url, options });
        if (networkError) throw new TypeError("fetch failed");
        return new Response(status === 204 ? null : typeof body === "string" ? body : JSON.stringify(body), { status });
      },
    }, { filename: file });
    return loadedModule.exports;
  }
  return { load, requests, deleted };
}

for (const status of [500, 502, 503, 504]) {
  test(`HTTP ${status} preserves the session and offers a retry screen`, async () => {
    const setup = app({ status, body: { status: "UNAUTHORIZED", message: "Unexpected error" } });
    const session = await setup.load("@/apis/session").getSession();
    assert.equal(session.sessionToken, "valid-session");
    assert.ok(session.error);
    assert.equal(session.user, null);
    const layout = setup.load(path.join(root, "app/(os)/os/(protected)/layout.tsx"));
    const element = await layout.default({ children: "protected data" });
    assert.equal(element.type, "@/components/pages/SessionUnavailablePageOS");
    const response = await setup.load(path.join(root, "app/(os)/os/auth/clear-session/route.ts")).GET(new Request("https://os.example.com/auth/clear-session"));
    assert.equal(response.headers.get("location"), "https://os.example.com/");
    assert.equal(setup.deleted.length, 0);
  });
}

test("a dropped network connection does not log the user out", async () => {
  const setup = app({ networkError: true });
  const session = await setup.load("@/apis/session").getSession();
  assert.equal(session.sessionToken, "valid-session");
  assert.ok(session.error);
  assert.equal(setup.requests.length, 1);
  assert.equal(setup.requests[0].options.cache, "no-store");
  assert.ok(setup.requests[0].options.signal);
  assert.equal(setup.deleted.length, 0);
});

for (const status of [401, 403]) {
  test(`HTTP ${status} still rejects and clears the session`, async () => {
    const setup = app({ status, body: { status: "OK", success: false } });
    const session = await setup.load("@/apis/session").getSession();
    assert.equal(session.sessionToken, undefined);
    assert.equal(session.user, null);
    assert.equal(session.error, null);
    const layout = setup.load(path.join(root, "app/(os)/os/(protected)/layout.tsx"));
    await assert.rejects(layout.default({ children: "protected data" }), (error) => error.destination === "/auth/clear-session");
    const response = await setup.load(path.join(root, "app/(os)/os/auth/clear-session/route.ts")).GET(new Request("https://os.example.com/auth/clear-session"));
    assert.equal(response.headers.get("location"), "https://os.example.com/auth/login");
    assert.equal(setup.deleted.length, 1);
    assert.equal(setup.deleted[0].name, "session_token_ailene");
  });
}

test("a stale clear-session redirect cannot delete a newly valid login", async () => {
  const setup = app();
  const session = await setup.load("@/apis/session").getSession();
  assert.equal(session.user.email, user.email);
  assert.equal(session.error, null);
  const response = await setup.load(path.join(root, "app/(os)/os/auth/clear-session/route.ts")).GET(new Request("https://os.example.com/auth/clear-session"));
  assert.equal(response.headers.get("location"), "https://os.example.com/");
  assert.equal(setup.deleted.length, 0);
});

test("a missing cookie avoids calling the API", async () => {
  const setup = app({ token: null });
  const session = await setup.load("@/apis/session").getSession();
  assert.equal(session.user, null);
  assert.equal(session.error, null);
  assert.equal(setup.requests.length, 0);
});

for (const body of ["not JSON", { success: true, data: null }, { success: false }]) {
  test(`an invalid success response preserves the cookie: ${JSON.stringify(body)}`, async () => {
    const setup = app({ body });
    const session = await setup.load("@/apis/session").getSession();
    assert.equal(session.user, null);
    assert.ok(session.error);
    assert.equal(session.sessionToken, "valid-session");
  });
}

test("failed writes are not retried automatically", async () => {
  const setup = app({ networkError: true });
  const result = await setup.load("@/apis/api").callApi("/api/v2/users/invite", { body: { full_name: "Example" } });
  assert.equal(result.status, "SERVICE_UNAVAILABLE");
  assert.equal(result.code, 503);
  assert.equal(setup.requests.length, 1);
});

test("an unreadable write response is not reported as success or retried", async () => {
  const setup = app({ body: "not JSON" });
  const result = await setup.load("@/apis/api").callApi("/api/v2/users/update", { body: { id: "user-1" } });
  assert.equal(result.status, "BAD_GATEWAY");
  assert.equal(setup.requests.length, 1);
  assert.throws(() => setup.load("@/lib/api-result").requireApiSuccess(result));
});

test("an explicit API failure cannot be unwrapped as successful data", () => {
  const setup = app();
  const helpers = setup.load("@/lib/api-result");
  const result = { success: false, status: "OK", data: null, message: "Unexpected error" };
  assert.throws(() => helpers.requireApiData(result));
  assert.throws(() => helpers.requireApiSuccess(result));
});

test("a legitimate HTTP 204 write response remains successful", async () => {
  const setup = app({ status: 204 });
  const result = await setup.load("@/apis/api").callApi("/api/v2/example/delete");
  assert.equal(result.status, "NO_CONTENT");
  assert.doesNotThrow(() => setup.load("@/lib/api-result").requireApiSuccess(result));
});

for (const body of ["proxy error page", { success: true }]) {
  test(`a malformed auth rejection cannot erase the cookie: ${JSON.stringify(body)}`, async () => {
    const setup = app({ status: 403, body });
    const session = await setup.load("@/apis/session").getSession();
    assert.ok(session.error);
    assert.equal(session.sessionToken, "valid-session");
    assert.equal(session.user, null);
  });
}
