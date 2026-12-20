import { useEffect, useMemo, useState } from 'preact/hooks';
import { hash, prayerTimes } from '../../core';
import { SunArc } from '../../art';
import { Button, Icon, ProgressRosette, Screen } from '../../ui';
import { clock, Counter, dateKey, defaultMethod, LocationPicker, PrivateNote, read, shiftDay, timesFor, useNow, useSaved, write } from './shared';
import type { Location, Method } from './shared';

type PrayerName = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
type Log = Record<string, Partial<Record<PrayerName, boolean>>>;
const names: PrayerName[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const labels = { fajr: 'Fajr', sunrise: 'Sunrise', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
const timeNames = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;

export default function Prayer() {
  const now = useNow(), today = dateKey(now);
  const [location, setLocation] = useSaved<Location | null>('location', null);
  const [method, setMethod] = useSaved<Method>('prayer:method', defaultMethod);
  const [logs, setLogs] = useSaved<Log>('prayer:log', {});
  const [qada, setQada] = useSaved('prayer:qada', 0);
  const [reminders, setReminders] = useSaved('prayer:reminders', false);
  const [notice, setNotice] = useState('');
  const times = location ? timesFor(location, now, method) : null;
  const tomorrow = location ? timesFor(location, shiftDay(now, 1), method) : null;
  const nextName = times ? names.find(name => Number.isFinite(times[name].getTime()) && times[name] > now) : undefined;
  const next = times && nextName ? { name: nextName, time: times[nextName] } : tomorrow && Number.isFinite(tomorrow.fajr.getTime()) ? { name: 'fajr' as PrayerName, time: tomorrow.fajr } : null;
  const remaining = next ? Math.max(0, Math.floor((next.time.getTime() - now.getTime()) / 1000)) : 0;
  const countdown = [Math.floor(remaining / 3600), Math.floor(remaining / 60) % 60, remaining % 60].map(n => String(n).padStart(2, '0')).join(':');
  const week = Array.from({ length: 7 }, (_, i) => shiftDay(now, i - 6));
  const checked = names.filter(name => logs[today]?.[name]).length;
  const forecast = useMemo(() => location ? Array.from({ length: 7 }, (_, i) => {
    const date = shiftDay(new Date(`${today}T12:00:00`), i + 1);
    return { date, times: prayerTimes(location.lat, location.lon, date, { ...method, asr: 2 }) };
  }) : [], [today, location?.lat, location?.lon, method.fajr, method.isha]);

  useEffect(() => {
    if (!reminders || !next || typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const key = `${dateKey(next.time)}:${next.name}`;
    const delay = next.time.getTime() - Date.now() + 1000;
    if (delay > 2147483647 || read(`prayer:notified:${key}`, false)) return;
    const timer = window.setTimeout(() => {
      write(`prayer:notified:${key}`, true);
      try { new Notification(`${labels[next.name]} time`, { body: 'Take a moment for prayer. Your learning can wait.', tag: `nuqta-${key}` }); } catch { setNotice('This browser cannot display reminders. Your times are still available here.'); }
    }, Math.max(0, delay));
    return () => clearTimeout(timer);
  }, [reminders, next?.name, next?.time.getTime()]);

  async function toggleReminders() {
    if (reminders) { setReminders(false); setNotice('Reminders turned off.'); return; }
    if (typeof Notification === 'undefined') { setNotice('This browser does not support notifications.'); return; }
    try {
      const permission = await Notification.requestPermission();
      setReminders(permission === 'granted');
      setNotice(permission === 'granted' ? 'Reminders are on while this page is open. Keep local mosque times as your reference.' : 'Notifications were not enabled. You can change this in browser settings.');
    } catch { setNotice('Notifications are unavailable. Prayer times remain available without them.'); }
  }
  function toggle(name: PrayerName) { setLogs({ ...logs, [today]: { ...logs[today], [name]: !logs[today]?.[name] } }); }

  return <Screen title="Prayer" seed={hash(`prayer:${today}:${checked}`)}><div class="worship">
    <div class="w-grid">
      <div class="w-stack">
        <section class="w-card w-hero">
          <span class="w-eyebrow">A rhythm for your day</span>
          {next ? <><div class="w-row"><h2>{labels[next.name]} is next</h2><Icon name="mihrab" size={30} /></div><div class="w-countdown" role="timer" aria-label={`Time until ${labels[next.name]}`}>{countdown}</div><p class="w-note">{clock(next.time, location)} · {location?.name}</p></> : <><h2>Make room for prayer.</h2><p class="w-note">Choose your location to see the rhythm of today.</p></>}
          {times && <SunArc times={times} now={now} />}
        </section>
        <section class="w-card"><LocationPicker location={location} onChange={setLocation} />{location && <p class="w-note" style={{ marginTop: 12 }}>Times shown in {location.tz || Intl.DateTimeFormat().resolvedOptions().timeZone}. Calculated estimates; confirm with your local mosque, especially at high latitudes.</p>}</section>
        <section class="w-card w-stack"><div class="w-row"><div><span class="w-eyebrow">A quiet record</span><h3>The last seven days</h3></div><Icon name="star8" size={26} /></div><div class="w-week">{week.map(day => { const key = dateKey(day), count = names.filter(n => logs[key]?.[n]).length; return <div key={key} class={`w-week-day ${key === today ? 'today' : ''}`}><ProgressRosette value={count / 5} size={34} caption="" label={`${count} of 5 prayers on ${key}`} /><span>{day.toLocaleDateString([], { weekday: 'narrow' })}</span></div>; })}</div><p class="w-note">A record for reflection. Begin again whenever you need.</p></section>
      </div>
      <div class="w-stack">
        <section class="w-card"><div class="w-row"><div><span class="w-eyebrow">{now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}</span><h3>Today’s prayers</h3></div><span class="w-note">{checked} / 5</span></div>
          {times ? <div class="w-times">{(['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'] as const).map(name => <div key={name} class="w-time"><div><strong>{labels[name]}</strong>{name === 'asr' && <small>Hanafi · shadow factor 2</small>}{name === 'sunrise' && <small>Sunrise · not a prayer</small>}</div><time>{clock(times[name], location)}</time>{name === 'sunrise' ? <span class="w-sunrise"><Icon name="spark" size={20} /></span> : <button class="w-check" aria-label={`Mark ${labels[name]} ${logs[today]?.[name] ? 'not prayed' : 'prayed'}`} aria-pressed={!!logs[today]?.[name]} onClick={() => toggle(name)}>{logs[today]?.[name] ? <Icon name="check" size={20} /> : <span aria-hidden="true">·</span>}</button>}</div>)}</div> : <p class="w-note" style={{ marginTop: 20 }}>Select a city or use your location to calculate today’s six times.</p>}
        </section>
        <section class="w-card w-stack"><div><span class="w-eyebrow">Plan your days</span><h3 id="prayer-forecast-title">Next 7 days</h3></div>{location ? <><div class="w-prayer-forecast" role="region" aria-labelledby="prayer-forecast-title" tabIndex={0}><table><caption class="w-sr">Upcoming prayer times and sunrise for {location.name}</caption><thead><tr><th scope="col">Date</th>{timeNames.map(name => <th scope="col" key={name}>{labels[name]}</th>)}</tr></thead><tbody>{forecast.map(day => <tr key={dateKey(day.date)}><th scope="row"><time dateTime={dateKey(day.date)}>{day.date.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}</time></th>{timeNames.map(name => <td key={name}><time dateTime={Number.isFinite(day.times[name].getTime()) ? day.times[name].toISOString() : undefined}>{clock(day.times[name], location)}</time></td>)}</tr>)}</tbody></table></div><p class="w-note">{location.tz || Intl.DateTimeFormat().resolvedOptions().timeZone} · Sunrise is not a prayer. Swipe the table to see all six times.</p></> : <p class="w-note">Choose your location to see the next seven days of prayer times.</p>}</section>
        <section class="w-card"><Counter label="Prayers to make up" value={qada} onChange={setQada} /><p class="w-note">Keep your own count. Decrease it after completing a make-up prayer. For a personal plan, consult a trusted Hanafi scholar.</p></section>
        <section class="w-card w-stack"><div><span class="w-eyebrow">Calculation</span><h3>Your prayer method</h3></div><div class="w-segments" aria-label="Calculation preset"><button aria-pressed={method.fajr === 18 && method.isha === 18} onClick={() => setMethod(defaultMethod)}>Karachi 18° / 18°</button><button aria-pressed={method.fajr === 18 && method.isha === 17} onClick={() => setMethod({ fajr: 18, isha: 17 })}>18° / 17°</button><button aria-pressed={method.fajr === 15 && method.isha === 15} onClick={() => setMethod({ fajr: 15, isha: 15 })}>15° / 15°</button></div><div class="w-fields">{(['fajr', 'isha'] as const).map(name => <label key={name} class="w-field">{labels[name]} angle (degrees)<input type="number" min="10" max="22" step="0.5" value={method[name]} onChange={e => { const value = Number(e.currentTarget.value); if (Number.isFinite(value) && value >= 10 && value <= 22) setMethod({ ...method, [name]: value }); }} /></label>)}</div><p class="w-note">Asr: Hanafi (shadow twice the object's length). Angle changes affect calculated times, not your saved log.</p><Button variant="ghost" onClick={toggleReminders}>{reminders ? 'Turn off reminders' : 'Enable prayer reminders'}</Button>{notice && <p role="status" class="w-status">{notice}</p>}</section>
      </div>
    </div><PrivateNote />
  </div></Screen>;
}
