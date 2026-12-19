import { useEffect, useRef } from 'preact/hooks';
import { hash } from '../core';
import './art.css';
type Tile = { x:number; y:number; kind:number };
function vertex(t:number, folds:number):[number,number] {
  const p=t*folds*2, i=Math.floor(p), f=p-i;
  const a=i*Math.PI/folds-Math.PI/2, b=(i+1)*Math.PI/folds-Math.PI/2;
  const ra=i%2?.43:1, rb=i%2?1:.43;
  return [Math.cos(a)*ra*(1-f)+Math.cos(b)*rb*f,Math.sin(a)*ra*(1-f)+Math.sin(b)*rb*f];
}
const stars = [8,10,12].map(folds=>Array.from({length:241},(_,i)=>vertex(i/240,folds)));
export function LiveBackground({seed=0,theme,route=''}:{seed?:number;theme?:string;route?:string}) {
  const ref=useRef<HTMLCanvasElement>(null);
  const previous=useRef(8);
  useEffect(()=>{
    const canvas=ref.current, ctx=canvas?.getContext('2d');
    if(!canvas||!ctx)return;
    const key=hash(route+new Date().toDateString())^seed, target=[8,10,12][(key>>>0)%3], from=previous.current;
    previous.current=target;
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    const dark=theme==='dark',ground=dark?'#091c2a':'#f5ecd8';
    const colors=dark?['#146497','#159c99','#16765d']:['#1b4b7a','#008f91','#08785c'];
    let width=0,height=0,raf=0,last=0,tiles:Tile[]=[],step=112;
    const start=performance.now();
    let paths:Path2D[]=[],diamond=new Path2D(),lastMorph=-1;
    const shapePaths=(morph:number)=>{
      if(morph===lastMorph)return;
      lastMorph=morph;
      paths=[0,1,2].map(kind=>{
        const before=(kind+(from-8)/2)%3,after=(kind+(target-8)/2)%3;
        const path=new Path2D(),folds=[8,10,12][after],count=morph===1?folds*2:240;
        for(let i=0;i<=count;i++){
          const a=morph===1?vertex(i/count,folds):stars[before][i];
          const b=morph===1?a:stars[after][i];
          const x=(a[0]+(b[0]-a[0])*morph)*step*.48,y=(a[1]+(b[1]-a[1])*morph)*step*.48;
          if(i===0)path.moveTo(x,y);else path.lineTo(x,y);
        }
        path.closePath();return path;
      });
    };
    const build=()=>{
      width=innerWidth;height=innerHeight;step=width<600?108:144;
      const dpr=Math.min(devicePixelRatio||1,1.25);
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      tiles=[];
      for(let row=-1;row<height/step+2;row++)for(let col=-1;col<width/step+2;col++)tiles.push({x:col*step,y:row*step,kind:Math.abs(row+col)%3});
      diamond=new Path2D();diamond.moveTo(step*.5,0);diamond.lineTo(step,step*.5);diamond.lineTo(step*.5,step);diamond.lineTo(0,step*.5);diamond.closePath();
      lastMorph=-1;
    };
    const draw=(time:number)=>{
      const morph=media.matches?1:Math.min(1,(time-start)/260);
      shapePaths(morph);
      const phase=media.matches?0:Math.sin(time/19000), drift=media.matches?0:Math.sin(time/31000)*9;
      ctx.clearRect(0,0,width,height);ctx.fillStyle=ground;ctx.fillRect(0,0,width,height);
      ctx.save();ctx.translate(width/2+drift,height/2);ctx.rotate(phase*.018);ctx.scale(1+phase*.012,1+phase*.012);ctx.translate(-width/2,-height/2);
      for(const tile of tiles){
        ctx.save();ctx.translate(tile.x,tile.y);
        ctx.fillStyle=colors[tile.kind];ctx.globalAlpha=dark?.68:.78;ctx.fill(paths[tile.kind]);
        ctx.globalAlpha=.85;ctx.strokeStyle=dark?'#dfb85d':'#bd9140';ctx.lineWidth=5;ctx.stroke(paths[tile.kind]);
        ctx.strokeStyle=ground;ctx.lineWidth=2;ctx.stroke(paths[tile.kind]);
        ctx.strokeStyle=colors[(tile.kind+1)%3];ctx.lineWidth=5;ctx.stroke(diamond);ctx.strokeStyle=ground;ctx.lineWidth=2;ctx.stroke(diamond);
        ctx.restore();
      }
      ctx.restore();ctx.globalAlpha=1;
      const glow=ctx.createRadialGradient(width*.56,height*.4,0,width*.56,height*.4,Math.max(width*.65,height*.75));
      glow.addColorStop(0,dark?'#091c2af5':'#fcf8effa');glow.addColorStop(.46,dark?'#091c2ac9':'#f5ecd8d9');glow.addColorStop(1,dark?'#091c2a24':'#f5ecd820');
      ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
    };
    const loop=(time:number)=>{if(document.hidden)return;if(time-last>100){last=time;draw(time);}raf=requestAnimationFrame(loop);};
    const restart=()=>{cancelAnimationFrame(raf);if(document.hidden)return;draw(performance.now());if(!media.matches)raf=requestAnimationFrame(loop);};
    const resize=()=>{build();restart();};
    build();restart();
    addEventListener('resize',resize);document.addEventListener('visibilitychange',restart);media.addEventListener('change',restart);
    return()=>{cancelAnimationFrame(raf);removeEventListener('resize',resize);document.removeEventListener('visibilitychange',restart);media.removeEventListener('change',restart);};
  },[seed,theme,route]);
  return <canvas ref={ref} class="nq-livebg" aria-hidden="true"/>;
}
