import NameAudio from './NameAudio';
import { useLayoutEffect, useEffect, useRef, useState } from 'preact/hooks';
import { engine, type Exercise } from '../../engine';
import { Screen, Button, Icon, Sheet, Empty, Ar } from '../../ui';
import { Bloom, Mascot } from '../../art';
import { Teacher } from '../../art/Teacher';
import { get } from '../../store';
import { place, type TutorFeedback } from './tutor';
import { navigate } from '../../router';
import '../learn/learning.css';
import './focus.css';

type Result = ReturnType<typeof engine.finishSession>;
type Feedback = TutorFeedback & { xp: number };
const clean = (v: string) => v.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '').normalize('NFKC').trim().toLocaleLowerCase().replace(/[.,!?،؛؟]/g, '').replace(/\s+/g, ' ');
function haptic(correct: boolean) { if (typeof navigator.vibrate === 'function') navigator.vibrate(correct ? 20 : [15, 35, 15]); }

export default function Player({ packId, unitId, review = false }: { packId?: string; unitId?: string; review?: boolean }) {
  const { ready, error } = engine.useStatus();
  const [queue, setQueue] = useState<Exercise[]>([]);
  const originalCount=useRef(0);
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [combo, setCombo] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [leave, setLeave] = useState(false);
  const [count, setCount] = useState(0);
  const [awarded, setAwarded] = useState(0);
  const started = useRef(performance.now());
  const answered = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);

  const [misses, setMisses] = useState<Record<string, number>>({});
  const [narrowed, setNarrowed] = useState<number[]>([]);
  useLayoutEffect(() => {
    if (!ready) return;
    const p = packId ? engine.pack(packId) : undefined;
    if (packId && (!p || (unitId && (!p.units.some(u => u.id === unitId) || !engine.unitState(packId, unitId).unlocked)))) { setLoaded(true); return; }
    const questions=review ? engine.reviewSession(packId) : engine.session(packId, unitId);
    originalCount.current=questions.length;
    setQueue(questions); setLoaded(true); started.current = performance.now();
  }, [ready, packId, unitId, review]);
  useEffect(() => { if (index > 0) { heading.current?.focus({preventScroll:true}); window.scrollTo(0,0); } }, [index]);
  useEffect(() => {
    if (!result) return;
    heading.current?.focus({preventScroll:true});
    window.scrollTo(0,0);
    const target = result.xp;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setCount(target); return; }
    const begin = performance.now(); let frame = 0;
    const tick = (time: number) => { const t = Math.min(1, (time - begin) / 900); setCount(Math.round(target * (1 - (1 - t) ** 3))); if (t < 1) frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame);
  }, [result]);
  const ex = queue[index];
  const itemPack = ex ? engine.packs().find(p => p.units.some(u => u.items.some(it => it.id === ex.itemId))) : undefined;
  const item = itemPack?.units.flatMap(u => u.items).find(it => it.id === ex?.itemId);
  function answer(correct: boolean, explanation?: string, chosen?: string) {
    if (!ex || answered.current || feedback || result) return;
    answered.current = true;
    const response = engine.answer(ex, correct, Math.max(0, performance.now() - started.current));
    if (response.requeue) setQueue(q => [...q, { ...ex, isNew: false, pretest: false }]);
    setCombo(c => correct ? c + 1 : 0); setAwarded(n => n + response.xp);
    if (!correct) setMisses(m => ({ ...m, [ex.itemId]: (m[ex.itemId] || 0) + 1 }));
    const saved = get<{ records: Record<string, { card: { due: number } }> }>('engine', { records: {} });
    setFeedback({ correct, xp: response.xp, chosen, explanation: explanation || ex.explain || item?.note, due: saved.records[ex.itemId]?.card.due }); haptic(correct);
  }
  function next() {
    if (!feedback) return;
    if (index + 1 >= queue.length) { setFeedback(null); setResult(engine.finishSession()); haptic(true); }
    else { setIndex(i => i + 1); setFeedback(null); setNarrowed([]); answered.current = false; started.current = performance.now(); }
  }
  useEffect(() => { const handle = (event: KeyboardEvent) => { if (event.key === 'Enter' && feedback && !event.repeat && !(event.target instanceof HTMLElement && event.target.closest('button,a,input,textarea,select'))) { event.preventDefault(); next(); } }; window.addEventListener('keydown', handle); return () => window.removeEventListener('keydown', handle); }, [feedback, index, queue.length]);
  if (result) return <Screen title={review ? 'Review' : 'Lesson'} seed={engine.xp() + 811}><div class="nq-finish"><Bloom trigger={true} /><Mascot mood="celebrate" size={150} label="Celebrate again with Nuqta"/><h2 ref={heading} tabIndex={-1}>{review ? 'Review complete' : 'Lesson complete'}</h2><div class="nq-xp-count" aria-label={`${result.xp} XP earned`}>+{count}<small> XP</small></div><p>{result.streak === 1 ? 'Your first day of a new learning rhythm.' : `${result.streak} days of returning to knowledge.`}</p><div class="nq-week-dots" aria-label="Current streak">{Array.from({ length: 7 }, (_, i) => <span class={i < Math.min(result.streak, 7) ? 'filled' : ''} aria-hidden="true"><Icon name={i < Math.min(result.streak, 7) ? 'check' : 'star8'} size={17} /></span>)}</div>{result.levelUp && <p class="nq-earned">New level · {result.levelUp}</p>}{result.newAchievements.map(a => <div class="nq-earned" key={a.id}><Icon name="star8" /> {a.title}</div>)}<Button variant="primary" onClick={() => navigate(review ? '/review' : '/learn')}>Continue</Button></div></Screen>;
  const total = originalCount.current;
  const completed = Math.min(total,index + Number(!!feedback));
  const title = review ? 'Review' : itemPack?.title || 'Lesson';
  return <Screen title={title} seed={(ex?.id || '').length + 71} back={() => setLeave(true)}
    action={<div class="nq-session-progress">
      <span>{!total ? 'Preparing' : index>=total ? 'Practice again' : `${index + 1} of ${total}`}</span>
      <span class="nq-combo"><Icon name="spark" size={16}/>{combo > 1 ? `${combo} in a row` : `${awarded} XP`}</span>
    </div>}>
    <div class="nq-player">
    {total > 0 && <div class="lesson-track" role="progressbar" aria-label="Questions answered" aria-valuenow={completed} aria-valuemin={0} aria-valuemax={total}>
      <i style={{width: `${100 * completed / total}%`}} />
    </div>}
    {!ready || !loaded ? <p role="status">{error || 'Preparing a short session…'}</p> : !ex ? (packId && engine.isLoaded(packId) && (!unitId || engine.unitState(packId, unitId).unlocked) ? <Empty title="Enough that is new for today" hint="Let what you have met settle first. Review it when it falls due, and new items will open again tomorrow." /> : <Empty title="No lesson available here" hint="Return to your learning path to choose an unlocked unit." />) : <div class="nq-lesson-folio">
      <div class="nq-exercise-heading"><span class="nq-eyebrow">{ex.isNew ? 'New' : 'From memory'} · {({ mcq: 'Choose one', match: 'Make pairs', order: 'Put in order', cloze: 'Fill the gap', type: 'Recall', story: 'Read and reflect' })[ex.type]}</span><h2 ref={heading} tabIndex={-1} data-teacher-focus={!ex.promptAr ? true : undefined}>{ex.type === 'story' ? (itemPack?.id === 'nawawi40' ? item?.reference : item?.en) || 'Read and reflect' : ex.prompt}</h2>{ex.promptAr && <div class="nq-prompt-ar" data-teacher-focus><Ar size={32}>{ex.promptAr}</Ar>{(item?.audio||itemPack?.id==='names99'||itemPack?.id==='alphabet') && item?.ar===ex.promptAr && <NameAudio key={ex.itemId} id={ex.itemId} clip={item?.audio}/>}</div>}</div>
      <Teacher key={`${index}:${ex.id}`} exercise={ex} item={item} pack={itemPack} feedback={feedback} misses={misses[ex.itemId] || 0} onNarrow={setNarrowed} />
      <div class="nq-exercise-body"><ExerciseBody key={`${index}:${ex.id}`} ex={ex} arabic={item?.ar} body={item?.body || ex.body || []} disabled={!!feedback} narrowed={narrowed} onAnswer={answer} /></div>
    </div>}

    {loaded && !ex && <Button variant="primary" onClick={() => navigate('/learn')}>Return to learning</Button>}
    {feedback && <div class={`nq-feedback ${feedback.correct ? 'is-correct' : 'is-retry'}`}><div class="nq-feedback-verdict"><Icon name={feedback.correct ? 'check' : 'book'} size={23} /><h2>{feedback.correct ? 'Well understood' : 'Not quite'}</h2><span>+{feedback.xp} XP</span></div><Button variant={feedback.correct ? 'gold' : 'primary'} onClick={next}>{index + 1 >= queue.length ? 'Finish lesson' : feedback.correct ? 'Continue' : 'Continue'} <Icon name="play" size={16} /></Button><small class="nq-key-hint">Press Enter to continue</small></div>}

    <Sheet open={leave} onClose={() => setLeave(false)}><div class="nq-unit-sheet"><h2>Pause your lesson?</h2><p>Your answered items are saved. Complete this session to earn the session bonus and daily learning credit.</p><Button variant="primary" onClick={() => setLeave(false)}>Keep learning</Button><Button variant="ghost" onClick={() => navigate(review ? '/review' : '/learn')}>Return to your path</Button></div></Sheet>
  </div></Screen>;
}

