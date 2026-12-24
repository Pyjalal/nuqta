import { useEffect, useRef, useState } from 'preact/hooks';
import { engine, type Pack, type Unit } from '../../engine';
import { Screen, Button, Icon, ProgressRosette, Sheet, Empty, toast, Ar, Verses, prefetch, useAfterPaint, useMedia } from '../../ui';
import { navigate } from '../../router';
import { Mascot } from '../../art';
import { Book } from '../wisdom/Book';
import { findCourses } from './find';
import './learning.css';

const star = '50,2 63,25 88,12 76,38 99,50 76,63 88,88 63,76 50,99 38,76 12,88 25,63 2,50 25,38 12,12 38,25';

const collection = (p: Pack) => p.domain === 'islam' || p.domain === 'science' ? p.domain : 'general';
const collections = [['islam', 'Deen'], ['science', 'Sciences'], ['general', 'My decks']] as const;

export default function Learn() {
  const { ready, error } = engine.useStatus();
  const query = new URLSearchParams(location.hash.split('?')[1] || '');
  const [domain, setDomain] = useState(['islam','science','general'].includes(query.get('domain') || '') ? query.get('domain')! : 'islam');
  const [selected, setSelected] = useState(query.get('pack') || '');
  const [opened, setDetail] = useState<Unit | null>(null);
  const [find, setFind] = useState('');
  const [browsing, setBrowsing] = useState(false);
  useEffect(() => {
    const sync = () => {
      if (location.hash.split('?')[0] !== '#/learn') return;
      const q = new URLSearchParams(location.hash.split('?')[1] || '');
      const d = q.get('domain') || 'islam';
      setDomain(['islam','science','general'].includes(d) ? d : 'islam');
      setSelected(q.get('pack') || ''); setDetail(null);
    };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  // The index stands beside the course on a wide screen and opens in a sheet on a narrow one.
  const wide = useMedia('(min-width:900px)'), painted = useAfterPaint();
  useEffect(() => prefetch('/lesson'), []);
  const file = useRef<HTMLInputElement>(null);
  const allPacks = ready ? engine.packs() : [];
  const packs = allPacks.filter(p => collection(p) === domain);
  const listed = packs.find(p => p.id === selected) || packs[0];
  const pack = listed && engine.pack(listed.id);
  const detail = opened && pack?.units.find(u => u.id === opened.id);
  const progress = pack ? engine.progress(pack.id) : null;
  const states = new Map(pack?.units.map(u => [u.id, engine.unitState(pack.id, u.id)]));
  const stateOf = (u: Unit) => states.get(u.id)!;
  const current = pack?.units.find(u => stateOf(u).unlocked && !stateOf(u).done) || pack?.units.find(u => stateOf(u).unlocked);
  const due = ready ? engine.dueCount() : 0;
  async function importFile(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const picked = input.files?.[0];
    if (!picked) return;
    try {
      if (picked.size > 2_000_000) throw new Error('Please choose a pack smaller than 2 MB.');
      const value: unknown = JSON.parse(await picked.text());
      if (!isPack(value)) throw new Error('This file needs a pack id, title, sources and units with learning items.');
      engine.importPack(value); setDomain(value.domain === 'islam' || value.domain === 'science' ? value.domain : 'general'); setSelected(value.id); toast('Your learning pack is ready.');
    } catch (e) { toast(e instanceof Error ? e.message : 'This pack could not be imported.'); }
    input.value = '';
  }
  const needle = find.trim();
  const matches = needle ? findCourses(allPacks, needle) : packs;
  const tracks = [...new Set(matches.map(p => p.track || ''))].sort((x, y) => Number(!!x) - Number(!!y));
  const choose = (p: Pack) => { setDomain(collection(p)); setSelected(p.id); setDetail(null); setBrowsing(false); setFind(''); window.scrollTo({ top: 0 }); };
  const index = () => <div class="course-index">
    <label class="course-find"><Icon name="search" size={20} /><input type="search" value={find} placeholder={`Search ${allPacks.length} courses`} aria-label="Search courses" onInput={e => setFind(e.currentTarget.value)} /></label>
    {!needle && <div class="tabs" role="group" aria-label="Learning collection">{collections.map(([id, label]) => <button key={id} class={`tab ${domain === id ? 'active' : ''}`} aria-pressed={domain === id} onClick={() => { setDomain(id); setSelected(''); setDetail(null); }}>{label}</button>)}</div>}
    {tracks.map(track => <section key={track}>
      <h3>{track || (domain === 'general' && !needle ? 'Yours' : 'Foundations')}</h3>
      <ul>{matches.filter(p => (p.track || '') === track).map(p => { const known = engine.progress(p.id); return <li key={p.id}>
        <button aria-current={pack?.id === p.id ? 'true' : undefined} onClick={() => choose(p)}>
          <span>{p.title}</span><small>{known.seen ? `${known.mastered}/${known.total}` : `${p.units.length} units`}</small>
          {known.mastered > 0 && <i style={{ width: `${100 * known.mastered / known.total}%` }} />}
        </button></li>; })}</ul>
    </section>)}
    {needle && !matches.length && <p class="muted">No course matches “{find}”.</p>}
    {domain === 'general' && !needle && <a class="nq-atlas-link" href="#/create"><Icon name="path" size={22} /><span><strong>Teach me anything</strong><small>Turn your own notes into a course</small></span></a>}
    <button class="nq-import" onClick={() => file.current?.click()}><Icon name="book" size={18} /> Import a course file</button>
  </div>;
  return <Screen title="Learn" seed={engine.xp() + 137}>
    <div class="nq-learn">
      {error && <Empty title="Library unavailable" hint={error} />}
      {!ready && !error && <p role="status">Opening your learning library…</p>}
      <input type="file" ref={file} accept=".json,application/json" class="nq-sr-only" tabIndex={-1} aria-label="Course file" onChange={importFile} />
      {ready && <div class="nq-path-layout">
        {wide && <aside class="course-aside">{painted && index()}</aside>}
        <div class="course-main">
        <button class="course-browse" onClick={() => setBrowsing(true)}><Icon name="search" size={20} /><span>Browse all {allPacks.length} courses</span></button>
        {!pack && <Empty title="No decks of your own yet" hint="Make one from your notes, or import a course file." />}
        {pack && progress && <>
        <section class="course-banner">
          <Book id={pack.id} ar={pack.titleAr} done={progress.total ? progress.mastered / progress.total : 0} tone={allPacks.findIndex(p => p.id === pack.id) * 3} />
          <div>
            <h2>{pack.title}</h2>
            <p>{pack.desc}</p>
            <div class="course-progress">
              <progress value={progress.mastered} max={progress.total || 1} aria-label="Course mastery" />
              <span>{progress.mastered} of {progress.total} mastered</span>
            </div>
          </div>
        </section>
        {current && <div class="path-guide"><Mascot mood="encourage" size={64} label="Nuqta, show my next lesson" onTap={() => setDetail(current)} />
          <div><small>Next</small><strong>{current.title}</strong></div>
          <Button variant="gold" onClick={() => navigate(`/lesson/${pack.id}/${current.id}`)}>{stateOf(current).done ? 'Revisit' : stateOf(current).mastery > 0 ? 'Continue' : 'Start'} <Icon name="play" size={15} /></Button></div>}
        {pack.id === 'circuits' && <a class="nq-atlas-link" href="#/circuit"><Icon name="spark" size={22} /><span><strong>Circuit Workshop</strong><small>Build what this course describes</small></span></a>}
        {due > 0 && <a class="nq-atlas-link" href="#/review"><Icon name="spark" /><span><strong>{due} ready to review</strong><small>Before they fade</small></span></a>}
      <section class="nq-vine" key={pack.id} aria-label={`${pack.title} units`}>
      {pack.units.map((u, i) => { const s = stateOf(u); const active = current?.id === u.id; return <article class={`nq-unit ${i % 2 ? 'right' : 'left'} ${active ? 'is-current' : ''} ${!s.unlocked ? 'is-locked' : ''}`} key={u.id}>
        {i < pack.units.length-1 && <svg class="unit-bridge" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0 V20 C0 82 200 18 200 80 V100"/>
          <path d="M90 48 100 40 110 52 100 60Z"/>
        </svg>}
        <button class="nq-node" onClick={() => setDetail(u)} aria-label={`${u.title}, ${s.done ? 'mastered' : s.unlocked ? 'available' : 'locked'}`}><svg viewBox="0 0 100 100" aria-hidden="true"><polygon points={star} /><polygon class="nq-inner-star" points={star} transform="translate(12 12) scale(.76)" /></svg><span>{s.done ? <ProgressRosette value={s.mastery} size={47} /> : <Icon name={s.unlocked ? 'book' : 'lock'} size={25} />}</span></button><button class="nq-unit-label" tabIndex={-1} onClick={() => setDetail(u)}><strong>{u.title}</strong><small>{active && !s.done ? 'Next · ' : ''}{u.items.length} items{s.done ? ' · known' : s.unlocked ? '' : ' · locked'}</small></button></article>; })}</section>
        <details class="course-details" key={`about-${pack.id}`}>
          <summary>About this course and its sources</summary>
          <p>{progress.seen} explored · {engine.dueCount(pack.id)} due for review</p>
          <ul>{pack.sources.map(source => <li key={source.id}>{source.url ? <a href={source.url} target="_blank" rel="noreferrer">{source.title}</a> : source.title}</li>)}</ul>
        </details></>}
        </div>
      </div>}
      <Sheet open={browsing} onClose={() => setBrowsing(false)}><h2 class="course-sheet-title">Courses</h2>{browsing && index()}</Sheet>
      <Sheet open={!!detail} onClose={() => setDetail(null)}>{detail && pack && <div class="nq-unit-sheet"><h2>{detail.title}</h2><p>{detail.items.length} learning items · Short, focused sessions</p>{!stateOf(detail).unlocked && <p class="nq-notice">Build 80% mastery in {detail.requires.map(id => pack.units.find(u => u.id === id)?.title || id).join(', ')} to unlock this unit.</p>}{stateOf(detail).unlocked && <Button variant="primary" onClick={() => navigate(`/lesson/${pack.id}/${detail.id}`)}>Start this unit</Button>}{engine.isLoaded(pack.id) ? <ul class="nq-item-list">{detail.items.map(item => <li key={item.id}>{item.ar && <Ar>{item.ar}</Ar>}<strong>{item.en}</strong>{item.tr && <span>{item.tr}</span>}{item.note && <p><Verses text={item.note}/></p>}<small>{pack.sources.find(s => s.id === item.src)?.title || item.src}{item.reviewed === false ? pack.domain === 'islam' ? ' · Awaiting scholar review' : ' · Not independently reviewed' : ''}</small></li>)}</ul> : <p role="status">Opening the items…</p>}<h3>Sources</h3>{pack.sources.map(s => <p key={s.id}>{s.url ? <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a> : s.title}</p>)}</div>}</Sheet>
    </div>
  </Screen>;
}

function isPack(v: unknown): v is Pack {
  if (!v || typeof v !== 'object') return false;
  const p = v as Record<string, unknown>;
  return typeof p.id === 'string' && /^[a-zA-Z0-9_-]+$/.test(p.id) && typeof p.title === 'string' && typeof p.desc === 'string' && Array.isArray(p.sources) && p.sources.every(s => s && typeof s.id === 'string' && typeof s.title === 'string') && Array.isArray(p.units) && p.units.length > 0 && p.units.every(u => u && typeof u.id === 'string' && typeof u.title === 'string' && Array.isArray(u.requires) && u.requires.every((id: unknown) => typeof id === 'string') && Array.isArray(u.items) && u.items.length > 0 && u.items.every((item: Record<string, unknown>) => item && typeof item.id === 'string' && typeof item.kind === 'string' && typeof item.en === 'string'));
}
