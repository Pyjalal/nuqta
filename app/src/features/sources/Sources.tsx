import { useEffect, useState } from 'preact/hooks';
import { engine } from '../../engine';
import { Screen, Icon } from '../../ui';
import { ragSources, type RagSource } from '../../content/rag';
import './sources.css';

type Entry = RagSource & { usage: string[] };
export default function Sources() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  useEffect(() => {
    let active = true;
    async function read() {
      const sources: Entry[] = [];
      for (const pack of await engine.sources()) for (const source of pack.sources) {
        sources.push({ ...source, license: source.license || 'No licence was supplied by this pack. Consult the publisher before reuse.', usage: [pack.title], note: 'Learning summaries are editorial material. Read the original source in context.' });
      }
      try { sources.push(...(await ragSources()).map(source => ({ ...source, usage: ['Source search'] }))); }
      catch { if (active) setError('The search-corpus catalogue could not be loaded. Reconnect to see its licences and review status.'); }
      const merged = new Map<string, Entry>();
      for (const source of sources) {
        const key = `${source.title}|${source.url}`;
        const existing = merged.get(key);
        if (existing) { existing.usage = [...new Set([...existing.usage, ...source.usage])]; existing.reviewed = existing.reviewed && source.reviewed; }
        else merged.set(key, source);
      }
      if (active) { setEntries([...merged.values()]); setLoading(false); }
    }
    void read().catch(() => { if (active) { setError('The learning library could not be opened. Please reload and try again.'); setLoading(false); } });
    return () => { active = false; };
  }, []);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = entries.filter(source => { const text = `${source.title} ${source.usage.join(' ')} ${source.url}`.toLowerCase(); return words.every(word => text.includes(word)); });
  const groups = new Map<string, Entry[]>();
  for (const source of shown) { const key = source.usage[0]; const list = groups.get(key); if (list) list.push(source); else groups.set(key, [source]); }
  return <Screen title="Sources" seed={83117 ^ engine.xp() ^ Number(new Date().toISOString().slice(0, 10).replaceAll('-', ''))}>
    <div class="sources-library">
      <p class="sources-intro">Every text, translation and reference behind your learning, course by course.</p>
      <aside class="sources-review"><Icon name="book" size={24} /><div><h3>Fiqh summaries await scholar review.</h3><p>Nuqta follows the Hanafi madhhab in its fiqh learning material. Editorial summaries are not fatwas. Unless a source is explicitly marked reviewed, its use in this app has not been checked by a qualified scholar. Consult a qualified scholar for rulings and personal circumstances.</p></div></aside>
      <label class="sources-search"><Icon name="search" size={20} /><input type="search" value={query} placeholder={loading ? 'Opening the register…' : `Search ${entries.length} sources`} aria-label="Search the sources" onInput={event => setQuery(event.currentTarget.value)} /></label>
      {error && <p class="sources-error" role="alert">{error}</p>}
      {!loading && !shown.length && <p class="sources-intro" role="status">No source matches those words.</p>}
      <div class="sources-register">{[...groups].map(([course, list]) => <details class="sources-group" key={course + (words.length ? '?' : '')} open={words.length > 0 && groups.size < 8}>
        <summary><Icon name="arrow" size={18} /><strong>{course}</strong><span>{list.length}</span></summary>
        {list.map(source => <details class="sources-entry" key={`${source.id}-${source.url}`}>
          <summary><strong>{source.title}</strong><span class={source.reviewed ? 'is-reviewed' : ''}>{source.reviewed ? 'App content marked reviewed' : 'Scholar review pending'}</span></summary>
          <dl><dt>Used in</dt><dd>{source.usage.join(' · ')}</dd><dt>Licence &amp; attribution</dt><dd>{source.license || 'No licence was supplied by this pack. Consult the publisher before reuse.'}</dd>{source.note && <><dt>Editorial note</dt><dd>{source.note}</dd></>}</dl>
          {/^(https?:)\/\//i.test(source.url) ? <a href={source.url} target="_blank" rel="noopener noreferrer">{source.url}</a> : <p>{source.url || 'No external URL supplied by this pack.'}</p>}
        </details>)}
      </details>)}</div>
      <section class="sources-services"><h3>Connected reference services</h3><p>Qur’an text and recitation: <a href="https://alquran.cloud/api" target="_blank" rel="noopener noreferrer">AlQuran Cloud</a> and <a href="https://islamic.network/" target="_blank" rel="noopener noreferrer">Islamic Network</a> (Mishary Rashid Alafasy). Audio remains subject to the provider’s terms.</p><p>Mosque locations: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>, Open Database Licence (ODbL), queried through Overpass. Map data is community maintained and may be incomplete.</p><p>Arabic typography: <a href="https://github.com/aliftype/amiri" target="_blank" rel="noopener noreferrer">Amiri</a>; display typography: <a href="https://github.com/aliftype/reem-kufi" target="_blank" rel="noopener noreferrer">Reem Kufi</a>. Both use the SIL Open Font License 1.1.</p></section>
      <footer class="sources-footer">A reference identifies a text. It does not replace its context, commentary or a teacher.<a href="#/ask">Ask the sources</a></footer>
    </div>
  </Screen>;
}
