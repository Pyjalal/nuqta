import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { useSignal, type Signal } from '@preact/signals';
import { Icon } from '../../ui';
import { calm, clamp } from '../../ui/motion';
import { type Lesson as LessonData, type Pt, VIEW, dist, geoPath, latticeCover, pt, stateAt, toolOf, clipLine } from './geometry';
import { Glaze, GlazeLight, SCHEMES } from './Glaze';

const DRAW_MS = 620, SNAP_PX = 26;
/** Delay between shapes drawn in one step: long polygons speed up so a step never takes much more than 1.6 s. */
const stagger = (count: number) => Math.min(240, 1000 / Math.max(1, count - 1));
type Msg = { text: string; tone: 'info' | 'ok' | 'warn' };

function role(tool: 'compass' | 'ruler', i: number, id: string) {
  if (tool === 'compass') return i === 0 ? `The compass needle goes on ${id}` : `The compass opens to ${id}`;
  return i === 0 ? `The straightedge starts at ${id}` : `The straightedge runs to ${id}`;
}

/** What the tool in hand would draw from here. It alone follows the finger, so the rest of the board can rest. */
function Preview({ from, to, tool }: { from: Pt; to: Signal<Pt | null>; tool: string }) {
  const h = to.value, r = h ? dist(from, h) : 0;
  if (!h || r <= 1) return null;
  const [a, b] = tool === 'compass' ? [] : clipLine(from, h);
  return <path class="g-preview" d={a && b ? `M${a.x} ${a.y}L${b.x} ${b.y}` : `M${from.x + r} ${from.y}A${r} ${r} 0 1 1 ${from.x - r} ${from.y}A${r} ${r} 0 1 1 ${from.x + r} ${from.y}`} />;
}

