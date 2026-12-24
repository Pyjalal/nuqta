import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Screen, Button, Icon, ProgressRosette } from '../../ui';
import { clamp } from '../../ui/motion';
import { get, set } from '../../store';
import Bench from './Bench';
import { createElement, trace, GLASSES, WHITE, type ElementType, type OpticalElement, type RayEvent, type Subject, type TraceResult } from './rays';
import { missions, names, type Measurement } from './missions';
import { subjectPath } from './subject';
import './optics.css';

type Saved = { elements: OpticalElement[]; subject: Subject; completed: boolean; ledger: Measurement[] };
type Notebook = Record<string, Saved>;
const MAX = 18;
const num = (v: unknown) => typeof v === 'number' && Number.isFinite(v);
const tidy = (e: OpticalElement): OpticalElement => ({ ...e, x: clamp(e.x, 25, 875), y: clamp(e.y, 25, 495), size: clamp(e.size, 20, 400), angle: ((Math.round(e.angle) % 360) + 360) % 360 });
/** sin i / sin r, for light entering glass from air at a measurable angle. */
const sahl = (e?: RayEvent) => e && e.kind === 'refract' && e.n1 === 1 && e.incomingAngle > .5 ? Math.sin(e.incomingAngle * Math.PI / 180) / Math.sin(e.outgoingAngle * Math.PI / 180) : null;
const fixed = (v: number | null | undefined, d: number, unit = '') => v == null ? '—' : v.toFixed(d) + unit;
function readNotebook(): Notebook {
  const data = get<Record<string, Partial<Saved>>>('optics:notebook', {}), out: Notebook = {};
  for (const m of missions) {
    const v = data && typeof data === 'object' ? data[m.id] : null;
    if (!v || !Array.isArray(v.elements) || v.elements.length > MAX) continue;
    const elements = v.elements.filter(e => e && typeof e.id === 'string' && e.type in names && [e.x, e.y, e.angle, e.size].every(num)).map(tidy);
    if (new Set(elements.map(e => e.id)).size !== elements.length) continue;
    const ledger = (Array.isArray(v.ledger) ? v.ledger : []).filter(r => r && num(r.number) && num(r.hits) && typeof r.kind === 'string' && typeof r.element === 'string' && [r.incidence, r.outgoing, r.ratio].every(x => x == null || num(x))).slice(-6);
    out[m.id] = { elements, ledger, subject: v.subject === 'arch' ? 'arch' : 'star', completed: v.completed === true };
  }
  return out;
}

