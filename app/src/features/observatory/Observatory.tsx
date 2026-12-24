import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { batch, signal } from '@preact/signals';
import { Icon, Screen } from '../../ui/components';
import { get } from '../../store';
import { crossings, look, moonAt, moonLook, planets, solarHour, sunHeight, sunset, turn } from './astro';
import { instant } from './heavens';
import { calm, clock, MAKKAH, describe, heading, named, onRete, place as placeOf, whereIs, type Mode, type Place, type Room } from './room';
import { Ribbon } from './Ribbon';
import Sky from './Sky';
import './observatory.css';

const HOUR = 3600000;
const phaseName = (cycle: number) => ['New Moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full Moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'][Math.floor(cycle * 8 + .5) % 8];
const deg = (v: number) => `${v.toFixed(0)}°`.replace('-0', '0').replace('-', '−');

function open(): Room & { mine: Place | null } {
  const mine = get<Place | null>('location', null), here = mine ?? MAKKAH, now = Date.now(), sky = instant(now, here.lat, here.lon);
  // Open on what the eye would go to first: the Moon, or the Sun by day, or the brightest star that is up.
  const first = sky.moon.alt > 6 ? 'moon' : sky.sun.alt > 0 ? 'sun' : 's' + [...named.keys()].find(i => whereIs('s' + i, sky).alt > 12), at = whereIs(first, sky);
  const room: Room = {
    t: signal(now), shown: signal(now), anchor: signal(now), place: signal(here), view: signal({ az: at.az, alt: Math.max(24, Math.min(48, at.alt * .62)), fov: 84 }), mode: signal<Mode>('sky'), target: signal(first),
    lines: signal(true), ring: signal(false), fly: signal(''), near: signal(false), rule: signal<number | null>(null), task: signal(null), go: t => { room.t.value = t; },
  };
  return { ...room, mine };
}

