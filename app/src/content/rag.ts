export type SearchResult = { text: string; ar?: string; ref: string; source: string; score: number };
export type RagSource = { id: string; title: string; url: string; license: string; reviewed: boolean; note?: string };
type Passage = Omit<SearchResult, 'score'> & { sourceId: string };
type Manifest = { version: number; revision: string; count: number; avgLength: number; docsPerShard: number; termBytes: number[]; docBytes: number[]; sources: RagSource[] };
type Posting = [number, number, number];
type TermShard = Record<string, Posting[]>;
const base = `${import.meta.env.BASE_URL}data/rag/`;
const stop = new Set('a an the and or but if of in on at to for from with by as is are was were be been being it its this that these those he she they them his her their you your we our i me my who what how do does did can could should would will shall about into than then there have has had not say says said tell source sources text texts please question according regarding'.split(' '));
const synonyms: Record<string, string> = Object.fromEntries(Object.entries({ prayer: ['salah', 'salat', 'namaz', 'prayers'], ablution: ['wudu', 'wudhu', 'wudoo'], alms: ['zakat', 'zakah', 'charity'], fast: ['sawm', 'siyam', 'fasting', 'fasts'], god: ['allah'], quran: ['koran', 'qur’an', 'qur\'an'], intention: ['niyyah', 'intentions'], pilgrimage: ['hajj'], remembrance: ['dhikr', 'zikr'], patience: ['sabr'], repent: ['tawbah', 'repentance'], mercy: ['merciful'] }).flatMap(([key, words]) => [key, ...words].map(word => [word, key])));
function tokenize(text: string): string[] {
  return (text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed]/g, '').replace(/\u0671/g, '\u0627').match(/[a-z\u0621-\u064a]+/g) || []).filter(t => t.length > 1 && !stop.has(t)).map(t => synonyms[t] || (t.length > 5 && t.endsWith('ing') ? t.slice(0, -3) : t.length > 4 && t.endsWith('ed') ? t.slice(0, -2) : t.length > 3 && t.endsWith('s') && !t.endsWith('ss') ? t.slice(0, -1) : t));
}
function bucket(term: string): number { let h = 0; for (const c of term) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 256; }
const pending = new Map<string, Promise<unknown>>();
async function load<T>(file: string, revision?: string): Promise<T> {
  const key = revision ? `${file}?v=${revision}` : file;
  let promise = pending.get(key);
  if (!promise) {
    promise = (async () => {
      const url = `${base}${key}`;
      let cache: Cache | undefined;
      try { if (typeof caches !== 'undefined') cache = await caches.open('nuqta-rag-v1'); } catch {}
      let cached: Response | undefined;
      try { cached = await cache?.match(url); } catch {}
      if (cached && file !== 'manifest.json') return cached.json();
      let response: Response;
      try { response = await fetch(url); }
      catch { if (cached) return cached.json(); throw new Error('The source library could not be loaded. Reconnect and try again.'); }
      if (!response.ok && cached) return cached.json();
      if (!response.ok) throw new Error('The source library could not be loaded. Reconnect and try again.');
      const value: unknown = await response.clone().json();
      try {
        await cache?.put(url, response);
        // A new index has a new revision: drop the shards of the old one.
        const current = file === 'manifest.json' && (value as Manifest).revision;
        if (cache && current) for (const old of await cache.keys()) { const v = new URL(old.url).searchParams.get('v'); if (v && v !== current) await cache.delete(old); }
      } catch {}
      return value;
    })().catch(error => { pending.delete(key); throw error; });
    pending.set(key, promise);
  }
  return promise as Promise<T>;
}
export async function ragSources(): Promise<RagSource[]> { return (await load<Manifest>('manifest.json')).sources; }

export async function search(q: string, k = 6): Promise<SearchResult[]> {
  const words = [...new Set(tokenize(q.slice(0, 500)))].slice(0, 12);
  if (!words.length || k <= 0) return [];
  const manifest = await load<Manifest>('manifest.json');
  const limit = Number.isFinite(k) ? Math.min(12, Math.max(1, Math.floor(k))) : 6;
  // Budget uses uncompressed bytes, so the first request stays below 400 KB even without gzip.
  let bytes = JSON.stringify(manifest).length * 3;
  const ids = [...new Set(words.map(bucket))];
  const selected: number[] = [];
  for (const id of ids) if (bytes + manifest.termBytes[id] < 210000) { bytes += manifest.termBytes[id]; selected.push(id); }
  const shards = await Promise.all(selected.map(id => load<TermShard>(`terms-${id}.json`, manifest.revision)));
  const index = new Map(selected.map((id, i) => [id, shards[i]]));
  const scores = new Map<number, number>();
  const matched = new Map<number, number>();
  for (const word of words) {
    const postings = index.get(bucket(word))?.[word];
    if (!postings) continue;
    const idf = Math.log(1 + (manifest.count - postings.length + 0.5) / (postings.length + 0.5));
    for (const [id, tf, length] of postings) {
      const score = idf * tf * 2.2 / (tf + 1.2 * (0.25 + 0.75 * length / manifest.avgLength));
      scores.set(id, (scores.get(id) || 0) + score);
      matched.set(id, (matched.get(id) || 0) + 1);
    }
  }
  const ranked = [...scores].map(([id, score]) => [id, score * (1 + (matched.get(id) || 0) / words.length)] as const).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  const chosen: (readonly [number, number])[] = [];
  const docIds = new Set<number>();
  for (const candidate of ranked) {
    const shard = Math.floor(candidate[0] / manifest.docsPerShard);
    if (!docIds.has(shard)) {
      if (bytes + manifest.docBytes[shard] >= 390000) continue;
      bytes += manifest.docBytes[shard]; docIds.add(shard);
    }
    chosen.push(candidate);
    if (chosen.length === limit) break;
  }
  const loaded = await Promise.all([...docIds].map(async id => [id, await load<Passage[]>(`docs-${id}.json`, manifest.revision)] as const));
  const documents = new Map(loaded);
  return chosen.map(([id, score]) => {
    const doc = documents.get(Math.floor(id / manifest.docsPerShard))![id % manifest.docsPerShard];
    return { text: doc.text, ...(doc.ar ? { ar: doc.ar } : {}), ref: doc.ref, source: doc.source, score };
  });
}
