import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { ComponentChildren, TargetedPointerEvent } from 'preact';
import { Button, cx } from '../../ui';
import { hash } from '../../core';
import { starPath } from '../../art/geometry';
import { type LatLon, MONTHS, bearing, ceToAh, ahToCe, dry, fewest, hijriToCivil, hijriJd, km, monthOf, poleGap, sail } from './geo';
import { type Ask as AskT, place } from './routes';
import type { Engine } from './engine';

type Of<K extends AskT['k']> = Extract<AskT, { k: K }>;
type P<K extends AskT['k']> = { ask: Of<K>; engine: Engine; stop: LatLon; judge: (right: boolean, say: string) => void; shown: boolean; won: boolean };
const comma = (n: number) => Math.round(n).toLocaleString('en');
const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];

/** One question. A wrong answer explains itself and can be tried again; after two, the answer can be shown. */
export function Ask({ ask, id, engine, stop, onWin }: { ask: AskT; id: string; engine: Engine; stop: LatLon; onWin: () => void }) {
  const [say, setSay] = useState<{ right: boolean; text: string; n: number } | null>(null), [misses, setMisses] = useState(0), [shown, setShown] = useState(false);
  const won = !!say?.right, note = useRef<HTMLDivElement>(null);
  useEffect(() => () => { engine.overlay(null); }, [id]);
  useEffect(() => { if (say) note.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, [say]);
  const judge = (right: boolean, text: string) => { if (won) return; setSay({ right, text, n: (say?.n ?? 0) + 1 }); if (right) onWin(); else setMisses(misses + 1); };
  const props = { engine, stop, judge, shown, won };
  return <div class="ri-ask">
    <h3 class="ri-q" tabIndex={-1}>{ask.q}</h3>
    {ask.k === 'pick' && <Pick ask={ask} {...props} id={id}/>}
    {ask.k === 'order' && <Order ask={ask} {...props} id={id}/>}
    {ask.k === 'date' && <Ruler ask={ask} {...props}/>}
    {(ask.k === 'wind' || ask.k === 'moon' || ask.k === 'snow') && <Wheel ask={ask} {...props}/>}
    {ask.k === 'star' && <Star ask={ask} {...props}/>}
    {ask.k === 'water' && <Water ask={ask} {...props}/>}
    {ask.k === 'measure' && <Measure ask={ask} {...props}/>}
    {ask.k === 'pin' && <Pin ask={ask} {...props}/>}
    <div ref={note} aria-live="polite">
      {say && !say.right && <div class="ri-say" key={say.n}><p>{say.text}</p>
        {misses > 1 && !shown && <button class="ri-link" onClick={() => setShown(true)}>Show me the answer</button>}</div>}
    </div>
  </div>;
}

/* ---------- a choice, with a reply for each */
function Pick({ ask, judge, shown, won, id }: P<'pick'> & { id: string }) {
  const [tried, setTried] = useState<number[]>([]), order = useMemo(() => shuffle(ask.a.map((_, i) => i), id), [id]);
  return <ul class="ri-picks">{order.map(i => { const [text, reply, right] = ask.a[i], used = tried.includes(i), hint = shown && right && !won; return <li key={i}>
    <button class={cx('ri-pick', used && (right ? 'right' : 'wrong'), hint && 'hint')} disabled={won || (used && !right)} onClick={() => { setTried([...tried, i]); judge(!!right, reply); }}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d={starPath(12, 12, 10, 8)}/>{used && !!right && <path class="tick" d="M7.5 12 11 15.5 17 9"/>}</svg><span>{text}{hint && <i>This is the sound one. Choose it to go on.</i>}</span></button>
  </li>; })}</ul>;
}
function shuffle<T>(list: T[], id: string): T[] {
  const a = list.slice(); let h = hash(id);
  for (let i = a.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a.every((v, i) => v === list[i]) ? [...a.slice(1), a[0]] : a;
}

/* ---------- order: tap the earliest first */
function Order({ ask, judge, shown, won, id }: P<'order'> & { id: string }) {
  const list = useMemo(() => shuffle(ask.a.map((_, i) => i), id), [id]), [put, setPut] = useState<number[]>([]);
  useEffect(() => { if (shown) setPut(ask.a.map((_, i) => i)); }, [shown]);
  const good = put.findIndex((v, i) => v !== i), kept = good < 0 ? put.length : good, word = ['', 'The first is right.', 'The first two are right.', 'The first three are right.'];
  return <><ol class="ri-order">{list.map(i => { const at = put.indexOf(i); return <li key={i}><button class={cx('ri-pick', at >= 0 && 'on', won && 'right')} disabled={won} aria-pressed={at >= 0} onClick={() => setPut(at >= 0 ? put.slice(0, at) : [...put, i])}>
    <b aria-label={at >= 0 ? `Place ${at + 1}` : 'Not placed'}>{at >= 0 ? at + 1 : ''}</b><span>{ask.a[i][0]}{won && <i>{ask.a[i][1]}</i>}</span></button></li>; })}</ol>
    {!won && <Check ready={put.length === ask.a.length} wait="Tap them in order" onClick={() => {
      if (good < 0) { judge(true, ''); return; }
      judge(false, `${word[kept] || 'Something else comes first.'} Look again at “${ask.a[put[good]][0]}”: something here belongs before it.`); setPut(put.slice(0, kept));
    }}/>}</>;
}
const Check = ({ ready = true, wait = '', onClick }: { ready?: boolean; wait?: string; onClick: () => void }) => <div class="ri-check"><Button disabled={!ready} onClick={onClick}>{ready ? 'Check' : wait}</Button></div>;

/** A slider with − and + for small steps. */
function Slide({ label, value, min, max, step, text, set, big }: { label: string; value: number; min: number; max: number; step: number; big?: ComponentChildren; text: string; set: (v: number) => void }) {
  const to = (v: number) => set(Math.min(max, Math.max(min, v)));
  return <div class="ri-slide"><div class="ri-read"><span>{label}</span><b>{big ?? text}</b></div>
    <button aria-label={`${label}: less`} onClick={() => to(value - step)}>−</button><input type="range" aria-label={label} aria-valuetext={text} min={min} max={max} step={step} value={value} onInput={e => set(+e.currentTarget.value)}/><button aria-label={`${label}: more`} onClick={() => to(value + step)}>+</button></div>;
}
/** Drag anywhere on a drawing; the point comes back in its own units. */
function useDrag(f: (x: number, y: number) => void) {
  const at = (e: TargetedPointerEvent<SVGSVGElement>) => { const s = e.currentTarget, p = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM()!.inverse()); f(p.x, p.y); };
  return { onPointerDown: (e: TargetedPointerEvent<SVGSVGElement>) => { e.currentTarget.setPointerCapture(e.pointerId); at(e); }, onPointerMove: (e: TargetedPointerEvent<SVGSVGElement>) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) at(e); } };
}

