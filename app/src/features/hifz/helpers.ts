import { fsrsNew, fsrsNext, retrievability, type Card } from '../../core';
import { get, set } from '../../store';

export const DUE_BELOW = 0.93;
export type Cards = Record<string, Card>;
export type Meta = { surah: number; credited: string };
export const today = () => Math.floor(Date.now() / 86400000);
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const key = (s: number, a: number) => `${s}:${a}`;
export const loadCards = (): Cards => get<Cards>('hifz', {});
export const saveCards = (c: Cards) => set('hifz', c);
export const loadMeta = (): Meta => get<Meta>('hifz:meta', { surah: 112, credited: '' });
export const saveMeta = (m: Meta) => set('hifz:meta', m);

export function rate(cards: Cards, s: number, a: number, r: 1 | 2 | 3 | 4): Cards {
  const k = key(s, a);
  const next = { ...cards, [k]: fsrsNext(cards[k] ?? fsrsNew(), r, Date.now() / 86400000) };
  saveCards(next);
  return next;
}

export function stats(cards: Cards, surah: number, total: number) {
  const now = Date.now() / 86400000;
  let sabqi = 0, manzil = 0, learned = 0; const due: number[] = []; let maxLearned = 0;
  for (let a = 1; a <= total; a++) {
    const c = cards[key(surah, a)];
    if (!c || !c.reps) continue;
    learned++; maxLearned = a;
    if (c.s >= 7) manzil++; else sabqi++;
    if (retrievability(c, now) < DUE_BELOW) due.push(a);
  }
  const fresh: number[] = [];
  for (let a = maxLearned + 1; a <= total && fresh.length < 3; a++) if (!cards[key(surah, a)]?.reps) fresh.push(a);
  return { sabqi, manzil, learned, due, fresh };
}

export function shuffle<T>(xs: T[], avoidSame = true): T[] {
  const a = xs.slice();
  for (let tries = 0; tries < 8; tries++) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    if (!avoidSame || a.some((v, i) => v !== xs[i]) || a.length < 2) break;
  }
  return a;
}
