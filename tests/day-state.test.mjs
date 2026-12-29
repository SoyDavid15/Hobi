import test from 'node:test';
import assert from 'node:assert/strict';
import { hobbies, currentAssignment, localDay, untilMidnight } from '../src/hobi/daily.ts';
import { restoreDay } from '../src/hobi/challenges.ts';

const day = '2026-12-28';
const challenge = {
  id:'one', title:'Observa', description:'Busca sombras.', minutes:8, hobby:'Fotografía',
  place:'En casa', steps:['1. Mira','2. Elige','3. Toma una foto'],
};
const stored = { challenge, swapped:true, photo:null, recent:['two'] };
test('reopening restores the same AI assignment and consumed swap even after editing hobbies', () => {
  const { assignment } = restoreDay(day, stored, hobbies);
  assert.equal(assignment.swapped,true);
  assert.equal(assignment.challenge.id,'one');
  assert.equal(assignment.challenge.steps[0],'Mira');
  assert.deepEqual(currentAssignment(day, assignment),assignment);
  assert.equal(currentAssignment('2026-12-29', assignment),undefined);
});
test('a new day brings prior skipped ids and no previous assignment', () => {
  assert.deepEqual(restoreDay(day,{challenge:null,swapped:false,photo:null,recent:['one']},hobbies),{recent:['one']});
});
test('a completion on another device restores the photo for the same day', () => {
  const {entry,assignment}=restoreDay(day,{...stored,photo:'test.jpg'},hobbies);
  assert.equal(entry.photo,'test.jpg');
  assert.equal(entry.challenge.id,assignment.challenge.id);
});
test('invalid saved data cannot silently produce a different challenge', () => {
  assert.throws(()=>restoreDay(day,{...stored,challenge:{}},hobbies));
  assert.throws(()=>restoreDay(day,null,hobbies));
});
test('day rollover uses local midnight, including New Year', () => {
  const start=new Date(2026,11,31,23,59,59,800);
  assert.equal(untilMidnight(start),200);
  assert.equal(localDay(new Date(start.getTime()+untilMidnight(start))),'2027-01-01');
});
