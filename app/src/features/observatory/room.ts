import type { Signal } from '@preact/signals';
import { look, planetAt, planets, precess, sin, cos, type Horizon } from './astro';
import { names, stars } from './catalogue';
import type { Task } from './missions';
import type { Instant, V3, View } from './heavens';

export type Mode = 'sky' | 'astrolabe' | 'moon';
export type Place = { lat: number; lon: number; name: string; tz?: string };
/** What the three instruments share. A target is 'sun', 'moon', 'p' + planet or 's' + star. */
export type Room = {
  t: Signal<number>; /** t for the words on screen, a few times a second at most */ shown: Signal<number>; /** the middle of the time ribbon */ anchor: Signal<number>; place: Signal<Place>; view: Signal<View>; mode: Signal<Mode>; target: Signal<string>;
  lines: Signal<boolean>; ring: Signal<boolean>; fly: Signal<string>; near: Signal<boolean>;
  /** where the rule lies, as an hour of the limb; null keeps it on the Sun */ rule: Signal<number | null>;
  task: Signal<Task | null>; /** the learner takes hold of time */ go: (t: number) => void;
};

export const named = new Map(names.map(n => [n[0], n]));
/** English and Arabic names of a target. */
export function describe(id: string): [string, string] {
  if (id === 'sun') return ['The Sun', 'الشمس'];
  if (id === 'moon') return ['The Moon', 'القمر'];
  if (id[0] === 'p') return [planets[+id.slice(1)][0], planets[+id.slice(1)][1]];
  const n = named.get(+id.slice(1));
  return n ? [n[1], n[2]] : ['Unnamed star', ''];
}
/** Right ascension and declination of date for any target. */
export function place(id: string, now: Instant) {
  if (id === 'sun') return now.sunEq;
  if (id === 'moon') return now.moonEq;
  const i = +id.slice(1);
  return id[0] === 'p' ? planetAt(planets[i][4], planets[i][3], now.t) : precess(stars[i], now.t);
}
export const whereIs = (id: string, now: Instant): Horizon => id === 'sun' ? now.sun : id === 'moon' ? now.moon : look(place(id, now), now.t, now.lat, now.lon);

let epoch = 0, vectors: V3[] = [];
/** Unit vectors of the whole catalogue at the equinox of date, refreshed yearly. */
export function starVectors(t: number) {
  if (Math.abs(t - epoch) > 3e10 || !vectors.length) { epoch = t; vectors = stars.map(s => { const p = precess(s, t); return [cos(p.dec) * cos(p.ra), cos(p.dec) * sin(p.ra), sin(p.dec)]; }); }
  return vectors;
}
/** Stars the astrolabe can carry: on al-Sufi's list and inside the rim, which ends at the far tropic. */
export const onRete = (lat: number) => names.filter(n => n[3] && stars[n[0]].dec * (lat < 0 ? -1 : 1) > -23).map(n => n[0]);
export const compass = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
export const heading = (az: number) => compass[Math.round(az / 45) % 8];
const clocks = new Map<string, Intl.DateTimeFormat>();
/** A time told by the clock of the place. */
export function clock(t: number, timeZone: string | undefined, style: Intl.DateTimeFormatOptions) {
  const options = { timeZone, ...style }, key = JSON.stringify(options); let f = clocks.get(key);
  if (!f) clocks.set(key, f = new Intl.DateTimeFormat('en-GB', options));
  return f.format(t);
}
export const MAKKAH: Place = { lat: 21.4225, lon: 39.8262, name: 'Makkah', tz: 'Asia/Riyadh' };