export default function Lesson({ lesson, onComplete }: { lesson: LessonData; onComplete: () => void }) {
  const total = lesson.steps.length;
  const [step, setStep] = useState(0);
  const [picked, setPickedState] = useState<string[]>([]);
  const [drawing, setDrawing] = useState(false);
  const [hint, setHint] = useState(false);
  const hover = useSignal<Pt | null>(null);
  const [payoff, setPayoff] = useState(false);
  const [msg, setMsg] = useState<Msg>({ text: 'Tap or drag between the brass points. Each step uses only points you have already made.', tone: 'info' });
  const svg = useRef<SVGSVGElement>(null), pickedRef = useRef<string[]>([]), held = useRef<string | null>(null), timer = useRef(0);
  const done = step >= total, cur = lesson.steps[Math.min(step, total - 1)], tool = toolOf(cur);
  const known = useMemo(() => stateAt(lesson, step).known, [lesson, step]);
  const shapes = useMemo(() => stateAt(lesson, step + (drawing ? 1 : 0)).shapes, [lesson, step, drawing]);
  const setPicked = (p: string[]) => { pickedRef.current = p; setPickedState(p); };
  useEffect(() => () => clearTimeout(timer.current), []);

  function tap(id: string) {
    if (done || drawing) return;
    const have = pickedRef.current, want = cur.taps[have.length];
    if (id === want) {
      const next = [...have, id];
      if (next.length < cur.taps.length) {
        setPicked(next);
        setMsg({ text: `${tool === 'compass' ? 'Needle' : 'Straightedge'} on ${id}. ${role(tool, next.length, cur.taps[next.length])}.`, tone: 'info' });
        return;
      }
      setPicked([]); setHint(false); hover.value = null; setDrawing(true);
      setMsg({ text: cur.why, tone: 'ok' });
      const last = step + 1 >= total;
      timer.current = window.setTimeout(() => {
        setDrawing(false); setStep(step + 1);
        if (last) { onComplete(); setMsg({ text: lesson.payoff, tone: 'ok' }); timer.current = window.setTimeout(() => setPayoff(true), calm() ? 0 : 500); }
      }, calm() ? 0 : DRAW_MS + (cur.draws.length - 1) * stagger(cur.draws.length));
      return;
    }
    if (have[have.length - 1] === id) { setMsg({ text: `You are already on ${id}. ${role(tool, have.length, want)}.`, tone: 'info' }); return; }
    setMsg({ text: `${id} is ${lesson.points[id].about}. ${role(tool, have.length, want)}: ${cur.why}`, tone: 'warn' });
  }
  function local(e: PointerEvent): Pt | null {
    const m = svg.current?.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return pt(p.x, p.y);
  }
  function pointAt(p: Pt): string | null {
    const scale = svg.current?.getScreenCTM()?.a || 1, reach = SNAP_PX / scale;
    let best: string | null = null, d = reach;
    for (const id of known) { const e = dist(lesson.points[id].p, p); if (e < d) { d = e; best = id; } }
    return best;
  }
  function down(e: PointerEvent) {
    if (done || drawing) return;
    const p = local(e), id = p && pointAt(p);
    if (!id) { setMsg({ text: 'Compass and straightedge can only start from points already made: the brass dots.', tone: 'warn' }); return; }
    const before = pickedRef.current.length;
    tap(id);
    if (pickedRef.current.length > before) { held.current = id; (e.currentTarget as Element).setPointerCapture?.(e.pointerId); }
  }
  function move(e: PointerEvent) {
    if (!pickedRef.current.length) { hover.value = null; return; }
    const p = local(e); if (!p) return;
    const id = pointAt(p);
    hover.value = id ? lesson.points[id].p : p;
  }
  function up(e: PointerEvent) {
    const from = held.current; held.current = null;
    if (!from) return;
    const p = local(e), id = p && pointAt(p);
    if (id && id !== from) tap(id);
  }

  const first = picked[0] ? lesson.points[picked[0]].p : null;
  const want = done ? '' : cur.taps[picked.length];
  const label = (p: Pt) => {
    const r = Math.hypot(p.x, p.y), u = r < 1 ? pt(0.7, -0.7) : pt(p.x / r, p.y / r);
    const c = (v: number) => clamp(v, -VIEW + 8, VIEW - 8);
    return pt(c(p.x + u.x * 13), c(p.y + u.y * 13 + 4));
  };

  return <div class="girih-lesson-layout">
    <div class="girih-construction">
      <svg ref={svg} class="girih-lesson-board" viewBox={`${-VIEW} ${-VIEW} ${2 * VIEW} ${2 * VIEW}`} role="group"
        aria-label={`${lesson.title} construction board. ${done ? 'Finished.' : `Step ${step + 1} of ${total}.`}`}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { held.current = null; }} onPointerLeave={() => { if (!held.current) hover.value = null; }}>
        <defs><radialGradient id="girih-sheen" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#2A5F8F" /><stop offset="1" stop-color="#0C2541" /></radialGradient><GlazeLight id="girih-board-light" /></defs>
        <rect x={-VIEW} y={-VIEW} width={2 * VIEW} height={2 * VIEW} fill="url(#girih-sheen)" />
        {done && <g class="g-glaze"><Glaze lesson={lesson} light="girih-board-light" /></g>}
        {shapes.map((s, i) => {
          const live = drawing && s.step === step, order = live ? shapes.filter((x, j) => j < i && x.step === step).length : 0;
          return <path key={i} d={geoPath(s.g)} pathLength={1} class={s.fig ? 'g-fig' : s.step < 0 ? 'g-given' : 'g-cons'} data-live={live || undefined} style={live ? { animationDelay: `${Math.round(order * stagger(cur.draws.length))}ms` } : undefined} />;
        })}
        {first && !drawing && <Preview from={first} to={hover} tool={tool} />}
        {known.map(id => {
          const p = lesson.points[id].p, l = label(p), on = picked.includes(id), hinted = hint && id === want;
          return <g key={id} class="g-pt" data-on={on || undefined} data-hint={hinted || undefined} tabIndex={done || drawing ? -1 : 0} role="button"
            aria-label={`Point ${id}, ${lesson.points[id].about}`} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(id); } }}>
            <circle class="g-hit" cx={p.x} cy={p.y} r={14} />
            {(on || hinted) && <circle class="g-ring" cx={p.x} cy={p.y} r={9} />}
            <circle class="g-dot" cx={p.x} cy={p.y} r={3.6} />
            <text x={l.x} y={l.y} text-anchor="middle">{id}</text>
          </g>;
        })}
      </svg>
      <div class="girih-board-caption"><span>{lesson.title}</span><span>{done ? 'Constructed with compass and straightedge' : `${tool === 'compass' ? 'Compass' : 'Straightedge'} · step ${step + 1} of ${total}`}</span></div>
    </div>
    <aside class="girih-guide" aria-live="polite">
      <div class="girih-steps" aria-hidden="true">{lesson.steps.map((_, i) => <span key={i} data-state={i < step ? 'done' : i === step && !done ? 'now' : undefined} />)}</div>
      <h3 class="girih-say"><Icon name={done ? 'check' : tool === 'compass' ? 'compass' : 'path'} size={20} />{done ? `You constructed the ${lesson.title.toLowerCase()}.` : cur.say}</h3>
      <p class="girih-status" data-tone={msg.tone}>{msg.text}</p>
      <div class="girih-actions">
        {done
          ? <button class="girih-button girih-button-primary" onClick={() => setPayoff(true)}><Icon name="star8" size={18} />See it tile</button>
          : <button class="girih-button" onClick={() => { setHint(true); setMsg({ text: `${role(tool, picked.length, want)}. It is glowing on the board.`, tone: 'info' }); }} disabled={drawing}><Icon name="spark" size={18} />Show me</button>}
        <button class="girih-button" onClick={() => { clearTimeout(timer.current); setStep(0); setPicked([]); setDrawing(false); setHint(false); setPayoff(false); setMsg({ text: 'A fresh sheet. Begin again from the first point.', tone: 'info' }); }}><Icon name="back" size={18} />Start again</button>
      </div>
      <section class="girih-idea">
        <h4>{lesson.idea.name}</h4>
        <p>{lesson.idea.text}</p>
        {lesson.found && <p class="girih-note">{lesson.found}</p>}
      </section>
    </aside>
    <Payoff lesson={lesson} open={payoff} onClose={() => setPayoff(false)} />
  </div>;
}

