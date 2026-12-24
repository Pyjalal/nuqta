export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
/** The learner has asked for less movement. */
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
