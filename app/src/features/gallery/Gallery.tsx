import { memo } from 'preact/compat';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { tilingForSeed } from '../../core';
import { Construction } from '../../art';
import { palettes, patternGeometry, TILINGS } from '../../art/geometry';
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

const Tile = memo(function Tile({ seed, onOpen, selected }: { seed: number; onOpen: (seed: number) => void; selected: boolean }) {
  const geometry = useMemo(() => patternGeometry(seed, 280, 220), [seed]);
  const palette = palettes[(seed >>> 8) % palettes.length];
  return <button type="button" class={`nq-atlas-tile${selected ? ' nq-atlas-tile--selected' : ''}`} onClick={() => onOpen(seed)}
    aria-label={`Explore ${TILINGS[geometry.tiling] ?? 'Geometric'} pattern, ${palette.name} palette, ${geometry.angle.toFixed(1)} degrees, seed ${seed}${selected ? ', current theme' : ''}`}>
    <div class="nq-atlas-swatch">
      <svg viewBox={geometry.viewBox} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <rect width="280" height="220" fill={palette.ground}/>
        <g stroke-linejoin="round" stroke-linecap="round">
          <path d={geometry.paths[1]} fill={palette.secondaryFill} fill-opacity=".3"/>
          <path d={geometry.paths[2]} fill={palette.starFill}/>
          <path d={geometry.paths[0]} fill="none" stroke={palette.line} stroke-width="5"/>
          <path d={geometry.paths[0]} fill="none" stroke={palette.ground} stroke-width="2.8"/>
        </g>
      </svg>
      {selected && <span class="nq-atlas-current">Your theme</span>}
    </div>
    <span class="nq-atlas-tile-meta"><strong>{TILINGS[geometry.tiling] ?? 'Geometric'}</strong><span>{geometry.angle.toFixed(1)}° <span class="nq-atlas-angle-label">contact</span></span></span>
    <span class="nq-atlas-seed">{palette.name} · {seed.toString().padStart(10, '0')}</span>
  </button>;
});

function PatternDetail({ seed, onClose }: { seed: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const theme = useStore('themeSeed', 0);
  const [replay, setReplay] = useState(0);
  const [message, setMessage] = useState('');
  const geometry = useMemo(() => patternGeometry(seed, 480, 480), [seed]);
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
    <div class="nq-atlas-detail-top"><span class="nq-atlas-eyebrow">THE GEOMETRY OF HARMONY</span><button type="button" class="nq-atlas-close" onClick={onClose} aria-label="Close pattern detail">Close <span aria-hidden="true">×</span></button></div>
    <div class="nq-atlas-detail-layout">
      <div class="nq-atlas-construction-frame"><Construction key={replay} seed={seed}/></div>
      <div class="nq-atlas-detail-copy">
        <p class="nq-atlas-eyebrow">PATTERN ATLAS / {seed.toString().padStart(10, '0')}</p>
        <h2 id="nq-atlas-detail-title">{TILINGS[geometry.tiling] ?? 'Geometric tiling'}</h2>
        <p class="nq-atlas-description">From a circle, a structure. From a structure, a star. Follow the construction as its lines meet and a repeating pattern emerges.</p>
        <dl class="nq-atlas-facts"><div><dt>Contact angle</dt><dd>{geometry.angle.toFixed(1)}<small>°</small></dd></div><div><dt>Seed</dt><dd class="nq-atlas-fact-seed">{seed}</dd></div></dl>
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
  const frame = useRef<number | null>(null);
  const theme = useStore('themeSeed', 0);
  const columns = width >= 1000 ? 4 : width >= 650 ? 3 : 2;
  const gap = width < 500 ? 12 : 20;
  const tileWidth = (width - gap * (columns - 1)) / columns;
  const rowHeight = tileWidth * 220 / 280 + 74 + gap;
  const totalRows = Math.ceil(limit / columns);
  const firstRow = Math.max(0, Math.floor(offset / rowHeight) - 1);
  const lastRow = Math.min(totalRows, Math.ceil((offset + viewportHeight) / rowHeight) + 1);
  const seeds = useMemo(() => Array.from({ length: Math.max(0, (lastRow - firstRow) * columns) }, (_, local) => ({
    index: firstRow * columns + local,
    seed: seedFor(firstRow * columns + local, family),
  })).filter(entry => entry.index < limit), [firstRow, lastRow, columns, family, limit]);
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const observer = new ResizeObserver(entries => {
      const entry = entries[0];
      setWidth(entry.contentRect.width);
      setViewportHeight(entry.contentRect.height);
    });
    observer.observe(element);
    return () => { observer.disconnect(); if (frame.current !== null) cancelAnimationFrame(frame.current); };
  }, []);
  const scroll = () => {
    if (frame.current !== null) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      const element = viewport.current;
      if (!element) return;
      setOffset(element.scrollTop);
      if (element.scrollTop + element.clientHeight >= element.scrollHeight - rowHeight * 5) setLimit(value => Math.min(MAX_PATTERNS, value + PAGE_SIZE));
    });
  };
  const filter = (value: number) => {
    setFamily(value);
    setOffset(0);
    setLimit(PAGE_SIZE);
    if (viewport.current) viewport.current.scrollTop = 0;
  };
  return <Screen title="Pattern atlas" seed={0x6e757174}>
    {theme.value!==0 && <div class="atlas-applied" role="status"><strong>{palettes[(theme.value>>>8)%palettes.length].name} theme applied</strong><a href="#/">View Today</a><button onClick={restore}>Restore daily art</button>{resetError && <span role="alert">Could not reset. Allow local storage and retry.</span>}</div>}
    <section class="nq-atlas-intro">
      <h2><span>Choose a pattern</span></h2>
      <p>Seven tilings. Thousands of variations. Explore the geometry, watch it take shape, and make a pattern your own.</p>
      <div class="nq-atlas-intro-rule"><span>THE COLLECTION</span><span>01 — 07</span></div>
    </section>
    <div class="nq-atlas-filters" role="group" aria-label="Filter by tiling family">
      <button type="button" aria-pressed={family === -1} onClick={() => filter(-1)}>All tilings</button>
      {TILINGS.map((name, i) => <button type="button" key={name} aria-pressed={family === i} onClick={() => filter(i)}>{name}</button>)}
    </div>
    <p class="nq-atlas-hint" role="status">{family < 0 ? 'Every family, woven together.' : `Exploring ${TILINGS[family].toLowerCase()} tilings.`} Select a pattern to see its construction.</p>
    <div ref={viewport} class="nq-atlas-viewport" onScroll={scroll} tabIndex={0} role="region" aria-label="Pattern collection. Scroll to explore more patterns.">
      <div class="nq-atlas-grid-space" style={{ height: `${totalRows * rowHeight}px` }}>
        <div class="nq-atlas-grid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridAutoRows: `${rowHeight - gap}px`, gap: `${gap}px`, transform: `translateY(${firstRow * rowHeight}px)` }}>
          {seeds.map(({ seed }) => <Tile key={seed} seed={seed} onOpen={setOpened} selected={theme.value === seed}/>)}
        </div>
      </div>
    </div>
    <p class="nq-atlas-footer">Built from geometry. Kept on your device.</p>
    {opened !== null && <PatternDetail seed={opened} onClose={() => setOpened(null)}/>}
  </Screen>;
}
