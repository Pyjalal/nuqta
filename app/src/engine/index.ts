import { signal } from '@preact/signals';
import { fsrsNew, fsrsNext, retrievability, prayerTimes } from '../core';
import { cachedReader, get, set } from '../store';
import { advanceStreak, composeSession, dateKey, DAY_MS, exerciseFor, mastery, stableHash, unitUnlocked } from './pure';
import type { Achievement, DayRecord, Exercise, Item, ItemRecord, ManifestPack, Pack, Records, StreakState } from './types';
export type { Pack, Unit, Item, Achievement, Exercise, ManifestPack } from './types';

type State = {
  records: Records; xp: number; streak: StreakState; history: DayRecord[]; accuracy: boolean[];
  difficulty: number; answerCount: number; achievements: Record<string, string>; sessions: number;
  correct: number; answers: number; sessionDays: string[]; pretestMisses: number;
  reviews: { itemId: string; rating: number; ms: number; rung: number; sessionId: number; date: string }[];
};
const emptyState = (): State => ({ records: {}, xp: 0, streak: { days: 0, best: 0, grace: 0, run: 0 }, history: [], accuracy: [], difficulty: 0, answerCount: 0, achievements: {}, sessions: 0, correct: 0, answers: 0, sessionDays: [], pretestMisses: 0, reviews: [] });
const changed = signal(0);
let readyPromise: Promise<void> | undefined;

// The library starts from the build-time manifest: every bundled pack is listed with its units and
// item ids, so lists, progress, unlocks and due counts work before any pack text is fetched.
// A pack's text (en, ar, notes, stories, questions) arrives in its own chunk the first time it is needed.
let manifest: ManifestPack[] = [];
let loaders: Record<string, () => Promise<Pack>> = {};
const stubs = new Map<string, Pack>();
const bodies = new Map<string, Pack>();
const pending = new Map<string, Promise<Pack | undefined>>();
const failed = new Set<string>();
const owner = new Map<string, string>();
let userPacks: Pack[] = [];
let library: Pack[] = [];
const kinds: Record<string, Item['kind']> = { f: 'fact', s: 'sequence', t: 'story' };
// Routes whose screens read a pack's text synchronously when they open.
const routePacks: Record<string, string[]> = { '/seerah': ['seerah'], '/dhikr': ['adhkar'] };

