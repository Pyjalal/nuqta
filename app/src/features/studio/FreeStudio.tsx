import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { useSignal, type Signal } from '@preact/signals';
import { Icon } from '../../ui';
import { calm, clamp } from '../../ui/motion';
import { get, set, useStore } from '../../store';
import { type Design, type Pt, type Seg, type Sym, FREE_R, PALETTES, canon, designMarkup, designSvg, dist, nearest, orbitGrid, polar, pt, rescale, segPath, starter, symmetrize, wedgeGrid } from './geometry';

type Saved = Design & { id: string; name: string; at: number };
type Shape = { n: Sym; segs: Seg[] };
const SYMS: Sym[] = [6, 8, 10, 12];
const DEFAULT: Design = { n: 8, segs: starter(8), width: 5, border: 1.2, interlace: true, palette: 0 };
const isSeg = (s: unknown): s is Seg => Array.isArray(s) && s.length === 4 && s.every(v => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 200);
function valid(d: unknown): d is Design {
  if (!d || typeof d !== 'object') return false;
  const x = d as Record<string, unknown>;
  return SYMS.includes(x.n as Sym) && Array.isArray(x.segs) && x.segs.length <= 120 && x.segs.every(isSeg) && typeof x.width === 'number' && typeof x.border === 'number'
    && typeof x.interlace === 'boolean' && Number.isInteger(x.palette) && (x.palette as number) >= 0 && (x.palette as number) < PALETTES.length;
}
const clean = (d: Design): Design => ({ n: d.n, segs: d.segs, width: clamp(d.width, 3, 16), border: clamp(d.border, 0, 4), interlace: d.interlace, palette: d.palette });
function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
const slug = (s: string) => (s.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'girih');
const SNAP_PX = 30;

/** The strand being drawn, in all its copies. It alone follows the finger, so the rest of the page can rest. */
function Ghost({ start, end, n }: { start: Pt; end: Signal<Pt | null>; n: number }) {
  const h = end.value;
  return h && dist(start, h) > 1 ? <path class="girih-ghost" d={segPath(symmetrize([[start.x, start.y, h.x, h.y]], n))} /> : null;
}

