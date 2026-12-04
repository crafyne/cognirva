import assert from "node:assert/strict";
import test from "node:test";
import worker from "./worker.mjs";

const url = "https://akses-cognirva.crafyne.com/";

function form(email, requestOrigin = new URL(url).origin) {
  return new Request(url, {
    method: "POST",
    headers: { Origin: requestOrigin },
    body: new URLSearchParams({ email }),
  });
}

function services(allowed = true, send = async () => ({ messageId: "test-id" })) {
  return {
    REQUEST_LIMIT: { limit: async () => ({ success: allowed }) },
    VOLUME_LIMIT: { limit: async () => ({ success: true }) },
    EMAIL: { send },
  };
}

test("renders a single email field without requesting a login", async () => {
  const response = await worker.fetch(new Request(url), {});
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.equal((html.match(/<input /g) ?? []).length, 1);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<h1>Request access<\/h1>/);
  assert.match(html, /name="email" type="email"/);
});

test("sends only to the fixed mailbox and redirects after acceptance", async () => {
  const response = await worker.fetch(form("pemohon@example.com"), services(true, async (message) => {
    assert.equal(message.to, "access@example.com");
    assert.equal(message.subject, "Cognirva access request");
    assert.equal(message.replyTo, "pemohon@example.com");
    assert.match(message.text, /pemohon@example\.com/);
    return { messageId: "test-id" };
  }));
  assert.equal(response.status, 303);
  assert.equal(response.headers.get("location"), "/terkirim");
});

test("rejects malformed, oversized, cross-site and rate-limited requests before sending", async () => {
  let count = 0;
  const send = async () => { count += 1; };
  const env = services(true, send);
  assert.equal((await worker.fetch(form("a..b@example.com"), env)).status, 400);
  assert.equal((await worker.fetch(form("a".repeat(2100)), env)).status, 400);
  assert.equal((await worker.fetch(form("pemohon@example.com", "https://elsewhere.example"), env)).status, 403);
  assert.equal((await worker.fetch(form("pemohon@example.com"), services(false, send))).status, 429);
  assert.equal(count, 0);
});

test("returns a retry message if email sending fails", async () => {
  const response = await worker.fetch(form("pemohon@example.com"), services(true, async () => {
    throw new Error("delivery service unavailable");
  }));
  assert.equal(response.status, 503);
  assert.match(await response.text(), /We couldn’t send your request/);
});
