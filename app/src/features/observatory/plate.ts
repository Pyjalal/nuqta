import { atan2, cos, fromHorizon, sin, tan } from './astro';
/**
 * The astrolabe's geometry: stereographic projection from the far celestial pole
 * onto the plane of the equator. The equator has radius 1, the near pole is the pin,
 * the meridian on the equator's side of the sky is at the top. West is on the right of
 * a northern plate (the rete turns clockwise) and on the left of a southern one.
 */
export type Point = { x: number; y: number };
export const pole = (lat: number) => lat < 0 ? -1 : 1;
/** The far tropic, 23.44° beyond the equator: the rim of every plate. */
export const RIM = tan((90 + 23.44) / 2);
/** Where a point of the sky falls on the plate. */
export function point(hour: number, dec: number, side: number): Point {
  const r = tan((90 - side * dec) / 2);
  return { x: side * r * sin(hour), y: -r * cos(hour) };
}
/** The circle of equal altitude (muqantara): centre on the meridian at y, radius r. */
export function altitudeCircle(alt: number, lat: number) {
  const s = sin(Math.abs(lat)) + sin(alt);
  return { y: -cos(lat) / s, r: cos(alt) / s };
}
export const zenith = (lat: number) => -tan((90 - Math.abs(lat)) / 2);
/** A point of the horizon grid. */
export function grid(alt: number, az: number, lat: number): Point {
  const p = fromHorizon(alt, az, lat);
  return point(p.hour, p.dec, pole(lat));
}
/** The ecliptic is also a circle, touching both tropics; its centre leans towards RA 270° (north) or 90° (south). */
export const ecliptic = { offset: (RIM - 1 / RIM) / 2, r: (RIM + 1 / RIM) / 2 };
/** Back from the plate to the sky. */
export function unpoint({ x, y }: Point, side: number) {
  return { hour: atan2(side * x, -y), dec: side * (90 - 2 * atan2(Math.hypot(x, y), 1)) };
}
/** Angle round the limb from the top, in the direction the rete turns. */
export const limb = (x: number, y: number, side: number) => atan2(side * x, -y);