/* ---------- two calendars on one ruler */
function Ruler({ ask, judge, shown, won }: P<'date'>) {
  const fromAh = ask.from === 'ah', truth = fromAh ? hijriToCivil(ask.year, ask.month ?? 6, 15).y : Math.floor(ceToAh(ask.year + .6));
  const given = fromAh ? ahToCe(ask.year + ((ask.month ?? 6) - .5) / 12) : ask.year + .6, left = Math.floor((given - 74) / 10) * 10, span = 120;
  const lo = fromAh ? left : Math.ceil(ceToAh(left)), hi = fromAh ? left + span : Math.floor(ceToAh(left + span)), [v, setV] = useState(lo + 26);
  useEffect(() => { if (shown) setV(truth); }, [shown]);
  const X = (ce: number) => 14 + (ce - left) / span * 332, at = fromAh ? v + .5 : ahToCe(v + .5), drag = useDrag(x => { if (won) return; const ce = left + (x - 14) / 332 * span; setV(Math.round(Math.min(hi, Math.max(lo, fromAh ? ce - .5 : ceToAh(ce) - .5)))); });
  const ticks = (a: number, b: number) => Array.from({ length: Math.floor(b / 5) - Math.ceil(a / 5) + 1 }, (_, i) => (Math.ceil(a / 5) + i) * 5);
  const name = fromAh ? 'Common era' : 'Hijri year', opposite = fromAh ? Math.floor(ceToAh(v + .5)) : Math.floor(ahToCe(v + .5));
  return <><svg class="ri-tool ri-ruler" viewBox="0 0 360 128" {...drag}>
    <rect x="4" y="20" width="352" height="88" rx="7"/><path class="mid" d="M4 64H356"/>
    {ticks(ceToAh(left), ceToAh(left + span)).map(t => { const x = X(ahToCe(t)); return <g key={'a' + t}><path d={`M${x} 64V${t % 10 ? 57 : 50}`}/>{t % 20 === 0 && <text x={x} y="42">{t}</text>}</g>; })}
    {ticks(left, left + span).map(t => <g key={'c' + t}><path d={`M${X(t)} 64V${t % 10 ? 71 : 78}`}/>{t % 20 === 0 && <text x={X(t)} y="94">{t}</text>}</g>)}
    <text class="cap" x="8" y="14">Hijri</text><text class="cap" x="8" y="123">Common era</text>
    <path class="thread" d={`M${X(at)} 12V116`}/><path class="bead" d={starPath(X(at), 64, 9, 8)}/>
  </svg>
    <Slide label={name} value={v} min={lo} max={hi} step={1} text={fromAh ? `${v} CE, opposite ${opposite} AH` : `${v} AH, opposite ${opposite} CE`} big={fromAh ? `${v} CE` : `${v} AH`} set={n => !won && setV(n)}/>
    {!won && <Check onClick={() => { const off = v - truth; if (Math.abs(off) <= ask.tol) judge(true, ''); else judge(false, `The thread is ${Math.abs(off)} years too ${off < 0 ? 'early' : 'late'}. Find ${ask.year} on the ${fromAh ? 'upper' : 'lower'} scale first (each small mark is five years), then follow the thread straight ${fromAh ? 'down' : 'up'}.`); }}/>}</>;
}

