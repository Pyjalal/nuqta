import { useRef, useState } from 'preact/hooks';
import { Screen, Icon } from '../../ui';
import { search, type SearchResult } from '../../content/rag';
import { engine } from '../../engine';
import './ask.css';

const suggestions = ['What do the sources say about patience?', 'Prayer and remembrance', 'The intention behind our actions', 'Kindness to parents', 'Fasting and charity', 'Seeking knowledge'];

export default function Ask() {
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const request = useRef(0);
  async function run(value: string) {
    if (!value.trim()) return;
    const id = ++request.current;
    setQuery(value); setSearched(value); setBusy(true); setError(''); setResults([]);
    try { const found = await search(value, 6); if (id === request.current) setResults(found); }
    catch (err) { if (id === request.current) setError(err instanceof Error ? err.message : 'The source library is unavailable. Please reconnect and try again.'); }
    finally { if (id === request.current) setBusy(false); }
  }
  return <Screen title="Ask the sources" seed={42871 ^ engine.xp() ^ Number(new Date().toISOString().slice(0, 10).replaceAll('-', ''))}>
    <div class="ask-library">
      <header class="ask-intro"><span class="ask-eyebrow">THE READING ROOM</span><h2>Begin with a question.<br /><em>Return to the source.</em></h2><p>Explore passages from the Qur’an, hadith collections and your learning library.</p></header>
      <aside class="ask-notice" role="note"><Icon name="book" size={21} /><div><strong>A search of texts, not a ruling.</strong><p>Results are quoted passages, ranked by matching words. They may need context and scholarly explanation. Consult a qualified scholar for religious guidance. Fiqh summaries await scholar review.</p></div></aside>
      <form class="ask-form" onSubmit={event => { event.preventDefault(); void run(query); }}>
        <label for="source-question">What would you like to explore?</label>
        <div class="ask-input-row"><Icon name="search" size={21} /><input id="source-question" type="search" value={query} maxLength={500} onInput={event => setQuery(event.currentTarget.value)} placeholder="Try patience, prayer, or intention" autoComplete="off" /><button type="submit" disabled={busy || !query.trim()}>{busy ? 'Searching…' : 'Search'}</button></div>
      </form>
      <section class="ask-suggestions" aria-label="Suggested searches"><span>FOLLOW A THREAD</span><div>{suggestions.map(value => <button key={value} type="button" onClick={() => { void run(value); }}>{value}<span aria-hidden="true">↗</span></button>)}</div></section>
      <div role="status" aria-live="polite" class="ask-status">{busy ? 'Opening the source library…' : error ? error : searched ? `${results.length} passages for “${searched}”` : 'Choose a thread above, or search in your own words.'}</div>
      {!busy && !error && searched && results.length === 0 && <div class="ask-empty"><h3>No matching passages</h3><p>Try a specific word such as prayer, mercy, ablution or fasting. An empty result does not establish a religious ruling.</p></div>}
      <div class="ask-results">{results.map((result, index) => <article class="ask-manuscript" key={`${result.ref}-${index}`}>
        <div class="ask-card-top"><span class="ask-folio">{String(index + 1).padStart(2, '0')}</span><span class="ask-source-chip">{result.source}</span></div>
        {result.ar && <p class="ask-arabic" dir="rtl" lang="ar">{result.ar}</p>}
        <blockquote>{result.text}</blockquote>
        <footer><span class="ask-reference">{result.ref}</span><span class="ask-verbatim">Quoted source text</span></footer>
      </article>)}</div>
      <footer class="ask-library-footer"><span>Read with care. Seek understanding.</span><a href="#/sources">Sources &amp; review status <span aria-hidden="true">↗</span></a><small>Search runs on your device. Opened passages are saved for offline reading when browser storage is available.</small></footer>
    </div>
  </Screen>;
}
