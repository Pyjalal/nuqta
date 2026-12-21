import { useEffect, useRef, useState } from 'preact/hooks';
import { engine, type Pack, type Unit } from '../../engine';
import { Screen, Button, Icon, ProgressRosette, Sheet, Empty, toast, Ar } from '../../ui';
import { navigate } from '../../router';
import { useEngine } from '../lesson/useEngine';
import { Mascot } from '../../art';
import './learning.css';

const star = '50,2 63,25 88,12 76,38 99,50 76,63 88,88 63,76 50,99 38,76 12,88 25,63 2,50 25,38 12,12 38,25';

export default function Learn() {
  const { ready, error } = useEngine();
  const query = new URLSearchParams(location.hash.split('?')[1] || '');
  const [domain, setDomain] = useState(['islam','science','general'].includes(query.get('domain') || '') ? query.get('domain')! : 'islam');
  const [selected, setSelected] = useState(query.get('pack') || '');
  const [detail, setDetail] = useState<Unit | null>(null);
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

  const file = useRef<HTMLInputElement>(null);
  const allPacks = ready ? engine.packs() : [];
  const packs = allPacks.filter(p => domain === 'islam' ? p.domain === 'islam' : domain === 'science' ? p.domain === 'science' : p.domain !== 'islam' && p.domain !== 'science');
  const pack = packs.find(p => p.id === selected) || packs[0];
  const progress = pack ? engine.progress(pack.id) : null;
  const current = pack?.units.find(u => { const s = engine.unitState(pack.id, u.id); return s.unlocked && !s.done; }) || pack?.units.find(u => engine.unitState(pack.id, u.id).unlocked);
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
  return <Screen title="Learning library" seed={engine.xp() + 137} action={<a class="atlas-shortcut" href="#/wisdom"><Icon name="star8" size={18}/> Atlas</a>}>
    <div class="nq-learn">
      <div class="nq-domain-switch" role="group" aria-label="Learning collection">{[['islam','Deen'],['science','Sciences'],['general','My decks']].map(([id,label]) => <button key={id} aria-pressed={domain === id} onClick={() => { setDomain(id); setSelected(''); setDetail(null); }}>{label}<span>{allPacks.filter(p => id === 'islam' ? p.domain === 'islam' : id === 'science' ? p.domain === 'science' : p.domain !== 'islam' && p.domain !== 'science').length}</span></button>)}</div>
      {domain === 'science' && <a class="nq-atlas-link" href="#/circuit"><Icon name="spark" size={22}/><span><strong>Circuit Workshop</strong></span><span aria-hidden="true">↗</span></a>}
      {domain === 'general' && <a class="nq-atlas-link" href="#/create"><Icon name="path" size={22}/><span><strong>Teach me anything</strong></span><span aria-hidden="true">↗</span></a>}
      {error && <Empty title="Library unavailable" hint={error} />}
      {!ready && !error && <p role="status">Opening your learning library…</p>}
      {ready && !pack && <Empty title="Make room for knowledge" hint="Import a course pack below to begin your path." />}
      {pack && progress && <div class="nq-path-layout">
        <section class="nq-course-summary">
          <div class="course-banner">
            <label for="course-picker">Choose a course</label>
            {current && pack.units[0] !== current && <button class="jump-unit" onClick={()=>{
              const node=document.querySelector<HTMLButtonElement>('.nq-vine .is-current .nq-node');
              node?.focus({preventScroll:true});
              node?.scrollIntoView({block:'center'});
            }}>Current unit ↓</button>}
            <select id="course-picker" title={pack.title} value={pack.id} onChange={e=>{setSelected(e.currentTarget.value);setDetail(null);}}>
              {packs.map(p=><option key={p.id} value={p.id}>{p.domain === 'science' ? p.title.split(':')[0] : p.title}</option>)}
            </select>
            <div class="course-progress">
              <progress value={progress.mastered} max={progress.total || 1} aria-label="Course mastery"/>
              <span>{progress.mastered} of {progress.total} mastered</span>
            </div>
          </div>
          {current && <div class="path-guide"><Mascot mood="encourage" size={88} label="Nuqta, show my next lesson" onTap={()=>setDetail(current)}/><div><strong>Next up · {current.title}</strong><br/>Tap me to preview your lesson.</div></div>}
          <details key={pack.id}>
            <summary>Course details and sources</summary>
            <h3>{pack.title}</h3>
            {pack.titleAr && <Ar>{pack.titleAr}</Ar>}
            <p>{pack.desc}</p>
            <p>{progress.seen} explored · {engine.dueCount(pack.id)} due for review</p>
            <ul>{pack.sources.map(source=><li key={source.id}>{source.url ? <a href={source.url} target="_blank" rel="noreferrer">{source.title}</a> : source.title}</li>)}</ul>
          </details>
          {engine.dueCount()>0 && <a class="nq-atlas-link" href="#/review"><Icon name="spark"/>Review ({engine.dueCount()})<span aria-hidden="true">↗</span></a>}
        </section>
      <section class="nq-vine" key={pack.id} aria-label={`${pack.title} units`}>
      {pack.units.map((u, i) => { const s = engine.unitState(pack.id, u.id); const active = current?.id === u.id; return <article class={`nq-unit ${i % 2 ? 'right' : 'left'} ${active ? 'is-current' : ''} ${!s.unlocked ? 'is-locked' : ''}`} key={u.id}>
        {i < pack.units.length-1 && <svg class="unit-bridge" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0 V20 C0 82 200 18 200 80 V100"/>
          <path d="M90 48 100 40 110 52 100 60Z"/>
        </svg>}
        <button class="nq-node" onClick={() => setDetail(u)} aria-label={`${u.title}, ${s.done ? 'mastered' : s.unlocked ? 'available' : 'locked'}`}><svg viewBox="0 0 100 100" aria-hidden="true"><polygon points={star} /><polygon class="nq-inner-star" points={star} transform="translate(12 12) scale(.76)" /></svg><span>{s.done ? <ProgressRosette value={s.mastery} size={47} /> : <Icon name={s.unlocked ? 'book' : 'lock'} size={25} />}</span></button><div class="nq-unit-label"><span class="nq-eyebrow">Unit {i + 1}{active && !s.done && ' · Next'}</span><h3>{u.title}</h3>{active ? <Button variant="gold" onClick={() => navigate(`/lesson/${pack.id}/${u.id}`)}>{s.done ? 'Revisit' : s.mastery > 0 ? 'Continue' : 'Start'} <Icon name="play" size={15} /></Button> : <button class="nq-text-button" onClick={() => setDetail(u)}>{s.done ? 'Revisit unit' : s.unlocked ? 'View unit' : 'View prerequisites'}</button>}</div></article>; })}</section></div>}
      <input type="file" ref={file} accept=".json,application/json" class="nq-sr-only" onChange={importFile} /><button class="nq-import" onClick={() => file.current?.click()}><Icon name="book" size={18} /> Import pack (JSON)</button>
      <Sheet open={!!detail} onClose={() => setDetail(null)}>{detail && pack && <div class="nq-unit-sheet"><span class="nq-eyebrow">Inside this unit</span><h2>{detail.title}</h2><p>{detail.items.length} learning items · Short, focused sessions</p>{!engine.unitState(pack.id, detail.id).unlocked && <p class="nq-notice">Build 80% mastery in {detail.requires.map(id => pack.units.find(u => u.id === id)?.title || id).join(', ')} to unlock this unit.</p>}{engine.unitState(pack.id, detail.id).unlocked && <Button variant="primary" onClick={() => navigate(`/lesson/${pack.id}/${detail.id}`)}>Start this unit</Button>}<ul class="nq-item-list">{detail.items.map(item => <li key={item.id}>{item.ar && <Ar>{item.ar}</Ar>}<strong>{item.en}</strong>{item.tr && <span>{item.tr}</span>}{item.note && <p>{item.note}</p>}<small>{pack.sources.find(s => s.id === item.src)?.title || item.src}{item.reviewed === false ? pack.domain === 'islam' ? ' · Awaiting scholar review' : ' · Not independently reviewed' : ''}</small></li>)}</ul><h3>Sources</h3>{pack.sources.map(s => <p key={s.id}>{s.url ? <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a> : s.title}</p>)}</div>}</Sheet>
    </div>
  </Screen>;
}

function isPack(v: unknown): v is Pack {
  if (!v || typeof v !== 'object') return false;
  const p = v as Record<string, unknown>;
  return typeof p.id === 'string' && /^[a-zA-Z0-9_-]+$/.test(p.id) && typeof p.title === 'string' && typeof p.desc === 'string' && Array.isArray(p.sources) && p.sources.every(s => s && typeof s.id === 'string' && typeof s.title === 'string') && Array.isArray(p.units) && p.units.length > 0 && p.units.every(u => u && typeof u.id === 'string' && typeof u.title === 'string' && Array.isArray(u.requires) && u.requires.every((id: unknown) => typeof id === 'string') && Array.isArray(u.items) && u.items.length > 0 && u.items.every((item: Record<string, unknown>) => item && typeof item.id === 'string' && typeof item.kind === 'string' && typeof item.en === 'string'));
}
