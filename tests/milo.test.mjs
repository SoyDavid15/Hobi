import assert from 'node:assert/strict';
import test from 'node:test';
import { actions, careFor, companion, initial } from '../src/hobi/milo/care.ts';

const today = '2026-04-05';
const now = Date.parse(today + 'T22:00:00Z');
const hour = 3600000;

test('feeding restores only hunger and awards one star per local day', () => {
  const fed = careFor(initial, 'feed', now, today);
  assert.deepEqual(companion(fed, now, 0, false).meters, { feed: 100, play: 62, pet: 75 });
  const repeat = careFor(fed, 'feed', now + hour, today);
  assert.equal(repeat.stars, 1);
  assert.equal(repeat.visits.feed.at, now + hour);
  assert.equal(careFor(repeat, 'feed', now + 2 * hour, '2026-04-06').stars, 2);
  assert.deepEqual(initial.visits, {});
});

test('the three cares and one challenge give a level, with no duplicate reward on reload', () => {
  const cared = actions.reduce((state, action) => careFor(state, action, now, today), initial);
  const saved = JSON.parse(JSON.stringify(cared));
  assert.equal(companion(saved, now, 0, false).progress, 3);
  for (let i = 0; i < 2; i++) {
    const result = companion(saved, now, 1, true);
    assert.equal(result.level, 2);
    assert.equal(result.progress, 0);
    assert.ok(result.happy);
  }
  assert.equal(companion(saved, now, 1, false).level, 2);
});

test('time away affects mood without deleting progress and care restores it', () => {
  const later = now + 72 * hour;
  const fed = careFor(initial, 'feed', now, today);
  const away = companion(fed, later, 4, false);
  assert.ok(away.sleepy);
  assert.equal(away.needs, 'feed');
  assert.equal(away.level, 3);
  assert.equal(companion(fed, later, 5, true).meters.feed, away.meters.feed + 25);
  assert.equal(companion(fed, now - hour, 4, false).meters.feed, 100);
  assert.equal(companion(careFor(fed, 'feed', later, '2026-04-08'), later, 4, false).sleepy, false);
});
