import { useId } from 'preact/hooks';
import { polar, starPath } from './geometry';
import './art.css';

export interface PrayerTimes { fajr: Date; sunrise: Date; dhuhr: Date; asr: Date; maghrib: Date; isha: Date }
export function SunArc({ times, now }: { times: PrayerTimes; now: Date }) {
  const id = useId().replace(/:/g, '');
  const start = times.fajr.getTime();
  const end = times.isha.getTime();
  const valid = Number.isFinite(start) && Number.isFinite(end) && end > start;
  const fraction = (time: number) => valid ? Math.max(0, Math.min(1, (time - start) / (end - start))) : .5;
  const point = (time: number) => polar(180, 174, 136, Math.PI + fraction(time) * Math.PI);
  const night = now < times.sunrise || now >= times.maghrib;
  const [sunX, sunY] = point(now.getTime());
  const prayers = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
  const labels = { fajr: [44, 194], dhuhr: [160, 22], asr: [262, 42], maghrib: [310, 92], isha: [316, 194] } as const;
  return <svg class={`nq-sun-arc${night ? ' nq-sun-arc--night' : ''}`} viewBox="0 0 360 226" role="img" aria-label={`${night ? 'Night' : 'Day'} sky. Prayer times from Fajr to Isha.`}>
    <defs><linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1"><stop stop-color={night ? 'var(--lapis-deep)' : 'var(--gold)'} stop-opacity={night ? '.85' : '.17'}/><stop offset="1" stop-color={night ? 'var(--lapis)' : 'var(--gold)'} stop-opacity=".03"/></linearGradient></defs>
    <path d="M44 174A136 136 0 0 1 316 174Z" fill={`url(#sky-${id})`}/>
    <path d="M44 174A136 136 0 0 1 316 174" fill="none" stroke="var(--gold)" stroke-width="1.2"/>
    <path d="M52 174A128 128 0 0 1 308 174M26 174H334" fill="none" stroke="var(--gold)" stroke-opacity=".3" stroke-width=".7"/>
    {night && [76, 115, 196, 250, 283].map((x, i) => <path key={x} d={starPath(x, 112 - Math.sin(i) * 25, 2)} fill="var(--gold-hi)" opacity=".7"/>)}
    {prayers.map(name => {
      const time = times[name];
      const [x, y] = point(time.getTime());
      const [labelX, labelY] = labels[name];
      const leaderY = labelY > 174 ? labelY - 14 : labelY + 5;
      return <g key={name}>
        <path d={`M${x} ${y}L${labelX} ${leaderY}`} fill="none" stroke="var(--gold)" stroke-opacity=".65" stroke-width=".8"/>
        <path d={starPath(x, y, 6)} fill={now >= time ? 'var(--gold)' : 'var(--surface, #FCF8EF)'} stroke="var(--gold)" stroke-width="1"/>
        <text class="nq-prayer-label" x={labelX} y={labelY} text-anchor="middle" fill="var(--text, #0E1A24)" font-size="13" font-weight="500" stroke="var(--bg, #F6EFE0)" stroke-width="3" paint-order="stroke">{name[0].toUpperCase() + name.slice(1)}</text>
      </g>;
    })}
    {valid && now.getTime() >= start && now.getTime() <= end && <g transform={`translate(${sunX} ${sunY})`}>
      <circle r="14" fill="var(--gold)" opacity=".12"/>
      <circle r="6.5" fill="var(--gold-hi)" stroke="var(--gold)" stroke-width="1.5"/>
    </g>}
    <text x="180" y="201" text-anchor="middle" fill="var(--muted, #64717A)" font-size="11" letter-spacing="2">{night ? 'THE QUIET OF NIGHT' : 'THE RHYTHM OF THE DAY'}</text>
    <text x="180" y="219" text-anchor="middle" fill="var(--muted, #64717A)" font-size="10">Sunrise {times.sunrise.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · Sunset {times.maghrib.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</text>
  </svg>;
}
