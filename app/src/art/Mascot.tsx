import { useEffect, useRef } from 'preact/hooks';
import './mascot.css';

/** The letter nun, without its dot. */
export const BOWL = 'M99 29Q90 35 87 45C101 77 41 91 27 64Q21 53 28 38C8 57 17 96 52 98C88 101 112 73 99 42Z', SHEEN = 'M96 43C106 79 61 110 29 79';
export type MascotMood = 'idle' | 'happy' | 'thinking' | 'encourage' | 'risk' | 'celebrate' | 'rest' | 'correction';
export interface MascotProps {
  mood?: MascotMood; size?: number; say?: string;
  label?:string; onTap?: () => void; onExplain?: () => void; lean?: number;
}

export function Mascot({ mood = 'idle', size = 104, say, label, onTap, onExplain, lean = 0 }: MascotProps) {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const held = useRef(false);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const root = useRef<HTMLButtonElement>(null);
  const clear = () => { clearTimeout(timer.current); timer.current = undefined; };
  useEffect(() => clear, []);
  const pose = useRef(0);
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // A large, waiting Nuqta moves of its own accord now and then, only while it can be seen.
  useEffect(() => {
    if (size < 96 || mood === 'celebrate' || mood === 'rest' || reduced()) return;
    let wait: ReturnType<typeof setTimeout>;
    const again = () => { wait = setTimeout(() => {
      const box = root.current?.getBoundingClientRect();
      if (box && !document.hidden && box.bottom > 0 && box.top < innerHeight) move();
      again();
    }, 6000 + Math.random() * 5000); };
    again();
    return () => clearTimeout(wait);
  }, [size, mood]);
  function activate() {
    if (held.current) { held.current = false; return; }
    move();
    onTap?.();
  }
  function move() {
    const button=root.current!;
    const i=pose.current++ % 3;
    button.dataset.pose=String(i);
    if (!reduced()) {
      const play=(selector:string,transform:string[],delay=0)=>{
        const part=button.querySelector(selector)!;
        part.getAnimations().filter(a=>a instanceof Animation && !(a instanceof CSSAnimation)).forEach(a=>a.cancel());
        part.animate({transform},{duration:650,delay,easing:'ease-in-out'});
      };
      const apex=['translate(-20px,-26px) rotate(-180deg)','translateY(-30px) scale(1.4) rotate(270deg)','translate(20px,-26px) rotate(180deg)'][i];
      play('.nqm-beat',['none','translateY(22px) scale(.8)',apex,'translateY(5px)','none']);
      play('.nqm-answer',['none','scale(1.1,.85)',i===1?'translateY(-15px) scale(.95,1.08)':i?'rotate(16deg)':'rotate(-16deg)','none'],90);
      button.querySelectorAll('.nqm-spark').forEach((part,j)=>{
        part.animate({opacity:[0,1,0],transform:['scale(.4)','scale(1)','scale(1.3)']},{duration:380,delay:250+j*26});
      });
    }
  }
  function release(){
    clear();origin.current=null;
    root.current?.style.removeProperty('--aim');
  }
  return <div class={`nqm nqm--${mood}${size >= 96 ? ' nqm--large' : ''}`} style={{ '--nqm-lean': `${Math.max(-12, Math.min(12, lean))}deg` }}>
    <button ref={root} type="button" class="nqm-activate" aria-label={label ?? (onExplain ? 'Nuqta tutor. Tap for another cue; hold for another explanation.' : onTap ? 'Nuqta tutor. Tap for another cue.' : 'Nuqta calligraphic mark. Activate to animate.')}
      onClick={activate}
      onPointerDown={e => { clear(); held.current = false; origin.current = { x: e.clientX, y: e.clientY }; if (onExplain) timer.current = setTimeout(() => { held.current = true; onExplain(); }, 650); }}
      onPointerMove={e => {
        if (!reduced()) {
          const rect=e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty('--aim', ((e.clientX-rect.left)/rect.width-.5)*22+'deg');
        }
        if (origin.current && Math.hypot(e.clientX - origin.current.x, e.clientY - origin.current.y) > 9) {clear();held.current=true;} }}
      onPointerUp={release} onPointerCancel={release} onPointerLeave={release} onKeyDown={()=>{held.current=false;}}
      onContextMenu={e => { if (onExplain) e.preventDefault(); }}>
      <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
        <ellipse cx="60" cy="105" rx="29" ry="3" fill="currentColor" opacity=".12" />
        <g class="nqm-flourish" fill="var(--gold)">
          <path d="M11 41l2.3 6.7L20 50l-6.7 2.3L11 59l-2.3-6.7L2 50l6.7-2.3Z"/>
          <path d="M104 10l2.5 7.5L114 20l-7.5 2.5L104 30l-2.5-7.5L94 20l7.5-2.5Z"/>
          <path d="M99 77l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>
        </g>
        <g class="nqm-posture"><g class="nqm-answer"><g class="nqm-bowl">
          <path d={BOWL} fill="var(--lapis,#1B4B7A)" stroke="var(--gold,#C9A24B)" stroke-width="1.2" stroke-linejoin="round" />
          <path d={SHEEN} fill="none" stroke="var(--gold-hi,#E8CC7A)" stroke-width="2" />
        </g></g><g class="nqm-dot"><g class="nqm-beat">
          {Array.from({length:8},(_,j)=><g key={j} transform={`rotate(${j*45} 60 26)`}><path class="nqm-spark" d="M60 0l3 5-3 5-3-5Z" fill="var(--gold)"/></g>)}
          <path d={mood === 'celebrate' ? 'M60 12L64 20L70 16L68 24L74 26L68 30L70 36L64 33L60 40L56 33L50 36L52 30L46 26L52 24L50 16L56 20Z' : 'M60 12L74 26L60 40L46 26Z'} fill="var(--gold,#C9A24B)" />
          <path d="M60 17L69 26H60L51 26Z" fill="#fff5bd" opacity=".8"/>
          <g class="nqm-rays" stroke="var(--gold,#C9A24B)" stroke-width="1.3">{Array.from({ length: 8 }, (_, i) => <path key={i} d="M60 8V2" transform={`rotate(${i * 45} 60 26)`} />)}</g>
        </g></g></g>
      </svg>
    </button>
    {say && <p class="nqm-say">{say}</p>}
  </div>;
}
