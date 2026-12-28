import test from 'node:test';
import assert from 'node:assert/strict';
import { timedFetch } from '../src/hobi/network.ts';

test('normal responses pass through unchanged', async () => {
  const request = timedFetch(async () => new Response('ok'), 100);
  assert.equal(await (await request('https://example.invalid')).text(), 'ok');
});
const hanging = async (_, init) => new Promise((resolve, reject) => {
  if (init.signal.aborted) reject(Error('aborted'));
  else init.signal.addEventListener('abort', () => reject(Error('aborted')), { once: true });
});
test('network timeout stops a hanging request', async () => {
  await assert.rejects(timedFetch(hanging, 10)('https://example.invalid'), /aborted/);
});
test('caller cancellation is respected', async () => {
  const c = new AbortController();
  const request = timedFetch(hanging, 10000)('https://example.invalid', { signal: c.signal });
  c.abort();
  await assert.rejects(request, /aborted/);
});
