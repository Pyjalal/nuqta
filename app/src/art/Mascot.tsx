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
  function activate() {
    if (held.current) { held.current = false; return; }
    if (onTap) onTap();
    else if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.current?.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(0deg)' }], { duration: 480 });
    }
  }
  return <div class={`nqm nqm--${mood}`} style={{ '--nqm-lean': `${Math.max(-12, Math.min(12, lean))}deg` }}>
    <button ref={root} type="button" class="nqm-activate" aria-label={onTap ? 'Nuqta tutor. Tap for another cue; hold for another explanation.' : 'Nuqta calligraphic mark. Activate to animate.'}
      onClick={activate}
      onPointerDown={e => { clear(); held.current = false; origin.current = { x: e.clientX, y: e.clientY }; if (onExplain) timer.current = setTimeout(() => { held.current = true; onExplain(); }, 650); }}
      onPointerMove={e => { if (origin.current && Math.hypot(e.clientX - origin.current.x, e.clientY - origin.current.y) > 9) clear(); }}
      onPointerUp={clear} onPointerCancel={clear} onPointerLeave={clear}
      onContextMenu={e => { if (onExplain) e.preventDefault(); }}>
      <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
        <ellipse cx="60" cy="105" rx="29" ry="3" fill="currentColor" opacity=".12" />
        <g class="nqm-posture"><g class="nqm-bowl">
          <path d="M98 45A42 36 0 1 1 26 39A33 27 0 1 0 88 47L91 36L101 31Z" fill="var(--lapis,#1B4B7A)" stroke="var(--gold,#C9A24B)" stroke-width="1.2" stroke-linejoin="round" />
          <path d="M94 47A38 32 0 0 1 60 92" fill="none" stroke="var(--gold-hi,#E8CC7A)" stroke-width=".8" />
        </g><g class="nqm-dot">
          <path d={mood === 'celebrate' ? 'M60 12L64 20L70 16L68 24L74 26L68 30L70 36L64 33L60 40L56 33L50 36L52 30L46 26L52 24L50 16L56 20Z' : 'M60 17L70 26L60 35L50 26Z'} fill="var(--gold,#C9A24B)" />
          <g class="nqm-rays" stroke="var(--gold,#C9A24B)" stroke-width="1.3">{Array.from({ length: 8 }, (_, i) => <path key={i} d="M60 8V2" transform={`rotate(${i * 45} 60 26)`} />)}</g>
        </g></g>
      </svg>
    </button>
    {say && <p class="nqm-say">{say}</p>}
  </div>;
}