function Payoff({ lesson, open, onClose }: { lesson: LessonData; open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [box, setBox] = useState({ w: 1280, h: 800 });
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open) { setBox({ w: window.innerWidth, h: window.innerHeight }); if (!d.open) d.showModal(); }
    else if (d.open) d.close();
  }, [open]);
  const { a, b } = lesson.tile, cell = Math.hypot(a.x, a.y), px = Math.max(132, Math.min(230, box.w / 5)), u = cell / px;
  const W = box.w * u, H = box.h * u;
  const cells = useMemo(() => {
    if (!open) return [];
    const list = latticeCover(a, b, W, H, cell);
    const far = Math.max(1, ...list.map(p => Math.hypot(p.x, p.y)));
    return list.map(p => ({ p, delay: Math.round(Math.hypot(p.x, p.y) / far * 1700) })).sort((x, y) => x.delay - y.delay);
  }, [open, W, H]);
  const id = `girih-tile-${lesson.id}`;
  return <dialog ref={ref} class="girih-payoff" style={{ background: SCHEMES[lesson.id].ground }} onClose={onClose} aria-label={`${lesson.title} repeated across the screen`}>
    {open && <>
      <svg class="girih-payoff-art" viewBox={`${-W / 2} ${-H / 2} ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><GlazeLight id="girih-wall-light" /><g id={id}><Glaze lesson={lesson} light="girih-wall-light" /></g></defs>
        {cells.map(({ p, delay }) => <g key={`${p.x},${p.y}`} transform={`translate(${p.x} ${p.y})`}><use href={`#${id}`} class="girih-bloom" style={{ animationDelay: `${delay}ms` }} /></g>)}
      </svg>
      <div class="girih-payoff-light" aria-hidden="true" />
    </>}
    <div class="girih-payoff-card">
      <h3>{lesson.title}</h3>
      <p>{lesson.payoff}</p>
      <button class="girih-button girih-button-primary" onClick={() => ref.current?.close()} autoFocus>Back to the board</button>
    </div>
  </dialog>;
}
