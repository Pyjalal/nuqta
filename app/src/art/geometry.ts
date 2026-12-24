import { pattern } from '../core';

export const TILINGS = ['Square', 'Hexagonal', 'Triangular', 'Octagons · 4.8.8', 'Trihexagonal · 3.6.3.6', 'Dodecagons · 3.12.12', 'Mixed · 4.6.12'] as const;
export type PatternOptions = { tiling?: number; angle?: number; scale?: number };
/** The contact angle a seed gives, without building its pattern. */
export const angleForSeed = (seed: number) => 30 + (seed >>> 5) % 4900 / 100;
type Geometry = ReturnType<typeof pattern>;
const cache = new Map<string, Geometry>();

export function patternGeometry(seed: number, width: number, height: number, options?: PatternOptions): Geometry {
  const key = `${seed >>> 0}:${width}:${height}:${options?.tiling ?? ''}:${options?.angle ?? ''}:${options?.scale ?? ''}`;
  const existing = cache.get(key);
  if (existing) return existing;
  const value = pattern(seed >>> 0, width, height, options);
  if (cache.size >= 192) cache.delete(cache.keys().next().value!);
  cache.set(key, value);
  return value;
}

export function polar(cx: number, cy: number, radius: number, angle: number): [number, number] {
  return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
}

export function starPath(cx: number, cy: number, radius: number, points = 8): string {
  return Array.from({ length: points * 2 }, (_, i) => {
    const [x, y] = polar(cx, cy, i % 2 ? radius * .70710678 : radius, i * Math.PI / points - Math.PI / 2);
    return `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(' ') + 'Z';
}

export function petalRing(radius: number, count = 8, rotation = 0): string {
  return Array.from({ length: count }, (_, i) => {
    const angle = i * Math.PI * 2 / count + rotation;
    const start = polar(110, 110, radius * .58, angle);
    const end = polar(110, 110, radius, angle);
    const left = polar(110, 110, radius * .83, angle - Math.PI / count * .56);
    const right = polar(110, 110, radius * .83, angle + Math.PI / count * .56);
    return `M${start}Q${left} ${end}Q${right} ${start}Z`;
  }).join('');
}

export const palettes = [
  { name: 'Iznik', ground: '#F8FAF7', starFill: '#194D80', secondaryFill: '#38A6A0', line: '#12395D' },
  { name: 'Alhambra', ground: '#F5EEDB', starFill: '#17634F', secondaryFill: '#D1AF60', line: '#806323' },
  { name: 'Samarkand', ground: '#102D50', starFill: '#239B9F', secondaryFill: '#1B4973', line: '#D9B968' },
  { name: 'Fez zellige', ground: '#F4F0E3', starFill: '#18745A', secondaryFill: '#B8CFBE', line: '#173C32' },
  { name: 'Manuscript', ground: '#F0E4C9', starFill: '#253544', secondaryFill: '#CEAE64', line: '#82652B' },
] as const;