export default function FreeStudio() {
  const [design, setDesign] = useState<Design>(() => { const d = get<unknown>('studio:draft', null); return valid(d) ? clean(d) : DEFAULT; });
  const [past, setPast] = useState<Shape[]>([]), [future, setFuture] = useState<Shape[]>([]);
  const [start, setStart] = useState<Pt | null>(null), hover = useSignal<Pt | null>(null), [cursor, setCursor] = useState<Pt>(() => polar(FREE_R, -90));
  const [guides, setGuides] = useState(true), [focused, setFocused] = useState(false);
  const [name, setName] = useState(''), [msg, setMsg] = useState('Drag from one dot to another inside the bright wedge. The symmetry repeats your strand around the circle.');
  const [confirm, setConfirm] = useState('');
  const shelf = useStore<Saved[]>('studio:shelf', []);
  const svg = useRef<SVGSVGElement>(null), held = useRef(false), moved = useRef(false), keyChain = useRef(false);
  const grid = useMemo(() => orbitGrid(design.n), [design.n]);
  const wedge = useMemo(() => wedgeGrid(design.n), [design.n]);
  const markup = useMemo(() => designMarkup(design), [design]);
  const copies = useMemo(() => symmetrize(design.segs, design.n).length, [design.segs, design.n]);
  const shelfItems = (Array.isArray(shelf.value) ? shelf.value : []).filter(valid) as Saved[];
  const previews = useMemo(() => shelfItems.map(s => designSvg(s, 240)), [shelf.value]);
  useEffect(() => { try { set('studio:draft', design); } catch { /* the draft stays in memory; saving to the shelf reports storage errors */ } }, [design]);

  const shapeNow = (): Shape => ({ n: design.n, segs: design.segs });
  function commit(next: Partial<Shape>) {
    setPast(p => [...p.slice(-80), shapeNow()]); setFuture([]);
    setDesign(d => ({ ...d, ...next }));
  }
  function undo() {
    const prev = past[past.length - 1]; if (!prev) return;
    setPast(past.slice(0, -1)); setFuture([shapeNow(), ...future]); setDesign(d => ({ ...d, ...prev })); setStart(null);
    setMsg('Undone.');
  }
  function redo() {
    const next = future[0]; if (!next) return;
    setFuture(future.slice(1)); setPast([...past, shapeNow()]); setDesign(d => ({ ...d, ...next }));
    setMsg('Redone.');
  }
  function addSeg(a: Pt, b: Pt): boolean {
    if (dist(a, b) < 1) return false;
    const s = canon([a.x, a.y, b.x, b.y], design.n), k = (x: Seg) => x.map(v => Math.round(v)).join();
    const twin = symmetrize([s], design.n).map(k);
    if (design.segs.some(x => twin.includes(k(x)) || twin.includes(k([x[2], x[3], x[0], x[1]])))) { setMsg('That strand is already in the pattern.'); return false; }
    if (design.segs.length >= 120) { setMsg('This design holds 120 strands, the most the studio keeps. Undo one to add another.'); return false; }
    commit({ segs: [...design.segs, s] });
    setMsg(`Strand added. The symmetry repeats it ${2 * design.n} times.`);
    return true;
  }
  function local(e: PointerEvent): { p: Pt; snap: Pt | null } | null {
    const m = svg.current?.getScreenCTM(); if (!m) return null;
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), p = pt(q.x, q.y), n = nearest(p, grid);
    return { p, snap: dist(n, p) <= SNAP_PX / (m.a || 1) ? n : null };
  }
  function down(e: PointerEvent) {
    const l = local(e); if (!l) return;
    if (!l.snap) { setMsg('Start a strand on one of the dots. Dots are where the symmetry lines and circles meet.'); return; }
    keyChain.current = false;
    if (start && !held.current) { addSeg(start, l.snap); setStart(null); return; }
    setStart(l.snap); hover.value = l.snap; held.current = true; moved.current = false;
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
  }
  function move(e: PointerEvent) {
    if (!start) return;
    const l = local(e); if (!l) return;
    const h = l.snap ?? l.p;
    if (held.current && dist(h, start) > 2) moved.current = true;
    hover.value = h;
  }
  function up(e: PointerEvent) {
    if (!held.current) return;
    held.current = false;
    const l = local(e);
    if (moved.current && l?.snap && start && dist(l.snap, start) > 1) { addSeg(start, l.snap); setStart(null); hover.value = null; }
    else if (moved.current) { setStart(null); hover.value = null; setMsg('A strand has to end on a dot.'); }
    else setMsg('Now tap the dot where this strand should end.');
  }
  function key(e: KeyboardEvent) {
    const dirs: Record<string, Pt> = { ArrowUp: pt(0, -1), ArrowDown: pt(0, 1), ArrowLeft: pt(-1, 0), ArrowRight: pt(1, 0) };
    const d = dirs[e.key];
    if (d) {
      e.preventDefault();
      let best: Pt | null = null, score = Infinity;
      for (const q of grid) {
        const vx = q.x - cursor.x, vy = q.y - cursor.y, len = Math.hypot(vx, vy);
        if (len < 1 || (vx * d.x + vy * d.y) / len < 0.5) continue;
        const sc = len * (2 - (vx * d.x + vy * d.y) / len);
        if (sc < score) { score = sc; best = q; }
      }
      if (best) { setCursor(best); if (start) hover.value = best; }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!start) { setStart(cursor); keyChain.current = true; setMsg('Strand started. Move with the arrow keys and press Enter to lay it down. Escape stops.'); }
      else if (addSeg(start, cursor)) setStart(cursor);
    } else if (e.key === 'Escape' && start) { setStart(null); hover.value = null; setMsg('Strand stopped.'); }
  }
  function onKeys(e: KeyboardEvent) {
    if ((e.target as HTMLElement).tagName === 'INPUT') return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
  }
  function save() {
    const item: Saved = { ...design, id: Date.now().toString(36), name: name.trim().slice(0, 40) || `${design.n}-fold rosette`, at: Date.now() };
    try { set('studio:shelf', [item, ...shelfItems].slice(0, 24)); setMsg(`"${item.name}" is on your shelf.`); setName(''); }
    catch { setMsg('This browser has no room left to save. Export the design as SVG to keep it.'); }
  }
  function remove(id: string) {
    if (confirm !== id) { setConfirm(id); return; }
    try { set('studio:shelf', shelfItems.filter(s => s.id !== id)); setConfirm(''); setMsg('Removed from your shelf.'); } catch { setMsg('The shelf could not be changed in this browser.'); }
  }
  function open(s: Saved) {
    setPast(p => [...p.slice(-80), shapeNow()]); setFuture([]);
    setDesign(clean(s)); setStart(null); setMsg(`"${s.name}" is on the board. Undo brings back what was there.`);
    svg.current?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'center' });
  }
  function exportPng() {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = 1600;
      const g = c.getContext('2d'); if (!g) { setMsg('This browser cannot draw a PNG. Try the SVG export.'); return; }
      g.drawImage(img, 0, 0, 1600, 1600);
      c.toBlob(b => { if (b) { download(b, slug(name) + '.png'); setMsg('PNG saved, 1600 pixels square.'); } else setMsg('This browser cannot make a PNG. Try the SVG export.'); }, 'image/png');
    };
    img.onerror = () => setMsg('This browser cannot make a PNG. Try the SVG export.');
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(designSvg(design, 1600));
  }

  const n = design.n, w = 180 / n, edge = (deg: number) => polar(158, deg);
  const e0 = edge(-90), e1 = edge(-90 + w);
  const wedgePath = `M0 0L${e0.x} ${e0.y}A158 158 0 0 1 ${e1.x} ${e1.y}Z`;
  const pal = PALETTES[design.palette];

  return <div class="girih-free" onKeyDown={onKeys}>
    <div class="girih-free-layout">
      <div class="girih-workbench">
        <svg ref={svg} class="girih-free-board" viewBox="-170 -170 340 340" tabIndex={0} role="application"
          aria-label={`${n}-fold drawing board with ${design.segs.length} strands. Arrow keys move the cursor between dots, Enter lays a strand, Escape stops.`}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { held.current = false; }}
          onKeyDown={key} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}>
          <g dangerouslySetInnerHTML={{ __html: markup }} />
          {guides && <g class="girih-guides" aria-hidden="true">
            <path class="girih-wedge" d={wedgePath} />
            {wedge.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={2.2} />)}
          </g>}
          {start && <Ghost start={start} end={hover} n={n} />}
          {start && <circle class="girih-start" cx={start.x} cy={start.y} r={6} />}
          {focused && <circle class="girih-cursor" cx={cursor.x} cy={cursor.y} r={8} />}
        </svg>
        <div class="girih-board-caption"><span>{n}-fold · {design.segs.length} strands · {copies} on the board</span><span>{pal.name}</span></div>
      </div>
      <div class="girih-free-controls">
        <div class="girih-control-group">
          <div class="girih-control-label"><span>Symmetry</span><small>{2 * n} copies of each strand</small></div>
          <div class="girih-segmented" role="group" aria-label="Symmetry">
            {SYMS.map(s => <button key={s} aria-pressed={n === s} onClick={() => { if (s !== n) { commit({ n: s, segs: rescale(design.segs, n, s) }); setStart(null); setMsg(`${s}-fold: the wedge is now ${180 / s} degrees, and your strands have been carried across.`); } }}>{s}</button>)}
          </div>
        </div>
        <div class="girih-control-group">
          <label class="girih-check"><input type="checkbox" checked={design.interlace} onChange={e => setDesign({ ...design, interlace: (e.currentTarget as HTMLInputElement).checked })} />Interlace: strands pass over and under</label>
          <label class="girih-field">Strand width <b>{design.width}</b>
            <input type="range" min={3} max={16} step={1} value={design.width} onInput={e => setDesign({ ...design, width: +(e.currentTarget as HTMLInputElement).value })} /></label>
          <label class="girih-field">Border weight <b>{design.border}</b>
            <input type="range" min={0} max={4} step={0.2} value={design.border} onInput={e => setDesign({ ...design, border: Math.round(+(e.currentTarget as HTMLInputElement).value * 10) / 10 })} /></label>
          {design.interlace && design.border === 0 && <p class="girih-note">Over and under shows through the border. Give it some weight to see the weave.</p>}
          <label class="girih-check"><input type="checkbox" checked={guides} onChange={e => setGuides((e.currentTarget as HTMLInputElement).checked)} />Show the wedge and dots</label>
        </div>
        <div class="girih-control-group">
          <div class="girih-control-label"><span>Palette</span><small>{pal.hint}</small></div>
          <div class="girih-palette-list" role="group" aria-label="Palette">
            {PALETTES.map((p, i) => <button key={p.name} class="girih-palette-chip" aria-pressed={design.palette === i} onClick={() => setDesign({ ...design, palette: i })}
              style={{ '--swatch-ink': p.line, '--swatch-ground': p.field, '--swatch-accent': p.band } as Record<string, string>}><span /><span>{p.name}</span></button>)}
          </div>
        </div>
        <div class="girih-control-group">
          <div class="girih-actions">
            <button class="girih-button" onClick={undo} disabled={!past.length}><Icon name="back" size={18} />Undo</button>
            <button class="girih-button girih-redo" onClick={redo} disabled={!future.length}><Icon name="back" size={18} />Redo</button>
            <button class="girih-button" onClick={() => { commit({ segs: [] }); setStart(null); setMsg('A clean board. Undo brings the strands back.'); }} disabled={!design.segs.length}>Clear</button>
          </div>
          <label class="girih-field">Name
            <input type="text" maxLength={40} value={name} placeholder={`${n}-fold rosette`} onInput={e => setName((e.currentTarget as HTMLInputElement).value)} /></label>
          <div class="girih-actions">
            <button class="girih-button girih-button-primary" onClick={save} disabled={!design.segs.length}><Icon name="star8" size={18} />Save to my shelf</button>
          </div>
          <div class="girih-actions">
            <button class="girih-button" onClick={() => { download(new Blob([designSvg(design)], { type: 'image/svg+xml' }), slug(name) + '.svg'); setMsg('SVG saved. It stays sharp at any size.'); }} disabled={!design.segs.length}>Export SVG</button>
            <button class="girih-button" onClick={exportPng} disabled={!design.segs.length}>Export PNG</button>
          </div>
        </div>
        <p class="girih-status" role="status">{msg}</p>
      </div>
    </div>
    <section class="girih-shelf" aria-labelledby="girih-shelf-title">
      <h3 id="girih-shelf-title">My shelf</h3>
      {shelfItems.length ? <div class="girih-shelf-grid">
        {shelfItems.map((s, i) => <article key={s.id} class="girih-shelf-item">
          <div class="girih-shelf-preview" dangerouslySetInnerHTML={{ __html: previews[i] ?? '' }} />
          <h4>{s.name}</h4>
          <p>{s.n}-fold · {PALETTES[s.palette].name} · {new Date(s.at).toLocaleDateString()}</p>
          <div class="girih-actions">
            <button class="girih-button" onClick={() => open(s)}>Open</button>
            <button class="girih-button" onClick={() => remove(s.id)} aria-label={confirm === s.id ? `Confirm removing ${s.name}` : `Remove ${s.name}`}>{confirm === s.id ? 'Tap again' : 'Remove'}</button>
          </div>
        </article>)}
      </div> : <p class="girih-note">Nothing saved yet. Designs you save appear here, and stay on this device.</p>}
    </section>
  </div>;
}
