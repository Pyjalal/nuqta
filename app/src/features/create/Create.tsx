import { useEffect, useMemo, useState } from 'preact/hooks';
import { Bloom, Mascot } from '../../art';
import { hash } from '../../core';
import { engine, type Pack } from '../../engine';
import { navigate } from '../../router';
import { Button, Card, Chip, Empty, Icon, Screen } from '../../ui';
import { EXAMPLES, parseNotes, SOURCE_TITLE, hashText } from './parser';
import type { Format } from './parser';
import './create.css';

const FORMAT_LABEL: Record<Format, string> = {
  empty: 'Waiting for notes', pairs: 'Term and definition lines', table: 'CSV / TSV table', qa: 'Q: / A: pairs', markdown: 'Markdown with units', json: 'Full pack JSON',
};

export default function Create() {
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [desc, setDesc] = useState('');
  const [text, setText] = useState('');
  const [debounced, setDebounced] = useState('');
  const [created, setCreated] = useState<{ id: string; title: string; items: number } | null>(null);
  const [error, setError] = useState('');
  const [drag, setDrag] = useState(false);
  const [showSkipped, setShowSkipped] = useState(false);
  useEffect(() => { const t = setTimeout(() => setDebounced(text), 180); return () => clearTimeout(t); }, [text]);
  useEffect(() => {
    function consumeDraft() {
      try {
        const raw = localStorage.getItem('nuqta:create:draft'); if (!raw) return;
        let draft = raw;
        try { const parsed: unknown = JSON.parse(raw); if (typeof parsed === 'string') draft = parsed; } catch { /* Desktop also supplies plain clipboard text. */ }
        draft = draft.trim().slice(0, 200_000); if (!draft) return;
        const parsed = parseNotes(draft, 'My notes', '');
        if (parsed.pack) { setTopic(''); setText(draft); setDebounced(draft); setTitle(parsed.format === 'json' ? parsed.pack.title : 'My notes'); setDesc(parsed.format === 'json' ? parsed.pack.desc : ''); }
        else { setText(''); setDebounced(''); setDesc(''); setTopic(draft.slice(0, 400)); setTitle(draft.slice(0, 60)); }
        setCreated(null); setError(''); localStorage.removeItem('nuqta:create:draft');
      } catch { setError('The companion draft could not be opened. Paste your notes below to continue.'); }
    }
    consumeDraft(); window.addEventListener('hashchange', consumeDraft);
    return () => window.removeEventListener('hashchange', consumeDraft);
  }, []);

  engine.changed.value;
  const result = useMemo(() => parseNotes(debounced, title, desc), [debounced, title, desc]);
  const own = engine.packs().filter(p => p.domain === 'general' && (p.id.startsWith('own-') || p.sources.some(s => s.title === SOURCE_TITLE)));
  const topics = engine.packs().filter(p => p.domain !== 'islam' && !p.id.startsWith('own-') && `${p.title} ${p.desc}`.toLowerCase().includes(topic.toLowerCase().trim())).slice(0, 6);
  const previewItems = result.pack ? result.pack.units.flatMap(u => u.items).slice(0, 4) : [];

  function fromLibrary(p: Pack) {
    const id = `own-${p.id}-${hashText(p.title + p.id)}`;
    const ids = new Map(p.units.flatMap(u => u.items.map(it => [it.id, `${id}.${it.id}`])));
    const copy: Pack = { ...p, id, title: `${p.title} · My path`, domain: 'general', order: 900,
      units: p.units.map(u => ({ ...u, items: u.items.map(it => ({ ...it, id: ids.get(it.id)!, confusable: it.confusable?.map(x => ids.get(x) || x) })) })) };
    const json = JSON.stringify(copy, null, 2); setTitle(copy.title); setDesc(copy.desc); setText(json); setDebounced(json); setCreated(null); setError('');
  }
  function fill(i: number) { const e = EXAMPLES[i]; setTitle(e.title); setDesc(e.desc); setText(e.text); setDebounced(e.text); setCreated(null); setError(''); }
  async function readFile(file: File) {
    if (file.size > 2_000_000) { setError('That file is larger than 2 MB.'); return; }
    const body = await file.text();
    setText(body); setDebounced(body); setCreated(null); setError('');
    if (!title) setTitle(file.name.replace(/\.[^.]+$/, ''));
  }
  async function create() {
    if (!result.pack) return;
    setError('');
    try {
      await engine.ready();
      const pack = { ...result.pack, title: title.trim() || result.pack.title, desc: desc.trim() || result.pack.desc };
      engine.importPack(pack);
      setCreated({ id: pack.id, title: pack.title, items: result.itemCount });
    } catch (e) { setError(e instanceof Error ? e.message : 'The path could not be created.'); }
  }
  const canCreate = Boolean(result.pack) && !result.error && (result.format === 'json' || title.trim().length > 0);

  return <Screen title="Teach me anything" seed={hash(`create:${own.length}`)}><div class="create">
    {!created && <header class="cr-hero"><span class="cr-eyebrow">The House of Wisdom · Your own curriculum</span><h2>Your curiosity.<br/>Your next chapter.</h2><p>Bring notes on any subject. Turn them into a deck, test your recall and return at the right time. Everything stays on this device.</p><a href="#/wisdom">Explore the subject atlas</a></header>}
    {!created && <section class="cr-topic"><div><span class="cr-eyebrow">Begin with a topic</span><h3>Find a starting point.</h3><p class="cr-note">Search the local science library, or use your own notes on any subject below. Topic suggestions reuse existing source material.</p></div><div><label class="cr-field">Topic<input type="search" value={topic} placeholder="Try algebra, optics or circuits" onInput={e => { setTopic(e.currentTarget.value); if (!text) setTitle(e.currentTarget.value); }} /></label>{topic.trim() && <div class="cr-topic-results">{topics.map(p => <button key={p.id} onClick={() => fromLibrary(p)}><Icon name="book" size={18}/><span><strong>{p.title}</strong><small>Use {p.units.reduce((n,u) => n+u.items.length,0)} source-backed items as a draft</small></span><span aria-hidden="true">↗</span></button>)}{!topics.length && <p class="cr-note">No matching topic is bundled yet. Paste your notes below to make a path in {topic.trim()}.</p>}</div>}</div></section>}

    {created && <Bloom trigger={created.id} />}
    {created ? <Card><div class="cr-done">
      <Mascot mood="happy" size={96} />
      <span class="cr-eyebrow">Path created</span>
      <h2>{created.title}</h2>
      <p class="cr-note">{created.items} items are ready. Your first lesson is waiting in Learn.</p>
      <Button onClick={() => navigate(`/learn?domain=general&pack=${encodeURIComponent(created.id)}`)}>Start learning</Button>
      <Button variant="ghost" onClick={() => { setCreated(null); setText(''); setDebounced(''); setTitle(''); setDesc(''); }}>Make another</Button>
    </div></Card> : <div class="cr-grid">
      <div class="cr-col">
        <Card><div class="cr-stack">
          <span class="cr-eyebrow">Your notes, your course</span>
          <p class="cr-note">Give each line a question and answer, or a term and definition. Headings become units; tables and full pack JSON work too. Preview every card before creating your deck.</p>
          <div class="cr-examples" role="group" aria-label="Examples">{EXAMPLES.map((e, i) => <Chip key={e.id} onClick={() => fill(i)}>{e.title}</Chip>)}</div>
          <label class="cr-field">Title<input value={title} maxLength={60} placeholder="For example: Spanish basics" onInput={e => setTitle(e.currentTarget.value)} /></label>
          <label class="cr-field">Description (optional)<input value={desc} maxLength={140} onInput={e => setDesc(e.currentTarget.value)} /></label>
          <label class={`cr-field cr-drop${drag ? ' over' : ''}`} onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={e => { e.preventDefault(); setDrag(false); const f = e.dataTransfer?.files?.[0]; if (f) readFile(f); }}>
            Notes
            <textarea rows={12} value={text} spellcheck={false} placeholder={'term - definition\nterm: definition\n\nor drop a .txt, .csv, .tsv, .md or .json file here'} onInput={e => setText(e.currentTarget.value)} />
          </label>
          <label class="cr-file"><Icon name="book" size={18} /> Choose a file<input type="file" accept=".txt,.csv,.tsv,.md,.json,text/plain,text/csv,application/json" onChange={e => { const f = e.currentTarget.files?.[0]; if (f) readFile(f); e.currentTarget.value = ''; }} /></label>
        </div></Card>
      </div>
      <div class="cr-col">
        <Card><div class="cr-stack" aria-live="polite">
          <div class="cr-row"><span class="cr-eyebrow">Live preview</span><Chip active={result.format !== 'empty'}>{FORMAT_LABEL[result.format]}</Chip></div>
          {result.error && <p class="cr-warn">{result.error}</p>}
          {!result.pack && !result.error && <Empty title="Nothing to preview yet" hint="Pick an example above or paste a few lines of your own." />}
          {result.pack && <>
            <div class="cr-counts"><div><strong>{result.itemCount}</strong><span>items</span></div><div><strong>{result.unitCount}</strong><span>units</span></div><div><strong>{result.skipped.length}</strong><span>skipped</span></div></div>
            <ol class="cr-units">{result.pack.units.map(u => <li key={u.id}><Icon name="star8" size={16} /><span>{u.title}</span><b>{u.items.length}</b></li>)}</ol>
            <div class="cr-cards">{previewItems.map(it => <div class="cr-mini" key={it.id}><strong>{it.tr}</strong><span>{it.en}</span></div>)}</div>
          </>}
          {result.warnings.map(w => <p class="cr-warn" key={w}>{w}</p>)}
          {result.skipped.length > 0 && <div>
            <button class="cr-link" onClick={() => setShowSkipped(!showSkipped)}>{showSkipped ? 'Hide' : 'Show'} {result.skipped.length} skipped {result.skipped.length === 1 ? 'line' : 'lines'}</button>
            {showSkipped && <ul class="cr-skipped">{result.skipped.slice(0, 40).map((s, i) => <li key={i}><code>{s.line ? `Line ${s.line}` : 'Item'}</code> {s.text.slice(0, 60)} <em>{s.reason}</em></li>)}</ul>}
          </div>}
          {error && <p class="cr-warn" role="alert">{error}</p>}
          <Button disabled={!canCreate} onClick={create}>Create my learning path</Button>
          {result.pack && !canCreate && <p class="cr-note">Add a title to create your path.</p>}
        </div></Card>
      </div>
    </div>}
    <section class="cr-own">
      <h2>Your own paths</h2>
      {own.length === 0 ? <p class="cr-note">Paths you make appear here.</p> : <div class="cr-list">{own.map(p => <Card key={p.id} onClick={() => navigate(`/learn?domain=general&pack=${encodeURIComponent(p.id)}`)}><div class="cr-row"><div><strong>{p.title}</strong><span class="cr-note">{p.units.length} units</span></div><Chip>{p.units.reduce((s, u) => s + u.items.length, 0)} items</Chip></div></Card>)}</div>}
    </section>
  </div></Screen>;
}
