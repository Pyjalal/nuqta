import { useMemo } from 'preact/hooks';
import { batch } from '@preact/signals';
import { mansions, stars } from './catalogue';
import { evenings } from './evenings';
import { instant } from './heavens';
import { clock, describe, MAKKAH, type Place, type Room } from './room';
import { moonMansion } from './Sky';
import { mansionWords, starWords } from './words';

const PLACES: Place[] = [MAKKAH, { lat: 33.3152, lon: 44.3661, name: 'Baghdad', tz: 'Asia/Baghdad' }, { lat: 32.6546, lon: 51.668, name: 'Isfahan, city of al-Sufi', tz: 'Asia/Tehran' }, { lat: 33.5536, lon: 68.4269, name: 'Ghazna, city of al-Biruni', tz: 'Asia/Kabul' }, { lat: 39.6747, lon: 67.0056, name: 'Samarkand, Ulugh Beg’s observatory', tz: 'Asia/Samarkand' }, { lat: 69.6492, lon: 18.9553, name: 'Tromsø, above the Arctic Circle', tz: 'Europe/Oslo' }, { lat: -33.9249, lon: 18.4241, name: 'Cape Town', tz: 'Africa/Johannesburg' }];
/** What a target's name means, or what it is. */
export const meaning = (id: string) => ({ sun: 'its height sets the hours of the day', moon: 'shown here larger than life' } as Record<string, string>)[id] ?? (id[0] === 'p' ? 'a planet, a wanderer among the fixed stars' : starWords[+id.slice(1)]?.[1] ?? `magnitude ${stars[+id.slice(1)].mag.toFixed(1)}`);

/** Everything below the instrument: meanings, the close of the month, place and date, sources. */
export default function Notes({ room, mine, halt }: { room: Room; mine: Place | null; halt: () => void }) {
  const t = room.shown.value, mode = room.mode.value, place = room.place.value, id = room.target.value, [en, ar] = describe(id), tr = id[0] === 's' ? starWords[+id.slice(1)]?.[0] : '';
  const home = useMemo(() => moonMansion(instant(t, place.lat, place.lon)), [Math.round(t / 3600000), place]);
  return <div class="obs-notes">
      {!mine && room.place.value === MAKKAH && <p class="obs-fallback">You have not saved a place yet, so this is the sky over Makkah. <a href="#/settings">Set your place</a></p>}
      {mode === 'sky' && <section><h2><span lang="ar" dir="rtl">{ar || 'نجم'}</span> {en}</h2><p class="obs-word">{tr && <><i>{tr}</i>: </>}{meaning(id)}.</p>{room.ring.value && <><p>The Moon is nearest mansion {home + 1}, <i>{mansions[home][1]}</i>, {mansionWords[home]}. Arab sky-watchers marked the Moon’s month by these 28 resting places among the stars.</p><details><summary>All 28 mansions of the Moon</summary><ol class="obs-mansions">{mansions.map((m, i) => <li><span lang="ar" dir="rtl">{m[0]}</span><i>{m[1]}</i><small>{mansionWords[i]}</small></li>)}</ol></details></>}</section>}
      {mode === 'moon' && <Month t={t} place={place} />}
      <section class="obs-set"><h2>Place and date</h2>
        <label>Sky over<select value={room.place.value.name} onChange={e => { const p = [mine, ...PLACES].find(x => x?.name === e.currentTarget.value)!; batch(() => { room.place.value = p; room.task.value = null; }); }}>{mine && <option value={mine.name}>{mine.name}, your place</option>}{PLACES.filter(p => p.name !== mine?.name).map(p => <option>{p.name}</option>)}</select></label>
        <label>Date<input type="date" min="1950-01-01" max="2050-12-31" value={new Intl.DateTimeFormat('en-CA', { timeZone: place.tz }).format(t)} onChange={e => { const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: place.tz }).format(t).split('-').map(Number), [a, b, c] = e.currentTarget.value.split('-').map(Number); if (!a || a < 1950 || a > 2050) return; const to = t + Date.UTC(a, b - 1, c) - Date.UTC(y, m - 1, d); halt(); batch(() => { room.anchor.value = to; room.t.value = to; }); }} /></label></section>
      <p class="obs-line">This is astronomy, for telling time and for wonder. It is not fortune-telling.</p>
      <details class="obs-about"><summary>How true is this sky?</summary><p>{stars.length} stars stand where the catalogue puts them, moved by precession to the date you choose. Against published tables the stars and Sun agree to about a hundredth of a degree, and the planets to a tenth. Air near the horizon, hills and weather are left out. The Moon is drawn larger than life in the sky view. The dashed blue-white curve on the plate is the Sun 18° below the horizon, one common mark for dawn and nightfall. The green one is the bearing of the qibla.</p><p>Stars: <a href="https://github.com/astronexus/HYG-Database" rel="noreferrer" target="_blank">HYG Database v4.1</a>, David Nash, Astronomy Nexus, CC BY-SA 4.0. Star names follow al-Sufi’s <i>Book of the Fixed Stars</i> and the IAU list; mansions and joining lines follow <a href="https://github.com/Stellarium/stellarium-skycultures" rel="noreferrer" target="_blank">Stellarium’s sky cultures</a>. Moon: Jean Meeus, <i>Astronomical Algorithms</i>. Planets: JPL.</p></details>
    </div>;
}

