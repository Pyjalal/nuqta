import type { JSX } from 'preact';
import { useRef, useState } from 'preact/hooks';
import { batch } from '@preact/signals';
import { Icon } from '../../ui/components';
import { get, set } from '../../store';
import { solarHour } from './astro';
import { mission, passes, titles } from './missions';
import type { Room } from './room';
export { default as Astrolabe } from './Astrolabe';

/** The astrolabe's panel: free exploring, or one of the seven tasks. */
export default function Panel({ room, find, time, glide, halt }: { room: Room; find: JSX.Element; time: string; glide: (t: number) => void; halt: () => void }) {
  const [done, setDone] = useState<number[]>(() => get('observatory:missions', [])), [dial, setDial] = useState(0), [said, setSaid] = useState(''), [won, setWon] = useState(false), [hint, setHint] = useState(false), [pick, setPick] = useState(-1), before = useRef({ t: 0, target: 'sun' });
  const task = room.task.value, sun = solarHour(room.shown.value, (task?.place ?? room.place.value).lon);
  const start = (i: number) => { halt(); if (!room.task.peek()) before.current = { t: room.t.peek(), target: room.target.peek() }; const m = mission(i, room.anchor.peek(), room.place.peek()); batch(() => { room.task.value = m; room.near.value = false; room.rule.value = m.kind === 'rule' ? 12 : null; }); setDial(m.dial); setSaid(''); setWon(false); setHint(false); setPick(-1); glide(m.t); };
  const leave = () => { batch(() => { room.task.value = null; room.rule.value = null; room.near.value = false; }); glide(before.current.t); };
  if (!task) { const next = titles.findIndex((_, i) => !done.includes(i)), h = room.rule.value ?? sun; return <>{find}
    <p class="obs-read">Clock {time} <span>Rule reads {Math.floor(h)}:{String(Math.floor(h % 1 * 60)).padStart(2, '0')}{room.rule.value === null ? ', solar time' : ''}</span></p>
    <div class="obs-chips"><button class="obs-key" aria-pressed={room.near.value} onClick={() => { room.near.value = !room.near.value; }}>Look closer</button><button class="obs-key" aria-pressed={room.rule.value === null} onClick={() => { room.rule.value = null; }}>Rule on the Sun</button></div>
    <div class="obs-chips"><select class="obs-pick" aria-label="Choose a task" value={pick < 0 ? next < 0 ? 0 : next : pick} onChange={e => setPick(+e.currentTarget.value)}>{titles.map((n, i) => <option value={i}>{done.includes(i) ? '✓ ' : ''}{i + 1}. {n}</option>)}</select><button class="obs-go" onClick={() => start(pick < 0 ? next < 0 ? 0 : next : pick)}>Try it</button></div></>; }
  const check = () => {
    const a = { t: room.t.peek(), rule: room.rule.peek() ?? 12, dial };
    if (passes(task, a)) { halt(); const all = [...new Set([...done, task.id])]; set('observatory:missions', all); setDone(all); setWon(true); setSaid(''); if (task.kind !== 'dial') room.near.value = false; }
    else { const off = task.off(a); setSaid(`${off > 0 ? task.high : task.low}${Math.abs(off) < task.within * 3 ? ', but close' : ''}. Try again.`); }
  };
  return <div class="obs-task"><p class="obs-step">Task {task.id + 1} of 7<button onClick={leave}>Leave</button></p><h2>{task.title}</h2>
    {won ? <><p role="status"><b class="obs-right"><Icon name="check" size={18} />Correct.</b> {task.why}</p><div class="obs-chips"><button class="obs-go" onClick={() => task.id < 6 ? start(task.id + 1) : leave()}>{task.id < 6 ? 'Next task' : 'Finish'}</button></div></>
      : <><p>{hint ? task.hint : task.ask}</p>
        {task.kind === 'dial' && <div class="obs-dial"><button aria-label="Less" onClick={() => setDial(v => Math.max(0, v - task.step))}>−</button><input type="range" aria-label="Your reading in degrees" min={0} max={task.max} step={task.step} value={dial} onInput={e => { setDial(+e.currentTarget.value); setSaid(''); }} /><button aria-label="More" onClick={() => setDial(v => Math.min(task.max, v + task.step))}>+</button><output>{dial}°</output></div>}
        {said && <p class="obs-wrong" role="status">{said}</p>}
        <div class="obs-chips"><button class="obs-go" onClick={check}>Check</button><button class="obs-key" aria-pressed={hint} onClick={() => setHint(v => !v)}>{hint ? 'Question' : 'Hint'}</button><button class="obs-key" aria-pressed={room.near.value} onClick={() => { room.near.value = !room.near.value; }}>Look closer</button></div></>}</div>;
}
