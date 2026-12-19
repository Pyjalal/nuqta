import { useEffect, useRef } from 'preact/hooks';
import './mascot.css';

export type MascotMood = 'idle' | 'happy' | 'thinking' | 'encourage' | 'risk' | 'celebrate' | 'rest';
export interface MascotProps { mood?: MascotMood; size?: number; say?: string }

type Sp = { x: number; v: number; t: number; k: number; c: number };
const S = (k = 120, c = 11, x = 0): Sp => ({ x, v: 0, t: x, k, c });
const stp = (s: Sp, dt: number, snap: boolean) => { if (snap) { s.x = s.t; s.v = 0; return; } s.v += (s.k * (s.t - s.x) - s.c * s.v) * dt; s.x += s.v * dt; };
const star = (() => { let d = ''; for (let i = 0; i < 16; i++) { const r = i % 2 ? 6.5 : 14, a = i * Math.PI / 8 - Math.PI / 2; d += (i ? 'L' : 'M') + (60 + r * Math.cos(a)).toFixed(1) + ' ' + (26 + r * Math.sin(a)).toFixed(1); } return d + 'Z'; })();
const PI = Math.PI, cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ease = (u: number) => u * u * (3 - 2 * u);
const label: Record<MascotMood, string> = { idle: 'idle', happy: 'happy', thinking: 'thinking', encourage: 'encouraging you', risk: 'a gentle reminder', celebrate: 'celebrating', rest: 'resting' };