function stubFor({ file: _file, units, ...entry }: ManifestPack): Pack {
  return { ...entry, sources: [], units: units.map(unit => ({
    id: unit.id, title: unit.title, requires: unit.requires, ...(unit.meta ? { meta: unit.meta } : {}),
    items: unit.ids.map((id, i): Item => { const meta = unit.itemMeta?.[id]; return { id, kind: kinds[unit.kinds[i]] ?? 'fact', en: '', ...(meta ? { meta } : {}) }; }),
  })) };
}
function rebuild(): void {
  const byId = new Map<string, Pack>();
  for (const entry of manifest) byId.set(entry.id, bodies.get(entry.id) ?? stubs.get(entry.id)!);
  for (const pack of userPacks) byId.set(pack.id, pack);
  library = [...byId.values()].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
  owner.clear();
  for (const pack of library) for (const unit of pack.units) for (const item of unit.items) owner.set(item.id, pack.id);
}
function isUser(id: string): boolean { return userPacks.some(pack => pack.id === id); }
function isLoaded(id: string): boolean { return isUser(id) || bodies.has(id); }
function fetchPack(id: string): Promise<Pack | undefined> {
  if (!library.some(pack => pack.id === id)) return Promise.resolve(undefined);
  if (isLoaded(id)) return Promise.resolve(library.find(pack => pack.id === id));
  let task = pending.get(id);
  if (!task) {
    const entry = manifest.find(pack => pack.id === id), load = entry && loaders[entry.file];
    task = (load ? load() : Promise.reject(new Error(`No bundled text for ${id}.`))).then(pack => {
      if (!pack || pack.id !== id) throw new Error(`The file for ${id} holds a different pack.`);
      bodies.set(id, pack); failed.delete(id); rebuild(); changed.value++;
      return library.find(other => other.id === id);
    }).catch(() => { failed.add(id); changed.value++; return undefined; }).finally(() => { pending.delete(id); });
    pending.set(id, task);
  }
  return task;
}
// Background requests do not retry a failed pack until the device is back online.
function want(id: string): void { if (!failed.has(id) && !isLoaded(id)) void fetchPack(id); }
function duePacks(): string[] {
  const records = readSnapshot().records ?? {}, now = Date.now() / DAY_MS, today = dateKey(), ids = new Set<string>();
  for (const id in records) { const pack = owner.get(id), record = records[id]; if (pack && record.card.due <= now && record.rewardedDay !== today) ids.add(pack); }
  return [...ids];
}
function routeNeeds(): string[] {
  if (typeof location === 'undefined') return [];
  const path = location.hash.replace(/^#/, '').split('?')[0];
  const lesson = /^\/lesson\/([^/]+)/.exec(path);
  let ids: string[] = [];
  if (lesson) { try { ids = [decodeURIComponent(lesson[1])]; } catch { ids = []; } }
  else if (path === '/review') ids = duePacks();
  else ids = routePacks[path] ?? [];
  return ids.filter(id => library.some(pack => pack.id === id));
}
function nextUpId(): string | undefined {
  const preferred = get<string>('preferredPack', 'names99');
  return (library.find(pack => pack.id === preferred) ?? library[0])?.id;
}
function preloadWhenIdle(): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  // The next lesson and the dhikr presets are what people open most; both are small.
  const run = () => { for (const id of [nextUpId(), 'adhkar']) if (id && library.some(pack => pack.id === id)) want(id); };
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(run, { timeout: 5000 });
  else setTimeout(run, 2000);
}
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('hashchange', () => { if (library.length) routeNeeds().forEach(want); });
  window.addEventListener('online', () => { if (failed.size) { failed.clear(); changed.value++; } });
}
let active: { id: number; exercises: Exercise[]; answered: Set<string>; attempts: Map<string, number>; completed: Set<string>; xp: number; startXp: number; finished: boolean; level: number } | undefined;
let serial = 0;
const readSnapshot = cachedReader<Partial<State>>('engine', {});
function state(saved = get<Partial<State>>('engine', {})): State {
  const defaults = emptyState();
  return { ...defaults, ...saved, streak: { ...defaults.streak, ...saved.streak } };
}
function save(value: State): void { set('engine', value); changed.value++; }
function todayRecord(value: State, create=true): DayRecord {
  const today = dateKey();
  let entry = value.history.find(day => day.date === today);
  if (!entry) { entry = { date: today, xp: 0, sessions: 0, correct: 0, answers: 0, newItems: 0, kinds: [] }; if (create) value.history.push(entry); }
  return entry;
}
function award(value: State, xp: number): void { value.xp += xp; todayRecord(value).xp += xp; }
function creditDay(value: State): void { value.streak = advanceStreak(value.streak, dateKey(), true); }
function orderedPacks(): Pack[] { return library.slice(); }

