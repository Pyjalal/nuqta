import { get } from '../../store';

/** Where an example stands: surah, ayah, and which word of the ayah it is, counting from 1. */
export type Place = [surah: number, ayah: number, word: number];
export type Entry = { i: number; id: string; ar: string; root: string; g: string; n: number; set: number; ex: Place[]; kind: string; note: string; forms: string[] };
export type WordSet = { t: string; d: string; part: number; n: number; entries: Entry[] };
export type Course = { total: number; covered: number; parts: string[]; sets: WordSet[]; entries: Entry[] };
/** `read` holds, for the surahs kept offline, the card (index + 1, or 0) of every word, ayah by ayah. */
export type Coverage = { totals: number[]; counts: Int32Array[]; read: Record<string, number[][]> };

type Raw = { total: number; covered: number; parts: string[]; sets: [string, string, number][]; e: [string, string, string, string, number, number, string, string, string, string][] };
type RawCover = { t: number[]; c: number[][]; r: Record<string, number[][]> };

let course: Promise<Course> | undefined;
let cover: Promise<Coverage> | undefined;

async function json<T>(name: string): Promise<T> {
  const r = await fetch(`${import.meta.env.BASE_URL}data/words/${name}`).catch(() => undefined);
  if (!r?.ok) throw new Error('These words are not saved on this device yet. Connect to the internet once and they will stay available offline.');
  return r.json() as Promise<T>;
}

export function loadCourse(): Promise<Course> {
  course ??= json<Raw>('words.json').then(raw => {
    const entries = raw.e.map(([id, ar, root, g, n, set, ex, kind, note, forms], i): Entry => ({
      i, id, ar, root, g, n, set, kind, note, forms: forms.split('  ').filter(Boolean), ex: ex.split(' ').map(x => x.split(':').map(Number) as Place),
    }));
    const sets = raw.sets.map(([t, d, part], s): WordSet => {
      const own = entries.filter(e => e.set === s);
      return { t, d, part, entries: own, n: own.reduce((a, e) => a + e.n, 0) };
    });
    return { total: raw.total, covered: raw.covered, parts: raw.parts, sets, entries };
  }).catch(e => { course = undefined; throw e; });
  return course;
}

/** Per-surah counts of every card, loaded when the "how much can you follow" view opens. */
export function loadCoverage(): Promise<Coverage> {
  cover ??= json<RawCover>('coverage.json').then(raw => ({
    totals: raw.t, read: raw.r,
    counts: raw.c.map(pairs => {
      const row = new Int32Array(114);
      for (let k = 0; k < pairs.length; k += 2) row[pairs[k] - 1] = pairs[k + 1];
      return row;
    }),
  })).catch(e => { cover = undefined; throw e; });
  return cover;
}

/** Words the learner has brought to stable memory, by the engine's own rule (stability of two days or more). */
export function learnedSet(course: Course): Set<number> {
  const records = get<{ records?: Record<string, { card?: { s?: number } }> }>('engine', {}).records ?? {};
  return new Set(course.entries.filter(e => (records[`quranwords.${e.id}`]?.card?.s ?? 0) >= 2).map(e => e.i));
}

export const pct = (part: number, whole: number, digits = 1) => (whole ? (part / whole) * 100 : 0).toFixed(digits);
export const count = (n: number) => n.toLocaleString('en-US');
