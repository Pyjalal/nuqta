import { DOCS_PER_FILE, termFile, tokens } from './tokens.mjs';

export type SearchResult = { text: string; ar?: string; ref: string; source: string; score: number };
export type RagSource = { id: string; title: string; url: string; license: string; reviewed: boolean; note?: string };
type Index = { revision: string; sources: RagSource[] };
type Passage = [text: string, ar: string | 0, ref: string, source: string];

// app/search-index.mjs writes this file before Vite starts. A glob, unlike an import, lets tsc run before it exists.
const [index] = Object.values(import.meta.glob<Index>('../../public/data/rag/index.json', { eager: true, import: 'default' }));
const base = `${import.meta.env.BASE_URL}data/rag/`;
const failed = 'The source library could not be loaded. Reconnect and try again.';

async function decode(response: Response): Promise<unknown> {
  if (typeof DecompressionStream !== 'undefined') return new Response(response.body!.pipeThrough(new DecompressionStream('gzip'))).json();
  // Safari before 16.4.
  const { gunzip } = await import('./gunzip');
  return JSON.parse(new TextDecoder().decode(gunzip(new Uint8Array(await response.arrayBuffer()))));
}

// Opened passages stay readable offline. This is the service worker's data cache, which survives new builds.
let cache: Promise<Cache | undefined> | undefined;
const openCache = async () => { try { return await caches.open('nuqta-runtime'); } catch { return undefined; } };
async function read(url: string): Promise<unknown> {
  const store = await (cache ??= openCache());
  const saved = await store?.match(url).catch(() => undefined);
  if (saved) return decode(saved);
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(failed);
    const copy = response.clone();
    const value = await decode(response);
    void store?.put(url, copy).catch(() => {});
    return value;
  } catch { throw new Error(failed); }
}
const opened = new Map<string, Promise<unknown>>();
function load<T>(name: string, revision: string): Promise<T> {
  const url = `${base}${name}.bin?v=${revision}`;
  let file = opened.get(url);
  if (!file) {
    file = read(url).catch(error => { opened.delete(url); throw error; });
    opened.set(url, file);
  }
  return file as Promise<T>;
}
/** The addresses of saved files from earlier versions of the index. */
async function outdated(): Promise<string[]> {
  const keys = await (await cache)?.keys().catch(() => []) ?? [];
  return keys.map(key => key.url).filter(url => url.includes('/data/rag/') && !url.endsWith(`?v=${index.revision}`));
}

export async function ragSources(): Promise<RagSource[]> { return index.sources; }

/** Verses by their number in the whole Qur'an, counted from 0. The passages begin with all 6,236 in order. */
export async function verses(from: number, count: number) {
  const first = Math.floor(from / DOCS_PER_FILE), last = Math.floor((from + count - 1) / DOCS_PER_FILE);
  const files = await Promise.all(Array.from({ length: last - first + 1 }, (_, i) => load<Passage[]>(`docs-${first + i}`, index.revision)));
  return files.flat().slice(from - first * DOCS_PER_FILE, from - first * DOCS_PER_FILE + count).map(([en, ar], i) => ({ n: i + 1, g: from + i + 1, ar, en }));
}

let tidied = false;
export async function search(q: string, k = 6): Promise<SearchResult[]> {
  const words = [...new Set(tokens(q.slice(0, 500)))].slice(0, 12);
  if (!words.length || k <= 0) return [];
  const limit = Number.isFinite(k) ? Math.min(12, Math.max(1, Math.floor(k))) : 6;
  try {
    const results = await searchRevision(index.revision, words, limit);
    if (!tidied) { tidied = true; void outdated().then(async urls => { const store = await cache; for (const url of urls) void store?.delete(url); }).catch(() => {}); }
    return results;
  } catch (error) {
    // Offline after an update: the passages saved with the previous index still answer.
    const earlier = (await outdated()).map(url => /\/lengths\.bin\?v=(.+)$/.exec(url)?.[1]).find(Boolean);
    if (!earlier) throw error;
    return searchRevision(earlier, words, limit);
  }
}

async function searchRevision(revision: string, words: string[], limit: number): Promise<SearchResult[]> {
  const [lengths, ...lists] = await Promise.all([
    load<number[]>('lengths', revision),
    ...words.map(async word => (await load<Record<string, number[]>>(`terms-${termFile(word)}`, revision))[word]),
  ]);
  const average = lengths.reduce((sum, n) => sum + n, 0) / lengths.length;
  const scores = new Map<number, number>();
  const matched = new Map<number, number>();
  for (const list of lists) {
    // A question may hold "constructor", which every object answers to; only our own lists count.
    if (!Array.isArray(list)) continue;
    const found = list.length / 2;
    const idf = Math.log(1 + (lengths.length - found + 0.5) / (found + 0.5));
    for (let i = 0, id = 0; i < list.length; i += 2) {
      id += list[i];
      const tf = list[i + 1];
      const score = idf * tf * 2.2 / (tf + 1.2 * (0.25 + 0.75 * lengths[id] / average));
      scores.set(id, (scores.get(id) || 0) + score);
      matched.set(id, (matched.get(id) || 0) + 1);
    }
  }
  const ranked = [...scores].map(([id, score]) => [id, score * (1 + (matched.get(id) || 0) / words.length)] as const).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  return Promise.all(ranked.slice(0, limit).map(async ([id, score]) => {
    const [text, ar, ref, source] = (await load<Passage[]>(`docs-${Math.floor(id / DOCS_PER_FILE)}`, revision))[id % DOCS_PER_FILE];
    return { text, ...(ar ? { ar } : {}), ref, source, score };
  }));
}
