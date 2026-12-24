import { memo } from '../../memo';
import { paintTile } from '../../art/paint';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { tilingForSeed } from '../../core';
import { Construction } from '../../art';
import { angleForSeed, palettes, TILINGS } from '../../art/geometry';
import { set, useStore } from '../../store';
import { Screen } from '../../ui';
import './gallery.css';

const PAGE_SIZE = 120;
const MAX_PATTERNS = 1_000_000;
const families: number[][] = Array.from({ length: 7 }, () => []);
let inspected = 0;
const seedAt = (index: number) => Math.imul(index + 1, 2654435761) >>> 0;

function seedFor(index: number, family: number): number {
  if (family < 0) return seedAt(index);
  while (families[family].length <= index) {
    const seed = seedAt(inspected++);
    const tiling = tilingForSeed(seed);
    families[tiling]?.push(seed);
  }
  return families[family][index];
}

// Tiles are painted in short turns between frames, so scrolling and filtering never wait for them.
const unpainted = new Map<HTMLCanvasElement, number>();
let painting = 0;
function paintSome() {
  const until = performance.now() + 8;
  for (const [canvas, seed] of unpainted) {
    unpainted.delete(canvas);
    paintTile(canvas, seed); canvas.dataset.painted = '';
    if (performance.now() > until) break;
  }
  painting = unpainted.size ? requestAnimationFrame(paintSome) : 0;
}

const Tile = memo(function Tile({ seed, onOpen, selected }: { seed: number; onOpen: (seed: number) => void; selected: boolean }) {
  const tiling = TILINGS[tilingForSeed(seed)], angle = angleForSeed(seed).toFixed(1);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current!;
    unpainted.set(element, seed);
    painting ||= requestAnimationFrame(paintSome);
    return () => { unpainted.delete(element); };
  }, [seed]);
  const palette = palettes[(seed >>> 8) % palettes.length];
  return <button type="button" class={`nq-atlas-tile${selected ? ' nq-atlas-tile--selected' : ''}`} onClick={() => onOpen(seed)}
    aria-label={`Explore ${tiling} pattern, ${palette.name} palette, ${angle} degrees, seed ${seed}${selected ? ', current theme' : ''}`}>
    <div class="nq-atlas-swatch">
      <canvas ref={canvas} aria-hidden="true"/>
      {selected && <span class="nq-atlas-current">Your theme</span>}
    </div>
    <span class="nq-atlas-tile-meta"><strong>{tiling}</strong><span>{angle}° <span class="nq-atlas-angle-label">contact</span></span></span>
    <span class="nq-atlas-seed">{palette.name} · {seed.toString().padStart(10, '0')}</span>
  </button>;
});

function PatternDetail({ seed, onClose }: { seed: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const theme = useStore('themeSeed', 0);
  const [replay, setReplay] = useState(0);
  const [message, setMessage] = useState('');
  useEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      element?.close();
      document.body.style.overflow = overflow;
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);
  const chooseTheme = () => {
    try {
      set('themeSeed', seed);
      onClose();
      window.scrollTo(0,0);
    } catch {
      setMessage('Your browser could not save this theme. Free some local storage and try again.');
    }
  };
  return <dialog ref={dialog} class="nq-atlas-dialog" aria-labelledby="nq-atlas-detail-title" onCancel={event => { event.preventDefault(); onClose(); }}>
    <div class="nq-atlas-detail-top"><span/><button type="button" class="nq-atlas-close" onClick={onClose} aria-label="Close pattern detail">Close <span aria-hidden="true">×</span></button></div>
    <div class="nq-atlas-detail-layout">
      <div class="nq-atlas-construction-frame"><Construction key={replay} seed={seed}/></div>
      <div class="nq-atlas-detail-copy">
        <p class="nq-atlas-eyebrow">Pattern {seed}</p>
        <h2 id="nq-atlas-detail-title">{TILINGS[tilingForSeed(seed)]}</h2>
        <p class="nq-atlas-description">From a circle, a structure. From a structure, a star. Follow the construction as its lines meet and a repeating pattern emerges.</p>
        <dl class="nq-atlas-facts"><div><dt>Contact angle</dt><dd>{angleForSeed(seed).toFixed(1)}<small>°</small></dd></div><div><dt>Seed</dt><dd class="nq-atlas-fact-seed">{seed}</dd></div></dl>
        <div class="nq-atlas-construction-key"><span><i/>Compass</span><span><i/>Straightedge</span><span><i/>Strapwork</span></div>
        <button type="button" class="nq-atlas-primary" onClick={chooseTheme} disabled={theme.value === seed}>{theme.value === seed ? 'Your current theme' : 'Use as my theme'}</button>
        <button type="button" class="nq-atlas-replay" onClick={() => setReplay(value => value + 1)}>Replay construction <span aria-hidden="true">↻</span></button>
        <p class="nq-atlas-save-status" role="status">{message || (theme.value === seed ? 'Saved on this device.' : 'Apply this pattern across Nuqta.')}</p>
      </div>
    </div>
  </dialog>;
}