function ExerciseBody({ ex, arabic, body, disabled, narrowed, onAnswer }: { ex: Exercise; arabic?: string; body: string[]; disabled: boolean; narrowed: number[]; onAnswer: (correct: boolean, explain?: string, chosen?: string) => void }) {
  const [text, setText] = useState('');
  const [order, setOrder] = useState<number[]>([]);
  const [left, setLeft] = useState<number | null>(null);
  const [paired, setPaired] = useState<number[]>([]);
  const [read, setRead] = useState(false);
  const [chosen, setChosen] = useState<number | null>(null);
  const drag = useRef<number | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const choices = ex.choices || [];
  const correctIndex = typeof ex.answer === 'number' ? ex.answer : choices.indexOf(String(ex.answer));
  function choose(i: number) { if (disabled || narrowed.includes(i)) return; setChosen(i); onAnswer(i === correctIndex, undefined, choices[i]); }
  function submit() {
    if (disabled) return;
    if (ex.type === 'order') onAnswer(Array.isArray(ex.answer) ? order.length === ex.answer.length && order.every((v, i) => v === (ex.answer as number[])[i]) : clean(order.map(i => choices[i]).join(' ')) === clean(String(ex.answer)), undefined, order.map(i => choices[i]).join(' → '));
    else if (text.trim()) onAnswer(clean(text) === clean(String(ex.answer)), undefined, text.trim());
  }
  useEffect(() => { const key = (e: KeyboardEvent) => {
    if (disabled || e.repeat || (e.target instanceof HTMLElement && /INPUT|TEXTAREA|BUTTON|A/.test(e.target.tagName))) return;
    const n = Number(e.key) - 1;
    if ((ex.type === 'mcq' || (ex.type === 'cloze' && choices.length) || (ex.type === 'story' && read)) && n >= 0 && n < choices.length && !narrowed.includes(n)) { e.preventDefault(); choose(n); }
  }; window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key); }, [disabled, ex, read, narrowed]);
  if (ex.type === 'story' && !read) return <div class="nq-story"><div class="nq-reading">{arabic && <details class="nq-original"><summary>Read in Arabic</summary><p dir="rtl" lang="ar">{arabic}</p></details>}{body.length ? body.map((p, i) => <p key={i}>{p}</p>) : <p>{ex.explain || ex.prompt}</p>}</div><Button variant="primary" disabled={disabled} onClick={() => setRead(true)}>I’ve read this · Reflect</Button></div>;
  if (ex.type === 'mcq' || ex.type === 'story' || (ex.type === 'cloze' && choices.length > 0)) return <div class="nq-choices">{ex.type === 'story' && <h3>{ex.prompt}</h3>}{choices.map((c, i) => <button key={i} disabled={disabled || narrowed.includes(i)} data-teacher-correct={disabled && i === correctIndex ? true : undefined} class={`nq-choice ${chosen === i ? 'is-chosen' : ''} ${narrowed.includes(i) ? 'is-eliminated' : ''}`} onClick={() => choose(i)}><span>{i + 1}</span><b dir="auto" lang={/[؀-ۿ]/.test(c) ? 'ar' : undefined}>{c}</b></button>)}<small class={narrowed.length ? "nq-help" : "nq-key-hint"}>{narrowed.length ? 'Two possibilities remain. Compare their meanings.' : 'Use number keys to choose an answer'}</small></div>;
  if (ex.type === 'match') {
    const pairs = ex.pairs || [];
    function match(right: number) { if (disabled || left === null || paired.includes(right)) return; if (left === right) { const next = [...paired, left]; setPaired(next); setLeft(null); haptic(true); if (next.length === pairs.length) onAnswer(true); } else { onAnswer(false, undefined, `${pairs[left][0]} → ${pairs[right][1]}`); setLeft(null); haptic(false); } }
    return <div><p class="nq-help">Choose a term, then its matching meaning.</p><div class="nq-match"><div>{pairs.map((p, i) => <button key={i} disabled={disabled || paired.includes(i)} class={`nq-match-tile ${left === i ? 'is-chosen' : ''} ${paired.includes(i) ? 'is-paired' : ''}`} onClick={() => setLeft(i)} dir="auto" lang={/[؀-ۿ]/.test(p[0]) ? 'ar' : undefined}>{p[0]}{paired.includes(i) && <Icon name="check" size={16} />}</button>)}</div><div>{pairs.map((_, n) => { const i = (n + 1) % pairs.length; return <button key={i} disabled={disabled || paired.includes(i)} data-teacher-correct={disabled && i === 0 ? true : undefined} class={`nq-match-tile ${paired.includes(i) ? 'is-paired' : ''}`} onClick={() => match(i)} dir="auto" lang={/[؀-ۿ]/.test(pairs[i][1]) ? 'ar' : undefined}>{pairs[i][1]}</button>; })}</div></div></div>;
  }
  if (ex.type === 'order' && disabled && Array.isArray(ex.answer)) return <ol class="nq-ordered nq-ordered-done" aria-label="The steps in order">{ex.answer.map((v, n) => { const was = order.indexOf(v), right = was === n; return <li class={right ? 'is-right' : 'is-moved'}><span>{n + 1}</span><p>{choices[v]}{!right && <small>You placed this {place(was)}</small>}</p>{right && <Icon name="check" size={18} />}</li>; })}</ol>;
  if (ex.type === 'order') return <div class="nq-order"><p class="nq-help">Tap the steps in order. Tap a chosen step to remove it, or drag to rearrange.</p><ol class="nq-ordered" aria-label="Your sequence">{order.map((v, n) => <li draggable={!disabled} onDragStart={() => { drag.current = n; }} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); if (drag.current === null || disabled) return; const next = [...order]; const [moved] = next.splice(drag.current, 1); next.splice(n, 0, moved); setOrder(next); drag.current = null; }}><button disabled={disabled} onClick={() => setOrder(order.filter((_, i) => i !== n))}><span>{n + 1}</span>{choices[v]}<Icon name="back" size={15} /></button></li>)}</ol><div class="nq-order-bank">{choices.map((c, i) => <button disabled={disabled || order.includes(i)} onClick={() => setOrder([...order, i])}>{c}</button>)}</div><Button variant="primary" disabled={disabled || order.length !== choices.length || !choices.length} onClick={submit}>Check order</Button></div>;
  return <form class="nq-recall" onSubmit={e => { e.preventDefault(); submit(); }}><label for="nq-recall-input">{ex.type === 'cloze' ? 'Fill in the missing words' : 'Your answer'}</label><input id="nq-recall-input" ref={input} value={text} disabled={disabled} onInput={e => setText(e.currentTarget.value)} autoComplete="off" autoCapitalize="off" spellcheck={false} dir="auto" /><Button variant="primary" disabled={disabled || !text.trim()} onClick={submit}>Check answer</Button><small class="nq-key-hint">Press Enter to check</small></form>;
}