/* ---------- a wheel of months: for winds, for the moon, for snow */
function Wheel({ ask, engine, judge, shown, won }: P<'wind' | 'moon' | 'snow'>) {
  const anchor = ask.k === 'moon' ? monthOf(...ask.know) : 0;
  const good = (m: number) => ask.k === 'wind' ? sail(m, ask.line) === 'fair' : ask.k === 'snow' ? ask.open.includes(m) : m === monthOf(...ask.find);
  const [m, setM] = useState(ask.k === 'moon' ? (anchor + 5) % 12 + 1 : ask.k === 'wind' ? (good(4) ? 7 : 4) : 2), el = useRef<SVGSVGElement>(null);
  useEffect(() => { if (shown) setM([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(good).at(-1)!); }, [shown]);
  useEffect(() => { if (ask.k === 'wind') engine.overlay({ kind: 'wind', month: m, line: ask.line }); }, [m]);
  useEffect(() => { if (ask.k === 'wind') engine.fit(ask.line, 14); }, []);
  const turn = (n: number) => { if (!won) setM((m - 1 + n + 12) % 12 + 1); };
  const drag = useDrag((x, y) => { if (won) return; const r = Math.hypot(x - 120, y - 120); if (r > 30) setM(Math.floor(((Math.atan2(y - 120, x - 120) * 180 / Math.PI + 90 + 15 + 360) % 360) / 30) + 1); });
  const wedge = (i: number) => { const a = (i * 30 - 105) * Math.PI / 180, b = a + Math.PI / 6, p = (r: number, t: number) => `${120 + r * Math.cos(t)} ${120 + r * Math.sin(t)}`; return `M${p(56, a)}L${p(108, a)}A108 108 0 0 1 ${p(108, b)}L${p(56, b)}A56 56 0 0 0 ${p(56, a)}Z`; };
  const answer = () => {
    if (good(m)) return judge(true, '');
    if (ask.k === 'wind') { const s = sail(m, ask.line); return judge(false, s === 'gale' ? `In ${MONTHS[m - 1]} the wind goes your way, but it is a gale. Ships were broken in it and harbours stayed shut. Look for the same wind, gentler.` : s === 'slack' ? `${MONTHS[m - 1]} is the turning of the year at sea: calms, then squalls from anywhere. The arrows have nearly stopped.` : `In ${MONTHS[m - 1]} the arrows blow against your course. Turn the wheel until they run along the dotted line.`); }
    if (ask.k === 'snow') return judge(false, m === 4 || m === 11 ? `${MONTHS[m - 1]} is the edge of the season. The valley is mild, but the pass is ${m === 4 ? 'still deep in old snow' : 'closing again'}.` : `In ${MONTHS[m - 1]} the pass lies under metres of snow. Animals sink to the belly, and there is no grass on the far side.`);
    const years = ask.find[0] - ask.know[0], days = Math.round(years * 365.25 - (hijriJd(...ask.find) - hijriJd(...ask.know)));
    judge(false, `Start from the marked month. ${years === 1 ? 'One lunar year is about 11 days shorter than a solar one' : `In ${years} lunar years the date slips back about 11 days each year, some ${days} days in all`}, so count backwards round the wheel${years === 1 ? ', and only a little' : ''}.`);
  };
  return <><svg ref={el} class="ri-tool ri-wheel" viewBox="0 0 240 240" tabindex={0} role="slider" aria-label="Month" aria-valuemin={1} aria-valuemax={12} aria-valuenow={m} aria-valuetext={MONTHS[m - 1]} {...drag}
    onKeyDown={e => { const n = ({ ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 } as Record<string, number>)[e.key]; if (n) { e.preventDefault(); turn(n); } }}>
    <circle class="rim" cx="120" cy="120" r="115"/>
    {MONTHS.map((name, i) => { const a = (i * 30 - 90) * Math.PI / 180, on = i + 1 === m; return <g key={name} class={cx('month', on && 'on', i + 1 === anchor && 'known')}><path d={wedge(i)}/><text x={120 + 83 * Math.cos(a)} y={120 + 83 * Math.sin(a) + 5}>{name.slice(0, 3)}</text>{i + 1 === anchor && <path class="moon" transform={`translate(${120 + 62 * Math.cos(a)} ${120 + 62 * Math.sin(a)})`} d="M2-5A5 5 0 1 0 2 5A6.5 6.5 0 0 1 2-5Z"/>}</g>; })}
    <circle class="hub" cx="120" cy="120" r="52"/><text class="now" x="120" y="126">{MONTHS[m - 1]}</text>
  </svg>
    {ask.k === 'moon' && <p class="ri-key"><svg viewBox="-7 -7 14 14" width="16" height="16" aria-hidden="true"><path d="M2-5A5 5 0 1 0 2 5A6.5 6.5 0 0 1 2-5Z"/></svg>is where it fell in {ask.know[0]} AH</p>}
    {!won && <Check onClick={answer}/>}</>;
}

/* ---------- the sighting arm */
const SKY = [[70, 26], [130, 18], [186, 34], [246, 20], [222, 74], [96, 60], [150, 84], [280, 108], [60, 104], [120, 128], [200, 150], [40, 52]];
function Star({ ask, engine, stop, judge, shown, won }: P<'star'>) {
  const gap = poleGap(ask.year), lat = stop[0], [arm, setArm] = useState(lat > 30 ? 12 : 46), [night, setNight] = useState(0), R = 204, ox = 24, oy = 184, off = useRef(0);
  useEffect(() => () => cancelAnimationFrame(off.current), []);
  useEffect(() => { if (shown) { setArm(Math.round(lat * 2) / 2); setNight(12); } }, [shown]);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (night === 12 && !won) box.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [night === 12]);
  const pass = () => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setNight(12); return; } const t0 = performance.now(), go = (t: number) => { const n = Math.min(12, Math.max(.01, (t - t0) / 260)); setNight(n); if (n < 12) off.current = requestAnimationFrame(go); }; off.current = requestAnimationFrame(go); };
  const on = (alt: number, r = R): [number, number] => [ox + r * Math.cos(alt * Math.PI / 180), oy - r * Math.sin(alt * Math.PI / 180)];
  const [px, py] = on(lat, R - 24), rad = gap * Math.PI / 180 * (R - 24), star = (h: number): [number, number] => { const a = (h * 15 + 60) * Math.PI / 180; return [px + rad * Math.cos(a), py - rad * Math.sin(a)]; };
  const drag = useDrag((x, y) => { if (!won) setArm(Math.round(Math.max(0, Math.min(62, Math.atan2(oy - y, x - ox) * 180 / Math.PI)) * 2) / 2); });
  const trail = Array.from({ length: Math.round(night * 4) + 1 }, (_, i) => star(i / 4).map(v => v.toFixed(1)).join(' ')), [sx, sy] = star(night), [ax, ay] = on(arm);
  return <><svg class="ri-tool ri-star" viewBox="0 0 300 204" {...drag}>
    <defs><linearGradient id="ri-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#061426"/><stop offset="1" stop-color="#1d4566"/></linearGradient><clipPath id="ri-sky"><rect width="300" height="204" rx="10"/></clipPath></defs>
    <g clip-path="url(#ri-sky)"><rect width="300" height="204" fill="url(#ri-dusk)"/>
    {SKY.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? .9 : 1.4} fill="#f5ecd7" opacity=".7"/>)}
    <path class="arc" d={`M${on(0)}A${R} ${R} 0 0 0 ${on(63)}`}/>
    {Array.from({ length: 13 }, (_, i) => i * 5).map(d => <g key={d}><path class="arc" d={`M${on(d, R)}L${on(d, R + (d % 10 ? 5 : 9))}`}/>{d % 10 === 0 && d > 0 && d < 55 && <text x={on(d, R + 20)[0]} y={on(d, R + 20)[1] + 4}>{d}</text>}</g>)}
    <path class="trail" d={'M' + trail.join('L')}/>{(won || shown) && <circle class="trail whole" cx={px} cy={py} r={rad}/>}
    <path class="land" d={`M0 ${oy}H300V210H0Z`}/>
    <path class="arm" d={`M${ox} ${oy}L${ax} ${ay}`}/><circle class="pivot" cx={ox} cy={oy} r="6"/><circle class="grip" cx={on(arm, R - 70)[0]} cy={on(arm, R - 70)[1]} r="7"/>
    <path class="pole" d={starPath(sx, sy, 6, 8)}/></g>
  </svg>
    <div class="ri-arm" ref={box}><Slide label="Sighting arm" value={arm} min={0} max={62} step={.5} text={`${arm} degrees`} big={`${arm}°`} set={v => !won && setArm(v)}/></div>
    {!won && (night < 12 ? <div class="ri-check"><Button disabled={night > 0} onClick={pass}>Let the night pass</Button></div> : <Check onClick={() => { const off = arm - lat; engine.overlay({ kind: 'parallel', lat: arm, truth: Math.abs(off) <= 1.6 ? lat : undefined }); engine.fit([[arm, stop[1]], stop], 12); if (Math.abs(off) <= 1.6) judge(true, ''); else judge(false, `${Math.abs(off) <= gap + .6 ? 'You have the star itself, at one moment of its circle. Aim for the empty middle of the ring.' : `The arm is ${off > 0 ? 'above' : 'below'} the ring.`} At ${arm}° you would be ${comma(Math.abs(off) * 111)} km too far ${off > 0 ? 'north' : 'south'}: see the dashed line on the chart.`); }}/>)}</>;
}

