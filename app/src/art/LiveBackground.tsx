import { useEffect, useRef } from 'preact/hooks';
import { hash } from '../core';
import './art.css';
import { palettes, patternGeometry } from './geometry';

// Mirror the exact Atlas crop on both axes so the edges meet on every repeat.
export function paintTile(tile:HTMLCanvasElement, seed:number, mirror=false){
  const {paths}=patternGeometry(seed,280,220);
  const palette=palettes[(seed>>>8)%palettes.length];
  tile.width=mirror?560:280;tile.height=mirror?440:220;
  const ctx=tile.getContext('2d')!;
  const [line,secondary,star]=paths.map(d=>new Path2D(d));
  ctx.lineJoin=ctx.lineCap='round';
  const axes=mirror?[1,-1]:[1];
  for(const x of axes)for(const y of axes){
    ctx.save();ctx.setTransform(x,0,0,y,x<0?560:0,y<0?440:0);
    ctx.beginPath();ctx.rect(0,0,280,220);ctx.clip();
    ctx.fillStyle=palette.ground;ctx.fillRect(0,0,280,220);
    ctx.globalAlpha=.3;ctx.fillStyle=palette.secondaryFill;ctx.fill(secondary);
    ctx.globalAlpha=1;ctx.fillStyle=palette.starFill;ctx.fill(star);
    ctx.strokeStyle=palette.line;ctx.lineWidth=5;ctx.stroke(line);
    ctx.strokeStyle=palette.ground;ctx.lineWidth=2.8;ctx.stroke(line);
    ctx.restore();
  }
  return tile;
}

// A single repeat, with the corner rosettes shared by adjacent tiles.
function mosaic(key:number, dark:boolean) {
  const tile=document.createElement('canvas');
  tile.width=tile.height=384;
  const c=tile.getContext('2d')!;
  c.scale(2,2);
  const gold=dark?'#c0a676':'#bc7a16', ivory=dark?'#0c273b':'#fff4d9';
  const gems=dark?['#78899e','#6585a3','#667991']:['#057e85','#174674','#00725e'];
  function band(path:Path2D,color:string){
    c.strokeStyle=color;c.lineWidth=4;c.stroke(path);
    c.strokeStyle=ivory;c.lineWidth=1.6;c.stroke(path);
  }
  function rose(x:number,y:number,n:number,r:number,j:number){
    c.save();c.translate(x,y);c.rotate((key>>j&1)*Math.PI/n);
    const star=new Path2D();
    const a=Math.PI/n;
    const inner=.46+((key>>8)&15)/120;
    for(let i=0;i<n;i++){
      const t=i*a*2;
      star.lineTo(r*Math.cos(t),r*Math.sin(t));
      star.lineTo(r*inner*Math.cos(t+a),r*inner*Math.sin(t+a));
    }
    star.closePath();
    c.fillStyle=gems[(key+j)%3];c.fill(star);
    band(star,gold);
    for(let i=0;i<n;i++){
      c.rotate(2*a);
      c.fillStyle=i%2?ivory:gold;
      c.beginPath();c.moveTo(r*.14,0);c.lineTo(r*.35,r*.095);
      c.lineTo(r*.74,0);c.lineTo(r*.35,-r*.095);c.fill();
    }
    c.restore();
  }
  const lattice=new Path2D('M0 0L192 192M192 0L0 192M96 0L192 96L96 192L0 96Z');
  band(lattice,gems[key%3]);
  for(const x of [0,192])for(const y of [0,192])rose(x,y,8,54,1);
  for(const p of [0,192]){rose(96,p,8,33,2);rose(p,96,8,33,2);}
  rose(96,96,[8,10,12][(key>>>5)%3],56+(key>>>12&7),3);
  return tile;
}

const backgroundCache=new Map<string,string>();

export function LiveBackground({seed=0,theme,route=''}:{seed?:number;theme?:string;route?:string}) {
  const ref=useRef<HTMLDivElement>(null);
  const dailyRoute=seed ? "" : route;
  useEffect(()=>{
    const layer=ref.current!;
    const date=new Date().toDateString();
    const key=hash(dailyRoute+'|'+seed+'|'+date)>>>0;
    const cacheKey=JSON.stringify([seed,dailyRoute,theme,date]);
    const cached=backgroundCache.get(cacheKey);
    if(cached!==undefined)backgroundCache.delete(cacheKey);
    let url=cached;
    if(url===undefined){
      const tile=seed?paintTile(document.createElement('canvas'),seed,true):mosaic(key,theme==='dark');
      url=tile.toDataURL();
      if(backgroundCache.size>=6)backgroundCache.delete(backgroundCache.keys().next().value!);
    }
    backgroundCache.set(cacheKey,url);
    layer.style.backgroundImage='url('+url+')';
    layer.style.backgroundPosition=(key%192)+'px '+((key>>>10)%192)+'px';
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    const pause=()=>{layer.style.animationPlayState=document.hidden||motion.matches?'paused':'running';};
    pause();document.addEventListener('visibilitychange',pause);
    motion.addEventListener('change',pause);
    return ()=>{
      document.removeEventListener('visibilitychange',pause);
      motion.removeEventListener('change',pause);
    };
  },[seed,theme,dailyRoute]);
  return <div class="nq-livebg" data-atlas={seed||undefined} aria-hidden="true"><div ref={ref}/></div>;
}
