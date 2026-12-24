/** Falling khatam stars and tiles on one canvas. It draws only while something is in the air. */
export type Burst = { fire: (x: number, y: number, n: number, power?: number, rain?: boolean) => void; clear: () => void; stop: () => void };
const inks = ['#E8CC7A', '#C9A24B', '#1FA7A0', '#F6EFE0', '#2C77B4', '#C96B4B', '#0F8A68'];
type Bit = { x: number; y: number; vx: number; vy: number; r: number; a: number; va: number; f: number; vf: number; ink: string; star: boolean; life: number };

export function burst(canvas: HTMLCanvasElement): Burst {
  const ctx = canvas.getContext('2d')!;
  let bits: Bit[] = [], frame = 0, last = 0, w = 0, h = 0;
  const star = new Path2D(), tile = new Path2D('M0 -1L.72 0L0 1L-.72 0Z');
  for (let i = 0; i < 16; i++) { const r = i % 2 ? .7 : 1, a = i * Math.PI / 8; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  star.closePath();
  const size = () => { const scale = Math.min(2, devicePixelRatio || 1); w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * scale; canvas.height = h * scale; };
  const wipe = () => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); };
  const tick = (now: number) => {
    const dt = Math.min(.034, (now - last) / 1000 || .016); last = now; wipe();
    const scale = canvas.width / (w || 1);
    bits = bits.filter(b => b.life > 0 && b.y < h + 30);
    for (const b of bits) {
      b.vy += 620 * dt; const drag = Math.exp(-1.5 * dt); b.vx *= drag; b.vy *= drag;
      b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; b.f += b.vf * dt; b.life -= dt;
      const c = Math.cos(b.a) * b.r * scale, s = Math.sin(b.a) * b.r * scale, flip = Math.cos(b.f);
      ctx.setTransform(c * flip, s * flip, -s, c, b.x * scale, b.y * scale);
      ctx.globalAlpha = Math.min(1, b.life * 2); ctx.fillStyle = b.ink; ctx.fill(b.star ? star : tile);
    }
    ctx.globalAlpha = 1;
    if (bits.length) frame = requestAnimationFrame(tick); else { frame = 0; wipe(); }
  };
  size(); addEventListener('resize', size);
  const clear = () => { bits = []; cancelAnimationFrame(frame); frame = 0; wipe(); };
  return {
    clear,
    stop() { clear(); removeEventListener('resize', size); },
    fire(x, y, n, power = .8, rain = false) {
      const reach = Math.min(1.25, Math.max(.7, h / 800)) * power;
      for (let i = 0; i < n && bits.length < 420; i++) {
        const angle = -Math.PI / 2 + (Math.random() - .5) * (x < .3 || x > .7 ? 1.1 : 5), speed = (260 + Math.random() * 620) * reach;
        bits.push({ x: rain ? Math.random() * w : x * w, y: rain ? -20 - Math.random() * 120 : y * h, vx: rain ? 0 : Math.cos(angle) * speed + (x < .3 ? 160 : x > .7 ? -160 : 0), vy: rain ? 0 : Math.sin(angle) * speed,
          r: 4 + Math.random() * 6, a: Math.random() * 6, va: (Math.random() - .5) * 8, f: Math.random() * 6, vf: 3 + Math.random() * 8, ink: inks[i % inks.length], star: i % 3 === 0, life: 2.2 + Math.random() * 1.6 });
      }
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    },
  };
}
