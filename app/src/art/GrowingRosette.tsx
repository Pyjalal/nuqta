import { useMemo } from 'preact/hooks';
import { petalRing, starPath } from './geometry';
import './art.css';

export function GrowingRosette({ days }: { days: number }) {
  const count = Number.isFinite(days) ? Math.max(0, Math.floor(days)) : 0;
  const rings = useMemo(() => {
    const visible = Math.min(count, 100);
    return Array.from({ length: visible }, (_, i) => {
      const band = Math.floor(i / 7);
      const radius = 26 + band * 4.7 + (i % 7) * 1.35;
      return { d: petalRing(radius, band < 1 ? 8 : band < 4 ? 12 : 16, band % 2 * Math.PI / 16), band };
    });
  }, [count]);
  const R = count < 7 ? 50 : count < 28 ? 74 : 110;
  return <svg class="nq-garden" viewBox={`${110 - R} ${110 - R} ${2 * R} ${2 * R}`} width="220" height="220" role="img" aria-label={`${count} day streak garden${count === 0 ? '. Begin with one day of learning.' : '. Each day adds a petal ring.'}`}>
    <circle cx="110" cy="110" r={R * .936} fill="none" stroke="var(--gold)" stroke-opacity=".3" stroke-width=".7"/>
    <circle cx="110" cy="110" r={R * .9} fill="none" stroke="var(--gold)" stroke-opacity=".18" stroke-width=".6" stroke-dasharray="1 5"/>
    {count < 7 && Array.from({ length: 7 - count }, (_, i) => <path key={`g${i}`} d={petalRing(26 + (count + i) * 1.35 + (i + count === 6 ? 6 : 0), 8, 0)} fill="none" stroke="var(--gold)" stroke-opacity=".3" stroke-width=".45" stroke-dasharray="1.5 2.5"/>)}
    {rings.map(({ d, band }, i) => <path key={i} d={d} fill={i % 7 === 0 ? (band % 2 ? 'var(--lapis)' : 'var(--turq)') : 'none'}
      fill-opacity=".07" stroke={i % 7 === 0 ? 'var(--gold)' : band % 2 ? 'var(--lapis)' : 'var(--turq)'} stroke-opacity={i % 7 === 0 ? '.85' : '.32'} stroke-width={i % 7 === 0 ? '.9' : '.55'}/>)}
    <path d={starPath(110, 110, count ? 12 : 9)} fill={count ? 'var(--gold)' : 'none'} stroke="var(--gold)" stroke-width="1"/>
    {count >= 30 && <path d={starPath(110, 110, 96, count >= 100 ? 16 : 8)} fill="none" stroke="var(--gold)" stroke-width=".8"/>}
    {count >= 100 && <circle cx="110" cy="110" r="106" fill="none" stroke="var(--gold)" stroke-width="1.2"/>}
  </svg>;
}
