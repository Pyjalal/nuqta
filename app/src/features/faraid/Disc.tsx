import { useId, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { HEIR_IDS } from './solver';
import { STAR, reduced } from './shared';

/** One share of the disc. `tone` is a pigment, or undefined for a part nobody holds. */
export type Slice = { key: string; f: number; tone?: number; name: string; value: string };
type Line = { text: string; big?: boolean };
const rank = (key: string) => { const i = (HEIR_IDS as readonly string[]).indexOf(key); return i < 0 ? 99 : i; };
const at = (r: number, turn: number): [number, number] => [r * Math.sin(turn * 2 * Math.PI), -r * Math.cos(turn * 2 * Math.PI)];
const pt = (p: [number, number]) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;

function ring(ri: number, ro: number, a: number, b: number): string {
  if (b - a > .9999) return `M0 ${-ro}A${ro} ${ro} 0 1 1 0 ${ro}A${ro} ${ro} 0 1 1 0 ${-ro}ZM0 ${-ri}A${ri} ${ri} 0 1 0 0 ${ri}A${ri} ${ri} 0 1 0 0 ${-ri}Z`;
  const big = b - a > .5 ? 1 : 0;
  return `M${pt(at(ro, a))}A${ro} ${ro} 0 ${big} 1 ${pt(at(ro, b))}L${pt(at(ri, b))}A${ri} ${ri} 0 ${big} 0 ${pt(at(ri, a))}Z`;
}
function arc(r: number, a: number, b: number): string {
  const inset = 6 / (2 * Math.PI * r);
  if (b - a > .9999) return `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}`;
  if (b - a < inset * 3) return '';
  return `M${pt(at(r, a + inset))}A${r} ${r} 0 ${b - a - 2 * inset > .5 ? 1 : 0} 1 ${pt(at(r, b - inset))}`;
}

/** Widths move together, so the sectors swing round the centre and always fill the disc exactly. */
function useSwing(target: Slice[]) {
  const now = useRef(new Map<string, { f: number; tone?: number }>());
  const [, draw] = useState(0);
  const sign = target.map(s => `${s.key}:${s.f}:${s.tone}`).join();
  useLayoutEffect(() => {
    const from = new Map(now.current), goal = new Map(target.map(s => [s.key, s]));
    const keys = [...new Set([...from.keys(), ...goal.keys()])].sort((a, b) => rank(a) - rank(b));
    const settle = () => { now.current = new Map(keys.filter(k => goal.has(k)).map(k => [k, { f: goal.get(k)!.f, tone: goal.get(k)!.tone }])); draw(n => n + 1); };
    if (reduced()) { settle(); return; }
    let frame = 0;
    const start = performance.now(), length = from.size ? 460 : 820;
    const step = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - start) / length));
      if (p >= 1) { settle(); return; }
      const e = p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
      now.current = new Map(keys.map(k => {
        const a = from.get(k)?.f ?? 0, g = goal.get(k);
        return [k, { f: a + ((g?.f ?? 0) - a) * e, tone: g ? g.tone : from.get(k)?.tone }];
      }));
      draw(n => n + 1);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [sign]);
  let sum = 0;
  return [...now.current].map(([key, v]) => { const a = sum; sum += v.f; return { key, tone: v.tone, a, b: sum }; });
}

/** The name on `count` lines, as even as possible. "paternal half-brother" may break after its hyphen. */
function wrap(name: string, count: number): string[] | undefined {
  if (count === 1) return [name];
  let best: string[] | undefined, size = 99;
  for (let i = 1; i < name.length; i++) {
    if (name[i - 1] !== ' ' && name[i - 1] !== '-') continue;
    const rest = wrap(name.slice(i), count - 1);
    if (!rest) continue;
    const lines = [name.slice(0, i).trimEnd(), ...rest], longest = Math.max(...lines.map(l => l.length));
    if (longest < size) { best = lines; size = longest; }
  }
  return best;
}
const widthOf = (lines: Line[]) => Math.max(...lines.map(l => l.text.length * (l.big ? 10 : 7.2)));
const heightOf = (lines: Line[]) => lines.reduce((s, l) => s + (l.big ? 23 : 16), 0);

