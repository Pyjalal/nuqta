import { type Lesson, type Pt, dist, motifPath, polyPath, starOutline } from './geometry';

/** Cuerda seca colours: one glaze for every ring of facets, from the points inward. */
type Scheme = { k: number; ground: string; hull?: string; rings: string[] };
const IVORY = '#F4E9CF', COBALT = '#1D4C9A', NIGHT = '#0F2F5C', TURQ = '#22A39C', TERRA = '#B4532F', AMBER = '#DFA83C', GREEN = '#12705A';
export const SCHEMES: Record<string, Scheme> = {
  khatam: { k: 2, ground: TERRA, hull: NIGHT, rings: [IVORY, TURQ] },
  hexagon: { k: 2, ground: NIGHT, hull: COBALT, rings: [IVORY, TURQ] },
  rosette: { k: 5, ground: TERRA, hull: NIGHT, rings: [TURQ, IVORY, COBALT, AMBER, IVORY] },
  pentagon: { k: 2, ground: NIGHT, hull: GREEN, rings: [IVORY, AMBER] },
  decagon: { k: 3, ground: NIGHT, hull: TERRA, rings: [IVORY, TURQ, COBALT] },
  breath: { k: 2, ground: COBALT, rings: ['#2CB0A8', TURQ] },
};
/** The lines of {n/k} also bound {n/(k-1)}, {n/(k-2)} … inside it, each turned by half a point. */
export function facets(l: Lesson): { d: string; fill: string }[] {
  const s = SCHEMES[l.id], n = l.fill.length / 2, tips = l.fill.filter((_, i) => i % 2 === 0), o: Pt = { x: 0, y: 0 };
  const R = dist(o, tips[0]), deg = Math.atan2(tips[0].y, tips[0].x) * 180 / Math.PI, reach = R * Math.cos(s.k * Math.PI / n);
  const out = s.hull ? [{ d: polyPath(tips), fill: s.hull }] : [];
  s.rings.forEach((fill, i) => out.push({ d: polyPath(starOutline(n, s.k - i, reach / Math.cos((s.k - i) * Math.PI / n), deg + i * 180 / n)), fill }));
  // A star laid tone on tone in the wide centre keeps it from reading as a blank.
  const core = reach / Math.cos(Math.PI / n);
  if (core > 40) for (const r of [.8, .42]) out.push({ d: polyPath(starOutline(n, 2, core * r, deg + (s.k - 1) * 180 / n)), fill: r > .5 ? '#ffffff26' : '#0a1e3640' });
  return out;
}
/** Light falls from the upper left: each piece is a little domed, like fired glaze. */
export const GlazeLight = ({ id }: { id: string }) => <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="-46" cy="-62" r="175">
  <stop offset="0" stop-color="#fff" stop-opacity=".26" /><stop offset=".5" stop-color="#fff" stop-opacity="0" /><stop offset="1" stop-color="#04101f" stop-opacity=".42" />
</radialGradient>;
export function Glaze({ lesson, light, cord = 2.4 }: { lesson: Lesson; light: string; cord?: number }) {
  const list = facets(lesson), motif = motifPath(lesson);
  return <>
    {list.map((f, i) => <path key={i} d={f.d} fill={f.fill} />)}
    <path d={list[0].d} fill={`url(#${light})`} />
    <path d={motif} class="girih-grout" stroke-width={cord * 2.1} />
    <path d={motif} class="girih-cord" stroke-width={cord} />
  </>;
}
