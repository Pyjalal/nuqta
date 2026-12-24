import { memo } from '../../memo';
import { hash } from '../../core';
import './book.css';

/* Tooled leather bindings: lobed centre medallion, pendants, corner pieces and a title cartouche,
   the layout of Mamluk and Timurid covers. Everything is computed from the subject's id. */
const leathers = ['#5c2531', '#1d4a3e', '#143c66', '#5d3b22', '#43294f', '#1c2b38', '#6a3a1c', '#0f4f55'];
const polar = (r: number, a: number) => `${(r * Math.sin(a)).toFixed(2)},${(-r * Math.cos(a)).toFixed(2)}`;

function star(points: number, outer: number, inner: number) {
  return Array.from({ length: points * 2 }, (_, i) => polar(i % 2 ? inner : outer, i * Math.PI / points)).join(' ');
}
function lobes(count: number, r: number, depth: number, squash: number) {
  const at = (i: number) => {
    const a = i * Math.PI * 2 / count;
    return [r * Math.sin(a) * squash, -r * Math.cos(a)];
  };
  let d = '';
  for (let i = 0; i < count; i++) {
    const [x, y] = at(i), [nx, ny] = at(i + 1), [mx, my] = at(i + .5);
    const k = 1 + depth / r;
    d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}Q${(mx * k).toFixed(1)} ${(my * k).toFixed(1)} ${nx.toFixed(1)} ${ny.toFixed(1)}`;
  }
  return d + 'Z';
}

// One corner piece, turned into each corner. Every cover carries the same four.
const corners = [[26, 17, 1, 1], [129, 17, -1, 1], [26, 191, 1, -1], [129, 191, -1, -1]];
const inCorners = (points: string) => corners.map(([x, y, sx, sy]) => points.replace(/([A-Z ]?)(-?\d+) (-?\d+)/g, (_, command, px, py) => `${command}${x + sx * px} ${y + sy * py}`)).join('');
const piece = inCorners('M0 0L30 0Q24 5 25 11Q17 10 16 17Q9 17 10 25Q4 24 0 31Z');
const rule = inCorners('M5 5L16 5Q12 9 12 12Q8 12 5 17Z');

export const Book = memo(function Book({ id, ar, done, tone }: { id: string; ar?: string; done: number; tone: number }) {
  const h = hash(id) >>> 0;
  const leather = leathers[tone % leathers.length];
  const fold = [8, 10, 12, 16][(h >>> 4) % 4];
  const count = [12, 16, 20][(h >>> 7) % 3];
  const squash = [.72, .82, 1][(h >>> 10) % 3];
  const inner = .5 + ((h >>> 13) % 5) * .05;
  const medallion = lobes(count, 42, 16, squash);
  const label = ar || '';
  const size = Math.min(17, 200 / Math.max(10, label.length));
  return <svg class="book" viewBox="0 0 150 210" aria-hidden="true" focusable="false">
    <rect class="book-pages" x="8" y="5" width="140" height="203" rx="3"/>
    <rect x="2" y="2" width="142" height="204" rx="3" fill={leather}/>
    <path d="M2 5a3 3 0 0 1 3-3h7v204H5a3 3 0 0 1-3-3z" fill="#000" opacity=".28"/>
    <g fill="none" stroke="#dcb964" stroke-width=".9">
      <rect x="19" y="10" width="117" height="188"/>
      <rect x="22.5" y="13.5" width="110" height="181" stroke-width=".5" stroke-dasharray="1.5 2"/>
      <path d={piece} fill="#dcb964" fill-opacity=".16"/>
      <path d={rule} stroke-width=".6"/>
      <g transform="translate(77.5 88)">
        <path d={medallion} fill="#0002"/>
        <path d={medallion} transform="scale(.86)" stroke-width=".5"/>
        <g transform={`scale(${squash < .8 ? .7 : .84})`}>
          <polygon points={star(fold, 36, 36 * inner)} fill="#dcb964" fill-opacity=".2"/>
          <polygon points={star(fold, 27, 27 * inner)} transform={`rotate(${180 / fold})`} fill={leather}/>
          <polygon points={star(fold, 15, 15 * inner)} fill="#dcb964" fill-opacity=".85" stroke="none"/>
        </g>
        <path d="M0-55Q5-61 0-69Q-5-61 0-55M0 55Q5 61 0 69Q-5 61 0 55" fill="#dcb964" fill-opacity=".5"/>
      </g>
      {label && <path d="M34 171q0-9 9-9h69q9 0 9 9t-9 9H43q-9 0-9-9z" fill="#0003"/>}
    </g>
    {label && <text x="77.5" y={171 + size * .34} text-anchor="middle" direction="rtl" lang="ar" font-family="Amiri" font-size={size} fill="#f3dfa6">{label}</text>}
    {done > 0 && <rect class="book-gilt" x="145" y={206 - 201 * done} width="3" height={201 * done}/>}
  </svg>;
});
