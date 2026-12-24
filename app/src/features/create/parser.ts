import type { Item, Pack, Unit } from '../../engine/types';

export type Format = 'empty' | 'pairs' | 'table' | 'qa' | 'markdown' | 'json';
export type Skipped = { line: number; text: string; reason: string };
export type ParseResult = {
  format: Format; pack?: Pack; skipped: Skipped[]; warnings: string[]; error?: string;
  itemCount: number; unitCount: number;
};
type Raw = { tr: string; en: string; note?: string; steps?: string[] };
type Group = { title: string; items: Raw[] };

const MAX_ITEMS = 500;
const UNIT_SIZE = 10;
export const SOURCE_TITLE = 'Your own notes';

export function hashText(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36).padStart(6, '0').slice(0, 6);
}
function slug(text: string): string {
  const s = text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32).replace(/-+$/, '');
  return s || 'path';
}
function tokens(text: string): Set<string> {
  return new Set((text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter(w => w.length > 1));
}
/** For each text, the (at most three) others that share the largest part of its words, nearest first. */
function lookalikes(texts: string[]): number[][] {
  const sets = texts.map(tokens), holders = new Map<string, number[]>();
  sets.forEach((words, i) => { for (const w of words) { const at = holders.get(w); if (at) at.push(i); else holders.set(w, [i]); } });
  return sets.map((words, i) => {
    const shared = new Uint16Array(sets.length), best: { k: number; s: number }[] = [];
    for (const w of words) for (const k of holders.get(w)!) shared[k]++;
    for (let k = 0; k < shared.length; k++) {
      if (!shared[k] || k === i) continue;
      const s = shared[k] / (words.size + sets[k].size - shared[k]);
      let at = best.length;
      while (at && best[at - 1].s < s) at--;
      if (at < 3) { best.splice(at, 0, { k, s }); best.length = Math.min(3, best.length); }
    }
    return best.map(x => x.k);
  });
}

const FRONT = ['front', 'term', 'question', 'word', 'prompt', 'tr', 'q'];
const BACK = ['back', 'definition', 'answer', 'meaning', 'en', 'a'];

function csvRows(text: string, delim: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += c;
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === delim) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = ''; rows.push(row); row = [];
    } else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

function detectFormat(text: string): Format {
  const t = text.trim();
  if (!t) return 'empty';
  if (t.startsWith('{')) { try { const v = JSON.parse(t); if (v && typeof v === 'object' && Array.isArray(v.units)) return 'json'; } catch { /* not json */ } }
  const first = t.split(/\r?\n/)[0];
  for (const d of ['\t', ',']) {
    const cells = first.split(d).map(c => c.trim().replace(/^"|"$/g, '').toLowerCase());
    if (cells.length >= 2 && FRONT.includes(cells[0]) && BACK.includes(cells[1])) return 'table';
  }
  const lines = t.split(/\r?\n/);
  if (lines.some(l => /^\s*#{1,6}\s+\S/.test(l))) return 'markdown';
  if (lines.some(l => /^\s*Q\s*[:.]/i.test(l)) && lines.some(l => /^\s*A\s*[:.]/i.test(l))) return 'qa';
  return 'pairs';
}

const BULLET = /^\s*(?:[-*•+]\s+)/;
const NUMBERED = /^\s*\d+\s*[.)]\s+(.*\S)\s*$/;
const SEPS: string[] = ['\t', ' - ', ' – ', ' — ', ':', '='];

function splitPair(line: string): [string, string] | string {
  let best = -1, len = 0;
  for (const s of SEPS) { const i = line.indexOf(s); if (i > 0 && (best < 0 || i < best)) { best = i; len = s.length; } }
  if (best < 0) return 'no separator (use "term - definition")';
  const a = line.slice(0, best).trim(), b = line.slice(best + len).trim();
  if (!a) return 'empty term';
  if (!b) return 'empty definition';
  return [a, b];
}

function parseLines(text: string, skipped: Skipped[]): Group[] {
  const lines = text.split(/\r?\n/);
  const groups: Group[] = [{ title: '', items: [] }];
  const cur = () => groups[groups.length - 1];
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i], line = raw.trim();
    if (!line) continue;
    const head = /^#{1,6}\s+(.*\S)\s*$/.exec(line);
    if (head) { groups.push({ title: head[1], items: [] }); continue; }
    const q = /^Q\s*[:.]\s*(.*)$/i.exec(line);
    if (q) {
      let j = i + 1; while (j < lines.length && !lines[j].trim()) j++;
      const a = j < lines.length ? /^A\s*[:.]\s*(.*)$/i.exec(lines[j].trim()) : null;
      if (!a || !q[1].trim() || !a[1].trim()) { skipped.push({ line: i + 1, text: line, reason: 'Q: without a matching A:' }); continue; }
      cur().items.push({ tr: q[1].trim(), en: a[1].trim() }); i = j; continue;
    }
    if (/^A\s*[:.]/i.test(line)) { skipped.push({ line: i + 1, text: line, reason: 'A: without a Q: above it' }); continue; }
    const content = line.replace(BULLET, '');
    if (/:\s*$/.test(content) && !NUMBERED.test(content)) {
      const steps: string[] = []; let j = i + 1;
      for (; j < lines.length; j++) {
        if (!lines[j].trim()) { if (steps.length) break; continue; }
        const m = NUMBERED.exec(lines[j]); if (!m) break; steps.push(m[1].trim());
      }
      if (steps.length) {
        const title = content.replace(/:\s*$/, '').trim();
        if (steps.length < 2) skipped.push({ line: i + 1, text: line, reason: 'a sequence needs at least 2 steps' });
        else cur().items.push({ tr: title, en: `Order the steps of ${title}`, steps });
        i = j - 1; continue;
      }
    }
    const pair = splitPair(content);
    if (typeof pair === 'string') skipped.push({ line: i + 1, text: line, reason: pair });
    else cur().items.push({ tr: pair[0], en: pair[1] });
  }
  return groups;
}

