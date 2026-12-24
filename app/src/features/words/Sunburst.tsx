import { useMemo } from 'preact/hooks';
import type { Coverage } from './data';

/** The whole Qur'an as a sun of 114 rays, one for each surah. A ray fills from the middle as its words are learned. */
const IN = 84, OUT = 188, HALF = Math.PI / 114 * .74;
const xy = (r: number, a: number) => `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`;
const mid = (k: number) => (k + .5) / 114 * 2 * Math.PI;
/** A ray from the inner ring out to radius r, ending in a point. */
const ray = (k: number, r: number) => {
  const a = mid(k), tip = Math.min(r, r - Math.min(7, (r - IN) * .5) + 7), neck = Math.max(IN, tip - 7);
  return `M${xy(IN, a - HALF)}L${xy(neck, a - HALF)}L${xy(tip, a)}L${xy(neck, a + HALF)}L${xy(IN, a + HALF)}Z`;
};

export function Sunburst({ cover, have, all, picked, pick, label }: { cover: Coverage; have: number[]; all: number[]; picked: number; pick: (k: number) => void; label: string }) {
  const whole = useMemo(() => cover.totals.map((_, k) => ray(k, OUT)).join(''), [cover]);
  const paths = (part: number[]) => part.map((n, k) => (n > 0 ? ray(k, IN + (OUT - IN) * n / cover.totals[k]) : '')).join('');
  const point = (e: MouseEvent) => {
    const b = (e.currentTarget as SVGElement).getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2;
    if (Math.hypot(x, y) / b.width * 400 < IN - 14) return;
    pick(Math.floor(((Math.atan2(x, -y) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI) * 114) % 114);
  };
  const a = mid(picked);
  return (
    <svg class="sun" viewBox="-200 -200 400 400" role="img" aria-label={label} onClick={point}>
      <path class="sun-whole" d={whole} />
      <path class="sun-could" d={paths(all)} />
      <path class="sun-have" d={paths(have)} />
      <path class="sun-pick" d={ray(picked, OUT)} />
      <circle class="sun-dot" r="3.4" cx={(OUT + 7) * Math.sin(a)} cy={-(OUT + 7) * Math.cos(a)} />
      <circle class="sun-ring" r={IN - 4} /><circle class="sun-ring thin" r={IN - 9} />
    </svg>
  );
}
