import assert from 'node:assert/strict';
import { callUpstreamWithFallback } from '../edge-functions/api/chat.js';

const original = globalThis.fetch;
const signals = [];
const responses = [new Response('tool support unavailable', { status: 400 }), new Response('ok')];
const client = new AbortController();
try {
  globalThis.fetch = async (_, options) => {
    signals.push(options.signal);
    return responses[signals.length - 1];
  };
  const result = await callUpstreamWithFallback('test-only', 'en', [{ role: 'user', content: 'Test' }], client.signal);
  assert.equal(result.status, 200);
  assert.equal(signals.length, 2);
  assert.ok(signals[0] instanceof AbortSignal);
  assert.equal(signals[0], signals[1], 'the fallback must not reset the deadline');
  assert.equal(responses[0].bodyUsed, true);
  client.abort();
  assert.equal(signals[1].aborted, true, 'client disconnect should also cancel the retry');
  console.log('Chat fallback and disconnect checks passed.');
} finally {
  globalThis.fetch = original;
}
