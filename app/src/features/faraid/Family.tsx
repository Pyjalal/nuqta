import { type ComponentChildren } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { HEIR_INFO, fracText, type HeirId, type Result } from './solver';
import { STAR, short, shortN, tidy } from './shared';

type Spot = [row: number, column: number];
/* Generations run down the page: grandparents, parents and uncles, the deceased with brothers, sisters and cousins,
   then children and nephews, then grandchildren. Every row is balanced about the deceased. */
const WIDE: Partial<Record<HeirId, Spot>> = {
  paternalGrandmother: [1, 3], grandfather: [1, 4], maternalGrandmother: [1, 5],
  fullUncle: [2, 1], father: [2, 2], mother: [2, 6], paternalUncle: [2, 7],
  paternalBrother: [3, 1], fullBrother: [3, 2], fullSister: [3, 6], paternalSister: [3, 7],
  fullCousin: [4, 1], maternalBrother: [4, 2], maternalSister: [4, 6], paternalCousin: [4, 7],
  fullNephew: [5, 2], son: [5, 3], husband: [5, 4], wife: [5, 4], daughter: [5, 5], paternalNephew: [5, 6],
  sonsSon: [6, 3], sonsDaughter: [6, 5],
};
const NARROW: Partial<Record<HeirId, Spot>> = {
  paternalGrandmother: [1, 1], grandfather: [1, 2], maternalGrandmother: [1, 3],
  father: [2, 1], mother: [2, 3], son: [3, 1], husband: [3, 2], wife: [3, 2], daughter: [3, 3],
  sonsSon: [4, 1], sonsDaughter: [4, 3],
  fullBrother: [6, 1], paternalBrother: [6, 2], maternalBrother: [6, 3],
  fullSister: [7, 1], paternalSister: [7, 2], maternalSister: [7, 3],
  fullNephew: [9, 1], fullUncle: [9, 2], fullCousin: [9, 3],
  paternalNephew: [10, 1], paternalUncle: [10, 2], paternalCousin: [10, 3],
};

export function Family({ heirs, deceased, res, tone, wide, onStep, children }: {
  heirs: Partial<Record<HeirId, number>>; deceased: 'male' | 'female'; res?: Result; tone: Partial<Record<HeirId, number>>;
  wide: boolean; onStep: (h: HeirId, d: number) => void; children?: ComponentChildren;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<{ w: number; h: number; c: Spot; to: [HeirId, number, number][] }>();
  const spots = wide ? WIDE : NARROW;
  const shown = (Object.keys(spots) as HeirId[]).sort((a, b) => spots[a]![0] - spots[b]![0] || spots[a]![1] - spots[b]![1])
    .filter(h => h !== (deceased === 'male' ? 'husband' : 'wife'));
  useLayoutEffect(() => {
    const el = box.current!;
    const measure = () => {
      const mid = (n: HTMLElement): Spot => [n.offsetLeft + n.offsetWidth / 2, n.offsetTop + n.offsetHeight / 2];
      const core = el.querySelector<HTMLElement>('[data-core]');
      if (core) setLines({ w: el.offsetWidth, h: el.offsetHeight, c: mid(core), to: [...el.querySelectorAll<HTMLElement>('[data-heir]')].map(n => [n.dataset.heir as HeirId, ...mid(n)]) });
    };
    const watch = new ResizeObserver(measure);
    watch.observe(el); measure();
    return () => watch.disconnect();
  }, [wide, deceased]);
  const stateOf = (h: HeirId) => (tone[h] !== undefined ? 'heir' : heirs[h] ? 'blocked' : 'away');
  return <div ref={box} class={'fa-family ' + (wide ? 'wide' : 'narrow')} role="group" aria-label="The family">
    {lines && <svg class="fa-threads" viewBox={`0 0 ${lines.w} ${lines.h}`} aria-hidden="true">
      {(wide ? [215, 330, 440] : [95, 190, 300, 420]).map(r => <circle key={r} cx={lines.c[0]} cy={lines.c[1]} r={r} />)}
      {lines.to.filter(([h]) => shown.includes(h)).sort((a, b) => +!!heirs[a[0]] - +!!heirs[b[0]]).map(([h, x, y]) => {
        const s = stateOf(h);
        return <path key={h} class={s} d={`M${lines.c[0]} ${lines.c[1]}L${x} ${y}`} />;
      })}
    </svg>}
    {!wide && <><h3 style="grid-row:5">Brothers and sisters</h3><h3 style="grid-row:8">Wider family, through the father</h3></>}
    {children}
    {shown.map(h => {
      const share = res?.shares.find(s => s.heir === h), n = heirs[h] ?? 0, max = HEIR_INFO[h].max;
      return <Tile key={h} h={h} n={n} max={max} spot={spots[h]!} state={stateOf(h)} tone={tone[h]} tag={share ? fracText(share.fraction) : n ? 'blocked' : ''} onStep={d => onStep(h, d)} />;
    })}
  </div>;
}

function Tile({ h, n, max, spot, state, tone, tag, onStep }: {
  h: HeirId; n: number; max: number; spot: Spot; state: string; tone?: number; tag: string; onStep: (d: number) => void;
}) {
  const full = tidy(HEIR_INFO[h].en), single = max === 1;
  const said = !n ? `Add the ${full}` : `${shortN(h, n)}, ${tag === 'blocked' ? 'receives nothing' : tag}. ${single ? 'Remove' : 'Add another'}`;
  return <div data-heir={h} class={`fa-tile ${state}${tone === undefined ? '' : ` t${tone}`}`} style={`grid-area:${spot[0]}/${spot[1]}`}>
    <button class="fa-tile-main" aria-pressed={n > 0} aria-label={said} disabled={!single && n >= max} onClick={() => onStep(single && n ? -1 : 1)}>
      <svg viewBox="-52 -52 104 104" aria-hidden="true"><polygon points={STAR} /><polygon points={STAR} transform="scale(.78) rotate(22.5)" /></svg>
      <span class="ar" lang="ar" dir="rtl">{HEIR_INFO[h].ar}</span>
      <span class="en">{short(h).replace('half-brother’s', 'half\u2011brother’s')}</span>
      {!n && <i aria-hidden="true">+</i>}
    </button>
    {n > 0 && !single && <div class="fa-step">
      <button aria-label={`Remove one ${full}`} onClick={() => onStep(-1)}>−</button>
      <b>{n}</b>
      <button aria-label={`Add one ${full}`} disabled={n >= max} onClick={() => onStep(1)}>+</button>
    </div>}
    {tag && <span class="fa-tag" aria-hidden="true">{tag}</span>}
  </div>;
}
