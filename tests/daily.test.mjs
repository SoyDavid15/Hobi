import assert from 'node:assert/strict';
import test from 'node:test';
import { progress } from '../src/hobi/daily.ts';

function stats(today, ...days) {
  return progress(days.map(day => ({ day })), today);
}

test('Sunday and Monday can each use a different weekly allowance', () => {
  const result = stats('2025-01-07', '2025-01-04', '2025-01-07');
  assert.equal(result.streak, 2);
  assert.equal(result.available, false);
  assert.equal(result.days[0].day, '2025-01-06');
  assert.deepEqual(result.days[1], { day: '2025-01-07', done: true, today: true });
});

test('two missed days in the same week reset the streak', () => {
  const result = stats('2025-01-09', '2025-01-06', '2025-01-09');
  assert.equal(result.streak, 1);
  assert.equal(result.available, false);
});

test('an unfinished today is not a missed day, even across a clock change', () => {
  const result = stats('2025-03-31', '2025-03-30', '2025-03-29', '2025-03-30');
  assert.equal(result.streak, 2);
  assert.equal(result.available, true);
  assert.deepEqual(result.days[0], { day: '2025-03-31', done: false, today: true });
});

test('leap day counts as a gap and future completions do not extend the streak', () => {
  const result = stats('2024-03-01', '2024-03-02', '2024-02-28', '2024-03-01');
  assert.equal(result.streak, 2);
  assert.equal(result.available, false);
});
