import index from '../../public/data/quran/index.json';
import { restorePickthall } from './pickthall.mjs';

export type SurahInfo = { n: number; ar: string; en: string; tr: string; ayahs: number; place: 'Meccan' | 'Medinan' };
export type Ayah = { n: number; g: number; ar: string; en: string };
export type Surah = { n: number; ayahs: Ayah[]; basmala?: string };

const catalogue: SurahInfo[] = index.map(s => ({ ...s, place: s.place === 'Medinan' ? 'Medinan' : 'Meccan' }));
const memory = new Map<number, Surah>();
const pending = new Map<number, Promise<Surah>>();
let count = 0;
const offsets = catalogue.map(s => (count += s.ayahs) - s.ayahs);
const cacheKey = (n: number) => `nuqta:quran:v1:${n}`;
const object = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

export function surahList(): SurahInfo[] {
  return catalogue.map(s => ({ ...s }));
}

function validate(value: unknown, n: number): Surah {
  if (!object(value) || value.n !== n || !Array.isArray(value.ayahs) || value.ayahs.length !== catalogue[n - 1].ayahs) {
    throw new Error(`The verse count for surah ${n} did not match the verified catalogue.`);
  }
  const ayahs = value.ayahs.map((a: unknown, i: number): Ayah => {
    if (!object(a) || a.n !== i + 1 || a.g !== offsets[n - 1] + i + 1 || typeof a.ar !== 'string' || !a.ar.trim() || typeof a.en !== 'string' || !a.en.trim()) {
      throw new Error(`The verse numbering or text for ${n}:${i + 1} was invalid.`);
    }
    return { n: a.n as number, g: a.g as number, ar: a.ar, en: restorePickthall(a.en) };
  });
  return { n, ayahs };
}

function fromApi(value: unknown, n: number): Surah {
  if (!object(value) || value.code !== 200 || !Array.isArray(value.data)) throw new Error('The Qur’an source returned an invalid response.');
  const editions = value.data.filter(object);
  const find = (identifier: string) => editions.find(e => object(e.edition) && e.edition.identifier === identifier);
  const arabic = find('quran-uthmani');
  const english = find('en.pickthall');
  if (!arabic || !english || arabic.number !== n || english.number !== n || !Array.isArray(arabic.ayahs) || !Array.isArray(english.ayahs) || arabic.ayahs.length !== english.ayahs.length) {
    throw new Error('The requested Uthmani and Pickthall editions were not both available.');
  }
  const translation: unknown[] = english.ayahs;
  const ayahs = arabic.ayahs.map((a: unknown, i: number) => {
    const e = translation[i];
    if (!object(a) || !object(e) || a.number !== e.number || a.numberInSurah !== e.numberInSurah) throw new Error('The Arabic and English verse numbering did not align.');
    return { n: a.numberInSurah, g: a.number, ar: a.text, en: e.text };
  });
  return validate({ n, ayahs }, n);
}

function cached(n: number): Surah | undefined {
  try {
    const value = localStorage.getItem(cacheKey(n));
    return value ? validate(JSON.parse(value) as unknown, n) : undefined;
  } catch { return undefined; }
}

async function retrieve(n: number): Promise<Surah> {
  const bundled = n === 1 || n >= 78;
  if (bundled) {
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}data/quran/${n}.json`);
      if (!response.ok) throw new Error('Bundled surah unavailable.');
      return validate(await response.json() as unknown, n);
    } catch {
      const saved = cached(n);
      if (saved) return saved;
    }
  } else {
    const saved = cached(n);
    if (saved) return saved;
    // The search library carries every verse, so a surah opens from it without asking the outside service.
    try { return validate({ n, ayahs: await (await import('./rag')).verses(offsets[n - 1], catalogue[n - 1].ayahs) }, n); } catch {}
  }
  try {
    const response = await fetch(`https://api.alquran.cloud/v1/surah/${n}/editions/quran-uthmani,en.pickthall`, { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error(`Source status ${response.status}.`);
    const surah = fromApi(await response.json() as unknown, n);
    try { localStorage.setItem(cacheKey(n), JSON.stringify(surah)); } catch {}
    return surah;
  } catch {
    throw new Error(`Surah ${n} is unavailable offline. Connect once to download it, then return to read it offline.`);
  }
}

async function split(surah: Surah): Promise<Surah> {
  if (surah.n === 1 || surah.n === 9) return surah;
  const prefix = (await retrieveRaw(1)).ayahs[0]?.ar.replace(/^\uFEFF/, '');
  const first = surah.ayahs[0];
  if (!prefix || !first || !first.ar.startsWith(prefix)) return surah;
  const rest = first.ar.slice(prefix.length).replace(/^\s+/, '');
  if (!rest) return surah;
  return { ...surah, basmala: prefix, ayahs: [{ ...first, ar: rest }, ...surah.ayahs.slice(1)] };
}
let basmalaSource: Promise<Surah> | undefined;
function retrieveRaw(n: number): Promise<Surah> { return n === 1 ? (basmalaSource ??= retrieve(1)) : retrieve(n); }

export function loadSurah(n: number): Promise<Surah> {
  if (!Number.isInteger(n) || n < 1 || n > 114) return Promise.reject(new RangeError('Choose a surah number from 1 to 114.'));
  const ready = memory.get(n);
  if (ready) return Promise.resolve(ready);
  const active = pending.get(n);
  if (active) return active;
  const request = retrieve(n).then(split).then(surah => { memory.set(n, surah); return surah; }).finally(() => pending.delete(n));
  pending.set(n, request);
  return request;
}

export function audioUrl(g: number): string {
  if (!Number.isInteger(g) || g < 1 || g > 6236) throw new RangeError('Choose a global ayah number from 1 to 6236.');
  return `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${g}.mp3`;
}
