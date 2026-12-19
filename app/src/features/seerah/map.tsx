export type ChapterPlace = { id: string; title: string; lat?: number; lon?: number; place?: string; year?: string | number; done: boolean; unlocked: boolean };
const project = (lat: number, lon: number) => ({ x: 70 + (lon - 37.3) / 4.5 * 560, y: 360 - (lat - 20.7) / 4.8 * 300 });
export default function JourneyMap({ chapters, onOpen }: { chapters: ChapterPlace[]; onOpen: (id: string) => void }) {
  const points = chapters.filter((c): c is ChapterPlace & {lat:number;lon:number} => Number.isFinite(c.lat) && Number.isFinite(c.lon));
  const route = points.map(c => { const p = project(c.lat,c.lon); return `${p.x},${p.y}`; }).join(' ');
  const completed = points.filter(c => c.done).map(c => { const p = project(c.lat,c.lon); return `${p.x},${p.y}`; }).join(' ');
  // Offset only repeat-site markers so every chapter remains individually accessible.
  const visits = new Map<string,number>();
  const labelled: {x:number;y:number}[] = [];
  return <div class="nq-journey-map nq-frame"><div class="nq-map-heading"><span class="nq-eyebrow">THE HIJAZ · A JOURNEY IN PLACES</span><span>SCHEMATIC MAP</span></div><svg viewBox="0 0 700 420" role="img" aria-label="Map of chapter places in the Hijaz. Gold route marks completed chapters.">
    <defs><pattern id="nq-map-grid" width="35" height="35" patternUnits="userSpaceOnUse"><path d="M35 0H0V35" fill="none" stroke="currentColor" stroke-width=".5" /></pattern><linearGradient id="nq-map-sea" x2="1" y2="1"><stop stop-color="var(--lapis-deep)" /><stop offset="1" stop-color="var(--lapis)" /></linearGradient></defs>
    <rect width="700" height="420" rx="12" fill="var(--surface)" />
    <rect width="700" height="420" rx="12" fill="url(#nq-map-grid)" opacity=".1" />
    <path d="M0 0H85L106 60 127 113 143 158 171 210 197 251 223 303 247 350 280 420H0Z" fill="url(#nq-map-sea)" opacity=".9" />
    <path d="M85 0L106 60 127 113 143 158 171 210 197 251 223 303 247 350 280 420" fill="none" stroke="var(--gold)" opacity=".5" />
    <text x="95" y="256" fill="var(--gold-hi)" font-size="12" letter-spacing="4" transform="rotate(-65 95 256)">RED SEA</text>
    <g stroke="var(--gold)" opacity=".17" fill="none"><path d="M270 80l18-24 18 24m15 20 18-24 18 24m18 20 18-24 18 24M415 225l18-24 18 24m-7 45 18-24 18 24m-8 50 18-24 18 24M535 115l18-24 18 24" /></g>
    <text x="490" y="190" fill="var(--muted)" opacity=".4" font-size="24" letter-spacing="8">HIJAZ</text>
    <polyline points={route} fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 7" stroke-linejoin="round" />
    <polyline key={completed} class="nq-map-completed" points={completed} fill="none" stroke="var(--gold)" stroke-width="3" stroke-linejoin="round" pathLength="1" />
    {points.map(c => {
      const p = project(c.lat,c.lon), key = `${c.lat}:${c.lon}`, visit = visits.get(key) || 0; visits.set(key,visit + 1);
      const dx = visit > 0 ? (visit % 2 ? 1 : -1) * Math.ceil(visit / 2) * 30 : 0, dy = visit > 0 ? 20 : 0;
      return <g key={c.id} class={`nq-map-place ${c.unlocked ? '' : 'is-locked'}`} role="button" tabIndex={c.unlocked ? 0 : -1} aria-label={`${c.title}, ${c.place || 'chapter place'}${c.done ? ', complete' : c.unlocked ? ', available' : ', locked'}`} onClick={() => c.unlocked && onOpen(c.id)} onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && c.unlocked) { e.preventDefault(); onOpen(c.id); } }}>
        {visit > 0 && <line x1={p.x} y1={p.y} x2={p.x + dx} y2={p.y + dy} stroke="var(--gold)" opacity=".5" />}
        <circle cx={p.x + dx} cy={p.y + dy} r="20" fill="transparent" />
        <path d="M0-10 3-7 7-7 7-3 10 0 7 3 7 7 3 7 0 10-3 7-7 7-7 3-10 0-7-3-7-7-3-7Z" transform={`translate(${p.x + dx} ${p.y + dy})`} fill={c.done ? 'var(--gold)' : c.unlocked ? 'var(--lapis)' : 'var(--surface)'} stroke={c.unlocked ? 'var(--gold)' : 'var(--muted)'} stroke-width="1.5" />
        {visit === 0 && !labelled.some(l => Math.hypot(l.x - p.x, l.y - p.y) < 70) && (labelled.push(p), true) && <text x={p.x + 18} y={p.y - 12} fill="var(--text)" font-size="19" font-weight="600" paint-order="stroke" stroke="var(--surface)" stroke-width="4">{(c.place || "").split(",")[0]}</text>}
      </g>;
    })}
    <g transform="translate(637 45)" fill="none" stroke="var(--gold)"><path d="M0 24V-14M-7-4 0-18 7-4M-10 9H10" /><text x="-4" y="-24" fill="var(--muted)" stroke="none" font-size="10">N</text></g>
    <text x="325" y="395" fill="var(--muted)" font-size="14">Approximate locations · not for navigation</text>
  </svg><div class="nq-map-legend"><span><i class="complete" />Completed</span><span><i class="available" />Available</span><span><i />Ahead</span></div></div>;
}
