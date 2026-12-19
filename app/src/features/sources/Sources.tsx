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
  useEffect(() => {
    let active = true;
    async function read() {
      await engine.ready();
      const sources: Entry[] = [];
      for (const pack of engine.packs()) for (const source of pack.sources || []) {
        const items = pack.units.flatMap(unit => unit.items).filter(item => item.src === source.id);
        sources.push({ ...source, license: source.license || 'No licence was supplied by this pack. Consult the publisher before reuse.', reviewed: items.length > 0 && items.every(item => item.reviewed === true), usage: [pack.title], note: 'Learning summaries are editorial material. Read the original source in context.' });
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
  return <Screen title="Sources" seed={83117 ^ engine.xp() ^ Number(new Date().toISOString().slice(0, 10).replaceAll('-', ''))}>
    <div class="sources-library">
      <header class="sources-intro"><span>THE COLOPHON</span><h2>Knowledge has<br /><em>a chain of care.</em></h2><p>Trace the texts, translations and references behind your learning.</p></header>
      <aside class="sources-review"><Icon name="book" size={24} /><div><h3>Fiqh summaries await scholar review.</h3><p>Nuqta follows the Hanafi madhhab in its fiqh learning material. Editorial summaries are not fatwas. Unless a source is explicitly marked reviewed, its use in this app has not been checked by a qualified scholar. Consult a qualified scholar for rulings and personal circumstances.</p></div></aside>
      <div class="sources-section-head"><h3>The library register</h3><span>{loading ? 'Opening the register…' : `${entries.length} source${entries.length === 1 ? '' : 's'}`}</span></div>
      {error && <p class="sources-error" role="alert">{error}</p>}
      <div class="sources-register">{entries.map((source, index) => <article class="sources-entry" key={`${source.id}-${source.url}`}>
        <div class="sources-entry-heading"><span class="sources-number">{String(index + 1).padStart(2, '0')}</span><div><h3>{source.title}</h3><p>{source.usage.join(' · ')}</p></div></div>
        <div class={`sources-review-chip ${source.reviewed ? 'is-reviewed' : ''}`}>{source.reviewed ? 'App content marked reviewed' : 'Scholar review pending'}</div>
        <dl><dt>Licence &amp; attribution</dt><dd>{source.license || 'No licence was supplied by this pack. Consult the publisher before reuse.'}</dd>{source.note && <><dt>Editorial note</dt><dd>{source.note}</dd></>}</dl>
        {/^(https?:)\/\//i.test(source.url) ? <a href={source.url} target="_blank" rel="noopener noreferrer">Open original source <span aria-hidden="true">↗</span><small>{source.url}</small></a> : <p class="sources-url">{source.url || 'No external URL supplied by this pack.'}</p>}
      </article>)}</div>
      <section class="sources-services"><h3>Connected reference services</h3><p>Qur’an text and recitation: <a href="https://alquran.cloud/api" target="_blank" rel="noopener noreferrer">AlQuran Cloud</a> and <a href="https://islamic.network/" target="_blank" rel="noopener noreferrer">Islamic Network</a> (Mishary Rashid Alafasy). Audio remains subject to the provider’s terms.</p><p>Mosque locations: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>, Open Database Licence (ODbL), queried through Overpass. Map data is community maintained and may be incomplete.</p><p>Arabic typography: <a href="https://github.com/aliftype/amiri" target="_blank" rel="noopener noreferrer">Amiri</a>; display typography: <a href="https://github.com/aliftype/reem-kufi" target="_blank" rel="noopener noreferrer">Reem Kufi</a>. Both use the SIL Open Font License 1.1.</p></section>
      <footer class="sources-footer">A reference identifies a text. It does not replace its context, commentary or a teacher.<a href="#/ask">Explore the sources <span aria-hidden="true">↗</span></a></footer>
    </div>
  </Screen>;
}
