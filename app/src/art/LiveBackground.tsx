import { useEffect, useRef } from 'preact/hooks';
import { pattern, hash } from '../core';
import './art.css';

/**
 * The living ground of the app: one generated star pattern that slowly breathes.
 * The contact angle of the polygons-in-contact construction swings back and forth, so the
 * stars open and close like a slow tide. Cheap by design: geometry is built once per angle
 * step and kept as Path2D, drawn at about 12 frames a second, paused when the tab is hidden,
 * and drawn once (no motion) when the user prefers reduced motion.
 */
export function LiveBackground({ seed, theme }: { seed?: number; theme?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const base = (seed || hash(new Date().toDateString())) >>> 0;
    const tiling = base % 7;
    const mid = 44 + (base >>> 5) % 18;          // centre of the swing, degrees
    const swing = 11;                             // degrees either side
    const period = 46000;                         // one full breath, ms
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const css = getComputedStyle(document.documentElement);
    const gold = css.getPropertyValue('--gold').trim() || '#C9A24B';
    const cool = css.getPropertyValue('--turq').trim() || '#1FA7A0';
    const dark = document.documentElement.dataset.theme === 'dark';
    const ground = css.getPropertyValue('--bg').trim() || (dark ? '#0E1A24' : '#F6EFE0');
    let w = 0, h = 0, raf = 0, last = 0, lastStep = NaN;
    const paths = new Map<number, [Path2D, Path2D]>();

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = innerWidth; h = innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paths.clear(); lastStep = NaN;
    };
    const draw = (now: number) => {
      const phase = still ? 0 : Math.sin(now / period * Math.PI * 2);
      const step = Math.round((mid + swing * phase) * 2);   // half-degree steps
      if (step === lastStep) return;
      lastStep = step;
      let pair = paths.get(step);
      if (!pair) {
        const g = pattern(base, w, h, { tiling, angle: step / 2, scale: Math.max(54, Math.min(96, w / 7)) });
        pair = [new Path2D(g.paths[0]), new Path2D(g.paths[2] || '')];
        paths.set(step, pair);
      }
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = dark ? .05 : .045; ctx.fillStyle = cool; ctx.fill(pair[1], 'evenodd');
      ctx.globalAlpha = dark ? .28 : .36; ctx.strokeStyle = gold; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.stroke(pair[0]);
      ctx.globalAlpha = 1; ctx.strokeStyle = ground; ctx.lineWidth = 2.4;
      ctx.stroke(pair[0]);
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 80) return;                 // about 12 fps is plenty for a slow tide
      last = now; draw(now);
    };
    const onVisible = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !still) raf = requestAnimationFrame(loop);
    };
    const onResize = () => { size(); draw(performance.now()); };
    size(); draw(performance.now());
    if (!still) raf = requestAnimationFrame(loop);
    addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisible);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onVisible); };
  }, [seed, theme]);
  return <canvas ref={ref} class="nq-livebg" aria-hidden="true" />;
}
