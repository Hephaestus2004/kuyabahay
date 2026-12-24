import assert from "node:assert/strict";
import { createServer, request as httpRequest } from "node:http";
import { once } from "node:events";
import { after, test } from "node:test";
import { handleCms } from "./cmsApi.mjs";

const server = createServer(async (request, response) => {
  if (await handleCms(request, response)) return;
  response.writeHead(404).end();
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
after(() => server.close());

const base = `http://127.0.0.1:${server.address().port}`;
const validCms = JSON.stringify({
  listings: [],
  articles: [],
  inquiries: [],
  contact: {},
  subscribers: [],
});

test("rejects nonlocal Host before reading CMS data", async () => {
  const response = await new Promise((resolve, reject) => {
    const call = httpRequest(`${base}/api/cms`, {
      headers: { Host: "public.example" },
    }, (result) => {
      result.resume();
      resolve(result);
    });
    call.on("error", reject).end();
  });
  assert.equal(response.statusCode, 403);
});

test("rejects nonlocal peers even with a local Host", async () => {
  const response = { writeHead(status) { this.status = status; return this; }, end() {} };
  const handled = await handleCms({
    url: "/api/cms",
    method: "GET",
    headers: { host: "localhost:4173" },
    socket: { remoteAddress: "203.0.113.5" },
  }, response);
  assert.equal(handled, true);
  assert.equal(response.status, 403);
});

test("serves static routes through the next middleware", async () => {
  let called = false;
  const handled = await handleCms({ url: "/assets/app.js" }, {}, () => { called = true; });
  assert.equal(handled, false);
  assert.equal(called, true);
});

test("rejects cross-origin and cross-site writes", async () => {
  for (const headers of [
    { Origin: "https://untrusted.example" },
    { "Sec-Fetch-Site": "cross-site" },
  ]) {
    const response = await fetch(`${base}/api/cms`, {
      method: "PUT",
      headers,
      body: validCms,
    });
    assert.equal(response.status, 403);
  }
});

test("rejects oversized UTF-8 byte payloads", async () => {
  const response = await fetch(`${base}/api/cms`, {
    method: "PUT",
    body: ` ${"é".repeat(1_000_000)}`,
  });
  assert.equal(response.status, 413);
});

test("rejects a split invalid UTF-8 sequence as JSON input", async () => {
  const response = await fetch(`${base}/api/cms`, {
    method: "PUT",
    body: Buffer.from([0x7b, 0xc3, 0x7d]),
  });
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { error: "Invalid JSON" });
});

test("rejects cross-origin uploads without creating files", async () => {
  const response = await fetch(`${base}/api/uploads`, {
    method: "POST",
    headers: { "Content-Type": "image/png", Origin: "https://untrusted.example" },
    body: Buffer.from([1, 2, 3]),
  });
  assert.equal(response.status, 403);
});
