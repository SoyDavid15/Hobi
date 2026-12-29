import test from 'node:test';
import assert from 'node:assert/strict';
import { createSessionStorage } from '../src/hobi/session-storage.ts';

function fixture() {
  const values = new Map();
  let fail = false;
  const store = createSessionStorage({
    async getItem(key) { return values.get(key) ?? null; },
    async setItem(key, value) {
      if (fail && key.endsWith('.1')) throw Error('test failure');
      values.set(key, value);
    },
    async removeItem(key) { values.delete(key); },
  });
  return { store, values, fail: () => { fail = true; } };
}

test('long Unicode session round trips without corrupting characters', async () => {
  const { store, values } = fixture();
  const token = 'sesión 🔒 datos '.repeat(1000);
  await store.setItem('session', token);
  assert.equal(await store.getItem('session'), token);
  for (const value of values.values()) assert(Buffer.byteLength(value) <= 2000);
});
test('rotation removes the previous chunks and logout removes all', async () => {
  const { store, values } = fixture();
  await store.setItem('session', 'a'.repeat(2400));
  await store.setItem('session', 'b'.repeat(900));
  assert.equal(await store.getItem('session'), 'b'.repeat(900));
  assert.equal(values.size, 3);
  await store.removeItem('session');
  assert.equal(await store.getItem('session'), null);
  assert.equal(values.size, 0);
});
test('failed session update never publishes partial credentials', async () => {
  const { store, values, fail } = fixture();
  await store.setItem('session', 'old'.repeat(500));
  const before = new Map(values);
  fail();
  await assert.rejects(store.setItem('session', 'new'.repeat(500)));
  assert.deepEqual(values, before);
  assert.equal(await store.getItem('session'), 'old'.repeat(500));
});
test('incomplete session fails closed', async () => {
  const { store, values } = fixture();
  await store.setItem('session', 'a'.repeat(900));
  values.delete([...values.keys()].find(key => key.endsWith('.1')));
  assert.equal(await store.getItem('session'), null);
});
