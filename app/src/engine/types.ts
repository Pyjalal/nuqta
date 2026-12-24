import type { Card } from '../core';

export type Item = {
  id: string; kind: 'fact' | 'sequence' | 'story'; en: string; ar?: string; tr?: string;
  note?: string; audio?: string; src?: string; reviewed?: boolean; confusable?: string[];
  /** Ids of items whose answer would also be right here, so it is never offered as a wrong choice. */ avoid?: string[];
  steps?: string[]; body?: string[];
  questions?: { q: string; choices: string[]; answer: number; explain?: string }[];
  reference?: string; surah?: number; ayah?: number; quranRef?: string;
  meta?: { year?: number; place?: string; lat?: number; lon?: number };
};
export type Unit = { id: string; title: string; requires: string[]; items: Item[]; meta?: { year?: number; place?: string; lat?: number; lon?: number } };
export type Pack = {
  id: string; title: string; titleAr?: string; desc: string; order: number; icon: string;
  domain: string; track?: string; sources: { id: string; title: string; url: string; license: string }[]; units: Unit[];
};
/** One unit as listed in the build-time manifest. `ids` holds the item ids without their pack's prefix, joined by spaces;
    `kinds` has one letter per item and is left out when all are facts. The text stays in the pack chunk. */
export type ManifestUnit = Omit<Unit, 'items'> & { ids: string; kinds?: string; itemMeta?: Record<string, Item['meta']> };
export type ManifestPack = Omit<Pack, 'units' | 'sources'> & { file: string; prefix: string; units: ManifestUnit[] };
export type Exercise = {
  id: string; itemId: string; type: 'mcq' | 'match' | 'order' | 'cloze' | 'type' | 'story';
  prompt: string; promptAr?: string; choices?: string[]; answer: number | string | number[];
  pairs?: [string, string][]; explain?: string; audio?: string; isNew: boolean; src?: string;
  pretest?: boolean; body?: string[]; hint?: string;
};
export type Achievement = {
  id: string; title: string; desc: string; icon: string; progress: number; target: number;
  n: number; N: number; earned: boolean; unlocked: boolean; unlockedAt?: string;
};
export type ItemRecord = { card: Card; scheduledDay?: string; rewardedDay?: string; correct: number; misses: number; rung: number; rungWins: number };
export type Records = Record<string, ItemRecord>;
export type Candidate = { pack: Pack; unit: Unit; item: Item; isNew: boolean; pretest: boolean };
export type StreakState = { days: number; best: number; grace: number; run: number; processedDay?: string; lastCredit?: string };
export type DayRecord = { date: string; xp: number; sessions: number; correct: number; answers: number; newItems: number; kinds: string[] };
