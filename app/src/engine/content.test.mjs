// Sweeps every bundled lesson: each generated exercise must have exactly one right answer.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { exerciseFor } from './pure.ts';
const dir = new URL('../content/packs/', import.meta.url);
let made = 0;
for (const file of readdirSync(dir)) {
  const pack = JSON.parse(readFileSync(new URL(file, dir), 'utf8'));
  const items = pack.units.flatMap(unit => unit.items);
  for (const unit of pack.units) for (const item of unit.items) for (let rung = 0; rung < 5; rung++) for (let serial = 0; serial < 3; serial++) {
    const records = { [item.id]: { card: { d: 5, s: 8, due: 0, last: 0, reps: 3, lapses: 0 }, correct: 3, misses: 0, rung, rungWins: 0 } };
    const x = exerciseFor({ pack, unit, item, isNew: false, pretest: false }, records, .8, 0, serial), where = `${item.id} rung ${rung}`;
    made++;
    if (x.pairs) {
      assert.equal(new Set(x.pairs.map(p => p[0])).size, x.pairs.length, `${where}: repeated prompt in a match`);
      assert.equal(new Set(x.pairs.map(p => p[1])).size, x.pairs.length, `${where}: repeated answer in a match`);
    }
    if (x.type === 'type' || (x.type === 'cloze' && item.tr)) assert.ok(x.answer.length <= 24 && !/\d/.test(x.answer), `${where}: too much to type`);
    if (x.choices && typeof x.answer === 'number') {
      assert.ok(x.answer >= 0 && x.answer < x.choices.length, `${where}: answer out of range`);
      assert.equal(new Set(x.choices).size, x.choices.length, `${where}: repeated choice`);
      const cue = item.ar ?? item.tr;
      if (x.type === 'mcq' && item.kind === 'fact') x.choices.forEach((choice, i) => assert.ok(i === x.answer || !(choice.includes(item.en) || item.en.includes(choice)), `${where}: a choice contains the answer`));
      if (x.type === 'mcq' && item.kind === 'fact' && cue) x.choices.forEach((choice, i) => {
        if (i !== x.answer) assert.ok(!items.some(o => o.en === choice && (o.ar ?? o.tr) === cue), `${where}: two right answers`);
      });
    }
  }
}
console.log(`PASS: ${made} exercises from every bundled lesson have one right answer.`);
