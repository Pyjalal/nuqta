import type { Candidate, Exercise, Item, Pack, Records, StreakState, Unit } from './types';

export const DAY_MS = 86_400_000;
export function dateKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function dayNumber(date: string): number { return Date.parse(`${date}T12:00:00Z`) / DAY_MS; }
export function stableHash(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return hash >>> 0;
}
export function mastery(unit: Unit, records: Records): number {
  return unit.items.length ? unit.items.filter(item => (records[item.id]?.card.s ?? 0) >= 2).length / unit.items.length : 0;
}
export function unitUnlocked(pack: Pack, unit: Unit, records: Records): boolean {
  return unit.requires.every(id => {
    const prerequisite = pack.units.find(candidate => candidate.id === id);
    return prerequisite !== undefined && mastery(prerequisite, records) >= 0.8;
  });
}

export function advanceStreak(previous: StreakState, today: string, credit = false): StreakState {
  const next = { ...previous };
  if (next.processedDay && dayNumber(today) < dayNumber(next.processedDay)) return next;
  if (next.processedDay) {
    const missing = Math.max(0, Math.round(dayNumber(today) - dayNumber(next.processedDay)) - 1);
    const protectedDays = Math.min(missing, next.grace);
    next.grace -= protectedDays;
    if (missing > protectedDays) { next.days = 0; next.run = 0; }
    if (missing > 0) next.processedDay = new Date((dayNumber(today) - 1) * DAY_MS).toISOString().slice(0, 10);
  }
  if (credit && next.lastCredit !== today) {
    next.days += 1;
    next.run += 1;
    next.best = Math.max(next.best, next.days);
    if (next.run % 7 === 0) next.grace = Math.min(2, next.grace + 1);
    next.lastCredit = today;
    next.processedDay = today;
  }
  return next;
}

export function composeSession(packs: Pack[], records: Records, now: number, size = 8, packId?: string, unitId?: string, newLimit = 10): Candidate[] {
  const candidates: Candidate[] = [];
  for (const pack of packs) for (const unit of pack.units) for (const item of unit.items) {
    if (packId && pack.id !== packId) continue;
    const seen = !!records[item.id];
    if (!seen && (!unitUnlocked(pack, unit, records) || (unitId && unit.id !== unitId))) continue;
    candidates.push({ pack, unit, item, isNew: !seen, pretest: false });
  }
  const today = dateKey(new Date(now * DAY_MS));
  const due = candidates.filter(c => !c.isNew && records[c.item.id].card.due <= now && records[c.item.id].rewardedDay !== today)
    .sort((a, b) => {
      const first = records[a.item.id].card, second = records[b.item.id].card;
      return (now - second.last) / Math.max(0.001, second.s) - (now - first.last) / Math.max(0.001, first.s);
    });
  const activeUnits = new Set<string>();
  const fresh = candidates.filter(c => c.isNew).sort((a, b) => mastery(a.unit, records) - mastery(b.unit, records) || a.unit.requires.length - b.unit.requires.length)
    .filter(c => { const key = `${c.pack.id}/${c.unit.id}`; if (activeUnits.size >= 3 && !activeUnits.has(key)) return false; activeUnits.add(key); return true; }).slice(0, newLimit);
  const older = candidates.filter(c => !c.isNew && !due.some(d => d.item.id === c.item.id))
    .sort((a, b) => records[a.item.id].card.last - records[b.item.id].card.last);
  const length = Math.max(0, Math.min(40, Math.floor(size)));
  const selected: Candidate[] = [];
  const take = (pool: Candidate[], count: number) => {
    for (const candidate of pool) if (count > 0 && selected.length < length && !selected.some(c => c.item.id === candidate.item.id)) { selected.push(candidate); count--; }
  };
  take(due, Math.round(length * 0.6));
  take(fresh, Math.round(length * 0.3));
  take(older, Math.max(1, Math.floor(length * 0.1)));
  take(due, length); take(fresh, length); take(older, length);
  const pretest = selected.find(c => c.isNew && !c.unit.items.some(item => records[item.id]));
  if (pretest) { pretest.pretest = true; selected.splice(selected.indexOf(pretest), 1); selected.unshift(pretest); }
  for (let i = 1; i < selected.length - 1; i++) if (selected[i].unit.id === selected[i - 1].unit.id) {
    const alternate = selected.findIndex((c, j) => j > i && c.unit.id !== selected[i - 1].unit.id);
    if (alternate > i) [selected[i], selected[alternate]] = [selected[alternate], selected[i]];
  }
  return selected;
}