export default function Gallery() {
  const [family, setFamily] = useState(-1);
  const [resetError,setResetError]=useState(false);
  function restore(){
    try{set('themeSeed',0);setResetError(false);}
    catch{setResetError(true);}
  }
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [offset, setOffset] = useState(0);
  const [width, setWidth] = useState(()=>Math.min(1000,window.innerWidth-(window.innerWidth>=900?300:32)));
  const [viewportHeight, setViewportHeight] = useState(()=>Math.max(360,Math.min(860,window.innerHeight*.7)));
  const [opened, setOpened] = useState<number | null>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const theme = useStore('themeSeed', 0);
  const columns = width >= 1000 ? 4 : width >= 650 ? 3 : 2;
  const gap = width < 500 ? 12 : 20;
  const tileWidth = (width - gap * (columns - 1)) / columns;
  const rowHeight = tileWidth * 220 / 280 + 74 + gap;
  const rowHeightRef = useRef(rowHeight);
  rowHeightRef.current = rowHeight;
  const totalRows = Math.ceil(limit / columns);
  const firstRow = Math.max(0, Math.floor(offset / rowHeight) - 1);
  const lastRow = Math.min(totalRows, Math.ceil((offset + viewportHeight) / rowHeight) + (offset > 0 ? 1 : 0));
  const seeds = useMemo(() => Array.from({ length: Math.max(0, Math.min(limit,lastRow*columns)-firstRow*columns) },
    (_, i) => seedFor(firstRow*columns+i, family)), [firstRow, lastRow, columns, family, limit]);
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const observer = new ResizeObserver(entries => {
      const entry = entries[0];
      setWidth(entry.contentRect.width);
      setViewportHeight(entry.contentRect.height);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const scrollFrame = useRef<number | null>(null);
  const cancelScroll = () => {
    if (scrollFrame.current !== null) cancelAnimationFrame(scrollFrame.current);
    scrollFrame.current = null;
  };
  useEffect(() => cancelScroll, []);
  const scroll = () => {
    if (scrollFrame.current !== null) return;
    scrollFrame.current = requestAnimationFrame(() => {
      scrollFrame.current = null;
      const element = viewport.current;
      if (!element) return;
      const {scrollTop, clientHeight, scrollHeight} = element;
      const rowHeight = rowHeightRef.current;
      setOffset(scrollTop);
      if (scrollTop + clientHeight >= scrollHeight - rowHeight * 5) setLimit(value => Math.min(MAX_PATTERNS, value + PAGE_SIZE));
    });
  };
  const filter = (value: number) => {
    cancelScroll();
    setFamily(value);
    setOffset(0);
    setLimit(PAGE_SIZE);
    if (viewport.current) viewport.current.scrollTop = 0;
  };
  return <Screen title="Pattern atlas" seed={0x6e757174}>
    {theme.value!==0 && <div class="atlas-applied" role="status"><strong>{palettes[(theme.value>>>8)%palettes.length].name} theme applied</strong><a href="#/">View Today</a><button onClick={restore}>Restore daily art</button>{resetError && <span role="alert">Could not reset. Allow local storage and retry.</span>}</div>}
    <section class="nq-atlas-intro">
      <h2>Choose a pattern</h2>
      <p>Seven tilings. Thousands of variations. Explore the geometry, watch it take shape, and make a pattern your own.</p>
    </section>
    <div class="nq-atlas-filters" role="group" aria-label="Filter by tiling family">
      <button type="button" aria-pressed={family === -1} onClick={() => filter(-1)}>All tilings</button>
      {TILINGS.map((name, i) => <button type="button" key={name} aria-pressed={family === i} onClick={() => filter(i)}>{name}</button>)}
    </div>
    <p class="nq-atlas-hint" role="status">{family < 0 ? 'Every family, woven together.' : `Exploring ${TILINGS[family].toLowerCase()} tilings.`} Select a pattern to see its construction.</p>
    <div ref={viewport} class="nq-atlas-viewport" onScroll={scroll} tabIndex={0} role="region" aria-label="Pattern collection. Scroll to explore more patterns.">
      <div class="nq-atlas-grid-space" style={{ height: `${totalRows * rowHeight}px` }}>
        <div class="nq-atlas-grid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridAutoRows: `${rowHeight - gap}px`, gap: `${gap}px`, transform: `translateY(${firstRow * rowHeight}px)` }}>
          {seeds.map(seed => <Tile key={seed} seed={seed} onOpen={setOpened} selected={theme.value === seed}/>)}
        </div>
      </div>
    </div>
    <p class="nq-atlas-footer">Built from geometry. Kept on your device.</p>
    {opened !== null && <PatternDetail seed={opened} onClose={() => setOpened(null)}/>}
  </Screen>;
}