/** Is there a place where the whole label sits inside its own sector? */
function seat(a: number, b: number, w: number, h: number, ri: number, ro: number): [number, number] | undefined {
  const mid = (a + b) / 2, half = (b - a) * Math.PI;
  for (const slide of [0, .12, -.12, .24, -.24, .34, -.34]) for (const k of [.54, .6, .48, .66, .42, .72]) {
    const c = at(ri + (ro - ri) * k, mid + slide * (b - a));
    let ok = true;
    for (const dx of [-w / 2, 0, w / 2]) for (const dy of [-h / 2, 0, h / 2]) {
      const x = c[0] + dx, y = c[1] + dy, r = Math.hypot(x, y);
      if (r < ri + 7 || r > ro - 9) ok = false;
      let turn = Math.abs(Math.atan2(x, -y) - mid * 2 * Math.PI) % (2 * Math.PI);
      if (turn > Math.PI) turn = 2 * Math.PI - turn;
      if (half < Math.PI * .999 && turn + 4 / r > half) ok = false;
    }
    if (ok) return c;
  }
  return undefined;
}

type Placed = { key: string; tone?: number; lines: Line[]; x: number; y: number; side: -1 | 0 | 1; lead?: string };
function place(slices: Slice[], w: number, h: number, ri: number, R: number, names: boolean): Placed[] {
  const out: Placed[] = [], loose: (Placed & { mid: number; size: number })[] = [];
  let sum = 0;
  for (const s of [...slices].sort((p, q) => rank(p.key) - rank(q.key))) {
    const a = sum; sum += s.f;
    const value = { text: s.value, big: true }, sits = (lines: Line[]) => {
      const c = seat(a, sum, widthOf(lines), heightOf(lines), ri, R);
      if (c) out.push({ key: s.key, tone: s.tone, lines, x: c[0], y: c[1], side: 0 });
      return !!c;
    };
    if (!names) { sits([value]); continue; }
    const ways = [1, 2, 3].map(n => wrap(s.name, n)).filter(l => !!l).map((l): Line[] => [...l.map(text => ({ text })), value]);
    if (ways.some(sits)) continue;
    const mid = (a + sum) / 2, p = at(R + 24, mid), room = w / 2 + 6 - Math.abs(p[0]);
    const fits = ways.find(l => widthOf(l) <= room);
    if (!fits && sits([value])) continue;
    const lines = fits ?? ways[ways.length - 1];
    loose.push({ key: s.key, tone: s.tone, lines, x: 0, y: p[1], side: p[0] < 0 ? -1 : 1, mid, size: heightOf(lines) + 8 });
  }
  for (const side of [-1, 1] as const) {
    const column = loose.filter(l => l.side === side).sort((p, q) => p.y - q.y);
    let floor = -h / 2;
    for (const l of column) { l.y = Math.max(l.y, floor + l.size / 2); floor = l.y + l.size / 2; }
    let roof = h / 2;
    for (const l of [...column].reverse()) { l.y = Math.min(l.y, roof - l.size / 2); roof = l.y - l.size / 2; }
    for (const l of column) {
      const near = Math.max(0, Math.abs(l.y) - l.size / 2 + 5);
      l.x = side * Math.max(9, Math.sqrt(Math.max(0, (R + 20) ** 2 - near ** 2)));
      const from = at(R + 15, l.mid);
      l.lead = `M${pt(from)}L${pt([l.x - side * 4, l.y])}`;
      out.push(l);
    }
  }
  return out;
}