function rotate<T>(values: T[], seed: number): T[] {
  if (!values.length) return [];
  const split = seed % values.length;
  return [...values.slice(split), ...values.slice(0, split)];
}
const arabic = /[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff]/;
export function exerciseFor(candidate: Candidate, records: Records, retention: number, difficulty: number, serial: number): Exercise {
  const { item, unit, pack, isNew, pretest } = candidate;
  const seed = stableHash(`${item.id}:${serial}`);
  const base: Exercise = { id: `${item.id}:${serial}`, itemId: item.id, type: 'mcq', prompt: item.en, answer: '', isNew, pretest, explain: item.note, audio: item.audio, src: item.src };
  const record = records[item.id];
  const strength = isNew || retention < 0.65 ? 0 : Math.max(0, Math.min(4, (record?.rung ?? 0) + difficulty + (retention > 0.9 && (record?.card.s ?? 0) > 3 ? 2 : 0)));
  if (item.kind === 'story' && item.questions?.length) {
    const question = item.questions[seed % item.questions.length];
    return { ...base, type: 'story', prompt: question.q, body: item.body, choices: question.choices, answer: question.answer, explain: question.explain ?? item.note };
  }
  if (item.kind === 'sequence' && item.steps?.length) {
    const steps = item.steps;
    if (strength === 0 && steps.length > 1) {
      const choices = rotate([...new Set(steps)], (seed % (steps.length - 1)) + 1);
      return { ...base, prompt: `${item.en}: which step comes first?`, choices, answer: choices.indexOf(steps[0]), explain: item.note ?? steps.map((step, i) => `${i + 1}. ${step}`).join('\n') };
    }
    const indices = rotate(steps.map((_, index) => index), steps.length > 1 ? (seed % (steps.length - 1)) + 1 : 0);
    return { ...base, type: 'order', prompt: item.en, choices: indices.map(i => steps[i]), answer: steps.map((_, i) => indices.indexOf(i)) };
  }
  const allItems = pack.units.flatMap(u => u.items);
  const pool = [...(item.confusable ?? []).map(id => allItems.find(other => other.id === id)).filter((other): other is Item => !!other), ...unit.items];
  const label = (entry: Item) => entry.en;
  const distractors = [...new Set(pool.filter(other => other.id !== item.id && label(other) !== label(item)).map(label))].slice(0, 3);
  const cue = item.ar ?? item.tr;
  // Arabic is recognition-only: neither scripture nor Arabic vocabulary becomes typed recall.
  if (strength >= 1 && (strength <= 2 || item.ar) && cue && unit.items.filter(other => (other.ar ?? other.tr) && other.kind === 'fact').length >= 2) {
    const peers = [item, ...unit.items.filter(other => other.id !== item.id && other.kind === 'fact' && (other.ar ?? other.tr))].slice(0, 3);
    return { ...base, type: 'match', prompt: 'Match each expression with its meaning.', pairs: peers.map(other => [other.ar ?? other.tr ?? other.en, other.en]), answer: peers.map((_, i) => i) };
  }
  if (strength >= 2 && !item.ar && !arabic.test(item.en) && cue && !/quran|juz|hifz/i.test(pack.id)) {
    return { ...base, type: strength >= 4 ? 'type' : 'cloze', prompt: `What does ${item.tr ?? 'this expression'} mean?`, promptAr: item.ar, answer: item.en, hint: strength === 2 ? `${item.en.slice(0, 1)}…` : undefined };
  }
  if (!distractors.length) {
    if (cue) return { ...base, type: 'match', prompt: 'Connect the expression with its meaning.', pairs: [[cue, item.en]], answer: [0] };
    if (!arabic.test(item.en) && !/quran|juz|hifz/i.test(pack.id)) return { ...base, type: 'cloze', prompt: item.note ?? `Recall the answer for ${unit.title}.`, answer: item.en, hint: item.en.slice(0, 1) };
    return { ...base, type: 'order', prompt: item.note ?? unit.title, choices: [item.en], answer: [0] };
  }
  const choices = rotate([item.en, ...distractors], seed);
  return { ...base, prompt: item.ar ? 'Choose the matching meaning.' : item.tr ? `What does “${item.tr}” mean?` : item.note ?? `Which answer belongs to ${unit.title}?`, promptAr: item.ar, choices, answer: choices.indexOf(item.en), hint: isNew && difficulty < 0 ? item.tr : undefined };
}

export function requeueMiss(queue: Exercise[], exercise: Exercise, correct: boolean): Exercise[] {
  return correct ? queue : [...queue, { ...exercise, pretest: false, isNew: false }];
}
