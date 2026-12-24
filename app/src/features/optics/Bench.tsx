import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { BENCH, MIRROR_RADIUS, BLOCK_WIDTH, lensShape, prismVertices, surfaces, WHITE, type OpticalElement, type Subject, type Surface, type TraceResult } from './rays';
import { subjectPath } from './subject';
import { names } from './missions';

type Props = { elements: OpticalElement[]; result: TraceResult; selected: string | null; subject: Subject; onSelect: (id: string) => void; onChange: (id: string, patch: Partial<OpticalElement>) => void; onCommit: () => void };
type Drag = { id: string; mode: 'move' | 'turn'; dx: number; dy: number; pointer: number; at: Place };
/** The canvas on the page, and how many bench units one of its pixels covers. */
type Place = { left: number; top: number; px: number };
const W = BENCH.width, H = BENCH.height, DEG = Math.PI / 180;
const rayColour = (w: number) => w === WHITE ? '255,184,92' : w < 500 ? '96,146,255' : w < 600 ? '196,226,96' : '255,98,64';
const ringRadius = (e: OpticalElement) => Math.max(30, Math.min(e.size / 2 + 14, 150));

/** What a drag never changes: colours, the painted table and the two layers of light. */
type Art = { key: string; px: number; gold: string; goldHi: string } & Record<'table' | 'light' | 'bloom', CanvasRenderingContext2D>;
/** The table with its engraving and scale. It changes only with size and theme, so it is painted once and copied. */
function drawTable(ctx: CanvasRenderingContext2D, px: number, gold: string) {
  const bg = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * .62);
  bg.addColorStop(0, '#10263b'); bg.addColorStop(.6, '#0a1826'); bg.addColorStop(1, '#050b12');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  // Engraved grid and scale.
  ctx.lineWidth = px; ctx.strokeStyle = 'rgba(232,204,122,.045)'; ctx.beginPath();
  for (let x = 50; x < W; x += 50) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
  for (let y = 50; y < H; y += 50) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
  ctx.stroke();
  // A sixteen-fold construction engraved in the table, as a maker would have left it.
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.strokeStyle = 'rgba(232,204,122,.075)';
  for (const r of [236, 150]) { ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke(); }
  for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 8); ctx.strokeRect(-167, -167, 334, 334); }
  ctx.restore();
  ctx.strokeStyle = gold; ctx.globalAlpha = .6; ctx.beginPath();
  for (let x = 0; x <= W; x += 10) { const l = x % 100 ? x % 50 ? 4 : 7 : 11; ctx.moveTo(x, 0); ctx.lineTo(x, l); ctx.moveTo(x, H); ctx.lineTo(x, H - l); }
  for (let y = 0; y <= H; y += 10) { const l = y % 100 ? y % 50 ? 4 : 7 : 11; ctx.moveTo(0, y); ctx.lineTo(l, y); ctx.moveTo(W, y); ctx.lineTo(W - l, y); }
  ctx.stroke();
  ctx.fillStyle = gold; ctx.font = `${11 * Math.min(px, 1.8)}px 'Reem Kufi', system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  for (let x = 100; x < W; x += 100) ctx.fillText(String(x), x, 13 * Math.min(px, 1.6));
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  for (let y = 100; y < H; y += 100) ctx.fillText(String(y), 14 * Math.min(px, 1.6), y);
  ctx.globalAlpha = 1;
}
/** Where rays crowd together each one is drawn fainter, so a lamp glows and fades with distance instead of clipping to white. */
function drawLight(ctx: CanvasRenderingContext2D, elements: OpticalElement[], result: TraceResult, k: number, px: number) {
  ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, W, H);
  const lamps = elements.filter(e => e.type === 'point' || e.type === 'beam'), width = 1.3 * px;
  const groups = new Map<OpticalElement | undefined, TraceResult['paths']>();
  // The rays that left a lamp share out one lamp's worth of light.
  for (const p of result.paths) { const [x, y] = p.points, lamp = lamps.find(e => Math.hypot(e.x - x, e.y - y) <= e.size / 2 + 1.5), list = groups.get(lamp); if (list) list.push(p); else groups.set(lamp, [p]); }
  ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
  for (const [lamp, paths] of groups) {
    // Rays split off inside glass or a mirror have no lamp of their own: share light by how closely they start.
    const xs = paths.map(p => p.points[0]), ys = paths.map(p => p.points[1]), from = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    let strokes: CanvasGradient | null = null, alpha = Math.max(.05, Math.min(.42, .55 * Math.max(from, 12) / (paths.length * width)));
    if (lamp?.type === 'point') {
      const [ax, ay] = [paths[0].points[2] - lamp.x, paths[0].points[3] - lamp.y];
      const turns = paths.map(p => { const x = p.points[2] - lamp.x, y = p.points[3] - lamp.y; return Math.atan2(ax * y - ay * x, ax * x + ay * y); });
      const spread = Math.max(.05, Math.max(...turns) - Math.min(...turns)), light = ctx.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, 900);
      for (const r of [0, 12, 40, 90, 160, 260, 420, 640, 900]) {
        const glow = .7 / (1 + r / 170), a = Math.max(.03, Math.min(lamp.size > 40 ? .16 : .4, glow * r * spread / (paths.length * width)));
        light.addColorStop(r / 900, `rgba(255,${Math.round(196 - r * .04)},${Math.round(112 - r * .05)},${a})`);
      }
      strokes = light;
    } else if (lamp) alpha = Math.max(.05, Math.min(.42, .5 * lamp.size / (paths.length * width)));
    const colours = new Map<number, string | CanvasGradient>();
    const colour = (w: number) => { let c = colours.get(w); if (!c) colours.set(w, c = w !== WHITE ? `rgba(${rayColour(w)},${alpha * .42})` : strokes ?? `rgba(${rayColour(w)},${alpha})`); return c; };
    for (const p of paths) {
      // Lamplight laid over lamplight settles at amber; colours still add up to white, as they should.
      ctx.globalCompositeOperation = p.wavelength === WHITE ? 'source-over' : 'lighter';
      ctx.strokeStyle = p.chief ? `rgba(${rayColour(p.wavelength)},.85)` : colour(p.wavelength);
      ctx.lineWidth = p.chief ? 1.5 * px : width;
      ctx.beginPath(); ctx.moveTo(p.points[0], p.points[1]);
      for (let i = 2; i < p.points.length; i += 2) ctx.lineTo(p.points[i], p.points[i + 1]);
      ctx.stroke();
    }
  }
  ctx.globalCompositeOperation = 'lighter';
  for (const e of lamps) {
    const reach = e.type === 'point' ? Math.max(70, e.size * 1.6) : e.size / 2 + 34;
    const halo = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, reach);
    halo.addColorStop(0, 'rgba(255,196,110,.3)'); halo.addColorStop(.35, 'rgba(255,168,74,.12)'); halo.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(e.x, e.y, reach, 0, Math.PI * 2); ctx.fill();
  }
  // Screens glow where light lands.
  const spots = new Map<number, CanvasGradient>();
  for (const h of result.hits) {
    const sc = elements.find(e => e.id === h.screenId)!, t = sc.angle * DEG;
    let spot = spots.get(h.wavelength);
    if (!spot) {
      spots.set(h.wavelength, spot = ctx.createRadialGradient(0, 0, 0, 0, 0, 16));
      spot.addColorStop(0, `rgba(${rayColour(h.wavelength)},${Math.min(.3, 2 / result.hits.length)})`); spot.addColorStop(1, `rgba(${rayColour(h.wavelength)},0)`);
    }
    ctx.setTransform(k, 0, 0, k, k * (sc.x - Math.sin(t) * h.position), k * (sc.y + Math.cos(t) * h.position));
    ctx.fillStyle = spot; ctx.fillRect(-16, -16, 32, 32);
  }
  ctx.globalCompositeOperation = 'source-over';
}

/** Local extents for picking: [min x, max x, half height] in the fitting's own frame. */
function extent(e: OpticalElement): [number, number, number] {
  const h = e.size / 2;
  switch (e.type) {
    case 'point': return [-h * .7, h * .7, h];
    case 'beam': return [-34, 4, h + 6];
    case 'concave': { const s = MIRROR_RADIUS - Math.sqrt(MIRROR_RADIUS ** 2 - Math.min(h, MIRROR_RADIUS * .9) ** 2); return [-s - 4, 4, h]; }
    case 'convex': return [-4, 20, h];
    case 'glass': return [-BLOCK_WIDTH / 2, BLOCK_WIDTH / 2, h];
    case 'prism': return [-e.size / 2, e.size / 2, e.size / Math.sqrt(3)];
    case 'converging': case 'diverging': { const L = lensShape(e.type, e.size); const w = Math.max(L.centre, L.edge) / 2; return [-w, w, L.a]; }
    default: return [-4, 4, h];
  }
}
function outline(ctx: CanvasRenderingContext2D, list: Surface[]) {
  ctx.beginPath();
  list.forEach((s, i) => {
    if (s.kind === 'seg') { if (i === 0) ctx.moveTo(s.ax, s.ay); ctx.lineTo(s.bx, s.by); }
    else ctx.arc(s.cx, s.cy, s.r, s.a0, s.a1, s.a1 < s.a0);
  });
  ctx.closePath();
}

export default function Bench({ elements, result, selected, subject, onSelect, onChange, onCommit }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null), art = useRef<Art | null>(null), drag = useRef<Drag | null>(null), pending = useRef<Partial<OpticalElement> | null>(null), frame = useRef(0), sized = useRef(false);
  const props = useRef({ elements, result, selected, subject, onChange });
  props.current = { elements, result, selected, subject, onChange };

  function draw() {
    const c = canvas.current, ctx = c?.getContext('2d');
    if (!c || !ctx || !c.width) return;
    const { elements, result, selected, subject } = props.current, k = c.width / W, key = `${c.width} ${document.documentElement.dataset.theme}`;
    let a = art.current;
    if (a?.key !== key) {
      const css = getComputedStyle(c), layer = (scale: number) => { const l = document.createElement('canvas'); l.width = Math.ceil(c.width / scale); l.height = Math.ceil(c.height / scale); return l.getContext('2d')!; };
      a = art.current = { key, px: W / c.getBoundingClientRect().width, gold: css.getPropertyValue('--gold').trim(), goldHi: css.getPropertyValue('--gold-hi').trim(), table: layer(1), light: layer(1), bloom: layer(10) };
      a.table.setTransform(k, 0, 0, k, 0, 0); drawTable(a.table, a.px, a.gold); a.bloom.imageSmoothingQuality = 'high';
    }
    const { px, gold, goldHi, table, light, bloom } = a, turq = '#4cc3bb';
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(table.canvas, 0, 0); ctx.setTransform(k, 0, 0, k, 0, 0);
    // Light is drawn on its own layer, then laid over the table twice: sharp, and softened into a bloom.
    drawLight(light, elements, result, k, px);
    bloom.clearRect(0, 0, W, H); bloom.drawImage(light.canvas, 0, 0, bloom.canvas.width, bloom.canvas.height);
    ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(light.canvas, 0, 0, W, H); ctx.globalAlpha = .4; ctx.drawImage(bloom.canvas, 0, 0, W, H);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // Brass fittings.
    for (const e of elements) {
      const list = surfaces(e), h = e.size / 2;
      ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.angle * DEG);
      if (e.type === 'point') {
        ctx.fillStyle = '#2b2110'; ctx.strokeStyle = gold; ctx.lineWidth = 2 * px;
        ctx.beginPath(); ctx.rect(-6, h + 4, 12, 8); ctx.fill(); ctx.stroke();
        ctx.shadowColor = '#ffb54d'; ctx.shadowBlur = 16 * k; ctx.fillStyle = '#ffe3a6';
        ctx.fill(new Path2D(subjectPath(subject, Math.max(h, 6))));
        ctx.shadowBlur = 0;
      } else if (e.type === 'beam') {
        ctx.fillStyle = '#2b2110'; ctx.strokeStyle = gold; ctx.lineWidth = 2 * px;
        // A brass lantern: its wall catches the lamp inside, and the slot glows from the middle out.
        const brass = ctx.createLinearGradient(-34, 0, 0, 0); brass.addColorStop(0, '#2b2110'); brass.addColorStop(.7, '#5c451b'); brass.addColorStop(1, '#a37c32');
        ctx.fillStyle = brass; ctx.beginPath(); ctx.rect(-34, -h - 6, 34, e.size + 12); ctx.fill(); ctx.stroke();
        ctx.lineWidth = px; ctx.strokeStyle = 'rgba(232,204,122,.55)'; ctx.strokeRect(-28, -h, 16, e.size);
        const slot = ctx.createLinearGradient(0, -h, 0, h); slot.addColorStop(0, 'rgba(255,178,84,.35)'); slot.addColorStop(.5, '#ffe3a6'); slot.addColorStop(1, 'rgba(255,178,84,.35)');
        ctx.fillStyle = slot; ctx.fillRect(-2.5, -h, 3.5, e.size);
      }
      ctx.restore();
      if (['glass', 'prism', 'converging', 'diverging'].includes(e.type)) {
        outline(ctx, list); ctx.fillStyle = 'rgba(31,167,160,.16)'; ctx.fill();
        ctx.strokeStyle = turq; ctx.lineWidth = 1.5 * px; ctx.stroke();
        ctx.strokeStyle = 'rgba(232,204,122,.5)'; ctx.lineWidth = px; ctx.setLineDash([2 * px, 4 * px]); ctx.stroke(); ctx.setLineDash([]);
      } else for (const s of list) {
        ctx.beginPath();
        if (s.kind === 'seg') { ctx.moveTo(s.ax, s.ay); ctx.lineTo(s.bx, s.by); } else ctx.arc(s.cx, s.cy, s.r, s.a0, s.a1, s.a1 < s.a0);
        if (s.role === 'pass') continue;
        ctx.lineCap = 'butt';
        ctx.strokeStyle = s.role === 'mirror' ? '#dfe7ea' : s.role === 'screen' ? '#cfc3a4' : '#8a6a2c';
        ctx.lineWidth = (s.role === 'absorb' ? 7 : s.role === 'screen' ? 4 : 3.5) * px; ctx.stroke();
        if (s.role === 'mirror') { ctx.strokeStyle = gold; ctx.lineWidth = px; ctx.stroke(); }
      }
      if (['mirror', 'concave', 'convex', 'screen', 'pinhole'].includes(e.type)) {
        // Brass end caps hold each strip upright.
        const t = e.angle * DEG, sx = -Math.sin(t), sy = Math.cos(t), cap = e.type === 'concave' || e.type === 'convex' ? Math.min(h, MIRROR_RADIUS * .9) : h;
        const off = e.type === 'concave' ? -(MIRROR_RADIUS - Math.sqrt(MIRROR_RADIUS ** 2 - cap ** 2)) : e.type === 'convex' ? MIRROR_RADIUS - Math.sqrt(MIRROR_RADIUS ** 2 - cap ** 2) : 0;
        ctx.fillStyle = gold;
        for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(e.x + sx * cap * d + Math.cos(t) * off, e.y + sy * cap * d + Math.sin(t) * off, 3.5 * px, 0, Math.PI * 2); ctx.fill(); }
      }
    }
    // Live angles at each surface the chief ray meets.
    const marked = result.events.filter(ev => ev.kind !== 'pass' && (!selected || ev.elementId === selected || !result.events.some(x => x.elementId === selected && x.kind !== 'pass'))).slice(0, 6);
    ctx.font = `600 ${12 * px}px system-ui`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const placed: [number, number, number][] = [];
    for (const ev of marked) {
      ctx.strokeStyle = 'rgba(252,248,239,.55)'; ctx.lineWidth = px; ctx.setLineDash([4 * px, 4 * px]);
      ctx.beginPath(); ctx.moveTo(ev.x - ev.nx * 38, ev.y - ev.ny * 38); ctx.lineTo(ev.x + ev.nx * 38, ev.y + ev.ny * 38); ctx.stroke(); ctx.setLineDash([]);
      const label = ev.kind === 'tir' ? `${ev.incomingAngle.toFixed(1)}° total internal reflection` : `${ev.incomingAngle.toFixed(1)}° → ${ev.outgoingAngle.toFixed(1)}°`;
      const wide = ctx.measureText(label).width, lx = Math.min(W - 8 - wide, ev.x + 10 * px);
      let ly = Math.max(14 * px, ev.y - 14 * px);
      while (placed.some(([x, y, w]) => Math.abs(y - ly) < 19 * px && x < lx + wide + 8 * px && lx < x + w + 8 * px)) ly += 6 * px;
      placed.push([lx, ly, wide]);
      ctx.fillStyle = 'rgba(6,12,19,.85)'; ctx.fillRect(lx - 4 * px, ly - 9 * px, wide + 8 * px, 18 * px);
      ctx.fillStyle = goldHi; ctx.fillText(label, lx, ly);
    }
    const s = elements.find(e => e.id === selected);
    if (s) {
      const r = ringRadius(s), t = s.angle * DEG, hx = s.x + Math.sin(t) * (r + 18), hy = s.y - Math.cos(t) * (r + 18);
      ctx.strokeStyle = goldHi; ctx.lineWidth = 1.2 * px; ctx.setLineDash([3 * px, 5 * px]);
      ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(s.x + Math.sin(t) * r, s.y - Math.cos(t) * r); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.fillStyle = '#2b2110'; ctx.lineWidth = 2 * px; ctx.beginPath(); ctx.arc(hx, hy, 10 * px, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(hx, hy, 4 * px, 0, Math.PI * 2); ctx.stroke();
    }
  }

  // Before the browser paints, so a dragged fitting stays under the finger.
  useLayoutEffect(() => { if (sized.current) draw(); }, [elements, result, selected, subject]);
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const fit = () => { const w = c.getBoundingClientRect().width, dpr = Math.min(2, window.devicePixelRatio || 1), width = Math.round(w * dpr); if (sized.current && c.width === width) return; sized.current = true; c.width = width; c.height = Math.round(w * H / W * dpr); draw(); };
    const ro = new ResizeObserver(fit); ro.observe(c); fit();
    // The scale may have been engraved before its typeface arrived.
    let gone = false; const face = "11px 'Reem Kufi'"; if (!document.fonts?.check(face, '1')) document.fonts?.load(face, '1').then(() => { if (!gone) { art.current = null; draw(); } });
    return () => { gone = true; ro.disconnect(); cancelAnimationFrame(frame.current); };
  }, []);

  /** The bench lies still during a drag, so it is measured once, in page coordinates in case the page scrolls. */
  function place(ev: PointerEvent): Place { const r = canvas.current!.getBoundingClientRect(); return { left: r.left + ev.pageX - ev.clientX, top: r.top + ev.pageY - ev.clientY, px: W / r.width }; }
  const local = (ev: PointerEvent, at: Place) => ({ x: (ev.pageX - at.left) * at.px, y: (ev.pageY - at.top) * at.px });
  function pick(x: number, y: number, px: number) {
    const pad = Math.max(8, 16 * px), list = [...elements].reverse();
    const ordered = selected ? [...list.filter(e => e.id === selected), ...list.filter(e => e.id !== selected)] : list;
    return ordered.find(e => {
      const t = e.angle * DEG, dx = x - e.x, dy = y - e.y, lx = Math.cos(t) * dx + Math.sin(t) * dy, ly = -Math.sin(t) * dx + Math.cos(t) * dy, [a, b, h] = extent(e);
      if (e.type === 'prism') { const v = prismVertices(e.size); return lx > a - pad && lx < b + pad && ly > v[0][1] - pad && ly < v[1][1] + pad; }
      return lx > a - pad && lx < b + pad && Math.abs(ly) < h + pad;
    });
  }
  function flush() {
    frame.current = 0;
    const d = drag.current, p = pending.current;
    if (d && p) { pending.current = null; props.current.onChange(d.id, p); }
  }
  function down(ev: PointerEvent) {
    const at = place(ev), p = local(ev, at), s = elements.find(e => e.id === selected);
    if (s) {
      const r = ringRadius(s), t = s.angle * DEG, hx = s.x + Math.sin(t) * (r + 18), hy = s.y - Math.cos(t) * (r + 18);
      if (Math.hypot(p.x - hx, p.y - hy) < Math.max(14, 24 * at.px)) { drag.current = { id: s.id, mode: 'turn', dx: 0, dy: 0, pointer: ev.pointerId, at }; canvas.current!.setPointerCapture(ev.pointerId); ev.preventDefault(); return; }
    }
    const hit = pick(p.x, p.y, at.px);
    if (!hit) return;
    onSelect(hit.id);
    drag.current = { id: hit.id, mode: 'move', dx: p.x - hit.x, dy: p.y - hit.y, pointer: ev.pointerId, at };
    canvas.current!.setPointerCapture(ev.pointerId); ev.preventDefault();
  }
  function move(ev: PointerEvent) {
    const d = drag.current;
    if (!d || ev.pointerId !== d.pointer) return;
    const p = local(ev, d.at), e = elements.find(x => x.id === d.id);
    if (!e) return;
    pending.current = d.mode === 'move' ? { x: Math.round(p.x - d.dx), y: Math.round(p.y - d.dy) } : { angle: Math.round(Math.atan2(p.y - e.y, p.x - e.x) / DEG + 90) };
    if (!frame.current) frame.current = requestAnimationFrame(flush);
  }
  function up(ev: PointerEvent) {
    const d = drag.current;
    if (!d || ev.pointerId !== d.pointer) return;
    cancelAnimationFrame(frame.current); flush(); drag.current = null; onCommit();
  }
  function key(ev: KeyboardEvent) {
    const e = elements.find(x => x.id === selected), step = ev.shiftKey ? 10 : 1;
    if (!e) return;
    const dir: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const d = dir[ev.key];
    if (d) { ev.preventDefault(); if (ev.altKey) onChange(e.id, { angle: e.angle + (d[0] || d[1]) * step }); else onChange(e.id, { x: e.x + d[0] * step * 2, y: e.y + d[1] * step * 2 }); onCommit(); }
    else if (ev.key === '[' || ev.key === ']') { ev.preventDefault(); onChange(e.id, { angle: e.angle + (ev.key === ']' ? step : -step) }); onCommit(); }
    else if (ev.key === 'n' || ev.key === 'N') { ev.preventDefault(); const i = elements.indexOf(e); onSelect(elements[(i + (ev.key === 'N' ? elements.length - 1 : 1)) % elements.length].id); }
  }
  const named = elements.find(e => e.id === selected);
  return <canvas ref={canvas} class="optics-canvas" tabIndex={0} role="application" aria-roledescription="optical bench"
    aria-label={`Ray-tracing bench with ${elements.length} fittings${named ? `, ${names[named.type].toLowerCase()} selected at ${named.x.toFixed(0)}, ${named.y.toFixed(0)}, turned ${named.angle.toFixed(0)} degrees` : ''}. Keys are listed below the bench.`}
    onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}/>;
}