/* ---------- water between wells */
function Water({ ask, judge, shown, won }: P<'water'>) {
  const { wells, carry } = ask, [halts, setHalts] = useState<number[]>([]), end = wells.length - 1, need = fewest(wells, carry);
  useEffect(() => { if (!shown) return; const best: number[] = []; let at = 0; while (wells[end].km - wells[at].km > carry) { let n = at; while (wells[n + 1].km - wells[at].km <= carry) n++; best.push(n); at = n; } setHalts(best); }, [shown]);
  const last = (i: number) => Math.max(0, ...halts.filter(h => h < i));
  return <><ol class="ri-wells">{wells.map((w, i) => { const fill = i === 0 || halts.includes(i), since = w.km - wells[last(i)].km, left = Math.max(0, 1 - since / carry), bad = i > 0 && since > carry && (fill || i === end); return <li key={w.name} class={cx(fill && 'fill', bad && 'dry')}>
    {i === 0 || i === end ? <div class="ri-well"><b>{w.name}</b><span>{i ? `${since} km since water` : 'skins full'}</span></div>
      : <button class="ri-well" aria-pressed={fill} disabled={won} onClick={() => setHalts(fill ? halts.filter(h => h !== i) : [...halts, i])}><b>{w.name}</b><span>{since} km since water{fill ? ', fill here' : ''}</span></button>}
    <i class="ri-skin" aria-hidden="true"><i style={{ transform: `scaleY(${i === 0 ? 1 : left})` }}/></i></li>; })}</ol>
    {!won && <Check onClick={() => { const at = dry(wells, halts, carry); if (at >= 0) { const from = last(at); judge(false, `The skins are empty before ${wells[at].name}: it is ${wells[at].km - wells[from].km} km from ${wells[from].name}, and you carry enough for ${carry}. Add a halt in between.`); } else if (halts.length > need) judge(false, `Everyone arrives, but with ${halts.length} halts. Each one costs half a day of drawing water. Two of your stations are close together: can you pass one?`); else judge(true, ''); }}/>}</>;
}

