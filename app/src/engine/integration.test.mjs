import assert from 'node:assert/strict';
import { build } from 'vite';
import { readdir, readFile } from 'node:fs/promises';
import { buildManifest, nuqtaPacks } from './packs-plugin.mjs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const folder = dirname(fileURLToPath(import.meta.url));
const packDir = resolve(folder, '../content/packs');
const values = new Map();
globalThis.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
globalThis.window = new EventTarget();
// Built in memory as one module, so the test leaves no files behind.
const [{ output }] = await build({ configFile: false, root: resolve(folder, '../..'), logLevel: 'error', plugins: [nuqtaPacks()], build: { write: false, minify: false, lib: { entry: resolve(folder, 'index.ts'), formats: ['es'] }, rollupOptions: { output: { codeSplitting: false } } } });
const { engine, validatePack } = await import('data:text/javascript;base64,' + Buffer.from(output[0].code).toString('base64'));
{
  await engine.ready();
  values.set('nuqta:engine', '{"xp":17}');
  assert.equal(engine.xp(),17);
  values.set('nuqta:engine', '{"xp":23}');
  assert.equal(engine.xp(),23);
  values.delete('nuqta:engine');
  assert.equal(engine.xp(),0);
  // Start-up reads only the manifest: no pack body is fetched until something needs it.
  assert.deepEqual(engine.openedPacks(), []);
  const files = (await readdir(packDir)).filter(name => name.endsWith('.json')).sort();
  const raw = Object.fromEntries(await Promise.all(files.map(async name => [name, JSON.parse(await readFile(resolve(packDir, name), 'utf8'))])));
  const listed = buildManifest(packDir);
  assert.equal(listed.length, files.length);
  assert.equal(engine.packs().length, files.length);
  for (const entry of listed) {
    const source = raw[entry.file], stub = engine.packs().find(p => p.id === entry.id);
    assert.equal(source.id, entry.id);
    for (const key of ['title', 'titleAr', 'desc', 'order', 'icon', 'domain', 'track']) assert.deepEqual(entry[key], source[key], `${entry.id} ${key}`);
    assert.equal(entry.sources, undefined, 'citations travel apart from the manifest');
    const outline = pack => pack.units.map(u => [u.id, u.title, u.requires, u.items.map(i => [i.id, i.kind])]);
    assert.deepEqual(outline(stub), outline(source), entry.id);
    assert.equal(JSON.stringify(entry).includes('"questions"') || JSON.stringify(entry).includes('"body"'), false, `${entry.id} manifest carries no text`);
  }
  assert.deepEqual((await engine.sources()).flatMap(p => p.sources.map(({ reviewed: _reviewed, ...rest }) => rest)), engine.packs().flatMap(p => Object.values(raw).find(r => r.id === p.id).sources), 'every citation is listed without opening a pack');
  // The Seerah map is drawn from places and years that travel with the manifest.
  const seerah = Object.values(raw).find(p => p.id === 'seerah'), places = pack => pack.units.map(u => [u.meta, u.items.map(i => i.meta)]);
  assert.deepEqual(places(engine.packs().find(p => p.id === 'seerah')), places(seerah));
  // The summaries on Today, Learn, Wisdom and Profile must not download the courses they summarise.
  for (const pack of engine.packs()) {
    const known = engine.progress(pack.id), source = Object.values(raw).find(r => r.id === pack.id);
    assert.deepEqual(known, { mastered: 0, seen: 0, total: source.units.flatMap(u => u.items).length });
    for (const unit of pack.units) assert.deepEqual(engine.unitState(pack.id, unit.id), { unlocked: !unit.requires.length, mastery: 0, done: false });
    engine.dueCount(pack.id);
  }
  engine.streak(); engine.level(); engine.achievements(); engine.quests(); engine.history();
  await new Promise(done => setTimeout(done, 300));
  assert.deepEqual(engine.openedPacks(), [], 'listing, progress, unlocks and due counts read no pack body');
  // Due reviews open only the packs that own due items.
  const duePack = engine.packs().at(-1), dueItem = duePack.units[0].items[0].id;
  values.set('nuqta:engine', JSON.stringify({ records: { [dueItem]: { card: { d: 5, s: 3, due: 0, last: 0, reps: 1, lapses: 0 }, correct: 1, misses: 0, rung: 0, rungWins: 0 } } }));
  globalThis.location = { hash: '#/review' };
  assert.equal(engine.dueCount(), 1);
  assert.equal(engine.dueCount(duePack.id), 1);
  assert.equal(engine.useStatus().ready, false);
  await engine.prepare(undefined, true);
  assert.deepEqual(engine.openedPacks(), [duePack.id]);
  assert.equal(engine.useStatus().ready, true);
  assert(engine.reviewSession().some(ex => ex.itemId === dueItem));
  delete globalThis.location;
  values.delete('nuqta:engine');
  // Every bundled pack still passes validation once its body is opened, and ids stay unique across packs.
  const itemIds = new Set(), redraws = engine.changed.value;
  await Promise.all(listed.map(entry => engine.loadPack(entry.id)));
  await new Promise(done => setTimeout(done, 20));
  assert(engine.changed.value > redraws && engine.changed.value - redraws < 10, `${listed.length} packs caused ${engine.changed.value - redraws} redraws`);
  for (const entry of listed) {
    const full = await engine.loadPack(entry.id);
    validatePack(full);
    assert.equal(engine.isLoaded(entry.id), true);
    assert.equal(engine.pack(entry.id), full);
    assert(full.units.every(u => u.items.every(i => i.en)), `${entry.id} has its text`);
    for (const unit of full.units) for (const item of unit.items) { assert(!itemIds.has(item.id), `duplicate item id ${item.id}`); itemIds.add(item.id); }
  }
  assert.equal(engine.openedPacks().length, files.length);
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
  // A learner who is struggling, or has used up the day's new items, can still open any unopened course.
  const strained = JSON.parse(values.get('nuqta:engine'));
  strained.accuracy = Array(12).fill(false); strained.history.at(-1).newItems = 30;
  values.set('nuqta:engine', JSON.stringify(strained));
  for (const entry of listed) { const n = engine.session(entry.id).length; assert(n > 0 && n <= 4, `${entry.id} opens with a short lesson, got ${n}`); }
  strained.accuracy = Array(12).fill(true);
  values.set('nuqta:engine', JSON.stringify(strained));
  for (const entry of listed) assert(engine.session(entry.id).length > 0, `${entry.id} opens after a full day of learning`);
  console.log('PASS: built engine API, manifest matches packs, start-up loads no pack body, due reviews load only owning packs, imports, validation, quests, achievements, pretest retry, session completion, daily FSRS/XP limits and worship credit.');
}
