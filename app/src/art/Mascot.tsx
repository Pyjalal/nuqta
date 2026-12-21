import { useEffect, useRef } from 'preact/hooks';
import './mascot.css';

export type MascotMood = 'idle' | 'happy' | 'thinking' | 'encourage' | 'risk' | 'celebrate' | 'rest' | 'correction';
export interface MascotProps {
  mood?: MascotMood; size?: number; say?: string;
  onTap?: () => void; onExplain?: () => void; lean?: number;
}

export function Mascot({ mood = 'idle', size = 104, say, onTap, onExplain, lean = 0 }: MascotProps) {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const held = useRef(false);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const root = useRef<HTMLButtonElement>(null);
  const clear = () => { clearTimeout(timer.current); timer.current = undefined; };
  useEffect(() => clear, []);
  const pose = useRef(0);
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function activate() {
    if (held.current) { held.current = false; return; }
    const button=root.current!;
    const i=pose.current++ % 3;
    button.dataset.pose=String(i);
    if (!reduced()) {
      const play=(selector:string,transform:string[],delay=0)=>{
        const part=button.querySelector(selector)!;
        part.getAnimations().filter(a=>a instanceof Animation && !(a instanceof CSSAnimation)).forEach(a=>a.cancel());
        part.animate({transform},{duration:650,delay,easing:'ease-in-out'});
      };
      const apex=['translate(-18px,-8px) rotate(-90deg)','translateY(-9px) scale(1.45) rotate(180deg)','translate(16px,-12px) rotate(90deg)'][i];
      play('.nqm-beat',['none','translateY(22px) scale(.8)',apex,'translateY(5px)','none']);
      play('.nqm-answer',['none','scale(1.1,.85)',i===1?'translateY(-10px)':i?'rotate(13deg)':'rotate(-13deg)','none'],90);
      button.querySelectorAll('.nqm-spark').forEach((part,j)=>{
        part.animate({opacity:[0,1,0],transform:['scale(.4)','scale(1)','scale(1.3)']},{duration:380,delay:250+j*26});
      });
    }
    onTap?.();
  }
  function release(){
    clear();origin.current=null;
    root.current?.style.removeProperty('--aim');
  }
  return <div class={`nqm nqm--${mood}`} style={{ '--nqm-lean': `${Math.max(-12, Math.min(12, lean))}deg` }}>
    <button ref={root} type="button" class="nqm-activate" aria-label={onExplain ? 'Nuqta tutor. Tap for another cue; hold for another explanation.' : onTap ? 'Nuqta tutor. Tap for another cue.' : 'Nuqta calligraphic mark. Activate to animate.'}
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
        <g class="nqm-posture"><g class="nqm-answer"><g class="nqm-bowl">
          <path d="M98 45A42 36 0 1 1 26 39A33 27 0 1 0 88 47L91 36L101 31Z" fill="var(--lapis,#1B4B7A)" stroke="var(--gold,#C9A24B)" stroke-width="1.2" stroke-linejoin="round" />
          <path d="M94 47A38 32 0 0 1 60 92" fill="none" stroke="var(--gold-hi,#E8CC7A)" stroke-width=".8" />
        </g></g><g class="nqm-dot"><g class="nqm-beat">
          {Array.from({length:8},(_,j)=><g key={j} transform={`rotate(${j*45} 60 26)`}><path class="nqm-spark" d="M60 0l3 5-3 5-3-5Z" fill="var(--gold)"/></g>)}
          <path d={mood === 'celebrate' ? 'M60 12L64 20L70 16L68 24L74 26L68 30L70 36L64 33L60 40L56 33L50 36L52 30L46 26L52 24L50 16L56 20Z' : 'M60 17L70 26L60 35L50 26Z'} fill="var(--gold,#C9A24B)" />
          <g class="nqm-rays" stroke="var(--gold,#C9A24B)" stroke-width="1.3">{Array.from({ length: 8 }, (_, i) => <path key={i} d="M60 8V2" transform={`rotate(${i * 45} 60 26)`} />)}</g>
        </g></g></g>
      </svg>
    </button>
    {say && <p class="nqm-say">{say}</p>}
  </div>;
}