export default function Observatory() {
  const room = useMemo(open, []), { mine } = room, [playing, setPlaying] = useState(false), [live, setLive] = useState(true), motion = useRef(0);
  const halt = () => { cancelAnimationFrame(motion.current); setPlaying(false); setLive(false); };
  room.go = t => { if (motion.current) halt(); motion.current = 0; if (live) setLive(false); room.t.value = t; };
  /** Let the sky wheel to another moment instead of cutting to it. */
  const glide = (to: number, then?: () => void) => {
    halt(); const from = room.t.peek(), start = performance.now(), long = Math.min(2600, 700 + Math.abs(to - from) / HOUR * 130);
    if (calm()) { room.t.value = to; then?.(); return; }
    const step = (ms: number) => { const k = Math.min(1, (ms - start) / long), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; room.t.value = from + (to - from) * e; if (k < 1) motion.current = requestAnimationFrame(step); else { motion.current = 0; then?.(); } };
    motion.current = requestAnimationFrame(step);
  };
  const toNow = () => { const now = Date.now(); room.anchor.value = now; if (Math.abs(room.t.peek() - now) > 48 * HOUR) room.t.value = now - 12 * HOUR; glide(now, () => setLive(true)); };
  const tonight = () => {
    const { lat, lon } = room.place.peek(), base = room.anchor.peek(), noon = base + turn(180, 15 * solarHour(base, lon)) / 15 * HOUR, high = sunHeight(lat, lon);
    const dark = (sunset(base, lat, lon) ? crossings(high, noon, 13, -13).find(c => !c.up)?.t : null) ?? noon + 12 * HOUR; glide(dark, () => { if (high(dark) > -6) setNote('The Sun hardly dips tonight, so the sky stays bright.'); });
  };
  const play = () => {
    if (playing) { halt(); return; } halt(); setPlaying(true); let last = 0; const end = room.anchor.peek() + 24 * HOUR; if (room.t.peek() > end - HOUR) room.t.value = room.anchor.peek() - 24 * HOUR;
    const step = (ms: number) => { if (last && !document.hidden) room.t.value = Math.min(end, room.t.peek() + Math.min(50, ms - last) * 1500); last = ms; if (room.t.peek() < end) motion.current = requestAnimationFrame(step); else setPlaying(false); }; motion.current = requestAnimationFrame(step);
  };
  const [note, setNote] = useState('');
  useEffect(() => { const tick = setInterval(() => { if (live && !document.hidden) room.t.value = Date.now(); }, 15000); return () => clearInterval(tick); }, [live]);
  useEffect(() => { setNote(''); }, [room.mode.value, room.place.value]);
  useEffect(() => () => cancelAnimationFrame(motion.current), []);

  useEffect(() => { let wait = 0, last = 0; const stop = room.t.subscribe(t => { const gap = performance.now() - last; clearTimeout(wait); if (gap > 140) { last = performance.now(); room.shown.value = t; } else wait = setTimeout(() => { last = performance.now(); room.shown.value = t; }, 150 - gap) as unknown as number; }); return () => { clearTimeout(wait); stop(); }; }, []);
  const [lab, setLab] = useState<typeof import('./Panel') | null>(null), [notes, setNotes] = useState<typeof import('./Notes') | null>(null);
  useEffect(() => { import('./Notes').then(setNotes); const wait = setTimeout(() => import('./Panel').then(setLab), 1200); return () => clearTimeout(wait); }, []);

  const t = room.shown.value, place = room.task.value?.place ?? room.place.value, mode = room.mode.value, now = instant(t, place.lat, place.lon), id = room.target.value, at = whereIs(id, now), [en, ar] = describe(id), meaning = notes?.meaning(id);
  const minute = Math.round(t / 60000);
  const lists = useMemo(() => { const all = ['sun', 'moon', ...planets.map((_, i) => 'p' + i), ...[...named.keys()].map(i => 's' + i)].filter(x => mode !== 'astrolabe' || x === 'sun' || x[0] === 's' && onRete(place.lat).includes(+x.slice(1))).map(x => ({ x, up: whereIs(x, now).alt > 0, name: describe(x)[0] })); return [all.filter(a => a.up), all.filter(a => !a.up)]; }, [Math.round(minute / 5), place, mode]);
  const eq = placeOf(id, now), rise = useMemo(() => at.alt > 0 ? null : crossings(id === 'moon' ? x => moonLook(moonAt(x), x, place.lat, place.lon).alt : x => look(eq, x, place.lat, place.lon).alt, t, 25, id === 'sun' ? -.833 : 0).find(c => c.up)?.t ?? 0, [id, Math.round(minute / 15), place]);
  const pick = (x: string) => { room.target.value = x; if (mode === 'sky' && whereIs(x, now).alt > -3) room.fly.value = x + '@' + performance.now(); };
  const change = (m: Mode) => { if (m === 'astrolabe' && !lab) import('./Panel').then(setLab); batch(() => { room.mode.value = m; room.near.value = false; if (m !== 'astrolabe') room.task.value = null; if (m === 'astrolabe' && !onRete(place.lat).includes(+id.slice(1))) room.target.value = 'sun'; if (m === 'moon') room.target.value = 'moon'; }); };
  const phase = now.phase, light = now.sun.alt > -.833 ? 'Day' : now.sun.alt > -18 ? 'Twilight' : 'Night';

  const find = <label class="obs-find"><span class="obs-find-ar" lang="ar" dir="rtl">{ar}</span><span class="obs-find-text"><b>{en}</b>{meaning && <i>{meaning}</i>}<small>{at.alt > 0 ? `${deg(at.alt)} high, ${heading(at.az)} ${deg(at.az)}` : rise ? `Below the horizon. Rises ${clock(rise, place.tz, { hour: '2-digit', minute: '2-digit' })}` : 'Does not rise here today'}</small></span><Icon name="search" size={20} />
    <select aria-label={`Find a star, the Sun, the Moon or a planet. ${en} is chosen.`} value={id} onChange={e => pick(e.currentTarget.value)}>{['Above the horizon now', 'Below the horizon'].map((l, i) => <optgroup label={l}>{lists[i].map(o => <option value={o.x}>{o.name}</option>)}</optgroup>)}{!id.startsWith('s') || lists.flat().some(o => o.x === id) ? null : <option value={id}>{en}</option>}</select></label>;
  const time = <div class="obs-time"><p><b>{clock(t, place.tz, { hour: '2-digit', minute: '2-digit' })}</b><span>{light}<br />{clock(t, place.tz, { weekday: 'short', day: 'numeric', month: 'short' })}</span></p>
    <button class="obs-key" aria-pressed={live} onClick={toNow}>Now</button><button class="obs-key" onClick={tonight}>Tonight</button><button class="obs-key obs-play" aria-label={playing ? 'Pause' : 'Play a day of sky'} onClick={play}><Icon name={playing ? 'pause' : 'play'} size={18} /></button></div>;
  return <Screen title="The Observatory" back="#/more">
    <div class="obs" data-mode={mode}>
      <div class="obs-stage">
        <Sky room={room} />{mode === 'astrolabe' && lab && <lab.Astrolabe room={room} />}
        {mode === 'sky' && <div class="obs-tools">{([['Joining lines', 'path', room.lines], ['28 mansions of the Moon', 'crescent', room.ring]] as const).map(([l, icon, s]) => <button title={l} aria-label={l} aria-pressed={s.value} onClick={() => { s.value = !s.value; }}><Icon name={icon} size={20} /></button>)}<button title="Face the qibla" aria-label="Face the qibla" onClick={() => { room.fly.value = 'qibla@' + performance.now(); }}><Icon name="mihrab" size={20} /></button></div>}
        <div class="obs-deck">
          {mode === 'sky' && <>{find}{time}<Ribbon room={room} /></>}
          {mode === 'moon' && <><div class="obs-moon"><p><b>{phaseName(phase.cycle)}</b><small>{now.moon.alt > 0 ? `${deg(now.moon.alt)} high, ${heading(now.moon.az)}` : 'Below the horizon now'}</small></p><dl><div><dt>Lit</dt><dd>{(phase.lit * 100).toFixed(0)}%</dd></div><div><dt>Age</dt><dd>{phase.age.toFixed(1)} days</dd></div><div><dt>Distance</dt><dd>{Math.round(now.moonEq.km / 1000)},000 km</dd></div></dl></div>{time}<Ribbon room={room} /></>}
          {mode === 'astrolabe' && lab && <lab.default room={room} find={find} time={clock(t, place.tz, { hour: '2-digit', minute: '2-digit' })} glide={glide} halt={halt} />}
          {mode !== 'astrolabe' && <button class="obs-where" onClick={() => document.querySelector('.obs-set')?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'center' })}><Icon name="pin" size={16} />{place.name.split(',')[0]}<small>Change place or date</small></button>}
          {note && <p class="obs-note" role="status">{note}</p>}
          {!room.task.value && <div class="obs-tabs" role="group" aria-label="Instrument">{([['sky', 'Sky'], ['astrolabe', 'Astrolabe'], ['moon', 'Moon']] as const).map(([m, l]) => <button aria-pressed={mode === m} onClick={() => change(m)}>{l}</button>)}</div>}
        </div>
      </div>
      {notes && <notes.default room={room} mine={mine} halt={halt} />}
    </div>
  </Screen>;
}
