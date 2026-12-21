import { useEffect, useRef } from 'preact/hooks';
import { hash } from '../core';
import './art.css';

// A single repeat, with the corner rosettes shared by adjacent tiles.
function mosaic(key:number, dark:boolean) {
  const tile=document.createElement('canvas');
  tile.width=tile.height=384;
  const c=tile.getContext('2d')!;
  c.scale(2,2);
  const gold=dark?'#ffc960':'#bc7a16', ivory=dark?'#0c273b':'#fff4d9';
  const gems=dark?['#39b9cc','#4293e0','#30c39d']:['#057e85','#174674','#00725e'];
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
  return 'url('+tile.toDataURL()+')';
}

export function LiveBackground({seed=0,theme,route=''}:{seed?:number;theme?:string;route?:string}) {
  const ref=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const layer=ref.current!;
    const key=hash(route+'|'+seed+'|'+new Date().toDateString())>>>0;
    layer.style.backgroundImage=mosaic(key,theme==='dark');
    layer.style.backgroundPosition=(key%192)+'px '+((key>>>10)%192)+'px';
    const pause=()=>{layer.style.animationPlayState=document.hidden?'paused':'running';};
    pause();document.addEventListener('visibilitychange',pause);
    return ()=>document.removeEventListener('visibilitychange',pause);
  },[seed,theme,route]);
  return <div class="nq-livebg" aria-hidden="true"><div ref={ref}/></div>;
}
