import { useEffect, useMemo, useState } from 'preact/hooks';
import { Bloom, Mascot } from '../../art';
import { hash } from '../../core';
import { engine } from '../../engine';
import { navigate } from '../../router';
import { Button, Card, Chip, Empty, Icon, Screen } from '../../ui';
import { EXAMPLES, parseNotes, SOURCE_TITLE } from './parser';
import type { Format } from './parser';
import './create.css';

const FORMAT_LABEL: Record<Format, string> = {
  empty: 'Waiting for notes', pairs: 'Term and definition lines', table: 'CSV / TSV table', qa: 'Q: / A: pairs', markdown: 'Markdown with units', json: 'Full pack JSON',
};

export default function Create() {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [text, setText] = useState('');
  const [debounced, setDebounced] = useState('');
  const [created, setCreated] = useState<{ id: string; title: string; items: number } | null>(null);
  const [error, setError] = useState('');
  const [drag, setDrag] = useState(false);
  const [showSkipped, setShowSkipped] = useState(false);
  useEffect(() => { const t = setTimeout(() => setDebounced(text), 180); return () => clearTimeout(t); }, [text]);
  engine.changed.value;
  const result = useMemo(() => parseNotes(debounced, title, desc), [debounced, title, desc]);
  const own = engine.packs().filter(p => p.domain === 'general' && p.sources.some(s => s.title === SOURCE_TITLE));
  const previewItems = result.pack ? result.pack.units.flatMap(u => u.items).slice(0, 4) : [];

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
      const pack = result.format === 'json' ? result.pack : { ...result.pack, title: title.trim() || result.pack.title };
      engine.importPack(pack);
      setCreated({ id: pack.id, title: pack.title, items: result.itemCount });
    } catch (e) { setError(e instanceof Error ? e.message : 'The path could not be created.'); }
  }
  const canCreate = Boolean(result.pack) && !result.error && (result.format === 'json' || title.trim().length > 0);

  return <Screen title="Make your own path" seed={hash(`create:${own.length}`)}><div class="create">
    {created && <Bloom trigger={created.id} />}
    {created ? <Card><div class="cr-done">
      <Mascot mood="happy" size={96} />
      <span class="cr-eyebrow">Path created</span>
      <h2>{created.title}</h2>
      <p class="cr-note">{created.items} items are ready. Your first lesson is waiting in Learn.</p>
      <Button onClick={() => navigate('/learn')}>Open it in Learn</Button>
      <Button variant="ghost" onClick={() => { setCreated(null); setText(''); setDebounced(''); setTitle(''); setDesc(''); }}>Make another</Button>
    </div></Card> : <div class="cr-grid">
      <div class="cr-col">
        <Card><div class="cr-stack">
          <span class="cr-eyebrow">Your notes, your course</span>
          <p class="cr-note">Paste anything you want to learn. The same engine that teaches the app's own paths will schedule, quiz and review it. Nothing leaves your device.</p>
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
          <Button disabled={!canCreate} onClick={create}>Create path</Button>
          {result.pack && !canCreate && <p class="cr-note">Add a title to create your path.</p>}
        </div></Card>
      </div>
    </div>}
    <section class="cr-own">
      <h2>Your own paths</h2>
      {own.length === 0 ? <p class="cr-note">Paths you make appear here.</p> : <div class="cr-list">{own.map(p => <Card key={p.id} onClick={() => navigate('/learn')}><div class="cr-row"><div><strong>{p.title}</strong><span class="cr-note">{p.units.length} units</span></div><Chip>{p.units.reduce((s, u) => s + u.items.length, 0)} items</Chip></div></Card>)}</div>}
    </section>
  </div></Screen>;
}
