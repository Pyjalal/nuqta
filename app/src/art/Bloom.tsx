import { useEffect, useState } from 'preact/hooks';
import { petalRing, starPath } from './geometry';
import './art.css';

function usePrefersReducedMotion(): boolean {
  const [query] = useState(() => typeof window !== 'undefined' && 'matchMedia' in window
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null);
  const [reduced, setReduced] = useState(query?.matches ?? false);
  useEffect(() => {
    if (!query) return;
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [query]);
  return reduced;
}

export function Bloom({ trigger }: { trigger: boolean | number | string }) {
  const reduced = usePrefersReducedMotion();
  const [visible, setVisible] = useState(Boolean(trigger) && !reduced);
  useEffect(() => {
    if (reduced) {
      setVisible(false);
      return;
    }
    setVisible(Boolean(trigger));
    if (!trigger) return;
    const timer = window.setTimeout(() => setVisible(false), 280);
    return () => window.clearTimeout(timer);
  }, [trigger, reduced]);
  if (!visible) return null;
  return <div class="nq-bloom" aria-hidden="true" key={String(trigger)}>
    <svg viewBox="0 0 220 220" width="280" height="280">
      {[42, 70, 98].map((radius, index) => <g key={radius} class="nq-bloom-ring" style={{ animationDelay: `${index * 40}ms` }} stroke-linejoin="round">
        <path d={petalRing(radius, 8, index % 2 * Math.PI / 8)} fill={index === 1 ? 'var(--lapis)' : 'var(--turq)'} fill-opacity=".22" stroke="var(--gold)" stroke-width="1.25"/>
        <path d={starPath(110, 110, radius * .88)} fill="none" stroke="var(--gold-hi)" stroke-opacity=".65" stroke-width=".65"/>
      </g>)}
      <g class="nq-bloom-rays">{Array.from({ length: 16 }, (_, i) => <path key={i} d="M110 14V2" transform={`rotate(${i * 22.5} 110 110)`} stroke="var(--gold)" stroke-width="1.2"/>)}</g>
      <g class="nq-bloom-centre">
        <path d={starPath(110, 110, 20)} fill="var(--gold)" stroke="var(--gold-hi)" stroke-width="1.5"/>
        <path d={starPath(110, 110, 12)} fill="var(--lapis-deep)" stroke="var(--gold-hi)" stroke-width=".8"/>
        <path d={starPath(110, 110, 5)} fill="var(--gold-hi)"/>
      </g>
    </svg>
  </div>;
}