export function validatePack(input: unknown): asserts input is Pack {
  if (!input || typeof input !== 'object') throw new Error('The pack must be a JSON object.');
  const pack = input as Partial<Pack>;
  if (typeof pack.id !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/.test(pack.id) || !pack.title || typeof pack.title !== 'string' || typeof pack.desc !== 'string' || typeof pack.domain !== 'string' || typeof pack.icon !== 'string' || !Number.isFinite(pack.order) || !Array.isArray(pack.sources) || !Array.isArray(pack.units) || !pack.units.length) throw new Error('The pack needs an id, title, description, domain, icon, order, sources and units.');
  const sourceIds = new Set<string>();
  for (const source of pack.sources) {
    if (!source || typeof source.id !== 'string' || typeof source.title !== 'string' || typeof source.url !== 'string' || typeof source.license !== 'string') throw new Error('Each source needs an id, title, URL and licence.');
    sourceIds.add(source.id);
  }
  const unitIds = new Set<string>();
  const itemIds = new Set<string>();
  for (const unit of pack.units) {
    if (!unit || typeof unit.id !== 'string' || !unit.id || unitIds.has(unit.id) || typeof unit.title !== 'string' || !Array.isArray(unit.requires) || !unit.requires.every(id => typeof id === 'string') || !Array.isArray(unit.items) || !unit.items.length) throw new Error('Each unit needs a unique id, title, prerequisite list and items.');
    unitIds.add(unit.id);
    for (const item of unit.items) {
      if (!item || typeof item.id !== 'string' || !item.id || item.id in Object.prototype || itemIds.has(item.id) || typeof item.en !== 'string' || !item.en || !['fact', 'sequence', 'story'].includes(item.kind)) throw new Error('Each item needs a unique id, kind and English text.');
      itemIds.add(item.id);
      if (item.kind === 'sequence' && (!Array.isArray(item.steps) || !item.steps.length || !item.steps.every(step => typeof step === 'string' && step.length > 0))) throw new Error('Sequence items need nonempty text steps.');
      if (item.kind === 'story' && (!Array.isArray(item.body) || !item.body.every(line => typeof line === 'string') || !Array.isArray(item.questions) || !item.questions.length || item.questions.some(question => typeof question.q !== 'string' || !Array.isArray(question.choices) || question.choices.length < 2 || !question.choices.every(choice => typeof choice === 'string') || !Number.isInteger(question.answer) || question.answer < 0 || question.answer >= question.choices.length))) throw new Error('Stories need paragraphs and questions with valid answer indices.');
      if (item.confusable && (!Array.isArray(item.confusable) || !item.confusable.every(id => typeof id === 'string'))) throw new Error('Confusable items must be listed by id.');
      if (pack.domain === 'islam' && (!item.src || ![...sourceIds].some(id => item.src === id || item.src?.startsWith(`${id}:`)))) throw new Error('Islamic learning items must cite a source listed in the pack.');
      for (const key of ['ar', 'tr', 'note', 'audio', 'src'] as const) if (item[key] !== undefined && typeof item[key] !== 'string') throw new Error(`Item ${key} must be text.`);
    }
  }
  const visiting = new Set<string>(), visited = new Set<string>();
  const visit = (id: string): void => {
    if (visiting.has(id)) throw new Error('Prerequisites must not contain a cycle.');
    if (visited.has(id)) return;
    const unit = pack.units!.find(entry => entry.id === id);
    if (!unit) throw new Error('A prerequisite refers to a unit absent from this pack.');
    visiting.add(id); unit.requires.forEach(visit); visiting.delete(id); visited.add(id);
  };
  pack.units.forEach(unit => visit(unit.id));
}

