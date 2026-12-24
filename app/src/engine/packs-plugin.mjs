// Builds the pack manifest as the virtual module `virtual:nuqta-packs`, in dev and at build time.
// The manifest holds only what lists, progress and scheduling need (titles, units, item ids and kinds).
// Every heavy field (en, ar, note, body, questions...) stays in the pack's own lazy JSON chunk.
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const PACKS_ID = 'virtual:nuqta-packs';
// Citations of every pack, in a chunk of their own that only the Sources screen opens.
export const SOURCES_ID = 'virtual:nuqta-pack-sources';
const RESOLVED = '\0' + PACKS_ID, RESOLVED_SOURCES = '\0' + SOURCES_ID;
const KIND = { fact: 'f', sequence: 's', story: 't' };
// Places and years draw this pack's map before a chapter's text is opened. Elsewhere they stay with the text.
const MAPPED = 'seerah';

/** @param {any} unit @param {string} prefix @param {boolean} mapped */
function unitEntry({ id, title, requires = [], meta, items }, prefix, mapped) {
  const kinds = items.map(item => KIND[item.kind] ?? 'f').join('');
  /** @type {Record<string, unknown>} */
  const entry = { id, title, requires, ids: items.map(item => item.id.slice(prefix.length)).join(' ') };
  if (/[^f]/.test(kinds)) entry.kinds = kinds;
  if (mapped) {
    if (meta) entry.meta = meta;
    entry.itemMeta = Object.fromEntries(items.filter(item => item.meta).map(item => [item.id, item.meta]));
  }
  return entry;
}
/** The start that all of a pack's item ids share, up to a full stop. @param {string[]} ids */
function sharedPrefix(ids) {
  const prefix = ids[0].slice(0, ids[0].indexOf('.') + 1);
  return ids.every(id => id.startsWith(prefix)) ? prefix : '';
}

/** @param {string} dir absolute path of the packs folder */
export function buildManifest(dir) {
  const files = readdirSync(dir).filter(name => name.endsWith('.json')).sort();
  const seen = new Map();
  return files.map(file => {
    let pack;
    try { pack = JSON.parse(readFileSync(join(dir, file), 'utf8')); }
    catch (error) { throw new Error(`Pack ${file} is not valid JSON: ${error instanceof Error ? error.message : error}`); }
    if (!pack || typeof pack.id !== 'string' || !Array.isArray(pack.units)) throw new Error(`Pack ${file} needs an id and units.`);
    if (seen.has(pack.id)) throw new Error(`Packs ${seen.get(pack.id)} and ${file} share the id "${pack.id}".`);
    seen.set(pack.id, file);
    const ids = pack.units.flatMap(unit => unit.items.map(item => item.id)), prefix = sharedPrefix(ids);
    if (ids.some(id => /\s/.test(id))) throw new Error(`Item ids in ${file} must not contain spaces.`);
    /** @type {Record<string, unknown>} */
    const entry = { id: pack.id, file, title: pack.title, desc: pack.desc, order: pack.order, icon: pack.icon, domain: pack.domain, prefix, units: pack.units.map(unit => unitEntry(unit, prefix, pack.id === MAPPED)) };
    if (pack.titleAr) entry.titleAr = pack.titleAr;
    if (typeof pack.track === 'string') entry.track = pack.track;
    return entry;
  });
}

/** @param {string} dir absolute path of the packs folder */
export function buildSources(dir) {
  return Object.fromEntries(readdirSync(dir).filter(name => name.endsWith('.json')).sort().map(file => {
    const pack = JSON.parse(readFileSync(join(dir, file), 'utf8')), items = pack.units.flatMap(unit => unit.items);
    return [pack.id, (pack.sources ?? []).map(source => {
      const own = items.filter(item => item.src === source.id);
      return { ...source, reviewed: own.length > 0 && own.every(item => item.reviewed === true) };
    })];
  }));
}

/** @param {{ dir?: string }} [options] @returns {import('vite').Plugin} */
export function nuqtaPacks(options = {}) {
  let dir = options.dir ?? '';
  const inside = (/** @type {string} */ file) => resolve(file).toLowerCase().startsWith(dir.toLowerCase()) && file.endsWith('.json');
  return {
    name: 'nuqta-packs',
    configResolved(config) { dir = resolve(options.dir ?? join(config.root, 'src/content/packs')); },
    resolveId(id) { return id === PACKS_ID ? RESOLVED : id === SOURCES_ID ? RESOLVED_SOURCES : undefined; },
    load(id) {
      if (id !== RESOLVED && id !== RESOLVED_SOURCES) return;
      for (const file of readdirSync(dir)) if (file.endsWith('.json')) this.addWatchFile(join(dir, file));
      // JSON.parse of a string starts faster than the same data as an object literal.
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(id === RESOLVED ? buildManifest(dir) : buildSources(dir)))});`;
    },
    configureServer(server) {
      server.watcher.add(dir);
      const refresh = (/** @type {string} */ file) => {
        if (!inside(file)) return;
        for (const id of [RESOLVED, RESOLVED_SOURCES]) { const mod = server.moduleGraph.getModuleById(id); if (mod) server.moduleGraph.invalidateModule(mod); }
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', refresh); server.watcher.on('unlink', refresh); server.watcher.on('change', refresh);
    },
  };
}
