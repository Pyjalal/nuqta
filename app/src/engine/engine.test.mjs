import assert from 'node:assert/strict';
import { advanceStreak, composeSession, exerciseFor, mastery, requeueMiss, unitUnlocked } from './pure.ts';

const fact = id => ({ id, kind: 'fact', en: `Meaning ${id}`, tr: `Term ${id}`, confusable: [] });
const first = { id: 'foundation', title: 'Foundations', requires: [], items: Array.from({ length: 12 }, (_, i) => fact(`f${i}`)) };
const second = { id: 'next', title: 'Next steps', requires: ['foundation'], items: [fact('next1'), fact('next2')] };
const pack = { id: 'tiny', title: 'Tiny pack', desc: 'Inline engine fixture', domain: 'general', icon: 'hex', order: 1, sources: [], units: [first, second] };
const record = (s, due = 90, last = 80) => ({ card: { d: 5, s, due, last, reps: 1, lapses: 0 }, correct: 1, misses: 0, rung: 0, rungWins: 0 });
const records = Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`f${i}`, record(3, i < 6 ? 90 : 110)]));
const queue = composeSession([pack], records, 100);
assert.equal(queue.length, 8);
assert.equal(queue.filter(c => !c.isNew && records[c.item.id].card.due <= 100).length, 5);
assert.equal(queue.filter(c => c.isNew).length, 2);
assert.equal(queue.filter(c => !c.isNew && records[c.item.id].card.due > 100).length, 1);
assert.equal(new Set(queue.map(c => c.item.id)).size, 8);
assert(queue.every(c => c.unit.id === 'foundation'));
const firstSession = composeSession([pack], {}, 100);
assert(firstSession[0].pretest);
assert(firstSession.every(c => c.unit.id === 'foundation'));
const exercises = queue.map((candidate, i) => exerciseFor(candidate, records, 0.9, 0, i));
const missedQueue = requeueMiss(exercises.slice(1), exercises[0], false);
assert.equal(missedQueue.length, exercises.length);
assert.equal(missedQueue.at(-1).itemId, exercises[0].itemId);
assert.equal(missedQueue.at(-1).isNew, false);
assert.equal(requeueMiss(missedQueue, exercises[0], true), missedQueue);

const threshold = { ...first, items: first.items.slice(0, 5) };
const prerequisitePack = { ...pack, units: [threshold, second] };
const borderline = Object.fromEntries(threshold.items.map((item, i) => [item.id, record(i < 3 ? 2 : 1.99)]));
assert.equal(mastery(threshold, borderline), 0.6);
assert.equal(unitUnlocked(prerequisitePack, second, borderline), false);
borderline.f3.card.s = 2;
assert.equal(mastery(threshold, borderline), 0.8);
assert.equal(unitUnlocked(prerequisitePack, second, borderline), true);
assert.equal(unitUnlocked(prerequisitePack, { ...second, requires: ['missing'] }, borderline), false);

let streak = { days: 0, best: 0, grace: 0, run: 0 };
for (let day = 1; day <= 30; day++) {
  const date = `2026-01-${String(day).padStart(2, '0')}`;
  streak = advanceStreak(streak, date, ![8, 23].includes(day));
  const reread = advanceStreak(streak, date);
  assert.deepEqual(reread, streak, `reading streak must be idempotent on day ${day}`);
  if (day === 7) assert.equal(streak.grace, 1);
  if (day === 9) { assert.equal(streak.days, 8); assert.equal(streak.grace, 0); }
}
assert.equal(streak.days, 28);
assert.equal(streak.best, 28);
assert.equal(streak.grace, 2);
assert.equal(advanceStreak(streak, '2026-01-30', true).days, 28);
const expired = advanceStreak(streak, '2026-02-04');
assert.equal(expired.days, 0);
assert.equal(expired.grace, 0);
assert.equal(expired.best, 28);
assert.equal(advanceStreak(expired, '2026-02-04', true).days, 1);
let fullMonth = { days: 0, best: 0, grace: 0, run: 0 };
for (let day = 1; day <= 30; day++) fullMonth = advanceStreak(fullMonth, `2026-01-${String(day).padStart(2, '0')}`, true);
assert.equal(fullMonth.days, 30);
assert.equal(fullMonth.grace, 2);

const arabicItem = { ...fact('arabic'), ar: '\u0627\u0644\u0641', en: '\u0627\u0644\u0641' };
const arabicUnit = { ...first, items: [arabicItem, fact('distractor')] };
for (let difficulty = -2; difficulty <= 2; difficulty++) {
  const exercise = exerciseFor({ pack: { ...pack, id: 'juzamma', units: [arabicUnit] }, unit: arabicUnit, item: arabicItem, isNew: false, pretest: false }, { arabic: { ...record(8), rung: 4 } }, 1, difficulty, difficulty + 2);
  assert(!['type', 'cloze'].includes(exercise.type));
}
const sequence = { id: 'seq', kind: 'sequence', en: 'Arrange the process', steps: ['First', 'Second', 'Third'] };
const sequenceExercise = exerciseFor({ pack, unit: first, item: sequence, isNew: false, pretest: false }, { seq: { ...record(8), rung: 3 } }, 1, 1, 1);
assert.equal(sequenceExercise.type, 'order');
assert.deepEqual(sequenceExercise.answer.map(index => sequenceExercise.choices[index]), sequence.steps);
console.log('PASS: 5/2/1 session mix, frontier gating, pretest, miss requeue, 80% unlock, 30-day streak/grace, Arabic recognition and ordered steps.');
