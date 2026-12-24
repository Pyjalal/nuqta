import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Button, Icon, Screen, cx } from '../../ui';
import { useStore, set } from '../../store';
import { Engine } from './engine';
import { Seal } from './Seal';
import { lengthKm } from './geo';
import { type Ask as AskT, type Story, PLACES, ROUTES, legs, place } from './routes';
import './rihla.css';

const DO: Record<AskT['k'], string> = { pick: 'Decide what to do', order: 'Put it in order', date: 'Read the two calendars', wind: 'Choose a month to sail', moon: 'Follow the moon', snow: 'Choose a month to cross', star: 'Measure the star', water: 'Plan the water', measure: 'Measure the distance', pin: 'Mark it on the chart' };
let Ask: typeof import('./Ask').Ask; // the question tools come with the first story, so the chart is not kept waiting
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const list = (v: unknown): string[] => Array.isArray(v) ? v.filter(x => typeof x === 'string') : [];

export default function Rihla() {
  const saved = useStore<string>('rihla:route', ROUTES[0].id), doneStore = useStore<string[]>('rihla:done', []), at = useStore<Record<string, string>>('rihla:at', {}), south = useStore<boolean>('rihla:south', false);
  const route = ROUTES.find(r => r.id === saved.value) ?? ROUTES[0], done = list(doneStore.value), stops = route.stops;
  const next = stops.findIndex(s => !done.includes(s.id)), reach = next < 0 ? stops.length - 1 : next, stored = stops.findIndex(s => s.id === at.value?.[route.id]);
  const i = stored >= 0 && stored <= reach ? stored : reach, stop = stops[i], [, , name, ar] = PLACES[stop.at], isDone = done.includes(stop.id);
  const [stories, setStories] = useState<Record<string, Record<string, Story>>>({}), [failed, setFailed] = useState(false), [page, setPage] = useState<'story' | 'ask' | 'end'>('story'), [won, setWon] = useState(false), [note, setNote] = useState(''), [sources, setSources] = useState<Record<string, [string, string]> | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLElement>(null), panel = useRef<HTMLElement>(null), head = useRef<HTMLHeadingElement>(null), strip = useRef<HTMLOListElement>(null), engine = useRef<Engine | null>(null), [ready, setReady] = useState(false);
  const story = stories[route.id]?.[stop.id], secret = story?.ask.k === 'pin' && !isDone;
  const cover = stops.findIndex(s => stories[route.id]?.[s.id]?.ask.k === 'pin' && !done.includes(s.id)); // a place still to be found stays off the chart
  const live = useRef({ i, reach, stops }); live.current = { i, reach, stops };

  useEffect(() => {
    const e = new Engine(canvas.current!, south.peek()); engine.current = e;
    const room = () => { const wide = matchMedia('(min-width: 900px)').matches; const c = canvas.current!; e.pad = { l: wide ? 58 : 0, t: 0, r: wide ? (panel.current?.offsetWidth ?? 372) + 26 : 0, b: 0 }; e.keep = wide ? [] : [[c.clientWidth - 62, c.clientHeight - 116, c.clientWidth, c.clientHeight]]; };
    room(); e.onView = room;
    e.onPick = n => { const l = live.current; if (n > l.reach) setNote(n === l.reach + 1 ? `Next on this road. Work out ${PLACES[l.stops[l.reach].at][2]} first.` : 'The road has not come this far yet.'); else go(n); };
    setReady(true); return () => { e.destroy(); engine.current = null; };
  }, []);
  useEffect(() => { let on = true; setFailed(false); if (!stories[route.id]) Promise.all([route.load(), import('./Ask')]).then(([m, a]) => { Ask = a.Ask; if (on) setStories(s => ({ ...s, [route.id]: m.default })); }, () => { if (on) setFailed(true); }); return () => { on = false; }; }, [route.id]);
  const first = useRef(true), was = useRef('');
  // Bring the chart to the stop. A newly reached one has its road drawn; one to be found by eye stays off the chart.
  useEffect(() => {
    const e = engine.current; if (!e || !story) return;
    const fresh = was.current !== route.id; was.current = route.id;
    e.setRoute(route, done, i, secret ? i - 1 : reach); e.hidden(cover);
    if (fresh) { e.fitRoute(first.current); first.current = false; if (i) window.setTimeout(() => { if (engine.current === e && live.current.i === i) e.fitLeg(i); }, calm() ? 0 : 900); }
    else if (secret) e.fitRoute(); else if (i) e.fitLeg(i); else e.fitRoute();
    if (!fresh && !secret && i === reach && !isDone) e.travel(i);
  }, [ready, story, route.id, stop.id]);
  useEffect(() => { engine.current?.setSouth(south.value); }, [south.value]);
  useEffect(() => { if (!note) return; const t = window.setTimeout(() => setNote(''), 3600); return () => clearTimeout(t); }, [note]);
  useEffect(() => { const el = strip.current?.children[i] as HTMLElement | undefined; if (el) strip.current!.scrollTo({ left: el.offsetLeft - strip.current!.clientWidth / 2 + el.clientWidth / 2, behavior: calm() ? 'auto' : 'smooth' }); }, [i, route.id]);

  function top() { panel.current?.scrollTo({ top: 0 }); if (stage.current && stage.current.getBoundingClientRect().top < -4) stage.current.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); }
  function go(n: number) { const r = ROUTES.find(x => x.id === (saved.peek() || ROUTES[0].id)) ?? ROUTES[0]; setPage('story'); setWon(false); set('rihla:at', { ...at.peek(), [r.id]: r.stops[n].id }); top(); }
  function pickRoute(id: string) { setPage('story'); setWon(false); set('rihla:route', id); }
  function win() {
    set('rihla:at', { ...at.peek(), [route.id]: stop.id }); // stay here: without this the next stop would take over
    setWon(true); if (!isDone) set('rihla:done', [...list(doneStore.peek()), stop.id]);
    const e = engine.current!; e.setRoute(route, [...done, stop.id], i, Math.max(reach, i)); e.hidden(secret ? -1 : cover); if (secret) window.setTimeout(() => e.travel(i), 500);
  }
  function key(ev: KeyboardEvent) {
    const e = engine.current; if (!e || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const move = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[ev.key];
    if (move) e.nudge(...move); else if (ev.key === '+' || ev.key === '=') e.zoom(1.5); else if (ev.key === '-') e.zoom(1 / 1.5); else if (ev.key === '0') e.fitRoute(); else if (ev.key.toLowerCase() === 's') set('rihla:south', !south.peek()); else return;
    ev.preventDefault();
  }
  // The pressed button is gone after each step, so hand the focus to the new heading. Not on arrival.
  const here = `${route.id} ${stop.id} ${page}`, seen = useRef(here);
  useEffect(() => { const [road] = seen.current.split(' '); if (seen.current === here) return; seen.current = here; if (road === route.id) (page === 'ask' ? panel.current?.querySelector<HTMLElement>('.ri-q') : head.current)?.focus({ preventScroll: true }); }, [here]);
  const travelled = useMemo(() => route.stops.reduce((s, _, n) => n <= reach && !(n === i && secret) ? s + legs(route, n).flat().reduce((t, l) => t + (l.mode === 'T' ? 0 : lengthKm(l.line)), 0) : s, 0), [route, reach, i, secret]);
  const count = stops.filter(s => done.includes(s.id)).length, last = i === stops.length - 1, whole = next < 0;

  const onward = whole && last ? <Button onClick={() => { setPage('end'); engine.current?.fitRoute(); top(); }}>See the whole road</Button>
    : last ? null : <Button onClick={() => go(i + 1)}>{(stories[route.id]?.[stops[i + 1].id]?.ask.k === 'pin' && !done.includes(stops[i + 1].id)) ? 'Go on' : `On to ${PLACES[stops[i + 1].at][2]}`}<Icon name="arrow" size={18}/></Button>;

  return <Screen title="Rihla" back="/wisdom" seed={1325}><div class="rihla">
    <nav class="ri-routes" aria-label="Roads">{ROUTES.map(r => { const n = r.stops.filter(s => done.includes(s.id)).length; return <button key={r.id} aria-pressed={r.id === route.id} onClick={() => pickRoute(r.id)}><b>{r.name}</b><span>{n ? n === r.stops.length ? 'Complete' : `${n} of ${r.stops.length}` : r.when}</span><i style={{ transform: `scaleX(${n / r.stops.length})` }}/></button>; })}</nav>
    <section class="ri-stage" ref={stage}>
      <div class="ri-map" tabIndex={0} role="group" aria-label={`Chart. ${secret ? 'The next place is not marked yet' : `You are at ${name}`}. Arrow keys move it, plus and minus zoom, 0 shows the whole road, S turns south to the top.`} onKeyDown={key}>
        <canvas ref={canvas}/>
        <div class="ri-tools"><button aria-label="Zoom in" onClick={() => engine.current?.zoom(1.6)}>+</button><button aria-label="Zoom out" onClick={() => engine.current?.zoom(1 / 1.6)}>−</button><button aria-label="Show the whole road" onClick={() => engine.current?.fitRoute()}><Icon name="map" size={20}/></button>
          <button class="turn" aria-pressed={south.value} aria-label="South at the top, as al-Idrisi drew it" title="South at the top, as al-Idrisi drew it" onClick={() => set('rihla:south', !south.value)}><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path class="n" d="M12 2 16 12H8Z"/><path d="M12 22 8 12H16Z"/></svg></button></div>
        <p class={cx('ri-note', note && 'on')} role="status">{note}</p>
      </div>
      <aside class="ri-panel" ref={panel}>
        {page === 'end' ? <End route={route} onRead={() => go(0)} onRoad={pickRoute} done={done} head={head}/> : <article key={stop.id}>
          <header><p>{page === 'ask' ? <button class="ri-back" onClick={() => { setPage('story'); setWon(false); panel.current?.scrollTo({ top: 0 }); }}><Icon name="back" size={18}/>Read it again</button> : `${i + 1} of ${stops.length}`}<span>{stop.when}</span></p><h2 ref={head} tabIndex={-1}>{name}</h2><bdi lang="ar">{ar}</bdi></header>
          {failed ? <div class="ri-text"><p>This road could not be loaded. Check your connection.</p><Button onClick={() => location.reload()}>Try again</Button></div> : !story ? <div class="ri-text wait" aria-busy="true"/> : page === 'story' ? <div class="ri-text">
            <p>{story.text}</p>
            {isDone ? <><div class="ri-won small"><Seal id={stop.id} size={84}/><p>{story.ask.learn}</p></div><div class="ri-go">{onward}<Button variant="ghost" onClick={() => { setPage('ask'); setWon(false); panel.current?.scrollTo({ top: 0 }); }}>Work it out again</Button></div></>
              : <div class="ri-go"><Button onClick={() => { setPage('ask'); panel.current?.scrollTo({ top: 0 }); }}>{DO[story.ask.k]}</Button></div>}
            <details class="ri-src" onToggle={e => { if (e.currentTarget.open && !sources) import('./sources').then(m => setSources(m.default)); }}><summary>Where this comes from</summary>{sources && <ul>{story.src.map(s => <li key={s}>{sources[s][1] ? <a href={sources[s][1]} target="_blank" rel="noopener noreferrer">{sources[s][0]}</a> : sources[s][0]}</li>)}</ul>}</details>
          </div> : <div class="ri-text">
            {ready && <Ask key={stop.id} ask={story.ask} id={stop.id} engine={engine.current!} stop={place(stop.at)} onWin={win}/>}
            {won && <Won id={stop.id} learn={story.ask.learn}>{onward}</Won>}
          </div>}
        </article>}
      </aside>
    </section>
    <section class="ri-log" aria-label="Your road so far">
      <div class="ri-about"><h2>{route.name}</h2><bdi lang="ar">{route.ar}</bdi><p>{route.about}</p>{travelled > 0 && <p class="ri-km"><b>{(Math.round(travelled / 100) * 100).toLocaleString('en')} km</b> of road drawn{count ? `, ${count} ${count === 1 ? 'seal' : 'seals'} earned` : ''}</p>}</div>
      <ol class="ri-strip" ref={strip}>{stops.map((s, n) => { const got = done.includes(s.id), hide = n === reach && !got && stories[route.id]?.[s.id]?.ask.k === 'pin'; return <li key={s.id}><button aria-current={n === i ? 'step' : undefined} disabled={n > reach} aria-label={`${n + 1}. ${hide ? 'A place to find' : PLACES[s.at][2]}, ${s.when}${got ? ', seal earned' : n > reach ? ', not reached yet' : ''}`} onClick={() => go(n)}><Seal id={s.id} size={54} earned={got} plain/><b>{PLACES[s.at][2]}</b><span>{s.when}</span></button></li>; })}</ol>
    </section>
  </div></Screen>;
}

