import test from 'node:test';
import assert from 'node:assert/strict';
import { alreadyUploaded, evidenceName, evidencePath, readEvidence, retryDelay } from '../src/hobi/evidence.ts';
import { progress } from '../src/hobi/daily.ts';

const evidence = {
  day: '2026-12-28', challengeId: 'drawing-1', offset: -300,
  time: Date.parse('2026-12-29T04:58:00Z'),
};

test('restoring an attempt keeps local capture day even after midnight', () => {
  const restored = readEvidence(evidenceName(evidence));
  assert.deepEqual(restored, evidence);
  assert.equal(evidencePath('account', restored), evidencePath('account', evidence));
  assert.notEqual(evidencePath('other', restored), evidencePath('account', evidence));
  assert.equal(progress([restored, restored], '2026-12-29').streak, 1);
});

test('a pending copy must have a safe name and consistent local time', () => {
  for (const changes of [{ challengeId: '../avatar' }, { offset: 0 }, { offset: -800 }, { day: '2026-12-30' }]) {
    assert.equal(readEvidence(evidenceName({ ...evidence, ...changes })), undefined);
  }
  const morning = { ...evidence, offset: 330, day: '2026-12-29' };
  assert.deepEqual(readEvidence(evidenceName(morning)), morning);
});

test('retry delay is bounded and only a duplicate upload can continue to completion', () => {
  assert.equal(retryDelay(0), 3000);
  assert.equal(retryDelay(1), 6000);
  assert.equal(retryDelay(50), 60000);
  assert.equal(alreadyUploaded({ statusCode: '409' }), true);
  assert.equal(alreadyUploaded({ status: 400, code: 'Duplicate' }), true);
  assert.equal(alreadyUploaded({ status: 403 }), false);
  assert.equal(alreadyUploaded(new TypeError('offline')), false);
});
