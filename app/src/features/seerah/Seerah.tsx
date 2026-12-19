import { useEffect, useState } from 'preact/hooks';
import { engine, type Pack, type Unit, type Item, type Exercise } from '../../engine';
import { Screen, Icon, ProgressRosette } from '../../ui';
import JourneyMap, { type ChapterPlace } from './map';
import '../quran/quran.css';
import './seerah.css';

type PlaceMeta = { lat?: number; lon?: number; place?: string; year?: string | number };
function chapterMeta(unit: Unit): PlaceMeta {
  const unitMeta = (unit as Unit & { meta?: PlaceMeta }).meta;
  const itemMeta = (unit.items.find(item => item.kind === 'story') as (Item & { meta?: PlaceMeta }) | undefined)?.meta;
  return { ...unitMeta, ...itemMeta };
}
type Challenge = { exercise: Exercise; prompt: string; choices: string[]; answer: number; explain?: string; source?: string; lastForItem: boolean };
function challengesFor(exercises: Exercise[], pack: Pack): Challenge[] {
  return exercises.flatMap(exercise => {
    const item = pack.units.flatMap(u => u.items).find(i => i.id === exercise.itemId);
    if (item?.questions?.length) return item.questions.map((question, index) => ({ exercise, prompt: question.q, choices: question.choices, answer: question.answer, explain: question.explain, source: item.src, lastForItem: index === item.questions!.length - 1 }));
    return exercise.choices && typeof exercise.answer === 'number' ? [{ exercise, prompt: exercise.prompt, choices: exercise.choices, answer: exercise.answer, explain: exercise.explain, source: exercise.src, lastForItem: true }] : [];
  });
}
export default function Seerah() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [unitId, setUnitId] = useState<string>();
  const [phase, setPhase] = useState<'story'|'challenge'|'complete'>('story');
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number>();
  const [itemMissed, setItemMissed] = useState(false);
  const [started, setStarted] = useState(Date.now());
  const [points, setPoints] = useState(0);
  const [result, setResult] = useState<{xp:number;streak:number}>();
  engine.changed.value;
  useEffect(() => { let active = true; engine.ready().then(() => { if (active) setReady(true); }).catch(() => { if (active) setError('The journey could not be loaded. Reload to try again.'); }); return () => { active = false; }; }, []);
  const pack = engine.pack('seerah');
  const unit = pack?.units.find(u => u.id === unitId);
  const chapters: ChapterPlace[] = pack?.units.map(u => ({ id:u.id, title:u.title, ...chapterMeta(u), ...engine.unitState('seerah',u.id) })) || [];
  const completed = chapters.filter(c => c.done).length;
  const current = challenges[index];
  function open(id: string) {
    if (!engine.unitState('seerah',id).unlocked) return;
    setUnitId(id); setPhase('story'); setChallenges([]); setIndex(0); setChoice(undefined); setItemMissed(false); setPoints(0); setResult(undefined); setError('');
    window.scrollTo({ top:0, behavior:'smooth' });
  }
  function begin() {
    if (!unit || !pack) return;
    const exercises = engine.session('seerah',unit.id,Math.min(40,Math.max(8,unit.items.length)));
    const next = challengesFor(exercises,pack);
    if (!next.length) { setError('No challenge is available right now. Return to the map and try this chapter again.'); return; }
    setChallenges(next); setIndex(0); setChoice(undefined); setItemMissed(false); setStarted(Date.now()); setPhase('challenge');
  }
  function answer(selected: number) {
    if (!current || choice !== undefined) return;
    setChoice(selected);
    if (selected !== current.answer) setItemMissed(true);
  }
  function next() {
    if (!current || choice === undefined) return;
    let queue = challenges;
    const missed = itemMissed || choice !== current.answer;
    if (current.lastForItem) {
      const response = engine.answer(current.exercise,!missed,Date.now() - started);
      setPoints(p => p + response.xp);
      if (response.requeue) {
        const retry = challenges.filter(q => q.exercise.id === current.exercise.id).filter((q,i,all) => all.findIndex(other => other.prompt === q.prompt) === i);
        queue = [...challenges,...retry]; setChallenges(queue);
      }
      setItemMissed(false); setStarted(Date.now());
    }
    if (index + 1 >= queue.length) { const finished = engine.finishSession(); setResult(finished); setPhase('complete'); }
    else { setIndex(index + 1); setChoice(undefined); }
  }
  const source = (id?:string) => pack?.sources.find(s => s.id === id);
  return <Screen title="Seerah quest" seed={4100 + completed * 13 + (unitId?.length || 0)}>
    <div class="nq-seerah">
      {error && <p class="nq-coach-error" role="alert">{error}</p>}
      {!ready ? <p class="nq-empty" role="status">Unfolding the journey…</p> : !pack ? <p class="nq-empty">The Seerah course pack is unavailable. Reload Nuqta to reopen the bundled learning library.</p> : !unit ? <>
        <header class="nq-seerah-intro"><div><span class="nq-eyebrow">PLACES · PATIENCE · PURPOSE</span><h2>Walk through a history<br />that still guides us.</h2><p>Follow the life and mission of Prophet Muhammad ﷺ through the places of the Hijaz. Read each chapter, reflect, then answer its challenges.</p></div><ProgressRosette value={chapters.length ? completed/chapters.length : 0} size={100} label={`${completed}/${chapters.length}`} /></header>
        <JourneyMap chapters={chapters} onOpen={open} />
        <div class="nq-timeline-heading"><h3>The chapters</h3><span>{completed} of {chapters.length} complete</span></div>
        <ol class="nq-timeline">{pack.units.map((chapter,i) => {
          const state = engine.unitState('seerah',chapter.id), meta = chapterMeta(chapter);
          return <li class={state.done ? 'is-done' : state.unlocked ? 'is-current' : 'is-locked'} key={chapter.id}><div class="nq-timeline-node"><Icon name={state.done ? 'check' : state.unlocked ? 'star8' : 'lock'} size={20} /></div><button class="nq-chapter-card nq-frame" disabled={!state.unlocked} onClick={() => open(chapter.id)}><div class="nq-chapter-date"><span class="nq-eyebrow">CHAPTER {String(i+1).padStart(2,'0')}</span><span>{meta.year}</span></div><h3>{chapter.title}</h3><p><Icon name="map" size={14} />{meta.place || 'Hijaz'}<span>·</span>{state.done ? 'Completed · revisit' : state.unlocked ? 'Read & reflect' : 'Complete the previous chapter'}</p></button></li>;
        })}</ol>
        <p class="nq-source">Stories are presented through places and text, without depictions of people. Source references accompany every chapter. Bundled learning content has not yet been reviewed by a scholar.</p>
      </> : <>
        <button class="nq-back" onClick={() => { setUnitId(undefined); setError(''); }}><Icon name="back" /> Journey map</button>
        <header class="nq-story-header nq-frame"><span class="nq-eyebrow">{chapterMeta(unit).year} · {chapterMeta(unit).place || 'HIJAZ'}</span><h2>{unit.title}</h2><div class="nq-story-ornament" aria-hidden="true"><span /><Icon name="star8" size={24} /><span /></div></header>
        {phase === 'story' && <div class="nq-story-content">{unit.items.map(item => <article key={item.id}><h3>{item.en}</h3>{item.body?.map((paragraph,i) => <p key={i}>{paragraph}</p>)}{item.note && <p class="nq-story-note">{item.note}</p>}<p class="nq-source">Source: {source(item.src) ? <a href={source(item.src)!.url} target="_blank" rel="noreferrer">{source(item.src)!.title}</a> : item.src}. {item.reviewed ? 'Reviewed content.' : 'Not yet reviewed by a scholar.'}</p></article>)}<button class="nq-primary" onClick={begin}>Begin the chapter challenge <Icon name="path" size={20} /></button></div>}

      {phase === 'challenge' && current && <section class="nq-challenge nq-frame" aria-live="polite">
        <span class="nq-eyebrow">QUESTION {index + 1} OF {challenges.length}</span>
        <h3>{current.prompt}</h3>
        <div class="nq-choices">{current.choices.map((c, i) => <button key={i} class={'nq-choice' + (choice !== undefined ? (i === current.answer ? ' is-right' : i === choice ? ' is-wrong' : '') : '')} disabled={choice !== undefined} onClick={() => answer(i)}>{c}</button>)}</div>
        {choice !== undefined && <div class="nq-feedback"><p>{choice === current.answer ? 'Correct.' : 'Not quite.'} {current.explain}</p>{current.source && <p class="nq-source">Source: {source(current.source)?.title || current.source}</p>}<button class="nq-primary" onClick={next}>{index + 1 >= challenges.length ? 'Finish chapter' : 'Continue'} <Icon name="path" size={20} /></button></div>}
      </section>}
      {phase === 'complete' && <section class="nq-challenge nq-frame">
        <span class="nq-eyebrow">CHAPTER COMPLETE</span>
        <h3>{unit.title}</h3>
        <p>You earned {result?.xp ?? points} XP. Your streak is {result?.streak ?? 0} {(result?.streak ?? 0) === 1 ? 'day' : 'days'}.{engine.unitState('seerah', unit.id).done ? ' The next chapter is unlocked.' : ' Reach 80% mastery to unlock the next chapter.'}</p>
        <button class="nq-primary" onClick={() => { setUnitId(undefined); setPhase('story'); }}>Back to the journey map</button>
      </section>}
      </>}
    </div>
  </Screen>;
}
