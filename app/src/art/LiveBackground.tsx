import { useEffect, useRef } from 'preact/hooks';
import { hash } from '../core';
import './art.css';
import { mosaic, paintTile } from './paint';

const tiles = new Map<string, Promise<string>>();
const whenIdle = (run: () => void) => window.requestIdleCallback ? window.requestIdleCallback(run, { timeout: 600 }) : setTimeout(run, 200);

/** The tile as an image address, decoded and ready to show. The last six are kept. */
function tileUrl(key: string, paint: () => HTMLCanvasElement): Promise<string> {
  const url = tiles.get(key) ?? new Promise<Blob | null>(done => paint().toBlob(done)).then(async blob => {
    const image = new Image();
    image.src = URL.createObjectURL(blob!);
    await image.decode().catch(() => {});
    return image.src;
  });
  tiles.delete(key); tiles.set(key, url);
  if (tiles.size > 6) {
    const [oldest, stale] = tiles.entries().next().value!;
    tiles.delete(oldest); void stale.then(URL.revokeObjectURL);
  }
  return url;
}

export function LiveBackground({seed=0,theme,route=''}:{seed?:number;theme?:string;route?:string}) {
  const ref=useRef<HTMLDivElement>(null);
  const dailyRoute=seed ? "" : route;
  useEffect(()=>{
    // The tilework may arrive a moment later; opening a screen must not wait for it.
    let gone=false;
    whenIdle(async()=>{
      if(gone)return;
      const date=new Date().toDateString(), key=hash(dailyRoute+'|'+seed+'|'+date)>>>0;
      const url=await tileUrl([seed,dailyRoute,theme,date].join('|'),()=>seed?paintTile(document.createElement('canvas'),seed,true):mosaic(key,theme==='dark'));
      if(gone)return;
      ref.current!.style.backgroundImage=`url(${url})`;
      ref.current!.style.backgroundPosition=`${key%192}px ${(key>>>10)%192}px`;
    });
    return ()=>{gone=true;};
  },[seed,theme,dailyRoute]);
  return <div class="nq-livebg" data-atlas={seed||undefined} aria-hidden="true"><div ref={ref}/></div>;
}
