import { useEffect, useRef } from 'preact/hooks';
import { solve, type Settings } from './solver';
type Point = [number, number, number];
const nodes: Point[] = [[180, 70, 12], [-180, -60, 12], [100, -5, 12], [-40, -5, 12]];
export default function Bench({ settings, voltage }: { settings: Settings; voltage: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const refresh = useRef<null | (() => void)>(null);
  useEffect(() => { refresh.current?.(); }, [settings, voltage]);
  const live = useRef({ settings, voltage }); live.current = { settings, voltage };
  useEffect(() => {
    const el = canvas.current!; const ctx = el.getContext('2d'); if (!ctx) return;
    let c = ctx, yaw = -.3, tilt = .78, width = 600, height = 390, scale = 1, across: Point = [1, 0, 0], down: Point = [0, 1, 0], frame = 0, dragging = false, lastX = 0, lastY = 0;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    // How far one step along x, y and z moves a point across and down the canvas, for the present view.
    const aim = () => {
      const cos = Math.cos(yaw), sin = Math.sin(yaw), lean = Math.sin(tilt);
      scale = Math.min(width / 610, height / 370); across = [cos, -sin, 0]; down = [sin * lean, cos * lean, -Math.cos(tilt)];
    };
    const project = ([x, y, z]: Point): [number, number] => [width / 2 + (x * across[0] + y * across[1]) * scale, height / 2 + 20 + (x * down[0] + y * down[1] + z * down[2]) * scale];
    function line(points: Point[], color: string, weight = 2) { c.beginPath(); points.forEach((p, i) => { const [x,y] = project(p); if(i)c.lineTo(x,y);else c.moveTo(x,y); }); c.strokeStyle=color;c.lineWidth=weight;c.lineJoin='round';c.lineCap='round';c.stroke(); }
    function polygon(points: Point[], fill: string, stroke = '#c9a24b') { c.beginPath(); points.forEach((p,i)=>{const[x,y]=project(p);if(i)c.lineTo(x,y);else c.moveTo(x,y);});c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=.7;c.stroke(); }
    function box(x:number,y:number,w:number,d:number,z:number,h:number,fill:string) { polygon([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],'#183b55');polygon([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],'#0e273e');polygon([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],fill); }
    function label(text:string,p:Point,color='#e8cc7a') { const[x,y]=project(p);c.font='600 11px system-ui';c.textAlign='center';
      const w=c.measureText(text).width+7;
      c.fillStyle=color==='#e8cc7a'?'#102b43':'#fcf8ef';
      c.fillRect(x-w/2,y-12,w,16);c.fillStyle=color;c.fillText(text,x,y); }
    let visible=false, lastFrame=-Infinity;
    function animate(time:number) {
      if(time-lastFrame<32) frame=requestAnimationFrame(animate);
      else draw(time);
    }
    // The table, the board with its holes and the supply stand still, so they are drawn once for each view and laid down on every frame.
    const bench=document.createElement('canvas'); let fresh=false;
    function furnish() {
      bench.width=el.width;bench.height=el.height;c=bench.getContext('2d')!;c.setTransform(ctx!.getTransform());aim();
      c.fillStyle='#102b43';c.fillRect(0,0,width,height);
      for(let x=-360;x<360;x+=60)for(let y=-240;y<240;y+=60){
        const points:Point[]=[];for(let k=0;k<16;k++){const a=k*Math.PI/8,r=k%2?13:26;points.push([x+30+Math.cos(a)*r,y+30+Math.sin(a)*r,-8]);}
        polygon(points,(x+y)%120?'#16445b':'#14394e','#42616a');
      }
      box(-210,-100,420,200,0,10,'#d9d2b9');
      for(let row=0;row<10;row++)for(let col=0;col<27;col++){const[x,y]=project([-190+col*14,-78+row*16+(row>4?10:0),11]);c.beginPath();c.ellipse(x,y,1.35,1,0,0,Math.PI*2);c.fillStyle='#526366';c.fill();}
      line([[-195,-90,11],[195,-90,11]],'#b5573a',1.5);line([[-195,92,11],[195,92,11]],'#1b4b7a',1.5);
      box(-260,-75,44,90,0,38,'#1b4b7a');
      c=ctx!;fresh=true;
    }
    function draw(time:number) {
      if(!visible||!el.width||!el.height) return;
      lastFrame=time;
      const {settings:s,voltage:v}=live.current; const sim=solve(s,v); const phase=motion.matches?0:time/1000;
      if(!fresh) furnish();
      c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(bench,0,0);c.restore();
      label(`${s.supply} V`,[-238,-30,55]);
      line([[-238,-70,40],[-205,-130,22],[-150,-130,22],[-150,-100,20],nodes[1]],'#c9a24b',2);
      box(-190,-145,60,24,12,9,'#12365b');line([[-180,-133,24],[s.closed?-140:-157,s.closed?-133:-152,32]],'#e8cc7a',3);
      line([[-238,10,35],[-225,115,17],[180,115,17],nodes[0]],'#4bb5bb',2);
      if(!s.closed)line([nodes[1],[-175,-105,15],[-220,-105,15],[-220,115,15],[180,115,15],nodes[0]],'#4bb5bb',1.3);
      sim.branches.forEach((b,i)=>{
        const a=nodes[b.a],end=nodes[b.b],dx=end[0]-a[0],dy=end[1]-a[1],len=Math.hypot(dx,dy);const point=(t:number,z=0):Point=>{const offset=s.mode==='parallel'&&i===1?Math.sin(t*Math.PI)*60:0;return [a[0]+dx*t-dy/len*offset,a[1]+dy*t+dx/len*offset,a[2]+(end[2]-a[2])*t+z];};
        line([a,point(.28,10)],'#c9a24b');line([point(.72,10),end],'#c9a24b');
        if(b.emf){const[x,y]=project(point(.5,24));const brightness=sim.brightness;c.save();c.shadowBlur=brightness*24;c.shadowColor=sim.unsafe?'#ff785c':'#52e1cf';c.fillStyle=sim.unsafe?'#b5573a':`rgb(${30+brightness*50},${80+brightness*140},${83+brightness*110})`;c.beginPath();c.ellipse(x,y,9,12,0,0,Math.PI*2);c.fill();c.strokeStyle='#e8cc7a';c.stroke();c.restore();line([point(.28,10),point(.46,13)],'#c9a24b');line([point(.55,13),point(.72,10)],'#c9a24b');label('LED',point(.5,48));}
        else {const zig:Point[]=[point(.28,10)];for(let k=0;k<8;k++){const p=point(.32+k*.05,10);const offset=k%2?7:-7;zig.push([p[0]-dy/len*offset,p[1]+dx/len*offset,p[2]]);}zig.push(point(.72,10));line(zig,'#92702d',3);label(`${i===0?'R₁':'R₂'} ${b.r} Ω`,point(.5,34),'#14394e');}
        const current=sim.currents[i];if(Math.abs(current)>.000005){for(let d=0;d<3;d++){const t=((d/3+phase*current*22)%1+1)%1;const[x,y]=project(point(t,12));c.beginPath();c.arc(x,y,2.2,0,Math.PI*2);c.fillStyle='#e8cc7a';c.fill();}}
      });
      if(s.mode==='rc'){const a=nodes[2],b=nodes[0];line([a,[100,45,24],[135,45,24]],'#c9a24b');line([[145,45,24],[180,45,24],b],'#c9a24b');line([[135,25,24],[135,65,24]],'#e8cc7a',3);line([[145,25,24],[145,65,24]],'#e8cc7a',3);label('C',[145,45,54]);}
      nodes.forEach((p,i)=>{if(i===3&&s.mode!=='series')return;const[x,y]=project(p);c.beginPath();c.arc(x,y,3,0,Math.PI*2);c.fillStyle='#c9a24b';c.fill();if(i===1||i===2)return;label(i===0?'GND':`${sim.volts[i].toFixed(2)} V`,[p[0],p[1]+19,p[2]],'#153852');});
      c.textAlign='left';
      if(!motion.matches && sim.currents.some(i=>Math.abs(i)>.000005))frame=requestAnimationFrame(animate);
    }
    const redraw=()=>{cancelAnimationFrame(frame);draw(performance.now());};
    const turned=()=>{fresh=false;redraw();};
    const resize=new ResizeObserver(()=>{width=el.clientWidth;height=el.clientHeight;const dpr=Math.min(devicePixelRatio||1,2);el.width=width*dpr;el.height=height*dpr;c.setTransform(dpr,0,0,dpr,0,0);turned();});resize.observe(el);
    const press=(e:PointerEvent)=>{dragging=true;lastX=e.clientX;lastY=e.clientY;el.setPointerCapture(e.pointerId);};
    const move=(e:PointerEvent)=>{if(!dragging)return;yaw+=(e.clientX-lastX)*.008;tilt=Math.max(.3,Math.min(1.2,tilt+(e.clientY-lastY)*.006));lastX=e.clientX;lastY=e.clientY;turned();};
    const up=()=>{dragging=false;};
    const key=(e:KeyboardEvent)=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.preventDefault();if(e.key==='Home'){yaw=-.3;tilt=.78;}else if(e.key==='ArrowLeft')yaw-=.12;else if(e.key==='ArrowRight')yaw+=.12;else tilt=Math.max(.3,Math.min(1.2,tilt+(e.key==='ArrowUp'?-.1:.1)));turned();};
    el.addEventListener('pointerdown',press);el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('keydown',key);motion.addEventListener('change',redraw);
    refresh.current=redraw;
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;redraw();});
    observer.observe(el);
    return()=>{refresh.current=null;cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();el.removeEventListener('pointerdown',press);el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);el.removeEventListener('keydown',key);motion.removeEventListener('change',redraw);};
  },[]);
  return <canvas ref={canvas} class="circuit-canvas" tabIndex={0} role="img" aria-label="Three dimensional electronics bench. Drag to orbit, or use arrow keys; Home resets the view. Live voltages and currents are available in the readouts below."/>;
}
