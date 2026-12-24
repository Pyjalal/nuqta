import { hijri } from '../../core';
import { crossings, moonAt, moonLook, moonPhase, sunset, turn } from './astro';
import { instant } from './heavens';
import type { Place } from './room';

const DAY = 86400000;
/** The sky at sunset on day 29 and day 30 of the month the app's calendar shows for t. */
export function evenings(t: number, { lat, lon }: Place) {
  const noon = Math.floor((t + lon / 360 * DAY) / DAY) * DAY + DAY / 2 - lon / 360 * DAY, today = hijri(new Date(noon));
  return { month: today.monthName, year: today.y, days: [29, 30].map(d => {
    const set = sunset(noon + (d - today.d) * DAY, lat, lon); if (set === null) return { d, set };
    const now = instant(set, lat, lon), gone = crossings(x => moonLook(moonAt(x), x, lat, lon).alt, set, 6, -.3).find(c => !c.up)?.t;
    return { d, set, alt: now.moon.alt, across: turn(now.moon.az, now.sun.az), limb: now.limb, elongation: moonPhase(set).elongation, age: now.phase.age * 24, lit: now.phase.lit, lag: gone && now.moon.alt > -.3 ? (gone - set) / 60000 : 0 };
  }) };
}