const tint = (w: number) => w === WHITE ? '#fff1d6' : w < 500 ? '#86a9ff' : w < 600 ? '#d6f078' : '#ff8a64';
/** Its value at once while the element is on screen; off screen, only once it has stopped changing. */
function useWhenSeen<T>(value: T) {
  const box = useRef<HTMLElement>(null), seen = useRef(true), kept = useRef(value), [, show] = useState(0);
  if (seen.current) kept.current = value;
  useEffect(() => { const io = new IntersectionObserver(e => { seen.current = e.at(-1)!.isIntersecting; if (seen.current) show(n => n + 1); }, { rootMargin: '80px' }); io.observe(box.current!); return () => io.disconnect(); }, []);
  useEffect(() => { if (kept.current === value) return; const t = setTimeout(() => { kept.current = value; show(n => n + 1); }, 500); return () => clearTimeout(t); }, [value]);
  return [box, kept.current] as const;
}
type Received = { result: TraceResult; elements: OpticalElement[]; subject: Subject };
function Receiver(props: Received) {
  const [box, shown] = useWhenSeen(props);
  return <section ref={box} class="optics-receiver" aria-label="Light received on screens"><div class="optics-section-title"><h3>On the screen</h3></div>{useMemo(() => received(shown), [shown])}</section>;
}
function received({ result, elements, subject }: Received) {
  const screens = elements.filter(e => e.type === 'screen');
  return !screens.length ? <p>Add a receiving screen to catch the rays.</p> : screens.map((screen, n) => {
    const r = result.screens[screen.id], hits = result.hits.filter(h => h.screenId === screen.id), img = r?.image?.sources && r.image.sources >= 3 ? r.image : null, k = 134 / screen.size;
    const blue = r?.colours.find(c => c.wavelength > 0 && c.wavelength < 500), red = r?.colours.find(c => c.wavelength > 600);
    const route = [...new Set(img?.route.map(v => names[elements.find(e => e.id === v.split(':')[1])?.type ?? 'screen'].toLowerCase()))];
    const text = img ? `${img.magnification < 0 ? 'Upside down' : 'Upright'}, magnification ${Math.abs(img.magnification).toFixed(2)}, blur ${img.blur.toFixed(1)} units${route.length ? `, through the ${route.join(' and ')}` : ''}.`
      : r?.count ? `${r.count} rays landed, spread ${r.spread.toFixed(1)} units${blue && red ? `, blue and red ${Math.abs(blue.mean - red.mean).toFixed(1)} units apart` : ''}.` : 'No light reaches this screen yet.';
    const half = img ? Math.abs(img.magnification) * img.objectSize / 2 : 0;
    return <div class="optics-screen-result" key={screen.id}><svg viewBox="0 0 300 150" role="img" aria-label={`Screen ${n + 1}: ${text}`}>
      <defs><filter id={`optics-blur-${n}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={img ? Math.min(30, img.blur) : 0}/></filter><clipPath id={`optics-face-${n}`}><rect x="60" y="8" width="180" height="134"/></clipPath></defs>
      <rect x="60" y="8" width="180" height="134" fill="#060c13" stroke="var(--gold)"/>
      <g stroke-opacity={img ? .7 : clamp(8 / hits.length, .08, .6)} stroke-width="1.2">{hits.map((h, i) => <line key={i} x1={img ? 52 : 62} x2={img ? 58 : 238} y1={75 + h.position * k} y2={75 + h.position * k} stroke={tint(h.wavelength)}/>)}</g>
      {img && half * k > .5 && <g clip-path={`url(#optics-face-${n})`}><g transform={`translate(150 ${75 + img.centre * k}) scale(${k} ${img.magnification < 0 ? -k : k})`}><path d={subjectPath(subject, half)} fill="#ffe4aa" fill-opacity={Math.min(1, .35 + img.count / 60)} filter={`url(#optics-blur-${n})`}/></g></g>}
      <path d="M60 75h-6m186 0h6" stroke="var(--gold)"/><text x="248" y="19" fill="var(--muted)" font-size="13">top</text><text x="248" y="142" fill="var(--muted)" font-size="13">bottom</text>
    </svg><p><strong>Screen {n + 1}</strong> {text}</p></div>;
  });
}

export default function Optics() {
  const [notebook, notebookSet] = useState(readNotebook);
  const [index, indexSet] = useState(() => { const n = get<number>('optics:active', 0); return Number.isInteger(n) ? clamp(n, 0, missions.length - 1) : 0; });
  const mission = missions[index], saved = notebook[mission.id];
  const [elements, elementsSet] = useState(() => saved?.elements ?? mission.setup());
  const [subject, subjectSet] = useState<Subject>(saved?.subject ?? mission.subject ?? 'star');
  const [ledger, ledgerSet] = useState<Measurement[]>(saved?.ledger ?? []);
  const [selected, selectedSet] = useState<string | null>(elements[0]?.id ?? null);
  const [addType, addTypeSet] = useState<ElementType>('mirror');
  const [feedback, feedbackSet] = useState('');
  const serial = useRef(0);
  const result = useMemo(() => trace(elements), [elements]);
  const sel = elements.find(e => e.id === selected);
  const optic = (e: RayEvent) => e.kind !== 'pass';
  const event = result.events.find(e => optic(e) && e.elementId === selected) ?? result.events.find(optic);
  const eventName = event ? names[elements.find(e => e.id === event.elementId)?.type ?? 'screen'] : '';
  const done = missions.filter(m => notebook[m.id]?.completed).length;
  const latest = useRef({ notebook, mission, elements, subject, ledger });
  latest.current = { notebook, mission, elements, subject, ledger };
  function save(completed?: boolean) {
    const s = latest.current, next = { ...s.notebook, [s.mission.id]: { elements: s.elements, subject: s.subject, ledger: s.ledger, completed: completed ?? s.notebook[s.mission.id]?.completed ?? false } };
    latest.current.notebook = next; notebookSet(next); set('optics:notebook', next);
  }
  useEffect(() => { const t = setTimeout(save, 350); return () => clearTimeout(t); }, [elements, subject, ledger]);
  useEffect(() => () => save(), []);
  function choose(i: number) {
    save();
    const m = missions[i], s = latest.current.notebook[m.id], scene = s?.elements ?? m.setup();
    indexSet(i); elementsSet(scene); subjectSet(s?.subject ?? m.subject ?? 'star'); ledgerSet(s?.ledger ?? []); selectedSet(scene[0]?.id ?? null); feedbackSet('');
    set('optics:active', i);
  }
  function change(id: string, patch: Partial<OpticalElement>) { elementsSet(old => old.map(e => e.id === id ? tidy({ ...e, ...patch }) : e)); feedbackSet(''); }
  function add() {
    if (elements.length >= MAX) return;
    const id = `added-${Date.now()}-${serial.current++}`;
    elementsSet(old => [...old, createElement(addType, id, 330 + old.length % 5 * 55, 170 + old.length % 3 * 65)]); selectedSet(id); feedbackSet('');
  }
  function check() {
    if (mission.solved(elements, result, ledger)) { save(true); feedbackSet('Experiment complete. Your bench and readings are saved.'); }
    else feedbackSet(`Not yet. ${mission.hint}`);
  }
  function record() {
    ledgerSet(old => [...old, { number: (old.at(-1)?.number ?? 0) + 1, element: event ? eventName : 'Free path', incidence: event?.incomingAngle ?? null, outgoing: event?.outgoingAngle ?? null, kind: event?.kind ?? 'straight', hits: result.hits.length, ratio: sahl(event) }].slice(-6));
  }
  const sliders: [string, keyof OpticalElement, number, number, string][] = sel ? [['Across', 'x', 25, 875, ' units'], ['Down', 'y', 25, 495, ' units'], ['Turn', 'angle', 0, 359, '°'], [sel.type === 'point' ? 'Object height' : sel.type === 'beam' ? 'Beam width' : 'Height', 'size', 20, 400, ' units']] : [];
  const ratio = sahl(event);
  return <Screen title="Ibn al-Haytham’s Bench" back="/wisdom" seed={63021 + done} action={<ProgressRosette value={done / missions.length} size={56} label="Optics experiments completed" caption={`${done}/${missions.length}`}/>}><div class="optics">
    <nav class="optics-missions" aria-label="Optics experiments">{missions.map((m, i) => <button key={m.id} aria-pressed={i === index} onClick={() => choose(i)}><span>{notebook[m.id]?.completed ? <Icon name="check" size={17}/> : i + 1}</span><strong>{m.label}</strong></button>)}</nav>
    <section class="optics-laboratory" aria-label="Interactive optical bench"><div class="optics-section-title"><h2>{mission.title}</h2></div>
      <div class="optics-bench"><Bench elements={elements} result={result} selected={selected} subject={subject} onSelect={selectedSet} onChange={change} onCommit={save}/><div class="optics-caption"><span>Drag a fitting to move it, drag its brass ring to turn it</span></div></div>
      <div class="optics-readouts" aria-label="Live measurements"><div><span>Incidence</span><strong>{fixed(event?.incomingAngle, 1, '°')}</strong></div><div><span>{event?.kind === 'refract' ? 'Refraction' : event?.kind === 'tir' ? 'Reflected inside' : 'Reflection'}</span><strong>{fixed(event?.outgoingAngle, 1, '°')}</strong></div><div><span>sin i / sin r</span><strong>{fixed(ratio, 3)}</strong></div><div><span>Rays on screens</span><strong>{result.hits.length}</strong></div></div>
      <p class="optics-measure-note">{event ? `${eventName}: ${event.kind === 'tir' ? 'total internal reflection' : event.kind === 'refract' ? 'refraction' : 'reflection'}, angles from the dashed normal.` : 'The central ray meets no surface yet.'}</p>
    </section><section class="optics-tools" aria-label="Fittings and readings">
      <div class="optics-controls"><label class="optics-wide">Selected fitting<select value={selected ?? ''} onChange={e => selectedSet(e.currentTarget.value)}>{!elements.length && <option value="">No fittings</option>}{elements.map((e, i) => <option value={e.id} key={e.id}>{i + 1}. {names[e.type]}</option>)}</select></label>
        {sel && sliders.map(([label, key, min, max, unit]) => <label key={key}>{label}<input type="range" min={min} max={max} step="1" value={sel[key] as number} onInput={e => change(sel.id, { [key]: +e.currentTarget.value })} onChange={() => save()}/><output>{(sel[key] as number).toFixed(0)}{unit}</output></label>)}
        <label>Lit object<select value={subject} onChange={e => subjectSet(e.currentTarget.value as Subject)}><option value="star">Eight-point star</option><option value="arch">Pointed arch</option></select></label>
        <button class="optics-remove" disabled={!sel} onClick={() => { const rest = elements.filter(e => e.id !== selected); elementsSet(rest); selectedSet(rest[0]?.id ?? null); feedbackSet(''); }}>Remove this fitting</button>
      </div>
      <div class="optics-toolbox"><label>Add a fitting<select value={addType} onChange={e => addTypeSet(e.currentTarget.value as ElementType)}>{Object.entries(names).map(([type, name]) => <option key={type} value={type}>{name}</option>)}</select></label><Button variant="gold" onClick={add} disabled={elements.length >= MAX}>Place on bench</Button></div>
      {elements.length >= MAX && <p class="optics-measure-note">All {MAX} places on the bench are taken. Remove a fitting to add another.</p>}
      <p class="optics-keyboard">Keys on the bench: arrows move the selected fitting, Alt with arrows or [ and ] turn it, Shift takes bigger steps, N picks the next fitting.</p>
      <Receiver result={result} elements={elements} subject={subject}/>
      <section class="optics-ledger" aria-label="Measurement ledger"><div class="optics-section-title"><h3>Ledger of readings</h3><button onClick={record}>Record reading</button></div>{ledger.length ? <div class="optics-table-wrap"><table><caption>Last six readings for this experiment</caption><thead><tr><th>Reading</th><th>In</th><th>Out</th><th>sin i / sin r</th><th>Rays</th></tr></thead><tbody>{ledger.map(m => <tr key={m.number}><th scope="row">{m.number}. {m.element}<small>{m.kind === 'tir' ? 'total internal reflection' : m.kind}</small></th><td>{fixed(m.incidence, 1, '°')}</td><td>{fixed(m.outgoing, 1, '°')}</td><td>{fixed(m.ratio, 3)}</td><td>{m.hits}</td></tr>)}</tbody></table></div> : <p>Record a reading, change one fitting, record again, then compare.</p>}</section>
      <details class="optics-model"><summary>About this optical model</summary><p>A two-dimensional bench of geometrical optics. Every surface uses Snell’s law exactly, including total internal reflection; reflected light keeps the angle it arrived with. Glass indices come from Sellmeier equations: {GLASSES['N-BK7'].label} for the block and lenses, {GLASSES['N-SF11'].label} for the prism. Fresnel splitting, absorption, diffraction and interference are left out.</p><p>White light is sampled at 486, 588 and 656 nm. Curved fittings are spherical, so they focus only approximately. Magnification is fitted from where each part of the lit object lands; blur is the average spread of each part.</p><a href="https://www.schott.com/en-gb/products/optical-glass-p1000267/downloads" target="_blank" rel="noreferrer">SCHOTT optical glass data</a></details>
    </section><aside class="optics-guide"><span class="optics-kicker">Experiment {index + 1} of {missions.length}</span><h3>{mission.label}</h3><p>{mission.brief}</p><details class="optics-hint"><summary>Show a hint</summary><p>{mission.hint}</p></details><Button onClick={check}>Check experiment</Button>{feedback && <p class={`optics-feedback ${saved?.completed ? 'is-done' : ''}`} role="status">{feedback}</p>}
      {saved?.completed && <div class="optics-understood"><span class="optics-kicker">What the bench shows</span><p>{mission.explanation}</p>{index < missions.length - 1 && <Button variant="gold" onClick={() => choose(index + 1)}>Next experiment</Button>}</div>}
      <div class="optics-history"><h4>From the history of light</h4><p>{mission.history}</p><a href={mission.sourceUrl} target="_blank" rel="noreferrer">{mission.sourceTitle}</a></div>
      <button class="optics-reset" onClick={() => { const s = mission.setup(); elementsSet(s); selectedSet(s[0]?.id ?? null); feedbackSet('The starting arrangement is back. Completed experiments and readings are kept.'); }}>Reset this arrangement</button>
      <a class="optics-library" href={`#/lesson/optics/${mission.unit}`}>Practise the ideas behind this experiment</a></aside>
  </div></Screen>;
}
