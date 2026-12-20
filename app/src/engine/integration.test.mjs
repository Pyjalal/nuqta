import assert from 'node:assert/strict';
import { build } from 'vite';
import { rm } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';

const folder = dirname(fileURLToPath(import.meta.url));
const output = resolve(folder, '.test-build');
assert(output.startsWith(folder + '\\') || output.startsWith(folder + '/'));
const values = new Map();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
globalThis.window = new EventTarget();
try {
  await build({ configFile: false, root: resolve(folder, '../..'), logLevel: 'error', build: { outDir: output, emptyOutDir: true, minify: false, lib: { entry: resolve(folder, 'index.ts'), formats: ['es'], fileName: () => 'engine.mjs' } } });
  const { engine, validatePack } = await import(pathToFileURL(resolve(output, 'engine.mjs')).href);
  await engine.ready();
  values.set('nuqta:engine', '{"xp":17}');
  assert.equal(engine.xp(),17);
  values.set('nuqta:engine', '{"xp":23}');
  assert.equal(engine.xp(),23);
  values.delete('nuqta:engine');
  assert.equal(engine.xp(),0);
  for (const bundled of engine.packs()) validatePack(bundled);
  const pack = {
    id: 'integration-fixture', title: 'Learning processes', desc: 'Integration fixture', domain: 'general', icon: 'hex', order: 100,
    sources: [{ id: 'fixture', title: 'Test data', url: 'https://example.org', license: 'CC0' }],
    units: [{ id: 'u1', title: 'Processes', requires: [], items: Array.from({ length: 8 }, (_, n) => ({ id: `integration-fixture.${n}`, kind: 'fact', tr: `Concept ${n}`, en: `Meaning ${n}`, note: `An explanation of concept ${n}.`, src: 'fixture' })) }],
  };
  validatePack(pack);
  assert.throws(() => validatePack({ ...pack, units: [{ ...pack.units[0], requires: ['u1'] }] }), /cycle/);
  engine.importPack(pack);
  assert.equal(engine.pack(pack.id).title, pack.title);
  assert.equal(JSON.parse(values.get('nuqta:engine:packs')).at(-1).id, pack.id);
  assert.equal(engine.quests().length, 3);
  assert.deepEqual(engine.quests(), engine.quests());
  assert(engine.achievements().length >= 20);
  assert.equal(engine.unitState(pack.id, 'u1').unlocked, true);
  let queue = engine.session(pack.id, 'u1');
  assert.equal(queue.length, 8);
  assert.equal(queue[0].pretest, true);
  const first = queue[0];
  const missed = engine.answer(first, false, 1000);
  assert.deepEqual(missed, { xp: 0, requeue: true });
  assert.equal(JSON.parse(values.get('nuqta:engine')).records[first.itemId], undefined);
  const second = queue[1];
  assert.deepEqual(engine.answer(second, false, 1000), { xp: 0, requeue: true });
  const missedSchedule = JSON.parse(values.get('nuqta:engine')).records[second.itemId].card;
  queue = [...queue, { ...first, isNew: false }, { ...second, isNew: false }];
  for (const exercise of queue.slice(2)) assert.equal(engine.answer(exercise, true, 7000).requeue, false);
  const completion = engine.finishSession();
  assert(completion.xp >= 130);
  assert.equal(completion.streak, 1);
  assert(completion.newAchievements.some(a => a.id === 'first-session'));
  assert.equal(engine.history().at(-1).sessions, 1);
  assert.equal(engine.streak().todayDone, true);
  assert.equal(engine.progress(pack.id).seen, 8);
  const saved = JSON.parse(values.get('nuqta:engine'));
  assert.deepEqual(saved.records[second.itemId].card, missedSchedule);
  assert.equal(saved.history.at(-1).newItems, 8);
  for (const exercise of queue) assert.equal(saved.records[exercise.itemId].card.reps, 1);
  assert.equal(engine.dueCount(pack.id), 0);
  const before = engine.xp();
  assert.equal(engine.finishSession().xp, 0);
  const repeats = engine.session(pack.id, 'u1');
  for (const exercise of repeats) assert.equal(engine.answer(exercise, true, 500).xp, 0);
  engine.finishSession();
  const afterRepeat = JSON.parse(values.get('nuqta:engine'));
  for (const exercise of repeats) assert.equal(afterRepeat.records[exercise.itemId].card.reps, 1);
  const questRewards = engine.quests().filter(q => q.done).reduce((sum, q) => sum + q.xp, 0);
  assert(engine.xp() - before <= questRewards);
  engine.credit('quran', 25);
  const afterCredit = engine.xp();
  engine.credit('quran', 25);
  assert.equal(engine.xp(), afterCredit);
  assert.equal(engine.streak().days, 1);
  assert(engine.changed.value > 0);
  assert.equal(engine.answer(first, true, 1000).xp, 0);
  console.log('PASS: built engine API, lazy packs, imports, validation, quests, achievements, pretest retry, session completion, daily FSRS/XP limits and worship credit.');
} finally {
  await rm(output, { recursive: true, force: true });
}
