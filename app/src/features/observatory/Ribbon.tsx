import { useEffect, useRef } from 'preact/hooks';
import { effect } from '@preact/signals';
import { look, moonAt, moonLook, sunAt } from './astro';
import { clock, type Room } from './room';
import { calm, clamp } from '../../ui/motion';

const HOUR = 3600000, PX = 34, STOPS: [number, number[]][] = [[-18, [6, 16, 36]], [-9, [18, 40, 76]], [-4, [92, 62, 98]], [-.8, [214, 128, 72]], [5, [132, 166, 184]], [30, [58, 122, 172]]];
/** The colour of the sky for a height of the Sun. */
function tint(alt: number) {
  const i = clamp(STOPS.findIndex(s => s[0] > alt), 1, 5) || 1, [a, from] = STOPS[alt >= 30 ? 4 : i - 1], [b, to] = STOPS[alt >= 30 ? 5 : i], k = clamp((alt - a) / (b - a), 0, 1);
  return `rgb(${from.map((v, n) => Math.round(v + (to[n] - v) * k))})`;
}
/** Two days of sky as a strip of film: drag it under the needle to move time. */
export function Ribbon({ room }: { room: Room }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!, g = canvas.getContext('2d')!, strip = document.createElement('canvas'), still = calm();
    let key = '', w = 0, h = 0, dpr = 1, frame = 0, speed = 0, last = 0, hold: number | null = null, stamp = 0;
    const paint = () => {
      const { lat, lon, tz } = room.place.peek(), start = room.anchor.peek(), long = 48 * PX, x = (t: number) => (t - start) / HOUR * PX + long / 2, s = strip.getContext('2d')!;
      strip.width = long * dpr; strip.height = h * dpr; s.scale(dpr, dpr);
      const y = (alt: number) => h * .5 - alt / 90 * h * .4, sun: number[][] = [], moon: number[][] = [];
      for (let i = 0; i <= long; i += 4) { const t = start + (i - long / 2) / PX * HOUR, a = look(sunAt(t), t, lat, lon).alt; s.fillStyle = tint(a); s.fillRect(i, 0, 5, h); sun.push([i, y(a)]); if (i % 12 === 0) moon.push([i, y(moonLook(moonAt(t), t, lat, lon).alt)]); }
      s.strokeStyle = '#fff3'; s.beginPath(); s.moveTo(0, h / 2); s.lineTo(long, h / 2); s.stroke();
      for (const [line, colour] of [[moon, '#dfe6ee99'], [sun, '#ffdf8e']] as const) { s.strokeStyle = colour; s.lineWidth = 1.6; s.beginPath(); line.forEach(p => s.lineTo(p[0], p[1])); s.stroke(); }
      s.textAlign = 'center'; s.shadowColor = '#04101d'; s.shadowBlur = 4;
      // Whole hours of local time, from the clock of the place itself.
      const part = (t: number) => clock(t, tz, { hour: '2-digit', minute: '2-digit' }).split(':').map(Number); let t = start - 24 * HOUR; t += (60 - part(t)[1]) * 60000;
      for (; x(t) < long; t += HOUR) { const [n] = part(t), day = n === 0; s.fillStyle = '#fff9'; s.fillRect(x(t), h - (n % 3 ? 4 : 7), 1, 7); if (n % 3 === 0) { s.fillStyle = day ? '#ffe7a8' : '#f4eedd'; s.font = (day ? '600' : '500') + ' 13px system-ui'; s.fillText(day ? clock(t, tz, { weekday: 'short', day: 'numeric' }) : String(n).padStart(2, '0'), x(t), h - 11); } }
    };
    const draw = (ms = 0) => {
      frame = 0; if (!w || document.hidden) return;
      const { lat, lon } = room.place.peek(), next = [room.anchor.peek(), lat, lon, w, h].join(); if (next !== key) { key = next; paint(); }
      const dt = last ? Math.min(40, ms - last) : 16; last = ms;
      if (hold === null && Math.abs(speed) > .01) { shift(-speed * dt); speed *= .994 ** dt; wake(); } else last = 0;
      const at = (room.t.peek() - room.anchor.peek()) / HOUR * PX;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#050d1b'; g.fillRect(0, 0, w, h); g.drawImage(strip, w / 2 - at - 24 * PX, 0, 48 * PX, h);
      const edge = g.createLinearGradient(0, 0, w, 0); edge.addColorStop(0, '#050d1bdd'); edge.addColorStop(.22, '#050d1b00'); edge.addColorStop(.78, '#050d1b00'); edge.addColorStop(1, '#050d1bdd'); g.fillStyle = edge; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffe9ae'; g.shadowColor = '#000'; g.shadowBlur = 6; g.fillRect(w / 2 - 1, 0, 2, h); g.beginPath(); g.moveTo(w / 2 - 7, 0); g.lineTo(w / 2 + 7, 0); g.lineTo(w / 2, 9); g.fill(); g.shadowBlur = 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const shift = (px: number) => { const a = room.anchor.peek(), t = clamp(room.t.peek() + px / PX * HOUR, a - 24 * HOUR, a + 24 * HOUR); if (t === room.t.peek()) speed = 0; room.go(t); };
    const down = (e: PointerEvent) => { canvas.setPointerCapture(e.pointerId); hold = e.clientX; stamp = e.timeStamp; speed = 0; };
    const move = (e: PointerEvent) => { if (hold === null) return; const d = e.clientX - hold, dt = Math.max(4, e.timeStamp - stamp); hold = e.clientX; stamp = e.timeStamp; speed = speed * .5 + d / dt * .5; shift(-d); };
    const up = (e: PointerEvent) => { hold = null; if (still || e.timeStamp - stamp > 80) speed = 0; wake(); };
    const keys = (e: KeyboardEvent) => { const m = ({ ArrowLeft: -10, ArrowDown: -10, ArrowRight: 10, ArrowUp: 10, PageDown: -60, PageUp: 60, Home: -1440, End: 1440 } as Record<string, number>)[e.key]; if (m) { e.preventDefault(); shift(m / 60 * PX); } };
    canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('keydown', keys);
    const size = new ResizeObserver(() => { w = canvas.clientWidth; h = canvas.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); canvas.width = w * dpr; canvas.height = h * dpr; wake(); }); size.observe(canvas);
    const stop = effect(() => { room.t.value; room.anchor.value; room.place.value; wake(); });
    return () => { stop(); size.disconnect(); cancelAnimationFrame(frame); };
  }, []);
  const hours = (room.shown.value - room.anchor.value) / HOUR;
  return <canvas ref={ref} class="obs-ribbon" role="slider" tabIndex={0} aria-label="Time, up to a day either way" aria-valuemin={-24} aria-valuemax={24} aria-valuenow={+hours.toFixed(1)} aria-valuetext={clock(room.shown.value, room.place.value.tz, { weekday: 'long', hour: '2-digit', minute: '2-digit' })} />;
}
