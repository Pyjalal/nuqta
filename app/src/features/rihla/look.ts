import { hash } from '../../core';
import { starPath } from '../../art/geometry';
/* Glaze colours: ground, stars, second tile, strapwork. */
const GLAZES = [['#F8FAF7', '#194D80', '#38A6A0', '#12395D'], ['#F5EEDB', '#17634F', '#D1AF60', '#6B501A'], ['#102D50', '#D9B968', '#1F8C93', '#F5ECD7'], ['#FBF3E2', '#8E2C3E', '#E0B65C', '#5C1B29'], ['#F4F0E3', '#18745A', '#9CC7B4', '#173C32'], ['#F7EBD3', '#B5573A', '#2F7F8C', '#4A2114'], ['#F6F0E4', '#4A3D70', '#C9A24B', '#2E2549']]
  .map(([ground, starFill, secondaryFill, line]) => ({ ground, starFill, secondaryFill, line }));
/** Every stop earns its own seal: the same id always gives the same star. */
export function look(id: string) {
  let h = hash('rihla:' + id); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39); h = (h ^ (h >>> 15)) >>> 0;
  return { seed: h, points: [8, 10, 12, 16][h % 4], tiling: (h >>> 3) % 7, colour: GLAZES[(h >>> 7) % GLAZES.length], angle: 34 + (h >>> 11) % 36, scale: 19 + (h >>> 17) % 17 };
}
const stars = new Map<number, Path2D>();
/** The seal's outline for the canvas, of radius 1. */
export function star(points: number): Path2D {
  if (!stars.has(points)) { const p = new Path2D(); p.addPath(new Path2D(starPath(0, 0, 100, points)), new DOMMatrix([.01, 0, 0, .01, 0, 0])); stars.set(points, p); }
  return stars.get(points)!;
}
/** The reader asked their device for less movement. */
export { calm } from '../../ui/motion';
