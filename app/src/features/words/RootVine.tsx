import type { Entry } from './data';
import { count } from './data';

/** A root drawn as an arabesque scroll: one stem winds down from the root, and each word sits inside its own curl. */
const W = 360, TOP = 132, STEP = 116, R = 44;
const side = (k: number) => (k % 2 ? 1 : -1);
const cx = (k: number) => (k % 2 ? 272 : 88);
const cy = (k: number) => TOP + 62 + k * STEP;
const P = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** The curl: leaves the stem above the word, passes under it and winds nearly all the way round. */
function curl(k: number): string {
  const s = side(k), x = cx(k), y = cy(k), on = (deg: number, r: number) => { const a = deg * Math.PI / 180; return P(x - s * r * Math.cos(a), y + r * Math.sin(a)); };
  const flip = s > 0 ? 0 : 1;
  return `M${P(180, y - 62)}C${P(180, y - 20)} ${P(x - s * 61, y - 3)} ${on(38, R + 2)}A${R + 2} ${R + 2} 0 0 ${flip} ${on(150, R + 1)}A${R} ${R} 0 0 ${flip} ${on(262, R - 1)}A${R - 4} ${R - 4} 0 0 ${flip} ${on(318, R - 5)}`;
}
/** A split palmette leaf, the common leaf of the scroll. */
const leaf = 'M0 0C6 -11 20 -13 31 -5C22 -6 16 -3 14 1C21 0 25 3 27 8C18 11 6 10 0 0Z';

export function RootVine({ root, forms, learned, open }: { root: string; forms: Entry[]; learned: Set<number>; open: (e: Entry) => void }) {
  const H = cy(forms.length - 1) + 78, up = (v: number) => `${(v / H * 100).toFixed(3)}%`, over = (v: number) => `${(v / W * 100).toFixed(3)}%`;
  let stem = `M180 104V${TOP}`;
  for (let k = 0; k < forms.length; k++) stem += `C${P(180 - side(k) * 26, cy(k) - 34)} ${P(180 - side(k) * 26, cy(k) + 24)} ${P(180, cy(k) + 54)}`;
  return (
    <div class="vine" style={{ aspectRatio: `${W} / ${H}` }} key={root}>
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <path class="stem" pathLength={1} d={stem} />
        {forms.map((e, k) => {
          const s = side(k), x = cx(k), y = cy(k);
          return <g key={e.i} style={{ '--k': k }} class={learned.has(e.i) ? 'on' : ''}>
            <circle class="bed" cx={x} cy={y} r={R - 6} />
            <path class="curl" pathLength={1} d={curl(k)} />
            <path class="leaf" d={leaf} transform={`translate(${x + s * 34} ${y + 32}) scale(${s} 1) rotate(28)`} />
            <path class="leaf" d={leaf} transform={`translate(${x + s * 30} ${y - 36}) scale(${s} -1) rotate(34)`} />
          </g>;
        })}
        <path class="leaf" d={leaf} transform={`translate(180 ${H - 24}) rotate(62) scale(.8)`} />
        <path class="leaf" d={leaf} transform={`translate(180 ${H - 24}) scale(-1 1) rotate(62) scale(.8)`} />
        <g class="seal" transform="translate(180 56)"><rect x="-37" y="-37" width="74" height="74" /><rect x="-37" y="-37" width="74" height="74" transform="rotate(45)" /><circle r="35" /></g>
      </svg>
      <strong class="vine-root arabic" dir="rtl" lang="ar" style={{ top: up(56) }}>{root}</strong>
      <ol>
        {forms.map((e, k) => <li key={e.i} style={{ top: up(cy(k)), '--k': k }} class={side(k) < 0 ? 'left' : 'right'}>
          <button onClick={() => open(e)} aria-label={`${e.g}. ${count(e.n)} times${learned.has(e.i) ? ', learned' : ''}. Open this word`}>
            <span class="arabic" dir="rtl" lang="ar" style={{ left: over(cx(k)) }}>{e.ar}</span>
            <span class="vine-say"><b>{e.g}</b><small>{count(e.n)} times{learned.has(e.i) ? ', learned' : ''}</small></span>
          </button>
        </li>)}
      </ol>
    </div>
  );
}
