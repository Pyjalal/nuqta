import { useEffect, useRef, useState } from 'preact/hooks';
import { engine, type Exercise } from '../../engine';
import { Screen, Button, Icon, ProgressRosette, Sheet, Empty, Ar } from '../../ui';
import { Bloom, Mascot } from '../../art';
import { navigate } from '../../router';
import { useEngine } from './useEngine';
import '../learn/learning.css';

type Result = ReturnType<typeof engine.finishSession>;
type Feedback = { correct: boolean; xp: number; explanation: string };
const clean = (v: string) => v.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '').normalize('NFKC').trim().toLocaleLowerCase().replace(/[.,!?،؛؟]/g, '').replace(/\s+/g, ' ');
function haptic(correct: boolean) { if (typeof navigator.vibrate === 'function') navigator.vibrate(correct ? 20 : [15, 35, 15]); }

export default function Player({ packId, unitId, review = false }: { packId?: string; unitId?: string; review?: boolean }) {
  const { ready, error } = useEngine();
  const [queue, setQueue] = useState<Exercise[]>([]);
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
  useEffect(() => {
    if (!ready) return;
    const p = packId ? engine.pack(packId) : undefined;
    if (packId && (!p || (unitId && (!p.units.some(u => u.id === unitId) || !engine.unitState(packId, unitId).unlocked)))) { setLoaded(true); return; }
    setQueue(review ? engine.reviewSession(packId) : engine.session(packId, unitId)); setLoaded(true); started.current = performance.now();
  }, [ready, packId, unitId, review]);
  useEffect(() => { heading.current?.focus(); }, [index]);
  useEffect(() => {
    if (!result) return;
    const target = result.xp;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setCount(target); return; }
    const begin = performance.now(); let frame = 0;
    const tick = (time: number) => { const t = Math.min(1, (time - begin) / 900); setCount(Math.round(target * (1 - (1 - t) ** 3))); if (t < 1) frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame);
  }, [result]);
  const ex = queue[index];
  const itemPack = ex ? engine.packs().find(p => p.units.some(u => u.items.some(it => it.id === ex.itemId))) : undefined;
  const item = itemPack?.units.flatMap(u => u.items).find(it => it.id === ex?.itemId);
  const source = itemPack?.sources.find(s => s.id === ex?.src || s.id === item?.src);
  function answer(correct: boolean, explanation?: string) {
    if (!ex || answered.current || feedback || result) return;
    answered.current = true;
    const response = engine.answer(ex, correct, Math.max(0, performance.now() - started.current));
    if (response.requeue) setQueue(q => [...q, { ...ex, isNew: false, pretest: false }]);
    setCombo(c => correct ? c + 1 : 0); setAwarded(n => n + response.xp);
    setFeedback({ correct, xp: response.xp, explanation: explanation || ex.explain || item?.note || (correct ? 'Keep building on this understanding.' : 'Read the answer, then try it again when it returns.') }); haptic(correct);
  }
  function next() {
    if (!feedback) return;
    if (index + 1 >= queue.length) { setFeedback(null); setResult(engine.finishSession()); haptic(true); }
    else { setIndex(i => i + 1); setFeedback(null); answered.current = false; started.current = performance.now(); }
  }
  useEffect(() => { const handle = (event: KeyboardEvent) => { if (event.key === 'Escape' && feedback) event.preventDefault(); if (event.key === 'Enter' && feedback && !event.repeat) { event.preventDefault(); next(); } }; window.addEventListener('keydown', handle); return () => window.removeEventListener('keydown', handle); }, [feedback, index, queue.length]);
  if (result) return <Screen title="Lesson complete" seed={engine.xp() + 811}><div class="nq-finish"><Bloom trigger={true} /><span class="nq-eyebrow">A little more, beautifully learned</span><div class="nq-finish-rosette"><ProgressRosette value={1} size={140} label="Session complete" /></div><h2>Knowledge takes root.</h2><div class="nq-xp-count" aria-label={`${result.xp} XP earned`}>+{count}<small> XP</small></div><p>{result.streak === 1 ? 'Your first day of a new learning rhythm.' : `${result.streak} days of returning to knowledge.`}</p><div class="nq-week-dots" aria-label="Current streak">{Array.from({ length: 7 }, (_, i) => <span class={i < Math.min(result.streak, 7) ? 'filled' : ''} aria-hidden="true"><Icon name={i < Math.min(result.streak, 7) ? 'check' : 'star8'} size={17} /></span>)}</div>{result.levelUp && <p class="nq-earned">New level · {result.levelUp}</p>}{result.newAchievements.map(a => <div class="nq-earned" key={a.id}><Icon name="star8" /> {a.title}</div>)}<Mascot mood="celebrate" size={95} say="Carry a little knowledge into your day." /><Button variant="primary" onClick={() => navigate(review ? '/review' : '/learn')}>Continue</Button></div></Screen>;
  return <Screen title={review ? 'Your review' : itemPack?.title || 'Your lesson'} seed={(ex?.id || '').split('').reduce((n, c) => n + c.charCodeAt(0), 71)} back="/learn"><div class="nq-player">
    <div class="nq-player-top"><button class="nq-icon-button" aria-label="Leave lesson" onClick={() => setLeave(true)}><Icon name="back" /></button><div class="nq-session-progress"><ProgressRosette value={queue.length ? index / queue.length : 0} size={52} /><span>{loaded && queue.length ? `${index + 1} of ${queue.length}` : 'Preparing'}</span></div><span class="nq-combo"><Icon name="spark" size={17} />{combo > 1 ? `${combo} in a row` : `${awarded} XP`}</span></div>
    {!ready || !loaded ? <p role="status">{error || 'Preparing a short session…'}</p> : !ex ? <Empty title="No lesson available here" hint="Return to your learning path to choose an unlocked unit." /> : <><div class="nq-exercise-heading"><span class="nq-eyebrow">{ex.isNew ? 'A new connection' : 'Bring it to mind'} · {({ mcq: 'Choose one', match: 'Make pairs', order: 'Put in order', cloze: 'Complete the thought', type: 'Recall', story: 'Read & reflect' })[ex.type]}</span><h2 ref={heading} tabIndex={-1}>{ex.type === 'story' ? item?.en || 'Read and reflect' : ex.prompt}</h2>{ex.promptAr && <div class="nq-prompt-ar"><Ar size={32}>{ex.promptAr}</Ar></div>}{ex.hint && <p class="nq-help">Hint: {ex.hint}</p>}</div><ExerciseBody key={`${index}:${ex.id}`} ex={ex} body={item?.body || ex.body || []} questions={item?.questions || []} disabled={!!feedback} onAnswer={answer} /><div class="nq-player-mascot"><Mascot mood={feedback ? feedback.correct ? 'happy' : 'encourage' : 'thinking'} size={76} say={feedback ? feedback.correct ? 'A connection made.' : 'Every return helps it settle.' : 'Take a moment. Bring it to mind.'} /></div></>}
    {loaded && !ex && <Button variant="primary" onClick={() => navigate('/learn')}>Return to learning</Button>}
    <Sheet open={!!feedback} onClose={() => {}}>{feedback && <div class={`nq-feedback ${feedback.correct ? 'is-correct' : 'is-retry'}`} role="status"><div class="nq-feedback-verdict"><Icon name={feedback.correct ? 'check' : 'book'} size={25} /><h2>{feedback.correct ? 'Well understood' : 'Let’s make it clearer'}</h2><span>+{feedback.xp} XP</span></div><p>{feedback.explanation}</p>{!feedback.correct && ex && ex.type !== 'story' && <p class="nq-answer-line"><strong>Answer: </strong>{answerText(ex)}</p>}{source ? <p class="nq-source">Source: {source.url ? <a href={source.url} target="_blank" rel="noreferrer">{source.title}</a> : source.title}{item?.reviewed === false ? ' · Awaiting scholar review' : ''}</p> : ex?.src && <p class="nq-source">Source: {ex.src}</p>}<Button variant={feedback.correct ? 'gold' : 'primary'} onClick={next}>{index + 1 >= queue.length ? 'Finish lesson' : 'Continue'} <Icon name="play" size={16} /></Button><small class="nq-key-hint">Press Enter to continue</small></div>}</Sheet>
    <Sheet open={leave} onClose={() => setLeave(false)}><div class="nq-unit-sheet"><h2>Pause your lesson?</h2><p>Your answered items are saved. Complete this session to earn the session bonus and daily learning credit.</p><Button variant="primary" onClick={() => setLeave(false)}>Keep learning</Button><Button variant="ghost" onClick={() => navigate(review ? '/review' : '/learn')}>Return to your path</Button></div></Sheet>
  </div></Screen>;
}

