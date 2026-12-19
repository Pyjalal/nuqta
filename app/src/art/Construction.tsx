import { useMemo } from 'preact/hooks';
import { palettes, patternGeometry } from './geometry';
import './art.css';

export function Construction({ seed }: { seed: number }) {
  const geometry = useMemo(() => patternGeometry(seed, 480, 480), [seed]);
  const circles = useMemo(() => Array.from((geometry.paths[1] ?? '').matchAll(/M([^M]+?)Z/g), match => {
    const vertices = match[1].split('L').map(pair => pair.split(',').map(Number));
    const x = vertices.reduce((sum, vertex) => sum + vertex[0], 0) / vertices.length;
    const y = vertices.reduce((sum, vertex) => sum + vertex[1], 0) / vertices.length;
    return { x, y, radius: Math.hypot(vertices[0][0] - x, vertices[0][1] - y) };
  }), [geometry]);
  const palette = palettes[(seed >>> 8) % palettes.length];
  return <svg key={seed} class="nq-construction" viewBox={geometry.viewBox} role="img" aria-label="Geometric construction: compass circles, a straightedge grid, then interlaced star lines.">
    <rect width="480" height="480" fill={palette.ground}/>
    <g class="nq-construction-guides" stroke="var(--gold)" stroke-width=".7" fill="none">
      {circles.map(({ x, y, radius }, i) => <circle key={i} class="nq-construct-circle" cx={x} cy={y} r={radius} pathLength="1"/>)}
    </g>
    <g class="nq-construction-grid" stroke="var(--lapis)" stroke-width=".6" fill="none">
      <path d={geometry.paths[1]} pathLength="1"/>
    </g>
    <g stroke-linejoin="round" stroke-linecap="round">
      <path class="nq-construct-fill" d={geometry.paths[1]} fill={palette.secondaryFill} fill-opacity=".3" stroke="none"/>
      <path class="nq-construct-fill" d={geometry.paths[2]} fill={palette.starFill} stroke="none"/>
      <path class="nq-construct-star" d={geometry.paths[0]} fill="none" stroke={palette.line} stroke-width="5" pathLength="1"/>
      <path class="nq-construct-star" d={geometry.paths[0]} fill="none" stroke={palette.ground} stroke-width="2.8" pathLength="1"/>
    </g>
  </svg>;
}
