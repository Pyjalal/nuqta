import { crossings, look, precess, solarHour, sunAt, sunHeight, turn } from './astro';
import { stars } from './catalogue';
import { heading, MAKKAH, named, onRete, type Place } from './room';

/**
 * Seven tasks for the astrolabe. `dial` asks for a number read from the plate, `turn` for the
 * rete to be turned, `rule` for the rule to be laid. off() is the signed error of an answer.
 */
export type Answer = { t: number; rule: number; dial: number };
export type Task = {
  id: number; title: string; kind: 'dial' | 'turn' | 'rule'; ask: string; hint: string; why: string;
  /** what a positive and a negative error mean */ high: string; low: string;
  t: number; place: Place; star: number; dial: number; max: number; step: number; within: number; off: (a: Answer) => number;
};
export const titles = ['Which city is this plate for?', 'How high is the star?', 'Which way does it lie?', 'What hour is it?', 'Bring the Sun to noon', 'Bring the Sun to sunset', 'Tell the hour by a star'];
const HOUR = 3600000;
const at = (i: number, t: number, { lat, lon }: Place) => look(precess(stars[i], t), t, lat, lon);

export function mission(id: number, now: number, home: Place): Task {
  // Beyond 65° the Sun or a star may not rise or set for weeks, so those tasks use a plate for Makkah,
  // as a travelling astrolabe carried plates for several cities.
  const place = id > 4 && Math.abs(home.lat) > 65 ? MAKKAH : home, { lat, lon } = place, note = place === home ? '' : ' At your latitude it may not rise or set today, so this uses the plate for Makkah.';
  const height = sunHeight(lat, lon), hour = (t: number) => solarHour(t, lon), noon = now + turn(180, 15 * hour(now)) / 15 * HOUR;
  const rete = onRete(lat); let t = now, star = -1, want = 0;
  if (id === 1 || id === 2) for (let k = 0; k < 24; k++, t += HOUR) {
    const up = rete.filter(i => { const a = at(i, t, place).alt; return a > 24 && a < 62; });
    if (up.length) { star = up[id === 1 ? 0 : up.length - 1]; const a = at(star, t, place); want = id === 1 ? a.alt : a.az; break; }
  }
  const name = () => named.get(star)![1], base = { id, title: titles[id], place, t, star, dial: 0, max: 90, step: 1, within: 3 };
  if (id === 0) return { ...base, kind: 'dial', dial: Math.abs(lat) > 50 ? 20 : 70, high: 'Too high', low: 'Too low', off: a => a.dial - Math.abs(lat),
    ask: 'The pin in the middle is the pole of the sky. Read its height above the horizon.', hint: 'Start at the bright horizon line. Count the gold height circles inwards until you reach the pin.',
    why: `The pole stands as high as your latitude: ${Math.abs(lat).toFixed(1)}° at ${place.name}. That is why each plate was engraved for one city, and why travellers carried several.` };
  if (id === 1) return { ...base, kind: 'dial', dial: want > 45 ? 10 : 80, high: 'Too high', low: 'Too low', off: a => a.dial - want,
    ask: `Read the height of ${name()} from the circles under its pointer.`, hint: 'The tip of the pointer is the star. The horizon is 0°, and each heavy circle inwards is 10° higher. Look closer to see the finer circles.',
    why: `${name()} stands ${want.toFixed(1)}° above the horizon of ${place.name}. The sky view shows the same height for the same moment, because both come from the same turn of the Earth.` };
  if (id === 2) return { ...base, kind: 'dial', dial: (Math.round(want / 5) * 5 + 90) % 360, max: 355, step: 5, within: 7.5, high: 'Too far clockwise', low: 'Not far enough clockwise', off: a => turn(a.dial, want),
    ask: `Read the bearing of ${name()}. North is 0°, east 90°, south 180°, west 270°.`, hint: 'Curved lines run from the horizon to the zenith, one for every 15° of bearing. Follow the line nearest the pointer out to the horizon and count from the nearest letter.',
    why: `${name()} lies towards the ${heading(want)}, at ${want.toFixed(0)}°. In several regions early mosques were faced towards the qibla by the rising and setting points of known stars.` };
  if (id === 3) { t = noon - 3.4 * HOUR; return { ...base, t, kind: 'rule', within: 1 / 3, high: 'Too late', low: 'Too early', off: a => turn(a.rule * 15, hour(t) * 15) / 15,
    ask: 'Lay the rule across the Sun, then read the hour on the limb.', hint: 'The Sun is the gold disc on the off-centre ring, the ecliptic. Drag round the outer limb until the rule passes through its middle.',
    why: `The limb reads ${told(hour(t))}. This is solar time: 12 is true noon, when shadows are shortest. Your clock differs because it follows a whole time zone.` }; }
  if (id === 4) { t = noon - 5.3 * HOUR; return { ...base, t, kind: 'turn', within: .12, high: 'Past noon', low: 'Before noon', off: a => turn(hour(a.t) * 15, 180) / 15,
    ask: 'Turn the rete until the Sun stands on the meridian, the line to the top.', hint: `The rete turns ${lat < 0 ? 'anticlockwise' : 'clockwise'} as the day passes. Stop when the Sun lies under the 12 of the limb.`,
    why: 'The Sun is now at its highest today. The time for Dhuhr opens just after this, when the Sun has begun to decline.' }; }
  if (id === 5) { t = noon + 2.2 * HOUR; return { ...base, t, kind: 'turn', within: 1.5, high: 'The Sun is still up', low: 'The Sun has already gone below', off: a => hour(a.t) > 12 ? height(a.t) : 90,
    ask: `Turn the rete until the Sun touches the western horizon.${note}`, hint: `West is on the ${lat < 0 ? 'left' : 'right'} of this plate. The horizon is the brightest curve, with the letter W beside it.`,
    why: 'This is sunset by geometry. Real air bends light and the Sun has width, so its last edge leaves about three to four minutes later near the equator. Follow your local timetable for Maghrib.' }; }
  let when = now;
  for (const i of rete) { const rise = crossings(x => at(i, x, place).alt, now, 24, 30).find(c => c.up && height(c.t) < -9 && turn(at(i, c.t, place).az, 90) < 80); if (rise) { star = i; when = rise.t; break; } }
  return { ...base, t: when - 2.6 * HOUR, star, kind: 'turn', within: 1.5, high: 'Too high', low: 'Too low', off: a => { const p = at(star, a.t, place); return p.az < 180 ? p.alt - 30 : 60; },
    ask: `Tonight you sight ${name()} 30° high in the east. Turn the rete until its pointer meets that circle.${note}`, hint: `East is on the ${lat < 0 ? 'right' : 'left'}. The third heavy circle in from the horizon is 30°. Set the tip of the pointer on it.`,
    why: `The rule on the Sun now reads ${told(hour(when))} by solar time, though the Sun is below the horizon. One star and one plate give the hour of the night.` };
}
const told = (h: number) => `${Math.floor(h)}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`;
export const passes = (task: Task, a: Answer) => Math.abs(task.off(a)) <= task.within;
