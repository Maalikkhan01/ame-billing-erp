import { test } from "node:test";
import assert from "node:assert/strict";
import { createConnectionStore, healthUrl, probeServer } from "../src/services/connectionStore.js";

test("health URL points at existing backend root", () => {
  assert.equal(healthUrl("https://erp.example/api/", "https://frontend.example"), "https://erp.example/");
  assert.equal(healthUrl("/api", "https://frontend.example"), "https://frontend.example/");
  assert.throws(() => healthUrl("", "https://frontend.example"));
});

test("one prewarm shared across concurrent API requests, and warm requests bypass probe", async () => {
  let count = 0;
  let release;
  let now = 0;
  const store = createConnectionStore({ probe: () => { count++; return new Promise(r => { release = r; }); }, now: () => now, ttl: 50 });
  const a = store.ensureReady(), b = store.ensureReady();
  assert.equal(a, b);
  await Promise.resolve();
  assert.equal(count, 1);
  assert.equal(store.getSnapshot().phase, "connecting");
  release(); await Promise.all([a,b]);
  await store.ensureReady();
  assert.equal(count, 1);
  now = 51;
  const c = store.ensureReady();
  await Promise.resolve(); release(); await c;
  assert.equal(count, 2);
});

test("counts are independent and completion is idempotent", () => {
  const store = createConnectionStore({ probe: async () => {} });
  const x = store.beginRequest(true), y = store.beginRequest();
  assert.equal(store.getSnapshot().pending, 2);
  assert.equal(store.getSnapshot().loginPending, 1);
  x(); x();
  assert.equal(store.getSnapshot().pending, 1);
  assert.equal(store.getSnapshot().loginPending, 0);
  y();
  assert.equal(store.getSnapshot().pending, 0);
});

test("failed foreground probe exposes error; retry rechecks health", async () => {
  let fail = true;
  const store = createConnectionStore({ probe: async () => { if (fail) throw Error("offline"); } });
  const end = store.beginRequest();
  await assert.rejects(store.ensureReady(), /offline/); end();
  assert.equal(store.getSnapshot().foregroundFailure, true);
  assert.equal(store.getSnapshot().phase, "error");
  fail = false; await store.ensureReady({ force: true });
  assert.equal(store.getSnapshot().phase, "ready");
  assert.equal(store.getSnapshot().error, "");
});

test("ambiguous write warning survives reconnect", async () => {
  const store = createConnectionStore({ probe: async () => {} });
  store.markUnavailable("timeout", true);
  await store.ensureReady({ force: true });
  assert.equal(store.getSnapshot().uncertainWrite, true);
  assert.match(store.getSnapshot().error, /Verify/);
  store.dismiss();
  assert.equal(store.getSnapshot().uncertainWrite, false);
});

test("health-only retry accepts cold-start 503 then actual endpoint response", async () => {
  let calls = 0;
  await probeServer("https://example.invalid/", {
    fetcher: async (_url, options) => {
      assert.equal(options.method, "GET");
      calls++;
      return calls === 1 ? { ok:false,status:503 } : { ok:true,json:async()=>({success:true,message:"AME Billing API Running"}) };
    }, timeout: 100, retryDelay: 1,
  });
  assert.equal(calls, 2);
});

test("invalid health response is rejected", async () => {
  await assert.rejects(probeServer("https://example.invalid/", {
    fetcher: async () => ({ok:true,json:async()=>({success:true,message:"wrong endpoint"})}),
    timeout: 100, retryDelay: 1,
  }), /Unexpected health response/);
});

test("slow or unreachable server times out rather than loading forever", async () => {
  await assert.rejects(probeServer("https://example.invalid/", {
    fetcher: async () => { throw new TypeError("offline"); }, timeout: 20, retryDelay: 2,
  }), /taking longer/);
});
