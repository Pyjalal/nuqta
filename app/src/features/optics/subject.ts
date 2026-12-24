import type { Subject } from './rays';

/** SVG path data for the lit object, centred on the origin and 2r tall: an eight-point star or a pointed arch. */
export function subjectPath(subject: Subject, r: number): string {
  if (subject === 'arch') {
    const w = r * .62, f = (n: number) => n.toFixed(2), wi = w * .52;
    return `M${f(-w)} ${f(r)}V${f(-r * .12)}Q${f(-w)} ${f(-r * .72)} 0 ${f(-r)}Q${f(w)} ${f(-r * .72)} ${f(w)} ${f(-r * .12)}V${f(r)}H${f(wi)}V${f(-r * .05)}Q${f(wi)} ${f(-r * .45)} 0 ${f(-r * .68)}Q${f(-wi)} ${f(-r * .45)} ${f(-wi)} ${f(-r * .05)}V${f(r)}Z`;
  }
  // Khatam: two squares turned 45 degrees, traced as one sixteen-point outline.
  const inner = r * Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8);
  const pts = Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8 - Math.PI / 2, d = i % 2 ? inner : r; return `${(d * Math.cos(a)).toFixed(2)} ${(d * Math.sin(a)).toFixed(2)}`; });
  return `M${pts.join('L')}Z`;
}
