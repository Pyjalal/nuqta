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
  return <svg class={`nq-sun-arc${night ? ' nq-sun-arc--night' : ''}`} viewBox="-22 0 404 200" role="img" aria-label={`${night ? 'Night' : 'Day'} sky. Prayer times from Fajr to Isha.`}>
    <defs><linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1"><stop stop-color={night ? 'var(--lapis-deep)' : 'var(--gold)'} stop-opacity={night ? '.85' : '.17'}/><stop offset="1" stop-color={night ? 'var(--lapis)' : 'var(--gold)'} stop-opacity=".03"/></linearGradient></defs>
    <path d="M44 174A136 136 0 0 1 316 174Z" fill={`url(#sky-${id})`}/>
    <path d="M44 174A136 136 0 0 1 316 174" fill="none" stroke="var(--gold)" stroke-width="1.2"/>
    <path d="M52 174A128 128 0 0 1 308 174M26 174H334" fill="none" stroke="var(--gold)" stroke-opacity=".3" stroke-width=".7"/>
    {night && [76, 115, 196, 250, 283].map((x, i) => <path key={x} d={starPath(x, 112 - Math.sin(i) * 25, 2)} fill="var(--gold-hi)" opacity=".7"/>)}
    {prayers.map(name => {
      const time = times[name];
      const [x, y] = point(time.getTime()), low = name === 'fajr' || name === 'isha';
      const [ox, oy] = polar(180, 174, 152, Math.PI + fraction(time.getTime()) * Math.PI);
      const labelX = low ? x : ox, labelY = low ? 195 : oy + 4, anchor = low || Math.abs(ox - 180) < 24 ? 'middle' : ox < 180 ? 'end' : 'start';
      return <g key={name}>
        <path d={starPath(x, y, 6)} fill={now >= time ? 'var(--gold)' : '#12365B'} stroke="var(--gold)" stroke-width="1"/>
        <text class="nq-prayer-label" x={labelX} y={labelY} text-anchor={anchor} fill="#FCF8EF" font-size="14">{name[0].toUpperCase() + name.slice(1)}</text>
      </g>;
    })}
    {valid && now.getTime() >= start && now.getTime() <= end && <g transform={`translate(${sunX} ${sunY})`}>
      <circle r="14" fill="var(--gold)" opacity=".12"/>
      <circle r="6.5" fill="var(--gold-hi)" stroke="var(--gold)" stroke-width="1.5"/>
    </g>}
  </svg>;
}