function parseTable(text: string, skipped: Skipped[]): Group[] {
  const first = text.split(/\r?\n/)[0];
  const delim = first.includes('\t') ? '\t' : ',';
  const rows = csvRows(text.trim(), delim);
  const head = rows[0].map(c => c.trim().toLowerCase());
  const col = (names: string[], fallback: number) => { const i = head.findIndex(h => names.includes(h)); return i >= 0 ? i : fallback; };
  const f = col(FRONT, 0), b = col(BACK, 1), n = col(['note', 'notes', 'hint'], -1), u = col(['unit', 'chapter', 'topic', 'section'], -1);
  const map = new Map<string, Group>(); const order: Group[] = [];
  rows.slice(1).forEach((r, k) => {
    if (r.every(c => !c.trim())) return;
    const tr = (r[f] ?? '').trim(), en = (r[b] ?? '').trim();
    if (!tr || !en) { skipped.push({ line: k + 2, text: r.join(delim).slice(0, 80), reason: !tr ? 'empty front' : 'empty back' }); return; }
    const title = u >= 0 ? (r[u] ?? '').trim() : '';
    let g = map.get(title); if (!g) { g = { title, items: [] }; map.set(title, g); order.push(g); }
    g.items.push({ tr, en, note: n >= 0 && (r[n] ?? '').trim() ? r[n].trim() : undefined });
  });
  return order;
}

function buildPack(groups: Group[], title: string, desc: string, seedText: string, skipped: Skipped[], warnings: string[]): Pack | undefined {
  const seen = new Set<string>(); let count = 0, capped = false;
  const clean: Group[] = [];
  for (const g of groups) {
    const items: Raw[] = [];
    for (const it of g.items) {
      const key = it.tr.toLowerCase();
      if (seen.has(key)) { skipped.push({ line: 0, text: it.tr, reason: 'duplicate term' }); continue; }
      if (count >= MAX_ITEMS) { capped = true; skipped.push({ line: 0, text: it.tr, reason: `over the ${MAX_ITEMS}-item limit` }); continue; }
      seen.add(key); count++; items.push(it);
    }
    if (items.length) clean.push({ title: g.title, items });
  }
  if (capped) warnings.push(`Only the first ${MAX_ITEMS} items were kept.`);
  if (!count) return undefined;
  const id = `own-${slug(title)}-${hashText(`${title}\n${seedText}`)}`;
  const units: Unit[] = []; const factItems: Item[] = [];
  let n = 0;
  for (const g of clean) {
    const parts = Math.ceil(g.items.length / UNIT_SIZE);
    for (let p = 0; p < parts; p++) {
      const idx = units.length + 1;
      const base = g.title || 'Part';
      const label = g.title ? (parts > 1 ? `${base} (${p + 1})` : base) : `${base} ${idx}`;
      const items: Item[] = g.items.slice(p * UNIT_SIZE, (p + 1) * UNIT_SIZE).map(r => {
        n++;
        const item: Item = r.steps
          ? { id: `${id}.${n}`, kind: 'sequence', tr: r.tr, en: r.en, steps: r.steps, src: 'self', reviewed: true }
          : { id: `${id}.${n}`, kind: 'fact', tr: r.tr, en: r.en, src: 'self', reviewed: true };
        if (r.note) item.note = r.note;
        if (!r.steps) factItems.push(item);
        return item;
      });
      units.push({ id: `u${idx}`, title: label, requires: idx > 1 ? [`u${idx - 1}`] : [], items });
    }
  }
  lookalikes(factItems.map(i => i.en)).forEach((near, i) => { if (near.length) factItems[i].confusable = near.map(k => factItems[k].id); });
  return {
    id, title: title.trim() || 'My path', desc: desc.trim() || `${count} items from your own notes.`, order: 900, icon: 'path', domain: 'general',
    sources: [{ id: 'self', title: SOURCE_TITLE, url: '', license: 'Your own work' }], units,
  };
}

