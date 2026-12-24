import { memo } from 'preact/compat';
import { useId, useMemo } from 'preact/hooks';
import { palettes, patternGeometry } from './geometry';
import './art.css';

export interface PatternProps {
  seed: number;
  height?: number;
  animate?: boolean;
  opacity?: number;
  tone?: string;
}

export const Pattern = memo(function Pattern({ seed, height = 200, animate = true, opacity = .48, tone }: PatternProps) {
  const id = useId().replace(/:/g, '');
  const safeHeight = Number.isFinite(height) ? Math.max(40, Math.min(1200, height)) : 200;
  const safeOpacity = Number.isFinite(opacity) ? Math.max(0, Math.min(1, opacity)) : .48;
  const geometryHeight = Math.min(420, safeHeight);
  const geometry = useMemo(() => patternGeometry(seed, 720, geometryHeight), [seed, geometryHeight]);
  const palette = palettes[(seed >>> 8) % palettes.length];
  return <svg class={`nq-pattern${animate ? ' nq-pattern--draw' : ''}`} width="100%" height={safeHeight}
    viewBox={geometry.viewBox} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"
    style={{ opacity: safeOpacity, color: tone === 'gold' ? 'var(--gold)' : undefined }}>
    <defs>
      <linearGradient id={`fade-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="white"/><stop offset=".62" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient>
      <mask id={`mask-${id}`}><rect width="100%" height="100%" fill={`url(#fade-${id})`}/></mask>
    </defs>
    <g mask={`url(#mask-${id})`} stroke-linejoin="round" stroke-linecap="round">
      <rect width="100%" height="100%" fill={palette.ground}/>
      <path d={geometry.paths[1]} fill={palette.secondaryFill} fill-opacity=".18"/>
      <path d={geometry.paths[2]} fill={palette.starFill} fill-opacity=".75"/>
      <path d={geometry.paths[0]} fill="none" stroke={tone === 'gold' ? 'var(--gold, #C9A24B)' : palette.line} stroke-width="4" pathLength="1" class="nq-pattern-line" vector-effect="non-scaling-stroke"/>
      <path d={geometry.paths[0]} fill="none" stroke={palette.ground} stroke-width="2" pathLength="1" class="nq-pattern-line" vector-effect="non-scaling-stroke"/>
    </g>
  </svg>;
});