function answerText(ex: Exercise): string {
  if (ex.type === 'match') return ex.pairs?.map(p => p.join(' — ')).join('; ') || String(ex.answer);
  if (Array.isArray(ex.answer)) return ex.answer.map(i => ex.choices?.[i] || String(i + 1)).join(' → ');
  return typeof ex.answer === 'number' ? ex.choices?.[ex.answer] || String(ex.answer) : ex.answer;
}
type StoryQuestion = { q: string; choices: string[]; answer: number; explain?: string };
function ExerciseBody({ ex, body, questions, disabled, onAnswer }: { ex: Exercise; body: string[]; questions: StoryQuestion[]; disabled: boolean; onAnswer: (correct: boolean, explain?: string) => void }) {
  const [text, setText] = useState('');
  const [order, setOrder] = useState<number[]>([]);
  const [left, setLeft] = useState<number | null>(null);
  const [paired, setPaired] = useState<number[]>([]);
  const [mismatched, setMismatched] = useState(false);
  const [read, setRead] = useState(false);
  const [storyAnswers, setStoryAnswers] = useState<number[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const drag = useRef<number | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const choices = ex.choices || [];
  function choose(i: number) { if (disabled) return; setChosen(i); onAnswer(typeof ex.answer === 'number' ? i === ex.answer : clean(choices[i]) === clean(String(ex.answer))); }
  function chooseStory(i: number) {
    if (disabled || storyAnswers.length >= questions.length) return;
    const updated = [...storyAnswers, i];
    setStoryAnswers(updated);
    if (updated.length === questions.length) onAnswer(updated.every((v, n) => v === questions[n].answer), questions.map(question => `${question.q} ${question.choices[question.answer]}${question.explain ? ` — ${question.explain}` : ''}`).join('\n\n'));
  }
  function submit() {
    if (disabled) return;
    if (ex.type === 'order') onAnswer(Array.isArray(ex.answer) ? order.length === ex.answer.length && order.every((v, i) => v === (ex.answer as number[])[i]) : clean(order.map(i => choices[i]).join(' ')) === clean(String(ex.answer)));
    else if (text.trim()) onAnswer(clean(text) === clean(String(ex.answer)));
  }
  useEffect(() => { const key = (e: KeyboardEvent) => { if (disabled || e.repeat || (e.target instanceof HTMLElement && /INPUT|TEXTAREA/.test(e.target.tagName))) return; const n = Number(e.key) - 1; if (ex.type === 'story' && read && n >= 0 && n < (questions[storyAnswers.length]?.choices.length || choices.length)) { e.preventDefault(); if (questions.length) chooseStory(n); else choose(n); } else if ((ex.type === 'mcq' || (ex.type === 'cloze' && choices.length)) && n >= 0 && n < choices.length) { e.preventDefault(); choose(n); } }; window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key); }, [disabled, ex, read, storyAnswers]);
  if (ex.type === 'story') {
    if (!read) return <div class="nq-story"><div class="nq-reading">{body.length ? body.map((p, i) => <p key={i}>{p}</p>) : <p>{ex.explain || ex.prompt}</p>}</div><Button variant="primary" disabled={disabled} onClick={() => { setRead(true); if (!questions.length && !choices.length) onAnswer(true); }}>I’ve read this · Reflect</Button></div>;
    if (!questions.length) return <div class="nq-choices">{choices.map((c, i) => <button disabled={disabled} class={`nq-choice ${chosen === i ? 'is-chosen' : ''}`} onClick={() => choose(i)}><span>{i + 1}</span>{c}</button>)}</div>;
    const q = questions[Math.min(storyAnswers.length, questions.length - 1)];
    return <div class="nq-story-question"><span class="nq-eyebrow">Reflection {Math.min(storyAnswers.length + 1, questions.length)} of {questions.length}</span><h3>{q.q}</h3><div class="nq-choices">{q.choices.map((c, i) => <button class="nq-choice" disabled={disabled} onClick={() => chooseStory(i)}><span>{i + 1}</span>{c}</button>)}</div></div>;
  }
  if (ex.type === 'mcq' || (ex.type === 'cloze' && choices.length > 0)) return <div class="nq-choices">{choices.map((c, i) => <button key={i} disabled={disabled} class={`nq-choice ${chosen === i ? 'is-chosen' : ''}`} onClick={() => choose(i)}><span>{i + 1}</span><b dir="auto">{c}</b></button>)}<small class="nq-key-hint">Use number keys to choose an answer</small></div>;
  if (ex.type === 'match') {
    const pairs = ex.pairs || [];
    function match(right: number) { if (disabled || left === null || paired.includes(right)) return; if (left === right) { const next = [...paired, left]; setPaired(next); setLeft(null); haptic(true); if (next.length === pairs.length) onAnswer(!mismatched); } else { setMismatched(true); setLeft(null); haptic(false); } }
    return <div><p class="nq-help" role="status">{mismatched ? 'That pair did not fit. Choose a term and try its meaning.' : 'Choose a term, then its matching meaning.'}</p><div class="nq-match"><div>{pairs.map((p, i) => <button disabled={disabled || paired.includes(i)} class={`nq-match-tile ${left === i ? 'is-chosen' : ''} ${paired.includes(i) ? 'is-paired' : ''}`} onClick={() => setLeft(i)} dir="auto">{p[0]}{paired.includes(i) && <Icon name="check" size={16} />}</button>)}</div><div>{pairs.map((_, n) => { const i = (n + 1) % pairs.length; return <button disabled={disabled || paired.includes(i)} class={`nq-match-tile ${paired.includes(i) ? 'is-paired' : ''}`} onClick={() => match(i)} dir="auto">{pairs[i][1]}</button>; })}</div></div></div>;
  }
  if (ex.type === 'order') return <div class="nq-order"><p class="nq-help">Tap the steps in order. Tap a chosen step to remove it, or drag to rearrange.</p><ol class="nq-ordered" aria-label="Your sequence">{order.map((v, n) => <li draggable={!disabled} onDragStart={() => { drag.current = n; }} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); if (drag.current === null || disabled) return; const next = [...order]; const [moved] = next.splice(drag.current, 1); next.splice(n, 0, moved); setOrder(next); drag.current = null; }}><button disabled={disabled} onClick={() => setOrder(order.filter((_, i) => i !== n))}><span>{n + 1}</span>{choices[v]}<Icon name="back" size={15} /></button></li>)}</ol><div class="nq-order-bank">{choices.map((c, i) => <button disabled={disabled || order.includes(i)} onClick={() => setOrder([...order, i])}>{c}</button>)}</div><Button variant="primary" disabled={disabled || order.length !== choices.length || !choices.length} onClick={submit}>Check order</Button></div>;
  return <form class="nq-recall" onSubmit={e => { e.preventDefault(); submit(); }}><label for="nq-recall-input">{ex.type === 'cloze' ? 'Fill in the missing words' : 'Your answer'}</label><input id="nq-recall-input" ref={input} value={text} disabled={disabled} onInput={e => setText(e.currentTarget.value)} autoComplete="off" autoCapitalize="off" spellcheck={false} dir="auto" /><Button variant="primary" disabled={disabled || !text.trim()} onClick={submit}>Check answer</Button><small class="nq-key-hint">Press Enter to check</small></form>;
}
