import { useEffect, useRef, useState } from 'preact/hooks';
import { engine, type Pack, type Unit } from '../../engine';
import { Screen, Button, Card, Icon, ProgressRosette, Sheet, Empty, toast, Ar } from '../../ui';
import { Mascot } from '../../art';
import { navigate } from '../../router';
import { useEngine } from '../lesson/useEngine';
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
  return <Screen title="The learning library" seed={engine.xp() + 137} action={<button class="nq-icon-button" aria-label="Import pack JSON" onClick={() => file.current?.click()}><Icon name="more" /></button>}>
    <div class="nq-learn">
      <header class="nq-intro"><div><span class="nq-eyebrow">The House of Wisdom</span><h2>A wider world of knowledge.</h2><p>Choose a discipline. Follow a path. Keep what you learn.</p></div><Mascot mood="idle" size={86} /></header>
      <a class="nq-atlas-link" href="#/wisdom"><Icon name="star8" size={22}/><span>Explore the subject atlas</span><span aria-hidden="true">↗</span></a>
      <div class="nq-domain-switch" role="group" aria-label="Learning collection">{[['islam','Deen'],['science','Sciences'],['general','My decks']].map(([id,label]) => <button key={id} aria-pressed={domain === id} onClick={() => { setDomain(id); setSelected(''); setDetail(null); }}>{label}<span>{allPacks.filter(p => id === 'islam' ? p.domain === 'islam' : id === 'science' ? p.domain === 'science' : p.domain !== 'islam' && p.domain !== 'science').length}</span></button>)}</div>
      {domain === 'science' && <a class="nq-atlas-link" href="#/circuit"><Icon name="spark" size={22}/><span><strong>Circuit Workshop</strong><small>Four experiments. A live electronics bench.</small></span><span aria-hidden="true">↗</span></a>}
      {domain === 'general' && <a class="nq-atlas-link" href="#/create"><Icon name="path" size={22}/><span><strong>Teach me anything</strong><small>Turn your own notes into a learning path.</small></span><span aria-hidden="true">↗</span></a>}
      {error && <Empty title="Library unavailable" hint={error} />}
      {!ready && !error && <p role="status">Opening your learning library…</p>}
      {ready && !pack && <Empty title="Make room for knowledge" hint="Import a course pack below to begin your path." />}
      <div class="nq-pack-rail" aria-label="Course packs">{packs.map(p => { const s = engine.progress(p.id); return <button class={`nq-pack ${pack?.id === p.id ? 'is-selected' : ''}`} onClick={() => { setSelected(p.id); setDetail(null); }} aria-pressed={pack?.id === p.id} key={p.id}><span class="nq-pack-symbol"><Icon name="book" size={22} /></span><strong>{p.title}</strong>{p.titleAr && <Ar>{p.titleAr}</Ar>}<span>{s.mastered} / {s.total} mastered</span><span class="nq-pack-rule" /></button>; })}</div>
      {pack && progress && <div class="nq-path-layout"><section class="nq-course-summary"><Card><div class="nq-summary-row"><div><span class="nq-eyebrow">Your chosen path</span><h2>{pack.title}</h2></div><ProgressRosette value={progress.total ? progress.mastered / progress.total : 0} size={76} label={`${progress.total ? Math.round(progress.mastered / progress.total * 100) : 0}% mastered`} /></div><p>{pack.desc}</p><div class="nq-stats-line"><span><b>{progress.seen}</b> explored</span><span><b>{progress.mastered}</b> mastered</span><span><b>{engine.dueCount(pack.id)}</b> due for review</span></div>{current && <Button variant="primary" onClick={() => navigate(`/lesson/${pack.id}/${current.id}`)}>Continue · {current.title}</Button>}</Card><div class="nq-review-callout"><Icon name="spark" /><div><strong>Keep what you learn</strong><p>{engine.dueCount() ? `${engine.dueCount()} items are ready to revisit.` : 'Your review queue is up to date.'}</p></div><button class="nq-text-button" onClick={() => navigate('/review')}>Review</button></div></section>
      <section class="nq-vine" aria-label={`${pack.title} units`}><svg class="nq-vine-line" viewBox={`0 0 360 ${pack.units.length * 170 + 50}`} preserveAspectRatio="none" aria-hidden="true"><path d={`M180 0 ${pack.units.map((_, i) => `C${i % 2 ? 295 : 65} ${i * 170 + 40},${i % 2 ? 295 : 65} ${i * 170 + 130},180 ${(i + 1) * 170}`).join(' ')}`} />{pack.units.map((_, i) => <path class="nq-leaf" d={`M180 ${i * 170 + 45} q${i % 2 ? -40 : 40} -35 ${i % 2 ? -55 : 55} -15 q10 35 ${i % 2 ? 55 : -55} 15`} />)}</svg>
      {pack.units.map((u, i) => { const s = engine.unitState(pack.id, u.id); const active = current?.id === u.id; return <article class={`nq-unit ${i % 2 ? 'right' : 'left'} ${active ? 'is-current' : ''} ${!s.unlocked ? 'is-locked' : ''}`} key={u.id}><button class="nq-node" onClick={() => setDetail(u)} aria-label={`${u.title}, ${s.done ? 'mastered' : s.unlocked ? 'available' : 'locked'}`}><svg viewBox="0 0 100 100" aria-hidden="true"><polygon points={star} /><polygon class="nq-inner-star" points={star} transform="translate(12 12) scale(.76)" /></svg><span>{s.done ? <ProgressRosette value={s.mastery} size={47} /> : <Icon name={s.unlocked ? 'book' : 'lock'} size={25} />}</span></button><div class="nq-unit-label"><span class="nq-eyebrow">Unit {i + 1}</span><h3>{u.title}</h3>{active ? <Button variant="gold" onClick={() => navigate(`/lesson/${pack.id}/${u.id}`)}>Start <Icon name="play" size={15} /></Button> : <button class="nq-text-button" onClick={() => setDetail(u)}>{s.done ? 'Revisit unit' : s.unlocked ? 'View unit' : 'View prerequisites'}</button>}</div></article>; })}</section></div>}
      <input type="file" ref={file} accept=".json,application/json" class="nq-sr-only" onChange={importFile} /><button class="nq-import" onClick={() => file.current?.click()}><Icon name="book" size={18} /> Import pack (JSON)</button>
      <Sheet open={!!detail} onClose={() => setDetail(null)}>{detail && pack && <div class="nq-unit-sheet"><span class="nq-eyebrow">Inside this unit</span><h2>{detail.title}</h2><p>{detail.items.length} learning items · Short, focused sessions</p>{!engine.unitState(pack.id, detail.id).unlocked && <p class="nq-notice">Build 80% mastery in {detail.requires.map(id => pack.units.find(u => u.id === id)?.title || id).join(', ')} to unlock this unit.</p>}<ul class="nq-item-list">{detail.items.map(item => <li key={item.id}>{item.ar && <Ar>{item.ar}</Ar>}<strong>{item.en}</strong>{item.tr && <span>{item.tr}</span>}{item.note && <p>{item.note}</p>}<small>{pack.sources.find(s => s.id === item.src)?.title || item.src}{item.reviewed === false ? pack.domain === 'islam' ? ' · Awaiting scholar review' : ' · Not independently reviewed' : ''}</small></li>)}</ul><h3>Sources</h3>{pack.sources.map(s => <p key={s.id}>{s.url ? <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a> : s.title}</p>)}{engine.unitState(pack.id, detail.id).unlocked && <Button variant="primary" onClick={() => navigate(`/lesson/${pack.id}/${detail.id}`)}>Start this unit</Button>}</div>}</Sheet>
    </div>
  </Screen>;
}

function isPack(v: unknown): v is Pack {
  if (!v || typeof v !== 'object') return false;
  const p = v as Record<string, unknown>;
  return typeof p.id === 'string' && /^[a-zA-Z0-9_-]+$/.test(p.id) && typeof p.title === 'string' && typeof p.desc === 'string' && Array.isArray(p.sources) && p.sources.every(s => s && typeof s.id === 'string' && typeof s.title === 'string') && Array.isArray(p.units) && p.units.length > 0 && p.units.every(u => u && typeof u.id === 'string' && typeof u.title === 'string' && Array.isArray(u.requires) && u.requires.every((id: unknown) => typeof id === 'string') && Array.isArray(u.items) && u.items.length > 0 && u.items.every((item: Record<string, unknown>) => item && typeof item.id === 'string' && typeof item.kind === 'string' && typeof item.en === 'string'));
}
