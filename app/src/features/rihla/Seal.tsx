import { useMemo } from 'preact/hooks';
import { patternGeometry, petalRing, polar, starPath } from '../../art/geometry';
import { look } from './look';
/** The star a stop gives. One slice of the stop's own girih is mirrored round the centre, so every seal is whole and no two are alike. */
export function Seal({ id, size = 120, earned = true, plain = false }: { id: string; size?: number; earned?: boolean; plain?: boolean }) {
  const s = useMemo(() => {
    const l = look(id), half = Math.PI / l.points, [x0, y0] = polar(110, 110, 112, -Math.PI / 2), [x1, y1] = polar(110, 110, 112, -Math.PI / 2 + half);
    return { l, g: plain ? null : patternGeometry(l.seed, 220, 220, { tiling: l.tiling, angle: l.angle, scale: l.scale }), slice: `M109.4 111L${x0 - .8} ${y0 - 1}L${x1 + .9} ${y1}Z`, turn: 360 / l.points,
      outer: starPath(110, 110, 106, l.points), inner: starPath(110, 110, 92, l.points), petals: petalRing(26, l.points > 10 ? 12 : l.points, half) };
  }, [id, plain]);
  const { ground, starFill, secondaryFill, line } = s.l.colour, key = 'ri-c-' + id + size;
  if (!earned) return <svg class="ri-seal bare" viewBox="0 0 220 220" width={size} height={size} aria-hidden="true"><path d={s.outer}/><path d={s.inner}/></svg>;
  return <svg class="ri-seal" viewBox="0 0 220 220" width={size} height={size} aria-hidden="true">
    <path d={s.outer} fill={starFill} stroke="var(--gold)" stroke-width="5" stroke-linejoin="round"/>
    {s.g ? <><defs><clipPath id={key}><path d={s.inner}/></clipPath><clipPath id={key + 's'}><path d={s.slice}/></clipPath>
        <g id={key + 'g'} clip-path={`url(#${key}s)`}><rect width="220" height="220" fill={ground}/><path d={s.g.paths[1]} fill={secondaryFill}/><path d={s.g.paths[2]} fill={starFill}/><path d={s.g.paths[0]} fill="none" stroke={ground} stroke-width="5"/><path d={s.g.paths[0]} fill="none" stroke={line} stroke-width="1.6"/></g></defs>
      <g clip-path={`url(#${key})`}>{Array.from({ length: s.l.points }, (_, i) => <g key={i} transform={`rotate(${i * s.turn} 110 110)`}><use href={`#${key}g`}/><use href={`#${key}g`} transform="matrix(-1 0 0 1 220 0)"/></g>)}</g>
      <path d={s.inner} fill="none" stroke="var(--gold)" stroke-width="3" stroke-linejoin="round"/></>
      : <path d={starPath(110, 110, 78, 8)} fill={secondaryFill} stroke={ground} stroke-width="7"/>}
    <circle cx="110" cy="110" r="29" fill={ground} stroke="var(--gold)" stroke-width="4"/><path d={s.petals} fill={starFill}/><circle cx="110" cy="110" r="7" fill={secondaryFill}/>
  </svg>;
}
