import type { RefObject } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Exercise, Item, Pack } from '../engine';
import { reviewTiming, tutorData, type TutorFeedback } from '../features/lesson/tutor';
import { Mascot } from './Mascot';
import './teacher.css';

export interface TeacherProps {
  exercise: Exercise; item?: Item; pack?: Pack; feedback?: TutorFeedback | null;
  misses?: number; scope?: RefObject<HTMLElement | null>; onNarrow?: (indices: number[]) => void;
}

export function Teacher({ exercise: ex, item, pack, feedback, misses = 0, scope, onNarrow }: TeacherProps) {
  const [hint, setHint] = useState(0);
  const [tip, setTip] = useState(0);
  const [another, setAnother] = useState(false);
  const [point, setPoint] = useState<{ d: string; x: number; y: number; lean: number } | null>(null);
  const mark = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const data = tutorData(ex, item, pack);
  const explained = feedback?.explanation || data.explanation;
  const distractor = feedback?.chosen ? pack?.units.flatMap(u => u.items).find(i => i.id !== item?.id && i.en === feedback.chosen) : undefined;
  const label = feedback ? feedback.correct ? 'Connection secured' : misses >= 2 ? 'Let us take it apart' : 'A useful distinction' : hint ? `Marginal note ${hint} / 3` : misses ? 'Return to the connection' : 'A note from Nuqta';
  const tips = [data.primer, ex.type === 'story' ? 'Retell the main idea in your own words before reflecting.' : 'Say what the question asks in your own words before answering.', 'A short pause for recall is useful. You can ask for a hint whenever you need one.'];
  const hintText = [data.nudge, data.narrowing, data.near][hint - 1];

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const container = scope?.current;
      const target = container?.querySelector<HTMLElement>(feedback ? '[data-teacher-correct="true"]' : '[data-teacher-focus]') || container?.querySelector<HTMLElement>(feedback ? '[data-teacher-answer]' : '[data-teacher-focus]');
      if (!target || !mark.current) { setPoint(null); return; }
      const a = mark.current.getBoundingClientRect(), b = target.getBoundingClientRect();
      if (a.bottom < 0 || a.top > innerHeight || b.bottom < 0 || b.top > innerHeight) { setPoint(null); return; }
      const x1 = a.left + a.width / 2, y1 = a.top + a.height * .65;
      const x2 = Math.max(b.left + 9, Math.min(b.right - 9, x1)), y2 = a.top > b.bottom ? b.bottom + 3 : a.bottom < b.top ? b.top - 3 : b.top + b.height / 2;
      const bend = Math.min(65, Math.abs(y2 - y1) * .35);
      setPoint({ d: `M${x1},${y1} Q${Math.max(8, x1 - bend)},${(y1 + y2) / 2} ${x2},${y2}`, x: x2, y: y2, lean: Math.max(-10, Math.min(10, (x2 - x1) / 10)) });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    const observer = new ResizeObserver(schedule);
    if (scope?.current) observer.observe(scope.current);
    addEventListener('resize', schedule); addEventListener('scroll', schedule, { passive: true, capture: true });
    schedule();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); removeEventListener('resize', schedule); removeEventListener('scroll', schedule, true); };
  }, [ex.id, feedback, hint, another, scope]);
  useEffect(() => { if (feedback) root.current?.scrollIntoView({ block: 'nearest' }); }, [feedback]);

  function hintNext() {
    const next = Math.min(3, hint + 1); setHint(next);
    if (next >= 2) onNarrow?.(data.eliminated);
  }
  return <aside ref={root} class={`nqt ${feedback ? feedback.correct ? 'nqt--delighted' : 'nqt--correction' : 'nqt--thinking'}`} aria-label="Nuqta tutor">
    <div ref={mark} class="nqt-mark"><Mascot size={84} mood={feedback ? feedback.correct ? 'happy' : 'correction' : hint || another ? 'encourage' : 'thinking'} lean={point?.lean} onTap={() => setTip(t => (t + 1) % tips.length)} onExplain={() => setAnother(true)} /><span class="nqt-mark-name">NUQTA</span></div>
    <div class="nqt-cartouche">
      <svg class="nqt-illumination" viewBox="0 0 180 16" aria-hidden="true"><path d="M0 8H68M112 8H180M74 8L82 0L90 8L82 16ZM90 8L98 0L106 8L98 16Z" /><path d="M83 8H97M4 5V11M176 5V11" /></svg>
      <div class="nqt-copy" aria-live="polite" aria-atomic="true"><span class="nqt-kicker">{label}</span>
        {!feedback ? <><p>{hint ? hintText : tips[tip]}</p>{hint > 0 && tip > 0 && <p class="nqt-step">{tips[tip]}</p>}{misses >= 2 && !hint && <p class="nqt-step">Recall one connection at a time. Start from the cue, then retrieve the answer without looking.</p>}</>
          : feedback.correct ? <><p>You {ex.type === 'order' ? 'placed the steps in sequence' : ex.type === 'match' ? 'connected the terms to their meanings' : 'recalled the connection'}{data.subject ? <> for <strong dir="auto">{data.subject}</strong></> : <>: <strong dir="auto" lang={/[؀-ۿ]/.test(data.answer) ? 'ar' : undefined} data-teacher-answer>{data.answer}</strong></>}.</p><p class="nqt-timing">{reviewTiming(feedback.due)}</p></>
          : <><p>{feedback.chosen && <><span class="nqt-chosen" dir="auto">{feedback.chosen}</span> was your choice. </>}The connection here is <strong dir="auto" lang={/[؀-ۿ]/.test(data.answer) ? 'ar' : undefined} data-teacher-answer>{data.answer}</strong>.</p>{explained && <p>{explained}</p>}{distractor?.tr && <p class="nqt-contrast">Your choice describes <strong>{distractor.tr}</strong>{distractor.note ? `: ${distractor.note}` : '.'}</p>}<p class="nqt-step">{data.mnemonic}</p>{misses >= 2 && <div class="nqt-breakdown"><span>01 · Start with the cue: <strong dir="auto">{data.subject || ex.prompt}</strong>.</span><span>02 · {ex.type === 'order' ? 'Find the first step: ' : ex.type === 'match' ? 'Practise just the first pair: ' : 'Connect it to: '}<strong dir="auto">{ex.type === 'order' && Array.isArray(ex.answer) ? ex.choices?.[ex.answer[0]] : ex.type === 'match' ? ex.pairs?.[0]?.join(' → ') : data.answer}</strong>.</span><span>03 · Cover the answer and retrieve it. This item returns for another attempt.</span></div>}</>}
        {feedback && tip > 0 && <p class="nqt-step">{tip === 1 ? data.mnemonic : 'Now look away from the answer. Can you explain the connection in your own words?'}</p>}
      </div>
      {feedback && data.sourceText && <p class="nqt-source">{data.source?.url && /^https?:\/\//.test(data.source.url) ? <a href={data.source.url} target="_blank" rel="noreferrer">{data.sourceText}</a> : data.sourceText}{pack?.domain === 'islam' && item?.reviewed === false && <span> · Awaiting scholar review</span>}</p>}
      <div class="nqt-actions">{!feedback && <button type="button" onClick={hintNext} disabled={hint >= 3}>{hint >= 3 ? 'All three hints open' : hint ? `Next hint · ${hint + 1} / 3` : 'A hint, please'}</button>}<button type="button" onClick={() => setAnother(a => !a)} aria-expanded={another}>Another way</button></div>
      {another && <div class="nqt-another"><span class="nqt-kicker">Read · connect · retrieve</span><p>{feedback || hint >= 3 ? explained || data.mnemonic : ex.type === 'order' ? 'Treat the sequence as a chain: each step prepares the next. Find the first link, then build forward.' : ex.type === 'match' ? 'Treat each pair as a two-sided card. Read one side and say the other before connecting them.' : `Turn the question into a sentence with a blank. ${ex.prompt} Supply the missing idea, then compare it with the choices.`}</p>{(feedback || hint >= 3) && <p>{data.mnemonic}</p>}<button type="button" onClick={() => setAnother(false)}>Return to the question</button></div>}
    </div>
    {point && <svg class="nqt-pointer" width="100%" height="100%" aria-hidden="true"><path d={point.d} /><path d={`M${point.x - 3},${point.y}l3,-3 3,3 -3,3Z`} class="nqt-pointer-end" /></svg>}
  </aside>;
}