const titles = ['Seeker', 'Student', 'Reader', 'Reciter', 'Keeper', 'Guide'];
function levelFor(xp: number): { n: number; title: string; cur: number; next: number } {
  let n = 1, base = 0, width = 150;
  while (xp >= base + width) { base += width; n++; width = n * 150; }
  return { n, title: titles[Math.min(5, Math.floor((n - 1) / 3))], cur: xp - base, next: width };
}
type Milestone = [string, string, string, string, number, (s: State) => number];
const milestones: Milestone[] = [
  ['first-session', 'A beginning', 'Complete your first learning session.', 'spark', 1, s => s.sessions],
  ['sessions-5', 'Steady steps', 'Complete five learning sessions.', 'path', 5, s => s.sessions],
  ['sessions-25', 'A learning rhythm', 'Complete 25 learning sessions.', 'path', 25, s => s.sessions],
  ['sessions-100', 'A lasting practice', 'Complete 100 learning sessions.', 'star8', 100, s => s.sessions],
  ['correct-10', 'First connections', 'Recall ten answers correctly.', 'check', 10, s => s.correct],
  ['correct-50', 'Growing understanding', 'Recall 50 answers correctly.', 'book', 50, s => s.correct],
  ['correct-250', 'Deepening roots', 'Recall 250 answers correctly.', 'hex', 250, s => s.correct],
  ['correct-1000', 'Well remembered', 'Recall 1,000 answers correctly.', 'star8', 1000, s => s.correct],
  ['xp-100', 'One hundred points', 'Earn 100 learning XP.', 'spark', 100, s => s.xp],
  ['xp-500', 'Five hundred points', 'Earn 500 learning XP.', 'spark', 500, s => s.xp],
  ['xp-2000', 'Patient progress', 'Earn 2,000 learning XP.', 'star8', 2000, s => s.xp],
  ['streak-3', 'Three days together', 'Build a three-day learning streak.', 'calendar', 3, s => s.streak.best],
  ['streak-7', 'A complete week', 'Build a seven-day learning streak.', 'calendar', 7, s => s.streak.best],
  ['streak-14', 'Two steady weeks', 'Build a 14-day learning streak.', 'calendar', 14, s => s.streak.best],
  ['streak-30', 'A month of learning', 'Build a 30-day learning streak.', 'calendar', 30, s => s.streak.best],
  ['seen-10', 'Ten new ideas', 'Study ten distinct items.', 'book', 10, s => Object.keys(s.records).length],
  ['seen-50', 'A wider horizon', 'Study 50 distinct items.', 'compass', 50, s => Object.keys(s.records).length],
  ['seen-100', 'A hundred connections', 'Study 100 distinct items.', 'hex', 100, s => Object.keys(s.records).length],
  ['mastered-5', 'Taking root', 'Bring five items to two-day stability.', 'star8', 5, s => Object.values(s.records).filter(r => r.card.s >= 2).length],
  ['mastered-25', 'Firm foundations', 'Bring 25 items to two-day stability.', 'star8', 25, s => Object.values(s.records).filter(r => r.card.s >= 2).length],
  ['days-10', 'Returning to learn', 'Learn on ten different days.', 'calendar', 10, s => s.sessionDays.length],
  ['days-50', 'A faithful rhythm', 'Learn on 50 different days.', 'calendar', 50, s => s.sessionDays.length],
];
function achievementList(value: State): Achievement[] {
  return milestones.map(([id, title, desc, icon, target, measure]) => {
    const progress = Math.min(target, measure(value));
    const earned = progress >= target || !!value.achievements[id];
    return { id, title, desc, icon, progress, target, n: progress, N: target, earned, unlocked: earned, unlockedAt: value.achievements[id] };
  });
}
function captureAchievements(value: State): Achievement[] {
  const earned = achievementList(value).filter(entry => entry.earned && !value.achievements[entry.id]);
  earned.forEach(entry => { value.achievements[entry.id] = dateKey(); });
  return earned;
}
const questDefinitions = [
  { id: 'session', title: 'Complete one learning session', xp: 20, done: (day: DayRecord) => day.sessions >= 1 },
  { id: 'recall', title: 'Recall five answers correctly', xp: 15, done: (day: DayRecord) => day.correct >= 5 },
  { id: 'explore', title: 'Study two new items', xp: 15, done: (day: DayRecord) => day.newItems >= 2 },
  { id: 'practice', title: 'Attempt eight learning questions', xp: 15, done: (day: DayRecord) => day.answers >= 8 },
  { id: 'return', title: 'Complete two learning sessions', xp: 25, done: (day: DayRecord) => day.sessions >= 2 },
];
function dailyQuests(value: State) {
  const day = todayRecord(value, false), start = stableHash(day.date) % questDefinitions.length;
  return [0, 1, 2].map(offset => {
    const quest = questDefinitions[(start + offset) % questDefinitions.length];
    return { id: `${day.date}:${quest.id}`, title: quest.title, xp: quest.xp, done: quest.done(day) };
  });
}
function rewardQuests(value: State): void {
  const day = todayRecord(value);
  for (const quest of dailyQuests(value)) if (quest.done && !day.kinds.includes(`quest:${quest.id}`)) {
    day.kinds.push(`quest:${quest.id}`); award(value, quest.xp);
  }
}

