import assert from 'node:assert/strict';
import test from 'node:test';
import { alertPlan } from '../src/hobi/alert-plan.ts';
import { validUsername } from '../src/hobi/username.ts';

test('a completed day skips both notifications and includes tomorrow across a year boundary', () => {
  const jobs = alertPlan(new Date(2026,11,31,6), '08:15','19:00',true);
  assert.equal(jobs[0].date.getTime(),new Date(2027,0,1,8,15).getTime());
  assert.equal(jobs[1].reminder,true);
  assert.equal(new Set(jobs.map(j=>j.identifier)).size,54);
});
test('no past, duplicate or early reminder', () => {
  const now = new Date(2026,11,28,10);
  for (const time of ['07:30','08:00']) {
    const jobs = alertPlan(now,'08:00',time,false);
    assert.equal(jobs.length,27);
    assert.ok(jobs.every(j=>!j.reminder && j.date > now));
  }
  assert.equal(alertPlan(now,'08:00','19:00',false)[0].reminder,true);
});
test('only canonical handles are used by registration and invitations', () => {
  assert.ok(validUsername('sam_15'));
  for (const invalid of ['sa','@sam','a '.repeat(3),'sami@example.com','1sam','Abe','a'.repeat(25)]) {
    assert.equal(validUsername(invalid),false);
  }
});