function Won({ id, learn, children }: { id: string; learn: string; children: preact.ComponentChildren }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => { el.current?.focus({ preventScroll: true }); el.current?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); }, []);
  return <div class="ri-won" ref={el} tabIndex={-1} role="status"><Seal id={id} size={112}/><p>{learn}</p><div class="ri-go">{children}</div></div>;
}
function End({ route, done, onRead, onRoad, head }: { route: typeof ROUTES[number]; done: string[]; onRead: () => void; onRoad: (id: string) => void; head: preact.RefObject<HTMLHeadingElement | null> }) {
  const n = route.stops.length, other = ROUTES.find(r => r.stops.some(s => !done.includes(s.id)));
  return <div class="ri-end"><h2 ref={head} tabIndex={-1}>The road is drawn</h2>
    <div class="ri-ring">{route.stops.map((s, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2; return <span key={s.id} style={{ left: `${50 + 40 * Math.cos(a)}%`, top: `${50 + 40 * Math.sin(a)}%` }}><Seal id={s.id} size={n > 12 ? 54 : 62} plain/></span>; })}<div><Seal id={route.id} size={128}/></div></div>
    <p>{n} stops, {n} seals. The chart keeps them, and any stop can be opened and worked again.</p>
    <div class="ri-go">{other && <Button onClick={() => onRoad(other.id)}>Next: {other.name}<Icon name="arrow" size={18}/></Button>}<Button variant="ghost" onClick={onRead}>Read this road again</Button></div></div>;
}