function Month({ t, place }: { t: number; place: Place }) {
  const { month, year, days } = useMemo(() => evenings(t, place), [Math.floor(t / 86400000), place]);
  return <section><h2>The evenings of {month} {year}</h2><p>Where the Moon stands at sunset over {place.name.split(',')[0]} as the month closes.</p>
    <div class="obs-evenings">{days.map(e => <div><h3>Day {e.d}</h3>{e.set === null ? <p>The Sun does not set here that day.</p> : <><p>{clock(e.set, place.tz, { weekday: 'long', day: 'numeric', month: 'long' })}, sunset {clock(e.set, place.tz, { hour: '2-digit', minute: '2-digit' })}</p><Dusk alt={e.alt!} across={e.across!} limb={e.limb!} lit={e.lit!} />
      <dl><div><dt>Height at sunset</dt><dd>{e.alt!.toFixed(1).replace('-', '−')}°</dd></div><div><dt>Distance from the Sun</dt><dd>{e.elongation!.toFixed(1)}°</dd></div><div><dt>Age since conjunction</dt><dd>{e.age! < 72 ? `${e.age!.toFixed(0)} hours` : `${(e.age! / 24).toFixed(0)} days`}</dd></div><div><dt>Sets after the Sun</dt><dd>{e.lag! > 0 ? `${e.lag!.toFixed(0)} min` : 'No, before it'}</dd></div></dl></>}</div>)}</div>
    <p class="obs-plain">This is astronomy, not a declaration of the month. The month follows the sighting of the crescent and your local authority. The day numbers here come from the Umm al-Qura calendar this app uses, which may differ from yours.</p></section>;
}
/** The western sky at sunset, two units to a degree, with the crescent turned to the Sun. */
function Dusk({ alt, across, limb, lit }: { alt: number; across: number; limb: number; lit: number }) {
  const y = 66 - Math.max(-9, Math.min(29, alt)) * 2, x = 110 + Math.max(-48, Math.min(48, across)) * 2;
  return <svg class="obs-dusk" viewBox="0 0 220 88" aria-hidden="true"><defs><linearGradient id="obs-d" x2="0" y2="1"><stop stop-color="#0d2748" /><stop offset=".7" stop-color="#7a4a63" /><stop offset="1" stop-color="#e08a48" /></linearGradient></defs>
    <path d="M0 0H220V66H0Z" fill="url(#obs-d)" /><circle cx="110" cy="66" r="9" fill="#ffd88a" /><path d="M0 66H220V88H0Z" fill="#07131f" /><path d="M0 66H220M0 46H6M0 26H6M0 6H6" stroke="#e8cc7a" /><g fill="#f3e4b8" font-size="11.5"><text x="9" y="50">10°</text><text x="9" y="30">20°</text><text x="9" y="11">30°</text></g>
    <path d={`M${x} 66V${y}`} stroke="#ffe7ae" stroke-dasharray="2 3" /><g transform={`translate(${x} ${y})rotate(${limb})`} opacity={alt > -.3 ? 1 : .45}><circle r="7" fill="#33405c" /><path d={`M-7 0A7 7 0 0 1 7 0A7 ${Math.min(5.6, Math.max(0, 1 - 2 * lit) * 7)} 0 0 0 -7 0`} fill="#fff6dc" /></g></svg>;
}
