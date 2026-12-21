import { useId } from 'preact/hooks';
import { starPath } from './geometry';
import './art.css';


export function Shamsa({ className = '', size = 320 }: { className?: string; size?: number }) {
  return <svg class={`nq-shamsa ${className}`} width={size} height={size} viewBox="0 0 320 320" aria-hidden="true" focusable="false">
    <g transform="translate(50 50)" stroke-linejoin="miter">
      <circle pathLength="1" cx="110" cy="110" r="107" fill="none" stroke="currentColor" stroke-width=".6" stroke-dasharray="1 5"/>
      {[102, 93, 84].map((r, i) => <path pathLength="1" key={r} d={starPath(110,110,r,12)} fill={i===0?'var(--turq)':i===1?'var(--gold)':'var(--lapis-deep)'} stroke="var(--gold-hi)" stroke-width="1" transform={`rotate(${i*15} 110 110)`}/>)}
      {Array.from({length:12},(_,i)=><g key={i} transform={`rotate(${i*30} 110 110)`}>
        <path pathLength="1" d="M110 15 127 47 110 72 93 47Z" fill={i%2?'var(--emerald)':'var(--lapis)'} stroke="var(--gold-hi)" stroke-width="1"/>
        <path pathLength="1" d="M110 20V65M98 47H122" stroke="var(--gold-hi)" stroke-width=".6"/>
      </g>)}
      <circle pathLength="1" cx="110" cy="110" r="58" fill="var(--lapis-deep)" stroke="var(--gold-hi)" stroke-width="2"/>
      <circle pathLength="1" cx="110" cy="110" r="53" fill="none" stroke="var(--gold)" stroke-width=".6"/>
    </g>
  </svg>;
}

export function KuficDivider({ label }: { label?: string }) {
  const cells = [0,1,2,4,5,6,8,10,12,13,14,16,18,20,21,22,24,25,26,28,30,32,33,34];
  return <div class="nq-kufic-divider"><svg width="40" height="28" aria-hidden="true" class="nq-kufic-grid"><path fill="currentColor" d={cells.map(i=>`M${i%7*6} ${Math.floor(i/7)*6}h4v4h-4Z`).join('')}/></svg>{label&&<span class="eyebrow">{label}</span>}<span class="nq-divider-rule"/></div>;
}

export function Muqarnas() {
  const id='muqarnas-'+useId().replace(/:/g,'');
  return <svg class="nq-muqarnas" viewBox="0 0 600 30" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id={id} width="40" height="30" patternUnits="userSpaceOnUse"><path pathLength="1" d="M0 0H40V6L30 12V20L20 28 10 20V12L0 6Z" fill="var(--turq)"/><path pathLength="1" d="M0 0H40V6L20 15 0 6Z" fill="var(--gold)"/><path pathLength="1" d="M10 12 20 6 30 12V20L20 28 10 20Z" fill="none" stroke="var(--gold-hi)" stroke-width=".7"/><path pathLength="1" d="M20 15V28" stroke="var(--lapis-deep)" stroke-width=".7"/></pattern></defs><path pathLength="1" fill={`url(#${id})`} d="M0 0H600V30H0Z"/></svg>;
}



