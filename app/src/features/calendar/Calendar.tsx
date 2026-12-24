import { useMemo, useState } from 'preact/hooks';
import { hash, hijri } from '../../core';
import { Button, Screen } from '../../ui';
import { dateKey, fastingSource, shiftDay, sunnahSource } from '../prayer/shared';

export function dayEvents(date: Date) {
  const h = hijri(date), events: { title: string; kind: string; detail: string; source: string }[] = [];
  const forbidden = (h.m === 10 && h.d === 1) || (h.m === 12 && h.d >= 10 && h.d <= 13);
  if (h.m === 9) events.push({ title: h.d === 1 ? 'Ramadan begins' : 'Ramadan', kind: 'ramadan', detail: 'The month of Ramadan. Confirm the start and end with your local moon-sighting authority.', source: fastingSource });
  if (h.m === 10 && h.d === 1) events.push({ title: 'Eid al-Fitr', kind: 'eid', detail: 'A day of celebration. Fasting is not permitted on this day.', source: fastingSource });
  if (h.m === 12 && h.d === 10) events.push({ title: 'Eid al-Adha', kind: 'eid', detail: 'A day of celebration. Fasting is not permitted on this day.', source: fastingSource });
  if (h.m === 12 && h.d >= 11 && h.d <= 13) events.push({ title: 'Days of Tashriq', kind: 'eid', detail: 'Fasting is not permitted on these days in the Hanafi school.', source: fastingSource });
  if (h.m === 1 && h.d === 10) events.push({ title: 'Ashura', kind: 'sunnah', detail: 'The tenth of Muharram. Consult your local scholar about observing it with an adjacent day.', source: fastingSource });
  if (h.d >= 13 && h.d <= 15 && !forbidden && h.m !== 9) events.push({ title: 'White day', kind: 'sunnah', detail: 'The 13th, 14th and 15th of the lunar month are recommended days for voluntary fasting, except prohibited days.', source: sunnahSource });
  if ((date.getDay() === 1 || date.getDay() === 4) && !forbidden && h.m !== 9) events.push({ title: date.getDay() === 1 ? 'Monday' : 'Thursday', kind: 'sunnah', detail: 'A recommended day for voluntary fasting.', source: sunnahSource });
  return events;
}
export default function Calendar() {
  const initial = new Date(); initial.setHours(12, 0, 0, 0);
  const [anchor, setAnchor] = useState(initial), [selected, setSelected] = useState(initial);
  const { current, first, length, days } = useMemo(() => {
    const current = hijri(anchor), first = shiftDay(anchor, 1 - current.d);
    let length = 29;
    while (length < 31 && hijri(shiftDay(first, length)).m === current.m) length++;
    const days = Array.from({ length }, (_, i) => {
      const date = shiftDay(first, i), h = hijri(date), marks = dayEvents(date);
      return { key: dateKey(date), date, h, marks,
        label: `${h.d} ${h.monthName}, ${date.toLocaleDateString()}${marks.length ? `, ${marks.map(e => e.title).join(', ')}` : ''}`,
        small: h.d === 1 || date.getDate() === 1 ? date.toLocaleDateString([], { day: 'numeric', month: 'short' }) : date.getDate() };
    });
    return { current, first, length, days };
  }, [dateKey(anchor)]);
  const today = dateKey(), selection = hijri(selected), events = dayEvents(selected);
  function move(delta: number) { const next = delta > 0 ? shiftDay(first, length) : shiftDay(first, -1); setAnchor(next); setSelected(next); }
  const gregorian = first.toLocaleDateString([], { month: 'short', year: 'numeric' });
  const endGregorian = days[length - 1].date.toLocaleDateString([], { month: 'short', year: 'numeric' });
  return <Screen title="Hijri calendar" seed={hash(`calendar:${current.y}:${current.m}`)}><div class="worship"><div class="w-grid"><section class="w-card w-stack w-month"><div class="w-row"><button class="w-icon-button" aria-label="Previous Hijri month" onClick={() => move(-1)}>‹</button><div class="w-centre"><span class="w-eyebrow">{current.y} AH</span><h2>{current.monthName}</h2><p class="w-note">{gregorian}{gregorian !== endGregorian ? ` – ${endGregorian}` : ''}</p></div><button class="w-icon-button" aria-label="Next Hijri month" onClick={() => move(1)}>›</button></div><div class="w-calendar" role="group" aria-label={`${current.monthName} ${current.y}`}>
    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div key={day} class="w-calendar-weekday">{day}</div>)}
    {Array.from({ length: first.getDay() }, (_, i) => <div key={`blank-${i}`} />)}
    {days.map(day => <button key={day.key} class={`w-calendar-day ${day.key === today ? 'is-today' : ''}`} aria-label={day.label} aria-pressed={dateKey(selected) === day.key} onClick={() => setSelected(day.date)}><strong>{day.h.d}</strong><small>{day.small}</small><span class="w-calendar-marks">{day.marks.map((mark, i) => <span key={i} class={`w-calendar-mark ${mark.kind}`} />)}</span></button>)}
  </div><div class="w-row"><div class="w-legend"><span><i class="w-calendar-mark ramadan" />Ramadan</span><span><i class="w-calendar-mark eid" />Eid</span><span><i class="w-calendar-mark" />Sunnah</span></div><Button variant="ghost" onClick={() => { setAnchor(initial); setSelected(initial); }}>Today</Button></div></section><div class="w-stack"><section class="w-card w-hero w-stack"><div><h2>{selection.d} {selection.monthName}</h2><p class="w-note">{selected.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · {selection.y} AH</p></div></section><section class="w-card w-stack"><h3>On this day</h3>{events.length ? events.map(event => <div key={event.title} class="w-stack" style={{ gap: 7 }}><strong>{event.title}</strong><p class="w-note">{event.detail}</p><a class="w-source" href={event.source} target="_blank" rel="noreferrer">Hanafi reference · SeekersGuidance</a></div>) : <p class="w-note">No special observance is highlighted for this date. Every day leaves room for learning and remembrance.</p>}</section><section class="w-card w-stack"><h3>Follow your local moon sighting</h3><p class="w-note">This is a calculated Hijri calendar. Observed dates can differ by a day. Islamic dates begin at sunset; this grid pairs each Hijri date with its Gregorian daytime date.</p><p class="w-note">Use local announcements for Ramadan, Eid and fasting decisions. Calendar guidance has not been independently reviewed by a scholar for this app.</p><a class="w-source" href={fastingSource} target="_blank" rel="noreferrer">Sources and Hanafi fasting guidance</a></section></div></div></div></Screen>;
}
