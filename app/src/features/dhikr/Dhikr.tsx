import { useState } from 'preact/hooks';
import { hash } from '../../core';
import { starPath } from '../../art/geometry';
import { engine } from '../../engine';
import { Button, Screen } from '../../ui';
import { dateKey, haptic, PrivateNote, read, useNow, useSaved } from '../prayer/shared';

type Preset = { id: string; label: string; ar?: string; meaning?: string; source?: string };
type DayTotal = { total: number; rounds: number; credited: boolean };
type Totals = Record<string, DayTotal>;
const free: Preset = { id: 'free', label: 'Free remembrance', meaning: 'A quiet space for your own remembrance.' };
export default function Dhikr() {
  const now = useNow(), today = dateKey(now);
  engine.changed.value;
  const pack = engine.pack('adhkar');
  const presets: Preset[] = pack && engine.isLoaded('adhkar') ? [free, ...pack.units.flatMap(unit => unit.items.map(item => ({ id: item.id, label: item.tr || item.en, ar: item.ar, meaning: item.en, source: item.src })))] : [free];
  const [presetId, setPresetId] = useSaved('dhikr:preset', 'free');
  const [target, setTarget] = useSaved('dhikr:target', 33);
  const [sessions, setSessions] = useSaved<Record<string, number>>('dhikr:sessions', {});
  const [totals, setTotals] = useSaved<Totals>('dhikr:totals', {});
  const [vibrate, setVibrate] = useSaved('dhikr:haptics', true);
  const [notice, setNotice] = useState(engine.loaded ? '' : 'Your counter works offline. Presets could not be loaded.');
  const preset = presets.find(item => item.id === presetId) || free;
  const sessionKey = `${today}:${preset.id}:${target}`;
  const count = sessions[sessionKey] || 0;
  const daily = totals[today] || { total: 0, rounds: 0, credited: false };
  function tap() {
    const storedSessions = read<Record<string, number>>('dhikr:sessions', {});
    const current = storedSessions[sessionKey] || 0;
    const next = current >= target ? 1 : current + 1;
    const complete = next === target;
    const stored = read<Totals>('dhikr:totals', {}), day = stored[today] || { total: 0, rounds: 0, credited: false };
    let credited = day.credited;
    if (complete && !credited && engine.loaded) { engine.credit('dhikr', 10); credited = true; }
    setSessions({ ...storedSessions, [sessionKey]: next });
    setTotals({ ...stored, [today]: { total: day.total + 1, rounds: day.rounds + (complete ? 1 : 0), credited } });
    if (vibrate) haptic(complete ? 55 : 10);
    setNotice(complete ? 'Your round is complete. Tap again to begin a fresh round.' : '');
  }
  const weekTotal = Object.entries(totals).filter(([key]) => { const date = new Date(`${key}T12:00:00`); return (now.getTime() - date.getTime()) / 86400000 < 7 && key <= today; }).reduce((sum, [, value]) => sum + value.total, 0);
  return <Screen title="Dhikr" seed={hash(`dhikr:${today}:${daily.rounds}`)}><div class="worship"><div class="w-grid"><section class="w-card w-centre w-stack"><h2>{preset.label}</h2>{preset.ar && <p class="w-adhkar-ar" dir="rtl" lang="ar">{preset.ar}</p>}{preset.meaning && <p class="w-note">{preset.meaning}</p>}<button class="w-bead-button" onClick={tap} aria-label={`Count remembrance. ${count} of ${target}. Tap to add one.`}><svg viewBox="0 0 340 340" aria-hidden="true"><circle cx="170" cy="170" r="164" fill="#12365B" stroke="var(--gold)" /><circle cx="170" cy="170" r="118" fill="#0D2A49" stroke="#C9A24B" stroke-opacity=".6" /><path d={starPath(170, 170, 108, 16)} fill="none" stroke="#C9A24B" stroke-opacity=".22" />{Array.from({ length: target }, (_, i) => { const a = (i / target * 360 - 90) * Math.PI / 180; return <circle key={i} cx={170 + Math.cos(a) * 140} cy={170 + Math.sin(a) * 140} r={target === 33 ? 9 : 3.6} fill={i < count ? '#E8CC7A' : '#31577D'} />; })}</svg><span class="w-tasbih-count"><strong>{count}</strong><span>of {target} · tap to count</span></span></button><div class="w-segments" style={{ justifyContent: 'center' }} aria-label="Round target">{[33, 99, 100].map(value => <button key={value} aria-pressed={target === value} onClick={() => { setTarget(value); setNotice(''); }}>{value}</button>)}</div>{notice && <p role="status" class="w-status">{notice}</p>}</section><div class="w-stack"><section class="w-card w-stack"><h3>Your remembrance</h3><label class="w-field">Choose a preset<select value={preset.id} onChange={e => { setPresetId(e.currentTarget.value); setNotice(''); }}>{presets.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>{preset.source && <p class="w-note">Pack source: {preset.source}. Read the full reference and review status in <a href="#/sources">Sources</a>.</p>}<p class="w-note">33, 99 and 100 are counter targets. Choosing a target does not prescribe a count for a particular remembrance.</p><label class="w-toggle"><input type="checkbox" checked={vibrate} onChange={e => setVibrate(e.currentTarget.checked)} />Soft haptic tick, where supported</label><Button variant="ghost" disabled={count === 0} onClick={() => { setSessions({ ...sessions, [sessionKey]: 0 }); setNotice('Round reset. Your daily total is kept.'); }}>Reset this round</Button></section><section class="w-card w-stack"><div class="w-stat-pair"><div><strong class="w-numeral">{daily.total}</strong><p class="w-stats-label">Remembered today</p></div><div><strong class="w-numeral">{daily.rounds}</strong><p class="w-stats-label">Rounds today</p></div></div><div class="w-divider" /><div class="w-row"><span class="w-note">Last seven days</span><strong>{weekTotal.toLocaleString()}</strong></div><p class="w-note">The counter records your taps, not the value of your worship. Take your time.</p></section></div></div><PrivateNote /></div></Screen>;
}