export function Mascot({ mood = 'idle', size = 104, say }: MascotProps) {
  const root = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null);
  const sh = useRef<SVGEllipseElement>(null), bowl = useRef<SVGGElement>(null), dot = useRef<SVGGElement>(null);
  const diam = useRef<SVGPathElement>(null), st = useRef<SVGGElement>(null);
  const sp = useRef<(SVGPathElement | null)[]>([]), orb = useRef<(SVGPathElement | null)[]>([]);
  const moodRef = useRef(mood); moodRef.current = mood;
  const tick = useRef<((dt: number, snap: boolean) => void) | undefined>(undefined);
  const reduced = useRef(false);

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)'); reduced.current = mq.matches;
    const dx = S(120, 9), dy = S(130, 9), dr = S(110, 10), ds = S(160, 12, 1), dop = S(80, 14, 1),
      br = S(90, 8), bsx = S(150, 9, 1), bsy = S(150, 9, 1), by = S(120, 12), stO = S(120, 14), diO = S(120, 14, 1);
    const all = [dx, dy, dr, ds, dop, br, bsx, bsy, by, stO, diO];
    const pts = Array.from({ length: 6 }, () => ({ l: 0, m: 1, x: 0, y: 0, vx: 0, vy: 0, r: 0 }));
    let t = 0, last = 0, raf = 0, vis = true, ptr: { x: number; y: number } | null = null;
    let nf = 7, nb = 0, nd = 2.4, cnt = 0, rc: { k: number; t0: number; f: boolean } | null = null, drag: { x: number; y: number } | null = null;
    const burst = (n: number, sx: number, sy: number) => { let a = 0; for (const p of pts) { if (p.l > 0 || a >= n) continue; const ang = (a / n) * 2 * PI + cnt; a++; p.l = p.m = .75; p.x = sx; p.y = sy; p.vx = Math.cos(ang) * 55; p.vy = Math.sin(ang) * 55; p.r = ang * 20; } };
    const drift = (sx: number, sy: number) => { const p = pts.find(q => q.l <= 0); if (p) { p.l = p.m = 2; p.x = sx; p.y = sy; p.vx = (cnt++ % 2 ? 4 : -4); p.vy = -13; p.r = 0; } };
    (root.current as any).__react = () => { rc = { k: cnt++ % 4, t0: t, f: false }; navigator.vibrate?.(8); go(); };
    (root.current as any).__drag = (d: typeof drag) => { drag = d; if (!d) { bsy.v -= 3; bsx.v += 2; } go(); };
    (root.current as any).__dragTo = (x: number, y: number) => { const d = Math.hypot(x, y); const k = d ? 34 * Math.tanh(d / 34) / d : 0; dx.t = x * k; dy.t = y * k; };

    const frame = (dt: number, snap: boolean) => {
      t += dt; const m = moodRef.current;
      let tdx = 0, tdy = 0, tdr = 0, tds = 1, tdo = 1, tbr = 0, tsy = 1, tby = 0, tstar = 0, tdi = 1;
      if (m === 'idle') { tdy = Math.sin(t * 1.6) * 2.5 - 2; tsy = 1 + Math.sin(t * 1.3) * .014; if (t > nf) { nf = t + 7; dy.v = -230; bsy.v -= 1.2; } }
      else if (m === 'happy') { const h = Math.abs(Math.sin(t * 5.2)); tdy = -h * 12; tbr = Math.sin(t * 5.2) * 3.5; tsy = 1 - .05 * (1 - h); }
      else if (m === 'thinking') { tdx = Math.cos(t * .9) * 12; tdy = -9 + Math.sin(t * .9) * 4; tbr = 4; tdr = Math.cos(t * .9) * 8; }
      else if (m === 'encourage') { const p = t % 4; tdy = p < 1.6 ? 20 * Math.max(0, Math.sin(p / 1.6 * 4 * PI)) : 0; tsy = 1 + (tdy > 8 ? -.04 : 0); }
      else if (m === 'risk') { tdy = 16 + Math.sin(t * .8) * 2; tdo = .55; tbr = -6; tsy = 1 + Math.sin(t * .8) * .025; tds = .92; }
      else if (m === 'celebrate') { const u = (t * 1.5) % 1, h = Math.sin(u * PI); tdy = -30 * h; tsy = u < .12 || u > .88 ? .9 : 1.04; tdr = t * 60 % 360 > 0 ? 0 : 0; tstar = 1; tdi = 0; tbr = Math.sin(t * 3) * 2; tds = 1 + .15 * h; if (t > nb) { nb = t + 1.8; burst(6, 60 + dx.x, 26 + dy.x - 10); } }
      else { tdy = 27; tds = .8; tsy = 1 + Math.sin(t * .7) * .03; tby = Math.sin(t * .7) * .8; if (t > nd) { nd = t + 2.4; drift(60 + dx.x + (cnt % 3) * 8 - 8, 40); } }
      // attention
      let lean = 0;
      if (ptr && !drag && svg.current) {
        const r = svg.current.getBoundingClientRect(), sc = r.width / 120, cx = r.left + (60 + dx.x) * sc, cy = r.top + (26 + dy.x) * sc;
        const ddx = ptr.x - cx, ddy = ptr.y - cy, d = Math.hypot(ddx, ddy);
        if (d < 220 && d > 1) { lean = ease(1 - d / 220); tdx += ddx / d * 9 * lean; tdy += ddy / d * 5 * lean; tbr += ddx / d * 8 * lean; }
      }
      // reaction
      if (rc) {
        const u = (t - rc.t0) / .8;
        if (u >= 1) { rc = null; if (dr.x > 180) { dr.x -= 360; } dr.t = 0; orb.current.forEach(o => o && (o.style.opacity = '0')); }
        else if (rc.k === 0) { tdy -= Math.sin(u * PI) * 32; tsy = u < .15 ? .86 : u < .8 ? 1.07 : .86; }
        else if (rc.k === 1) { tdr = 360 * ease(u); tdy -= Math.sin(u * PI) * 12; if (u > .1 && u < .7) { tstar = 1; tdi = 0; } if (!rc.f && u > .3) { rc.f = true; burst(6, 60 + dx.x, 26 + dy.x); } }
        else if (rc.k === 2) { const w = Math.sin(u * PI * 6) * (1 - u * .6); tbr += w * 10; tdy -= Math.abs(w) * 8; tdx += w * 3; }
        else { const o = Math.sin(u * PI); tdi = u > .08 && u < .92 ? 0 : 1; orb.current.forEach((e, i) => { if (!e) return; const a = u * 2 * PI + i * 2 * PI / 3; e.style.opacity = tdi ? '0' : '1'; e.style.transform = `translate(${(Math.cos(a) * 17 * o).toFixed(2)}px,${(Math.sin(a) * 17 * o).toFixed(2)}px) rotate(${(a * 57).toFixed(0)}deg)`; }); if (!rc.f && u > .85) { rc.f = true; burst(6, 60 + dx.x, 26 + dy.x); } }
      }
      if (drag) { tbr = dx.t * .3; tsy = 1 - Math.abs(dx.t) * .002; }
      if (!drag) { dx.t = tdx; dy.t = tdy; }
      dr.t = rc?.k === 1 ? tdr : tdr; ds.t = tds; dop.t = tdo; br.t = tbr; bsy.t = tsy; bsx.t = 1 + (1 - tsy) * .6; by.t = tby; stO.t = tstar; diO.t = tdi;
      for (const s of all) stp(s, dt, snap);
      if (!drag) { /* drag sets dx.t directly via __dragTo */ }
      dot.current!.style.transform = `translate(${dx.x.toFixed(2)}px,${dy.x.toFixed(2)}px) rotate(${dr.x.toFixed(1)}deg) scale(${ds.x.toFixed(3)})`;
      dot.current!.style.opacity = String(cl(dop.x, 0, 1));
      diam.current!.style.opacity = String(cl(diO.x, 0, 1)); st.current!.style.opacity = String(cl(stO.x, 0, 1));
      bowl.current!.style.transform = `translateY(${by.x.toFixed(2)}px) rotate(${br.x.toFixed(2)}deg) scale(${bsx.x.toFixed(3)},${bsy.x.toFixed(3)})`;
      sh.current!.style.transform = `scale(${(bsx.x * (1 - cl(-dy.x, 0, 30) * .008)).toFixed(3)},1)`;
      sh.current!.style.opacity = String(.2 * cl(1 + dy.x * .01, .4, 1));
      pts.forEach((p, i) => { const e = sp.current[i]; if (!e) return; if (p.l <= 0) { if (e.style.opacity !== '0') e.style.opacity = '0'; return; } p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .97; p.vy = p.vy * .97 + (p.m > 1 ? 0 : 30 * dt); const k = cl(p.l / p.m, 0, 1); e.style.opacity = String(k); e.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.r.toFixed(0)}deg) scale(${(.4 + k * .6).toFixed(2)})`; });
      return lean;
    };
    tick.current = (dt, snap) => { frame(dt, snap); };
    const loop = (now: number) => {
      raf = 0; if (!vis || document.hidden || reduced.current) return;
      const dt = Math.min(.033, last ? (now - last) / 1000 : .016); last = now; frame(dt, false); raf = requestAnimationFrame(loop);
    };
    const go = () => { if (!raf && vis && !document.hidden && !reduced.current) { last = 0; raf = requestAnimationFrame(loop); } };
    const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) go(); else { cancelAnimationFrame(raf); raf = 0; } });
    io.observe(root.current!);
    const mv = (e: PointerEvent) => { ptr = { x: e.clientX, y: e.clientY }; };
    const off = () => { ptr = null; };
    const vc = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else go(); };
    const mc = () => { reduced.current = mq.matches; if (reduced.current) { cancelAnimationFrame(raf); raf = 0; frame(.016, true); } else go(); };
    addEventListener('pointermove', mv, { passive: true }); addEventListener('pointerdown', mv, { passive: true });
    addEventListener('pointerup', off); addEventListener('pointercancel', off); document.addEventListener('pointerleave', off); document.addEventListener('visibilitychange', vc); mq.addEventListener?.('change', mc);
    if (reduced.current) { t = 1; frame(.016, true); } else go();
    return () => { cancelAnimationFrame(raf); raf = 0; vis = false; io.disconnect(); removeEventListener('pointermove', mv); removeEventListener('pointerdown', mv); removeEventListener('pointerup', off); removeEventListener('pointercancel', off); document.removeEventListener('pointerleave', off); document.removeEventListener('visibilitychange', vc); mq.removeEventListener?.('change', mc); };
  }, []);

  useEffect(() => { if (reduced.current) tick.current?.(.016, true); }, [mood]);

  const R = () => (root.current as any).__react();
  const dg = useRef<{ x: number; y: number; moved: boolean } | null>(null), swallow = useRef(false);
  const unit = () => (svg.current!.getBoundingClientRect().width || 120) / 120;
  const down = (e: PointerEvent) => { if (reduced.current) return; e.stopPropagation(); (e.currentTarget as Element).setPointerCapture(e.pointerId); dg.current = { x: e.clientX, y: e.clientY, moved: false }; (root.current as any).__drag(dg.current); };
  const move = (e: PointerEvent) => { const d = dg.current; if (!d) return; const s = unit(), x = (e.clientX - d.x) / s, y = (e.clientY - d.y) / s; if (Math.hypot(x, y) > 3) d.moved = true; (root.current as any).__dragTo(x, y); };
  const up = () => { const d = dg.current; if (!d) return; swallow.current = d.moved; dg.current = null; (root.current as any).__drag(null); };
  const click = () => { if (swallow.current) { swallow.current = false; return; } R(); };
  const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); R(); } };
  const rh = 'M0-5L3.5 0L0 5L-3.5 0Z';

  return <div ref={root} class={`nqm nqm--${mood}`} role="button" tabIndex={0} aria-label={`Nuqta, ${label[mood]}. Activate to play.`} onClick={click} onKeyDown={key}>
    <svg ref={svg} width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <ellipse ref={sh} class="nqm-shadow" cx="60" cy="104" rx="30" ry="4" fill="var(--text, #222)" opacity=".2" />
      <g ref={bowl} class="nqm-bowl">
        <path d="M98.1 44.8A42 36 0 1 1 25.6 39.4A33 27 0 1 0 88 47L91 36L101 31Z" fill="var(--lapis, #1B4B7A)" stroke="var(--gold, #C9A24B)" stroke-width="1.2" stroke-linejoin="round" />
        <path d="M93.5 46.5A37.5 31.5 0 0 1 60 91.5" fill="none" stroke="var(--gold-hi, #E8CC7A)" stroke-width=".8" stroke-linecap="round" opacity=".55" />
      </g>
      <g ref={dot} class="nqm-dot" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <circle cx="60" cy="26" r="18" fill="transparent" />
        <path ref={diam} d="M60 17L70 26L60 35L50 26Z" fill="var(--gold, #C9A24B)" />
        <g ref={st} opacity="0"><path d={star} fill="var(--gold-hi, #E8CC7A)" />
          {Array.from({ length: 8 }, (_, i) => <path key={i} d="M60 8V2" transform={`rotate(${i * 45} 60 26)`} stroke="var(--gold, #C9A24B)" stroke-width="1.5" stroke-linecap="round" />)}</g>
        {[0, 1, 2].map(i => <path key={i} ref={el => { orb.current[i] = el; }} class="nqm-orb" d="M60 21L64 26L60 31L56 26Z" fill="var(--gold, #C9A24B)" />)}
      </g>
      {[0, 1, 2, 3, 4, 5].map(i => <path key={i} ref={el => { sp.current[i] = el; }} class="nqm-sp" d={rh} fill="var(--gold-hi, #E8CC7A)" />)}
    </svg>
    {say && <p class="nqm-say" key={say}>{say}</p>}
  </div>;
}