/* ---------- dividers on the chart */
function Measure({ ask, engine, judge, shown, won }: P<'measure'>) {
  const a = place(ask.from), b = place(ask.to), true_ = km(a, b), step = ask.max > 2000 ? 50 : 20, [v, setV] = useState(Math.round(ask.max * .08 / step) * step), [laid, setLaid] = useState(false);
  useEffect(() => { engine.fit([a, b], 22); }, []);
  useEffect(() => { if (shown) { setV(Math.round(true_ / step) * step); setLaid(true); } }, [shown]);
  useEffect(() => { engine.overlay({ kind: 'measure', a, b, km: v, shown: laid || won }); }, [v, laid, won]);
  return <><p class="ri-key">The brass dividers stand at the foot of the chart, above the scale. Open them until they would span the dotted line.</p>
    <Slide label="Dividers open to" value={v} min={0} max={ask.max} step={step} text={`${comma(v)} km`} set={n => { if (!won) { setV(n); setLaid(false); } }}/>
    {!won && <Check onClick={() => { setLaid(true); const off = v / true_ - 1; if (Math.abs(off) <= .15) judge(true, ''); else judge(false, `Laid along the line, they ${off < 0 ? 'fall short' : 'reach past it'}. ${off < -.4 ? 'Open them much wider.' : off < 0 ? 'Open them a little more.' : off > .5 ? 'Close them by about a third or more.' : 'Close them a little.'} Compare with the scale bar: how many of its lengths fit into the gap?`); }}/>}</>;
}

/* ---------- a place on the chart */
function Pin({ ask, engine, stop, judge, shown, won }: P<'pin'>) {
  const [at, setAt] = useState<LatLon | null>(null);
  useEffect(() => { engine.fitRoute(); engine.onPoint = p => setAt(p); return () => { engine.onPoint = () => {}; }; }, []);
  useEffect(() => { if (shown) setAt(stop); }, [shown]);
  useEffect(() => { engine.overlay({ kind: 'pin', at, truth: won ? stop : undefined }); }, [at, won]);
  return <>{!won && <p class="ri-key">Tap the chart where you think it is. You can move closer first. <button class="ri-link" onClick={() => setAt(engine.centre())}>Use the middle of the chart</button></p>}
    {!won && <Check ready={!!at} wait="Mark a place on the chart" onClick={() => { const d = km(at!, stop); if (d <= ask.tol) judge(true, ''); else { const way = COMPASS[Math.round(bearing(at!, stop) / 45) % 8]; judge(false, `Your mark is about ${comma(Math.round(d / 50) * 50)} km away. Go ${way}.`); } }}/>}</>;
}
