import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';
import { exerciseFor } from '../../engine/pure.ts';
import { orderSlip, tutorData, answerText, reviewTiming } from './tutor.ts';
const exercise = { id: 'e1', itemId: 'optics.1', type: 'mcq', prompt: 'Which medium bends light?', choices: ['Glass', 'Vacuum', 'Nothing', 'A shadow'], answer: 0, isNew: true, src: 's1:chapter2' };
const item = { id: 'optics.1', kind: 'fact', tr: 'Refraction', en: 'Glass', note: 'Light changes direction at a boundary between media.', src: 's1', reference: 'Chapter 2' };
const pack = { id: 'optics', domain: 'science', sources: [{ id: 's1', title: 'Optics reader', url: '', license: 'CC0' }], units: [{ items: [item] }] };

test('hints narrow four choices to two and preserve the actual answer at every position', () => {
  for (let answer = 0; answer < 4; answer++) {
    const data = tutorData({ ...exercise, answer }, item, pack);
    assert.equal(data.eliminated.length, 2);
    assert(!data.eliminated.includes(answer));
    assert.match(data.near, /Optics reader/);
    assert.match(data.near, /Light changes direction/);
  }
});
test('two-choice items retain a real retrieval decision', () => {
  assert.deepEqual(tutorData({ ...exercise, choices: ['A', 'B'] }).eliminated, []);
});
test('source prefixes resolve and source text remains verbatim', () => {
  const data = tutorData(exercise, item, pack);
  assert.equal(data.sourceText, 'Optics reader · Chapter 2');
  assert.equal(data.explanation, item.note);
  assert.match(data.mnemonic, /Refraction/);
  assert.doesNotMatch(data.primer, /Allah|Qur|prayer|Islam/i);
});
test('Arabic answers stay whole and never become a first-letter hint', () => {
  const data = tutorData({ ...exercise, answer: 'ألف', choices: undefined });
  assert.equal(data.answer, 'ألف');
  assert.doesNotMatch(data.nudge, /begins with/);
});
test('ordered and paired answers follow the supplied answer data', () => {
  assert.equal(answerText({ ...exercise, type: 'order', choices: ['second', 'first'], answer: [1, 0] }), 'first → second');
  assert.equal(answerText({ ...exercise, type: 'match', pairs: [['A', 'one'], ['B', 'two']] }), 'A → one; B → two');
  assert.match(tutorData({ ...exercise, type: 'order', choices: ['second', 'first'], answer: [1, 0] }).narrowing, /first/);
});
test('return times use persisted due dates including due-now and minute boundaries', () => {
  assert.equal(reviewTiming(102, 100), 'It returns in about 2 days.');
  assert.equal(reviewTiming(100 + 1 / 24, 100), 'It returns in about 1 hour.');
  assert.equal(reviewTiming(100 + 10 / 1440, 100), 'It returns in 10 minutes.');
  assert.equal(reviewTiming(99, 100), 'It is ready to review again.');
  assert.match(reviewTiming(undefined), /saved schedule/);
});
test('every bundled item produces grounded tutor data across recognition and recall', () => {
  const folder = new URL('../../content/packs/', import.meta.url);
  for (const file of readdirSync(folder).filter(name => name.endsWith('.json'))) {
    const actual = JSON.parse(readFileSync(new URL(file, folder), 'utf8'));
    for (const unit of actual.units) for (const item of unit.items) for (const isNew of [true, false]) {
      const records = { [item.id]: { card: { d: 5, s: 8, due: 100, last: 90, reps: 3, lapses: 0 }, correct: 3, misses: 0, rung: 4, rungWins: 0 } };
      const ex = exerciseFor({ pack: actual, unit, item, isNew, pretest: isNew }, records, isNew ? 0 : 1, 0, 1);
      const data = tutorData(ex, item, actual);
      assert(data.answer.length > 0, item.id);
      assert(!data.eliminated.includes(data.correctIndex), item.id);
      assert(![data.primer, data.nudge, data.narrowing, data.near, data.mnemonic].some(text => /undefined|NaN/.test(text)), item.id);
      if (ex.explain || item.note) assert.equal(data.explanation, ex.explain || item.note, item.id);
    }
  }
});

test('a wrong order names the first step that went astray', () => {
  const steps = { ...exercise, type: 'order', choices: ['Third.', 'First.', 'Second.'], answer: [1, 2, 0] };
  assert.equal(orderSlip(steps, 'First. → Third. → Second.'), 'Your first step was right. The second step is “Second”.');
  assert.equal(orderSlip(steps, 'Third. → First. → Second.'), 'The first step is “First”.');
  assert.equal(orderSlip(steps, 'First. → Second. → Third.'), '');
});