export function parseNotes(text: string, title: string, desc: string): ParseResult {
  const skipped: Skipped[] = [], warnings: string[] = [];
  const format = detectFormat(text);
  const fail = (error: string): ParseResult => ({ format, skipped, warnings, error, itemCount: 0, unitCount: 0 });
  if (format === 'empty') return { format, skipped, warnings, itemCount: 0, unitCount: 0 };
  if (format === 'json') {
    try {
      const pack = JSON.parse(text) as Pack;
      if (!pack || !pack.id || !pack.title || !Array.isArray(pack.units) || !pack.units.length) return fail('Pack JSON needs id, title and units.');
      return { format, pack, skipped, warnings, itemCount: pack.units.reduce((s, u) => s + (u.items?.length ?? 0), 0), unitCount: pack.units.length };
    } catch (e) { return fail('That JSON could not be read.'); }
  }
  const groups = format === 'table' ? parseTable(text, skipped) : parseLines(text, skipped);
  const pack = buildPack(groups, title || 'My path', desc, text, skipped, warnings);
  if (!pack) return { format, skipped, warnings, error: 'No usable items found yet. Try "term - definition" on each line.', itemCount: 0, unitCount: 0 };
  if (!title.trim()) warnings.push('Add a title to name your path.');
  return { format, pack, skipped, warnings, itemCount: pack.units.reduce((s, u) => s + u.items.length, 0), unitCount: pack.units.length };
}

export const EXAMPLES: { id: string; title: string; desc: string; text: string }[] = [
  { id: 'spanish', title: 'Spanish basics', desc: 'First words for a trip.', text: 'hola - hello\nadiós - goodbye\nbuenos días - good morning\nbuenas noches - good night\ngracias - thank you\npor favor - please\nlo siento - I am sorry\nagua - water\npan - bread\nleche - milk\nla casa - the house\nel libro - the book\n¿cómo estás? - how are you?\nmuy bien - very well\n¿dónde está el baño? - where is the bathroom?' },
  { id: 'bones', title: 'Human body: bones', desc: 'Major bones of the skeleton.', text: '## Head and trunk\nSkull: the bony case that protects the brain\nMandible: the lower jaw bone\nVertebrae: the stacked bones that protect the spinal cord\nSternum: the flat breastbone at the front of the chest\nRibs: curved bones that protect the heart and lungs\n## Limbs\nFemur: the thigh bone, the longest bone in the body\nTibia: the larger shin bone of the lower leg\nFibula: the thin bone beside the tibia\nHumerus: the bone of the upper arm\nRadius: the forearm bone on the thumb side\nUlna: the forearm bone on the little-finger side\nPatella: the kneecap that protects the knee joint' },
  { id: 'keys', title: 'Keyboard shortcuts', desc: 'Everyday shortcuts.', text: 'front,back,note,unit\nCtrl+C,Copy the selection,,Editing\nCtrl+V,Paste from the clipboard,,Editing\nCtrl+X,Cut the selection,,Editing\nCtrl+Z,Undo the last action,,Editing\nCtrl+Y,Redo the undone action,,Editing\nCtrl+A,Select everything,,Editing\nCtrl+F,Find text on the page,Works in most apps,Navigation\nCtrl+T,Open a new browser tab,,Navigation\nCtrl+W,Close the current tab,,Navigation\nAlt+Tab,Switch between open windows,,Navigation\nWin+D,Show or hide the desktop,,Navigation' },
];
