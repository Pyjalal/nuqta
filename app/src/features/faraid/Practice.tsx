import { useState } from 'preact/hooks';
import { Ar, Button, Icon } from '../../ui';
import { get, set } from '../../store';
import { HEIR_INFO, fracText, type Frac, type HeirId } from './solver';
import { LESSONS } from './lessons';
import { Disc, Star, type Slice } from './Disc';
import { STAR, cap, fmt, joined, nameN, num, plus, same, shortN, tidy, tones } from './shared';

type Written = Record<string, Partial<Record<HeirId, [string, string]>>>;
/** "2" over "16" and "1" over "8" are the same answer. A bare number is a whole number, so "0" means nothing. */
function parse(a?: [string, string]): Frac | undefined {
  if (!a || !/^\d{1,6}$/.test(a[0].trim())) return undefined;
  const d = a[1].trim();
  if (d && !/^\d{1,6}$/.test(d)) return undefined;
  const n = +a[0], m = d ? +d : 1;
  return m > 0 ? [n, m] : undefined;
}

export function Practice({ wide, width }: { wide: boolean; width: number }) {
  const [done, setDone] = useState<string[]>(() => get('faraid:done', []));
  const [sel, setSel] = useState(() => (LESSONS.find(l => !done.includes(l.id)) ?? LESSONS[0]).id);
  const [written, setWritten] = useState<Written>(() => get('faraid:answers', {}));
  const [marks, setMarks] = useState<Partial<Record<HeirId, boolean>>>({});
  const [open, setOpen] = useState(0);
  const at = LESSONS.findIndex(l => l.id === sel), lesson = LESSONS[at];
  const kinds = Object.keys(lesson.heirs) as HeirId[];
  const want = (h: HeirId): Frac => lesson.answer[h] ?? [0, 1];
  const mine = kinds.map(h => ({ h, f: parse(written[lesson.id]?.[h]) }));
  const given = mine.reduce<Frac>((s, m) => (m.f ? plus(s, m.f) : s), [0, 1]), sum = num(given);
  const tone = tones(kinds);
  const slices: Slice[] = mine.filter(m => m.f && m.f[0] > 0).map(({ h, f }) => ({ key: h, f: num(f!) / Math.max(1, sum), tone: tone[h], name: shortN(h, lesson.heirs[h]!), value: fracText(f!) }));
  if (sum < 1) slices.push({ key: 'rest', f: 1 - sum, name: 'left', value: sum ? fracText(plus([1, 1], [-given[0], given[1]])) : '' });
  const checked = Object.keys(marks).length > 0, right = checked && kinds.every(h => marks[h]);
  const wrong = kinds.filter(h => marks[h] === false);
  const shown = right ? lesson.steps.length : open;

  const go = (id: string) => { setSel(id); setMarks({}); setOpen(0); };
  const write = (h: HeirId, v: [string, string]) => {
    const next = { ...written, [lesson.id]: { ...written[lesson.id], [h]: v } };
    setWritten(next); setMarks({}); set('faraid:answers', next);
  };
  const check = () => {
    const m = Object.fromEntries(mine.map(({ h, f }) => [h, !!f && same(f, want(h))])) as Partial<Record<HeirId, boolean>>;
    setMarks(m);
    if (kinds.every(h => m[h]) && !done.includes(lesson.id)) { const next = [...done, lesson.id]; setDone(next); set('faraid:done', next); }
  };
  /* The usual slip in an 'awl lesson: every fixed share is right, but the base has not been raised yet. */
  const early = lesson.awl && wrong.length > 0 && mine.every(({ h, f }) => f && same([f[0] * lesson.awl![0], f[1] * lesson.awl![1]], want(h)));
  const tally = sum === 0 ? 'Nothing given out yet' : sum > 1 + 1e-9 ? `Your shares come to ${fracText(given)}, more than the whole` : same(given, [1, 1]) ? 'The whole estate is given out' : `${fracText(plus([1, 1], [-given[0], given[1]]))} is still to give out`;
  const size = wide ? 280 : Math.min(200, Math.round(width * .42));

  return <div class="fa-practice">
    <ol class="fa-lessons" aria-label="Lessons">{LESSONS.map((l, i) => <li key={l.id}><button aria-current={l.id === sel ? 'step' : undefined} aria-label={`Lesson ${i + 1}, ${tidy(l.title)}${done.includes(l.id) ? ', finished' : ''}`} class={done.includes(l.id) ? 'done' : ''} onClick={() => go(l.id)}>
      <svg viewBox="-52 -52 104 104" aria-hidden="true"><polygon points={STAR} /></svg><span>{i + 1}</span></button></li>)}</ol>
    <div class="fa-lesson">
      <section class="fa-task">
        <h2>{tidy(lesson.title)}</h2>
        <p class="fa-story">{tidy(lesson.story)}</p>
        <p class="fa-ask-line">{tidy(lesson.question)}</p>
      </section>
      <section class="fa-stage fa-mine"><Disc slices={slices} base={1} w={size} h={size} r={size / 2 - 16} heading={fracText(given)} label={`The shares you have given. ${tally}.`} />
        <p class={sum > 1 + 1e-9 ? 'over' : ''} role="status">{tally}</p></section>
      <section class="fa-answers">
        <p class="muted">Write each share as a fraction of the whole estate. Any equal fraction is right, and the money follows once every share is.</p>
        {kinds.map(h => { const v = written[lesson.id]?.[h] ?? ['', ''], none = v[0] === '0', count = lesson.heirs[h]!, m = marks[h]; return <div key={h} class={'fa-answer' + (m === undefined ? '' : m ? ' yes' : ' no')}>
          <Star tone={tone[h]} />
          <div class="fa-answer-name"><strong>{cap(nameN(h, count))}</strong><Ar size={18}>{HEIR_INFO[h].ar}</Ar>{m !== undefined && <em>{m ? 'Right' : 'Not this'}</em>}{count > 1 && m === undefined && <small>all together</small>}</div>
          <div class="fa-frac"><input inputMode="numeric" autocomplete="off" maxLength={6} value={v[0]} aria-label={`${cap(nameN(h, count))}, top number`} onInput={e => write(h, [e.currentTarget.value, v[1]])} />
            <i aria-hidden="true" />
            <input inputMode="numeric" autocomplete="off" maxLength={6} value={v[1]} aria-label={`${cap(nameN(h, count))}, bottom number`} onInput={e => write(h, [v[0], e.currentTarget.value])} /></div>
          <button class="fa-none" aria-pressed={none} onClick={() => write(h, none ? ['', ''] : ['0', ''])}>Nothing</button>
        </div>; })}
        {checked && <p class={'fa-verdict' + (right ? ' yes' : '')} role="status">{right ? `Every share is right. ${tidy(lesson.takeaway)}` : early ? `Those are the fixed shares, and each is right by itself. Together they come to ${fracText(given)}, so the base must rise before anyone is paid.` : `Look again at ${joined(wrong.map(h => `the ${shortN(h, lesson.heirs[h]!)}`))}. Open one step at a time if you need it.`}</p>}
        <div class="fa-task-actions">
          {right && at + 1 < LESSONS.length ? <Button onClick={() => go(LESSONS[at + 1].id)}>Next lesson</Button> : <Button onClick={check}>Check the shares</Button>}
          {shown < lesson.steps.length && <Button variant="ghost" onClick={() => setOpen(n => n + 1)}>{open ? 'Next step' : 'Show me a step'}</Button>}
        </div>
      </section>
      {shown > 0 && <section class="fa-explain"><h3>Step by step</h3>
        <ol class="fa-steps">{lesson.steps.slice(0, shown).map(s => <li key={s}><p>{tidy(s)}</p></li>)}</ol>
        {shown === lesson.steps.length && lesson.amounts && <p class="fa-amounts">{(Object.entries(lesson.amounts) as [HeirId, number][]).map(([h, v]) => <span key={h}><Star tone={tone[h]} />{shortN(h, lesson.heirs[h] ?? 1)} <b>{fmt(v)}</b></span>)}</p>}
        {shown === lesson.steps.length && <p class="fa-takeaway"><Icon name="star8" size={20} /><span>{tidy(lesson.takeaway)}</span></p>}
      </section>}
    </div>
  </div>;
}