export const engine = {
  changed,
  ready(): Promise<void> {
    readyPromise ??= (async () => {
      const bundled = await import('./bundled');
      manifest = bundled.manifest; loaders = bundled.bodies;
      stubs.clear();
      for (const entry of manifest) stubs.set(entry.id, stubFor(entry));
      const user = get<Pack[]>('engine:packs', []);
      const validUserPacks: Pack[] = [];
      for (const pack of user) {
        try { validatePack(pack); validUserPacks.push(pack); } catch { continue; }
      }
      if (validUserPacks.length !== user.length) set('engine:packs', validUserPacks);
      userPacks = validUserPacks; rebuild(); changed.value++;
      // A deep link straight into a lesson, review or dhikr waits for exactly the packs it shows.
      await Promise.all(routeNeeds().map(fetchPack));
      preloadWhenIdle();
    })();
    return readyPromise;
  },
  useStatus() {
    const revision = changed.value;
    if (!library.length) return { ready: false, revision, error: 'Your learning library could not be opened. Please reload to try again.' };
    const missing = routeNeeds().filter(id => !isLoaded(id));
    missing.forEach(want);
    if (!missing.length) return { ready: true, revision, error: '' };
    return { ready: false, revision, error: missing.some(id => failed.has(id)) ? 'This pack could not be opened. Connect to the internet once and it will stay available offline.' : '' };
  },
  get loaded() { return library.length > 0; },
  packs: orderedPacks,
  /** Returns the pack at once (from the manifest if its text is not here yet) and starts fetching its text. */
  pack(id: string): Pack | undefined {
    const found = library.find(pack => pack.id === id);
    if (found) want(id);
    return found;
  },
  /** Fetches one pack's text; resolves with the full pack, or undefined if it is unknown or unreachable. */
  loadPack(id: string): Promise<Pack | undefined> { failed.delete(id); return fetchPack(id); },
  /** Citations of every pack, bundled and your own, without opening any pack's text. */
  async sources() {
    await engine.ready();
    const listed = (await import('virtual:nuqta-pack-sources')).default;
    return library.map(pack => ({ title: pack.title, sources: listed[pack.id] ?? pack.sources.map(source => ({ ...source, reviewed: false })) }));
  },
  /** True once a pack's text is in memory, so session() and pack() return its full items. */
  isLoaded,
  /** Loads what a session needs: one pack, or every pack that owns a due review, plus the next-up pack. */
  async prepare(packId?: string, review = false): Promise<void> {
    await engine.ready();
    const ids = packId ? [packId] : review ? duePacks() : [...duePacks(), nextUpId() ?? ''];
    await Promise.all(ids.filter(Boolean).map(id => engine.loadPack(id)));
  },
  /** Bundled packs whose text has been fetched in this session. */
  openedPacks(): string[] { return [...bodies.keys()]; },
  importPack(pack: Pack): void {
    validatePack(pack);
    const existingIds = new Set([...owner].filter(([, id]) => id !== pack.id).map(([item]) => item));
    if (pack.units.some(unit => unit.items.some(item => existingIds.has(item.id)))) throw new Error('Item ids must be unique across all packs.');
    const copy: Pack = JSON.parse(JSON.stringify(pack));
    set('engine:packs', [...get<Pack[]>('engine:packs', []).filter(other => other.id !== copy.id), copy]);
    userPacks = [...userPacks.filter(other => other.id !== copy.id), copy]; rebuild(); changed.value++;
  },
  unitState(packId: string, unitId: string) {
    const pack = engine.pack(packId), unit = pack?.units.find(entry => entry.id === unitId);
    if (!pack || !unit) return { unlocked: false, mastery: 0, done: false };
    const records = readSnapshot().records ?? {}, value = mastery(unit, records);
    return { unlocked: unitUnlocked(pack, unit, records), mastery: value, done: value >= 0.8 };
  },
  reviewSession(packId?: string, size = 8): Exercise[] { return engine.session(packId, undefined, size, true); },
  session(packId?: string, unitId?: string, size = 8, dueOnly = false): Exercise[] {
    const value = state(), day = todayRecord(value);
    const accuracy = value.accuracy.length ? value.accuracy.filter(Boolean).length / value.accuracy.length : 0.85;
    const struggling = accuracy < 0.75 && value.accuracy.length >= 10;
    // The daily allowance paces mixed sessions. A course the learner opens always teaches: shorter while they are struggling.
    const daily = Math.max(0, (struggling ? 3 : Math.min(20, 10 + Math.max(0, value.difficulty) * 2)) - day.newItems);
    const newLimit = dueOnly ? 0 : packId ? Math.max(daily, struggling ? 4 : size) : daily;
    const now = Date.now() / DAY_MS;
    // Only packs whose text is here can become exercises; a missing one starts loading for next time.
    if (packId && !isLoaded(packId)) want(packId);
    if (!packId) duePacks().forEach(want);
    const candidates = composeSession(orderedPacks().filter(pack => isLoaded(pack.id)), value.records, now, size, packId, unitId, newLimit);
    const exercises = candidates.map(candidate => {
      if (value.pretestMisses >= 2) candidate.pretest = false;
      const record = value.records[candidate.item.id];
      return exerciseFor(candidate, value.records, record ? retrievability(record.card, now) : 0, value.difficulty, ++serial);
    });
    active = { id: serial, exercises, answered: new Set(), attempts: new Map(), completed: new Set(), xp: 0, startXp: value.xp, finished: false, level: levelFor(value.xp).n };
    return exercises;
  },
  answer(ex: Exercise, correct: boolean, ms: number): { xp: number; requeue: boolean } {
    if (!active || active.finished || !active.exercises.some(entry => entry.id === ex.id) || active.answered.has(ex.id)) return { xp: 0, requeue: false };
    const value = state(), today = dateKey(), now = Date.now() / DAY_MS;
    const attempts = active.attempts.get(ex.itemId) ?? 0;
    active.attempts.set(ex.itemId, attempts + 1);
    const pretestMiss = !!ex.pretest && !correct && attempts === 0;
    if (pretestMiss) value.pretestMisses++;
    const existing = value.records[ex.itemId];
    const record: ItemRecord = existing ?? { card: fsrsNew(), correct: 0, misses: 0, rung: 0, rungWins: 0 };
    const day = todayRecord(value);
    day.answers++; value.answers++;
    if (!existing && attempts === 0) day.newItems++;
    let xp = 0;
    if (correct) {
      record.correct++; record.rungWins++; value.correct++; day.correct++;
      if (record.rungWins >= 2 && retrievability(record.card, now) > 0.8) { record.rung = Math.min(4, record.rung + 1); record.rungWins = 0; }
      if (record.rewardedDay !== today) { xp = 10 + (attempts === 0 ? 5 : 0); record.rewardedDay = today; award(value, xp); }
      active.completed.add(ex.itemId); active.answered.add(ex.id);
    } else if (!pretestMiss) { record.misses++; record.rungWins = 0; }
    const rating = !correct ? 1 : attempts > 0 ? 2 : ex.type === 'story' ? 3 : ms > 20_000 ? 2 : ms < 5_000 ? 4 : 3;
    if (!pretestMiss && record.scheduledDay !== today) {
      record.card = fsrsNext(record.card, rating, now); record.scheduledDay = today;
    }
    if (!pretestMiss) value.records[ex.itemId] = record;
    if (!pretestMiss) {
      value.reviews = [...value.reviews, { itemId: ex.itemId, rating, ms: Math.max(0, Number.isFinite(ms) ? ms : 0), rung: record.rung, sessionId: active.id, date: today }].slice(-4000);
      value.accuracy = [...value.accuracy, correct].slice(-20); value.answerCount++;
      if (value.answerCount % 10 === 0 && value.accuracy.length >= 10) {
        const ratio = value.accuracy.filter(Boolean).length / value.accuracy.length;
        if (ratio > 0.9) value.difficulty = Math.min(2, value.difficulty + 1);
        else if (ratio < 0.75) value.difficulty = Math.max(-2, value.difficulty - 1);
      }
    }
    active.xp += xp;
    rewardQuests(value); save(value);
    return { xp, requeue: !correct };
  },
  finishSession(): { xp: number; streak: number; newAchievements: Achievement[]; levelUp?: string } {
    const value = state();
    if (!active || active.finished || !active.exercises.length || !active.exercises.every(ex => active!.completed.has(ex.itemId))) return { xp: 0, streak: engine.streak().days, newAchievements: [] };
    active.finished = true;
    const day = todayRecord(value); day.sessions++; value.sessions++;
    if (!day.kinds.includes('lesson')) day.kinds.push('lesson');
    if (!value.sessionDays.includes(day.date)) value.sessionDays.push(day.date);
    if (active.xp > 0) award(value, 20);
    creditDay(value); rewardQuests(value);
    const newAchievements = captureAchievements(value);
    const level = levelFor(value.xp);
    save(value);
    return { xp: value.xp - active.startXp, streak: value.streak.days, newAchievements, levelUp: level.n > active.level ? level.title : undefined };
  },
  dueCount(packId?: string): number {
    const records = readSnapshot().records ?? {}, now = Date.now() / DAY_MS, today = dateKey();
    let count = 0;
    for (const id in records) {
      const pack = owner.get(id), record = records[id];
      if (pack && (!packId || pack === packId) && record.card.due <= now && record.rewardedDay !== today) count++;
    }
    return count;
  },
  progress(packId: string): { mastered: number; seen: number; total: number } {
    const items = engine.pack(packId)?.units.flatMap(unit => unit.items) ?? [], records = readSnapshot().records ?? {};
    return { total: items.length, seen: items.filter(item => records[item.id]).length, mastered: items.filter(item => (records[item.id]?.card.s ?? 0) >= 2).length };
  },
  xp(): number { return readSnapshot().xp ?? 0; },
  level() { return levelFor(readSnapshot().xp ?? 0); },
  streak(): { days: number; todayDone: boolean; grace: number; atRisk: boolean; best: number } {
    const value = state(readSnapshot()), today = dateKey();
    const current = advanceStreak(value.streak, today);
    if (JSON.stringify(current) !== JSON.stringify(value.streak)) { value.streak = current; save(value); }
    const todayDone = current.lastCredit === today;
    const location = get<{ lat: number; lon: number } | null>('location', null);
    const now = new Date();
    const afterAsr = location && Number.isFinite(location.lat) && Number.isFinite(location.lon) ? now >= prayerTimes(location.lat, location.lon, now).asr : false;
    return { days: current.days, todayDone, grace: current.grace, atRisk: current.days > 0 && !todayDone && afterAsr, best: current.best };
  },
  credit(kind: 'lesson' | 'tajweed' | 'quran' | 'dhikr', xp: number): void {
    const value = state(), day = todayRecord(value);
    if (!day.kinds.includes(kind)) {
      day.kinds.push(kind); award(value, Math.min(100, Math.max(0, Math.floor(Number.isFinite(xp) ? xp : 0))));
      if (kind !== 'dhikr') { creditDay(value); if (!value.sessionDays.includes(day.date)) value.sessionDays.push(day.date); }
      rewardQuests(value); captureAchievements(value); save(value);
    }
  },
  achievements(): Achievement[] { return achievementList(state(readSnapshot())); },
  quests(): { id: string; title: string; xp: number; done: boolean }[] { return dailyQuests(state(readSnapshot())); },
  history(): { date: string; xp: number; sessions: number }[] { return (readSnapshot().history ?? []).map(day => ({ date: day.date, xp: day.xp, sessions: day.sessions })); },
};
