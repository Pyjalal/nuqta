import { memo } from '../memo';
import { useEffect, useRef } from 'preact/hooks';
import { paintHeader } from './paint';
import './art.css';

/** Generated tilework behind a screen's title. The words come first: the art is painted, and fades in, after them. */
export const Pattern = memo(function Pattern({ seed, gold }: { seed: number; gold: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current!;
    const observer = new ResizeObserver(() => { paintHeader(element, seed, gold); element.dataset.painted = ''; });
    observer.observe(element);
    return () => observer.disconnect();
  }, [seed, gold]);
  return <canvas ref={canvas} class="nq-pattern" aria-hidden="true"/>;
});
