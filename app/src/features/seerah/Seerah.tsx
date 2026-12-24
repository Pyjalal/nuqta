import { stableHash, turnChoices } from '../../engine/pure';
import { useRef, useState } from 'preact/hooks';
import { engine, type Pack, type Unit, type Item, type Exercise } from '../../engine';
import { Screen, Icon } from '../../ui';
import { Finale, type Beat } from '../../art/Finale';
import { finishBeats } from '../lesson/beats';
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
    if (item?.questions?.length) return item.questions.map((question, index) => ({ exercise, prompt: question.q, ...turnChoices(question, stableHash(exercise.id + index)), explain: question.explain, source: item.src, lastForItem: index === item.questions!.length - 1 }));
    return exercise.choices && typeof exercise.answer === 'number' ? [{ exercise, prompt: exercise.prompt, choices: exercise.choices, answer: exercise.answer, explain: exercise.explain, source: exercise.src, lastForItem: true }] : [];
  });
}
export default function Seerah() {
  const [error, setError] = useState(engine.loaded ? '' : 'The journey could not be loaded. Reload to try again.');
  const [unitId, setUnitId] = useState<string>();
  const [phase, setPhase] = useState<'story'|'challenge'|'complete'>('story');
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number>();
  const [itemMissed, setItemMissed] = useState(false);
  const [started, setStarted] = useState(Date.now());
  const [points, setPoints] = useState(0);
  const [result, setResult] = useState<{xp:number;streak:number}>();
  const [beats, setBeats] = useState<Beat[]>([]);
  const before = useRef({ start: 0, asked: 0, learned: false, done: false });
  const slips = useRef(new Set<string>());
  engine.changed.value;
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
    before.current = { start: Date.now(), asked: next.length, learned: engine.streak().todayDone, done: engine.unitState('seerah', unit.id).done }; slips.current.clear();
    setChallenges(next); setIndex(0); setChoice(undefined); setItemMissed(false); setStarted(Date.now()); setPhase('challenge');
  }
  function answer(selected: number) {
    if (!current || choice !== undefined) return;
    setChoice(selected);
    if (selected !== current.answer) { setItemMissed(true); slips.current.add(current.prompt); }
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
    if (index + 1 >= queue.length) {
      const finished = engine.finishSession(), was = before.current, opened = !was.done && engine.unitState('seerah', unit!.id).done;
      setBeats(finishBeats({ ...finished, course: unit!.title, asked: was.asked, missed: slips.current.size, seconds: Math.round((Date.now() - was.start) / 1000), firstToday: !was.learned && engine.streak().todayDone, level: engine.level().n,
        unit: opened ? unit!.title : undefined, next: opened ? pack!.units[pack!.units.indexOf(unit!) + 1]?.title : undefined }));
      setResult(finished); setPhase('complete');
    }
    else { setIndex(index + 1); setChoice(undefined); }
  }
  const source = (id?:string) => pack?.sources.find(s => s.id === id);
  return <Screen title="Seerah quest" seed={4100 + completed * 13 + (unitId?.length || 0)}>
    <div class="nq-seerah">
      {error && <p class="nq-coach-error" role="alert">{error}</p>}
      {!pack ? <p class="nq-empty">The Seerah course pack is unavailable. Reload Nuqta to reopen the bundled learning library.</p> : !unit ? <>
        <header class="nq-seerah-intro"><h2>A life, place by place</h2><p>Follow the life and mission of Prophet Muhammad ﷺ through the places of the Hijaz. Read each chapter, reflect, then answer its questions.</p></header>
        <div class="nq-seerah-journey"><JourneyMap chapters={chapters} onOpen={open} />
        <section><div class="nq-timeline-heading"><h2>Chapters</h2><span>{completed} of {chapters.length} complete</span></div>
        <ol class="nq-timeline">{chapters.map((chapter,i) => <li class={chapter.done ? 'is-done' : chapter.unlocked ? 'is-current' : 'is-locked'} key={chapter.id}><button class="nq-seerah-row" disabled={!chapter.unlocked} onClick={() => open(chapter.id)} aria-label={`Chapter ${i+1}: ${chapter.title}. ${chapter.done ? 'Completed' : chapter.unlocked ? 'Available' : 'Locked until the previous chapter is complete'}`}><i>{chapter.done ? <Icon name="check" size={20} /> : i+1}</i><span><strong>{chapter.title}</strong><small>{chapter.year ? `${chapter.year} CE · ` : ''}{chapter.place || 'Hijaz'}</small></span><Icon name={chapter.unlocked ? 'arrow' : 'lock'} size={18} /></button></li>)}</ol></section></div>
        <p class="nq-source">Stories are presented through places and text, without depictions of people. Source references accompany every chapter. Bundled learning content has not yet been reviewed by a scholar.</p>
      </> : <div class="nq-seerah-read">
        <button class="nq-back" onClick={() => { setUnitId(undefined); setError(''); }}><Icon name="back" /> Journey map</button>
        <header class="nq-seerah-title"><span class="nq-eyebrow">{chapterMeta(unit).year ? `${chapterMeta(unit).year} CE · ` : ''}{chapterMeta(unit).place || 'Hijaz'}</span><h2>{unit.title}</h2></header>
        {phase === 'story' && <>{unit.items.map(item => <article key={item.id}>{item.en !== unit.title && <h3>{item.en}</h3>}{item.body?.map((paragraph,i) => <p key={i}>{paragraph}</p>)}{item.note && <p class="nq-seerah-note">{item.note}</p>}<p class="nq-source">Source: {source(item.src) ? <a href={source(item.src)!.url} target="_blank" rel="noreferrer">{source(item.src)!.title}</a> : item.src}. {item.reviewed ? 'Reviewed content.' : 'Not yet reviewed by a scholar.'}</p></article>)}<button class="button button-primary" onClick={begin}>Answer the questions <Icon name="arrow" size={18} /></button></>}

      {phase === 'challenge' && current && <section class="nq-seerah-quiz card framed" aria-live="polite">
        <span class="nq-eyebrow">Question {index + 1} of {challenges.length}</span>
        <h3>{current.prompt}</h3>
        <div class="nq-seerah-choices">{current.choices.map((c, i) => <button key={i} class={choice === undefined ? '' : i === current.answer ? 'is-right' : i === choice ? 'is-wrong' : ''} disabled={choice !== undefined} onClick={() => answer(i)}>{c}{choice !== undefined && i === current.answer && <Icon name="check" size={20} />}</button>)}</div>
        {choice !== undefined && <div class="nq-seerah-feedback"><p><strong class={choice === current.answer ? 'is-ok' : 'is-no'}>{choice === current.answer ? 'Correct' : 'Not quite'}</strong>{current.explain}</p>{current.source && <p class="nq-source">Source: {source(current.source)?.title || current.source}</p>}<button class="button button-primary" onClick={next}>{index + 1 >= challenges.length ? 'Finish chapter' : 'Continue'}</button></div>}
      </section>}
      {beats.length > 0 && <Finale beats={beats} seed={engine.xp() + 63} done="Back to the journey" onDone={() => setBeats([])} />}
      {phase === 'complete' && <section class="nq-seerah-quiz card framed">
        <h3>Chapter complete</h3>
        <p>You earned {result?.xp ?? points} XP. Your streak is {result?.streak ?? 0} {(result?.streak ?? 0) === 1 ? 'day' : 'days'}.{engine.unitState('seerah', unit.id).done ? ' The next chapter is unlocked.' : ' Reach 80% mastery to unlock the next chapter.'}</p>
        <button class="button button-primary" onClick={() => { setUnitId(undefined); setPhase('story'); }}>Back to the journey map</button>
      </section>}
      </div>}
    </div>
  </Screen>;
}