export function Disc({ slices, base, w, h, r: R, names = false, heading, caption, label }: {
  slices: Slice[]; base: number; w: number; h: number; r: number; names?: boolean; heading: string; caption?: string; label: string;
}) {
  const id = useId();
  const swing = useSwing(slices);
  const ri = R * (names ? .4 : .42);
  // Only the sectors swing; the labels stand at their final places, so they are seated once and not on every frame.
  const labels = useMemo(() => place(slices, w, h, ri, R, names), [JSON.stringify(slices), w, h, R, names]);
  // Petals come in whole sets of the common base, so each part of the estate owns the same number of them.
  const petals = base > 1 && base <= 144 ? base * Math.ceil((names ? 60 : 40) / base) : 60;
  const wide = Math.min(11, 2 * Math.PI * R / petals * .84) / 2;
  const petal = `M0 ${-R - 4}Q${wide * 1.3} ${-R - 9} 0 ${-R - 15}Q${-wide * 1.3} ${-R - 9} 0 ${-R - 4}Z`;
  return <svg class="fa-disc" width={w} height={h} viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} role="img" aria-label={label}>
    <defs>
      <pattern id={id + 'a'} width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="translate(-15 -15)"><path d="M15 2 19 11 28 15 19 19 15 28 11 19 2 15 11 11ZM0 0 11 11M30 0 19 11M0 30 11 19M30 30 19 19" fill="none" stroke="currentColor" stroke-width="1" /></pattern>
      <pattern id={id + 'b'} width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 10Q5 0 10 10T20 10M-10 20Q-5 10 0 20T10 20T20 20M-10 0Q-5-10 0 0T10 0T20 0M10 14v3M0 4v3M20 4v3" fill="none" stroke="currentColor" stroke-width="1" /></pattern>
      <pattern id={id + 'n'} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V9" stroke="currentColor" stroke-width="2" /></pattern>
      <radialGradient id={id + 'g'} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={R}><stop offset={ri / R} stop-color="#000" stop-opacity=".34" /><stop offset=".66" stop-color="#000" stop-opacity="0" /><stop offset="1" stop-color="#000" stop-opacity=".16" /></radialGradient>
    </defs>
    <g class="fa-petals">{Array.from({ length: petals }, (_, i) => {
      const t = (i + .5) / petals, s = swing.find(x => t >= x.a && t < x.b);
      return <path key={i} d={petal} transform={`rotate(${t * 360})`} class={s?.tone === undefined ? 'bare' : `t${s.tone}`} />;
    })}</g>
    <circle class="fa-bed" r={R} />
    {swing.map(s => s.b - s.a < .0002 ? null : <g key={s.key} data-slice={s.key} data-turn={(s.b - s.a).toFixed(5)} class={'fa-sector ' + (s.tone === undefined ? 'bare' : `t${s.tone}`)}>
      <path class="ground" d={ring(ri, R, s.a, s.b)} />
      <path class="weave" d={ring(ri, R, s.a, s.b)} fill={`url(#${id}${s.tone === undefined ? 'n' : s.tone % 2 ? 'b' : 'a'})`} />
      <path class="line" d={arc(R - 5, s.a, s.b)} />
      <path class="line" d={arc(ri + 5, s.a, s.b)} />
    </g>)}
    <path d={ring(ri, R, 0, 1)} fill={`url(#${id}g)`} pointer-events="none" />
    {swing.length > 1 && <path class="fa-spokes" d={swing.map(s => `M${pt(at(ri, s.a))}L${pt(at(R, s.a))}`).join('')} />}
    <circle class="fa-rim" r={R + 1.5} /><circle class="fa-rim" r={ri} />
    <circle class="fa-heart" r={ri - 4} />
    <polygon class="fa-heart-star" points={STAR} transform={`scale(${(ri - 8) / 48})`} />
    <polygon class="fa-heart-star" points={STAR} transform={`scale(${(ri - 8) / 48}) rotate(22.5)`} />
    <text class="fa-heart-big" y={caption ? 2 : 7} style={{ fontSize: Math.min(ri * .42, ri * 2.7 / Math.max(5, heading.length)) }}>{heading}</text>
    {caption && <text class="fa-heart-small" y="20">{caption}</text>}
    {labels.map(l => {
      const top = -heightOf(l.lines) / 2;
      let y = top;
      return <g key={l.key + l.side}>
        {l.lead && <path key={l.lead} class="fa-lead" d={l.lead} />}
        <g data-label={l.key} class={'fa-label ' + (l.side ? 'out' : l.tone === undefined ? 'bare' : `t${l.tone}`)} text-anchor={l.side ? l.side < 0 ? 'end' : 'start' : 'middle'} style={{ transform: `translate(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px)` }}>
          {l.lines.map(line => { y += line.big ? 23 : 16; return <text key={line.text} class={line.big ? 'big' : ''} y={y - (line.big ? 5 : 4)}>{line.text}</text>; })}
        </g>
      </g>;
    })}
  </svg>;
}

export function Star({ tone }: { tone?: number }) {
  return <svg class={'fa-star ' + (tone === undefined ? 'bare' : `t${tone}`)} viewBox="-52 -52 104 104" aria-hidden="true"><polygon points={STAR} /></svg>;
}
