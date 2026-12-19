import { useState } from 'preact/hooks';
import { hash, hijri } from '../../core';
import { Button, Icon, ProgressRosette, Screen } from '../../ui';
import { clock, Counter, dateKey, fastingSource, LocationPicker, PrivateNote, shiftDay, sunnahSource, timesFor, useNow, useSaved } from '../prayer/shared';
import type { Location } from '../prayer/shared';

type FastKind = 'ramadan' | 'sunnah' | 'qada';
type FastLog = Record<string, { kind: FastKind; qadaReduced: boolean }>;
const labels = { ramadan: 'Ramadan', sunnah: 'Voluntary / Sunnah', qada: 'Make-up / Qada' };
export default function Fasting() {
  const now = useNow(), today = dateKey(now), h = hijri(now);
  const [location, setLocation] = useSaved<Location | null>('location', null);
  const [logs, setLogs] = useSaved<FastLog>('fasting:log', {}), [qada, setQada] = useSaved('fasting:qada', 0);
  const [selected, setSelected] = useState(today), [kind, setKind] = useState<FastKind>(h.m === 9 ? 'ramadan' : 'sunnah');
  const [notice, setNotice] = useState('');
  const selectedDate = new Date(`${selected}T12:00:00`), selectedHijri = hijri(selectedDate);
  const forbidden = (selectedHijri.m === 10 && selectedHijri.d === 1) || (selectedHijri.m === 12 && selectedHijri.d >= 10 && selectedHijri.d <= 13);
  const times = location ? timesFor(location, now) : null;
  const upcoming = times && now > times.maghrib ? timesFor(location!, shiftDay(now, 1)) : times;
  const week = Array.from({ length: 7 }, (_, i) => shiftDay(now, i - 6));
  const total = Object.keys(logs).length;
  const ramadanCount = Object.entries(logs).filter(([key, value]) => value.kind === 'ramadan' && hijri(new Date(`${key}T12:00:00`)).y === h.y).length;
  function selectDate(value: string) { if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return; const date = new Date(`${value}T12:00:00`); if (!Number.isFinite(date.getTime()) || value > today) return; setSelected(value); setKind(logs[value]?.kind || (hijri(date).m === 9 ? 'ramadan' : 'sunnah')); setNotice(''); }
  function toggle() {
    if (logs[selected]) {
      const previous = logs[selected], copy = { ...logs }; delete copy[selected]; setLogs(copy);
      if (previous.qadaReduced) setQada(qada + 1);
      setNotice('Fast removed from your record.'); return;
    }
    if (forbidden) return;
    const reduce = kind === 'qada' && qada > 0;
    setLogs({ ...logs, [selected]: { kind, qadaReduced: reduce } });
    if (reduce) setQada(qada - 1);
    setNotice(reduce ? 'Make-up fast recorded. Your remaining count is reduced by one.' : 'Fast recorded privately on this device.');
  }
  const nextLabel = times && now < times.fajr ? 'Suhoor ends' : times && now < times.maghrib ? 'Iftar' : 'Next suhoor ends';
  const nextTime = upcoming ? now < upcoming.fajr ? upcoming.fajr : upcoming.maghrib : null;
  const seconds = nextTime ? Math.max(0, Math.floor((nextTime.getTime() - now.getTime()) / 1000)) : 0;
  return <Screen title="Fasting" seed={hash(`fasting:${today}:${total}`)}><div class="worship"><div class="w-grid"><div class="w-stack"><section class="w-card w-hero w-stack"><div class="w-row"><div><span class="w-eyebrow">{h.d} {h.monthName} · {h.y} AH</span><h2>A day of intention</h2></div><Icon name="crescent" size={32} /></div>{times && nextTime ? <><div class="w-row"><span>{nextLabel}</span><strong>{clock(nextTime, location)}</strong></div><div class="w-countdown" role="timer">{String(Math.floor(seconds / 3600)).padStart(2, '0')}:{String(Math.floor(seconds / 60) % 60).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</div><div class="w-row w-note"><span>Today’s Fajr · {clock(times.fajr, location)}</span><span>Today’s Maghrib · {clock(times.maghrib, location)}</span></div><p class="w-note">Suhoor ends at Fajr; iftar begins at Maghrib. Confirm with your local mosque’s timetable.</p></> : <p class="w-note">Choose a location for your calculated suhoor and iftar times.</p>}</section><section class="w-card"><LocationPicker location={location} onChange={setLocation} /></section><section class="w-card w-stack"><div class="w-row"><h3>Your last seven days</h3><Icon name="calendar" size={24} /></div><div class="w-fast-days">{week.map(day => { const key = dateKey(day); return <div key={key} class="w-fast-day"><span>{day.toLocaleDateString([], { weekday: 'narrow' })}</span><button aria-label={`View fast on ${day.toLocaleDateString()}`} aria-pressed={!!logs[key]} onClick={() => selectDate(key)}>{logs[key] ? <Icon name="check" size={16} /> : day.getDate()}</button></div>; })}</div><div class="w-stat-pair"><div><strong class="w-numeral">{total}</strong><p class="w-stats-label">Fasts recorded</p></div><div><strong class="w-numeral">{ramadanCount}</strong><p class="w-stats-label">Ramadan fasts · {h.y} AH</p></div></div></section></div><div class="w-stack"><section class="w-card w-stack"><span class="w-eyebrow">A private record</span><h3>Record a completed fast</h3><label class="w-field">Date<input type="date" max={today} value={selected} onChange={e => selectDate(e.currentTarget.value)} /></label><p class="w-note">{selectedHijri.d} {selectedHijri.monthName} {selectedHijri.y} AH</p><div class="w-segments" aria-label="Type of fast">{(Object.keys(labels) as FastKind[]).map(value => <button key={value} disabled={!!logs[selected]} aria-pressed={(logs[selected]?.kind || kind) === value} onClick={() => setKind(value)}>{labels[value]}</button>)}</div>{forbidden && <p class="w-status">This calculated date falls on Eid or a day of Tashriq, when fasting is not permitted. Confirm the date with your local moon-sighting authority.</p>}<Button variant={logs[selected] ? 'ghost' : 'primary'} disabled={forbidden && !logs[selected]} onClick={toggle}>{logs[selected] ? 'Remove completed fast' : 'Mark fast completed'}</Button>{notice && <p role="status" class="w-status">{notice}</p>}<p class="w-note">A record of what you completed, with no points and no comparisons.</p></section><section class="w-card"><Counter label="Missed fasts to make up" value={qada} onChange={setQada} /><p class="w-note">Adjust your own count. Recording a make-up fast reduces a positive count by one; removing that record restores it.</p></section><section class="w-card w-stack"><div class="w-row"><div><span class="w-eyebrow">Gentle reminders</span><h3>Days to remember</h3></div><ProgressRosette value={week.filter(day => !!logs[dateKey(day)]).length / 7} size={52} label="Days fasted in the last seven days" /></div><p class="w-note">Mondays, Thursdays, and the white days (13–15) are recommended for voluntary fasting, excluding prohibited days. Ramadan and Eid follow your local moon sighting.</p><a class="w-source" href={sunnahSource} target="_blank" rel="noreferrer">Hanafi source · Recommended fasting days</a><a class="w-source" href={fastingSource} target="_blank" rel="noreferrer">Hanafi source · Complete guide to fasting</a><p class="w-note">Ask a trusted scholar about personal obligations, exemptions and make-up fasts. This app’s guidance has not been independently reviewed by a scholar.</p></section></div></div><PrivateNote /></div></Screen>;
}
