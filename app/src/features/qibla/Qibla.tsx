import { useEffect, useRef, useState } from 'preact/hooks';
import { distanceKm, hash, qibla } from '../../core';
import { Button, Icon, Screen } from '../../ui';
import { dateKey, haptic, LocationPicker, timesFor, useNow, useSaved } from '../prayer/shared';
import type { Location } from '../prayer/shared';

type CompassEvent = DeviceOrientationEvent & { webkitCompassHeading?: number; webkitCompassAccuracy?: number };
type PermissionOrientation = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> };
const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
function sunBearing(location: Location, now: Date) {
  const r = Math.PI / 180;
  const day = (now.getTime() - Date.UTC(now.getUTCFullYear(), 0, 0)) / 86400000;
  const gamma = 2 * Math.PI / 365 * (day - 1);
  const declination = .006918 - .399912 * Math.cos(gamma) + .070257 * Math.sin(gamma) - .006758 * Math.cos(2 * gamma) + .000907 * Math.sin(2 * gamma) - .002697 * Math.cos(3 * gamma) + .00148 * Math.sin(3 * gamma);
  const equation = 229.18 * (.000075 + .001868 * Math.cos(gamma) - .032077 * Math.sin(gamma) - .014615 * Math.cos(2 * gamma) - .040849 * Math.sin(2 * gamma));
  const minutes = now.getUTCHours() * 60 + now.getUTCMinutes() + equation + 4 * location.lon;
  const hourAngle = ((minutes / 4 - 180) % 360) * r;
  return (Math.atan2(Math.sin(hourAngle), Math.cos(hourAngle) * Math.sin(location.lat * r) - Math.tan(declination) * Math.cos(location.lat * r)) / r + 180 + 360) % 360;
}
function CompassRose({ bearing, heading, aligned }: { bearing: number; heading: number | null; aligned: boolean }) {
  const star = Array.from({ length: 32 }, (_, i) => { const angle = (i * 11.25 - 90) * Math.PI / 180, radius = i % 2 ? 69 : i % 4 === 0 ? 135 : 112; return `${180 + Math.cos(angle) * radius},${180 + Math.sin(angle) * radius}`; }).join(' ');
  return <svg class="w-dial" viewBox="0 0 360 360" role="img" aria-label={`Qibla ${Math.round(bearing)} degrees from true north${heading === null ? '' : `, device heading ${Math.round(heading)} degrees`}`}>
    <circle cx="180" cy="180" r="169" fill="none" stroke="var(--gold)" stroke-opacity=".45" /><circle cx="180" cy="180" r="161" fill="none" stroke="var(--gold)" stroke-opacity=".2" />
    <g class="w-compass-rose" style={{ transform: `rotate(${-(heading ?? 0)}deg)` }}>
      {Array.from({ length: 64 }, (_, i) => <line key={i} x1="180" y1={i % 4 ? 23 : 20} x2="180" y2={i % 4 ? 27 : 31} transform={`rotate(${i * 5.625} 180 180)`} stroke="var(--gold)" stroke-opacity={i % 4 ? '.35' : '.8'} />)}
      <polygon points={star} fill="var(--lapis)" fill-opacity=".09" stroke="var(--gold)" stroke-width="1" />
      {Array.from({ length: 16 }, (_, i) => <g key={i} transform={`rotate(${i * 22.5} 180 180)`}><path d="M180 180 168 117 180 63Z" fill={i % 4 === 0 ? 'var(--lapis)' : 'var(--gold)'} opacity={i % 4 === 0 ? '.7' : '.4'} /><path d="M180 180 192 117 180 63Z" fill="var(--surface)" stroke="var(--gold)" stroke-width=".6" /></g>)}
      {directions.map((label, i) => { const angle = (i * 22.5 - 90) * Math.PI / 180; return <text key={label} x={180 + Math.cos(angle) * 145} y={184 + Math.sin(angle) * 145} text-anchor="middle" font-size={i % 4 ? 8 : 13} fill={i === 0 ? 'var(--terra)' : 'var(--text)'}>{label}</text>; })}
      <g transform={`rotate(${bearing} 180 180)`}><path d="M180 43 169 69 180 63 191 69Z" fill="var(--gold)" /><path d="M180 67V167" stroke="var(--gold)" stroke-width="3" /><path d="M180 191V282" stroke="var(--gold)" stroke-width="1" stroke-dasharray="3 6" /></g>
    </g>
    <circle cx="180" cy="180" r="15" fill={aligned ? 'var(--emerald)' : 'var(--lapis-deep)'} stroke="var(--gold)" stroke-width="2" /><path d="M180 170 183 177 190 180 183 183 180 190 177 183 170 180 177 177Z" fill="var(--gold-hi)" />
    {heading !== null && <path d="M180 5 174 15H186Z" fill={aligned ? 'var(--emerald)' : 'var(--turq)'} />}
  </svg>;
}
export default function Qibla() {
  const [location, setLocation] = useSaved<Location | null>('location', null);
  const [heading, setHeading] = useState<number | null>(null), [enabled, setEnabled] = useState(false);
  const [message, setMessage] = useState('Enable your compass, or use the bearing below with a physical compass.');
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const latch = useRef(false), lastHeading = useRef<number | null>(null);
  const now = useNow(), bearing = location ? qibla(location.lat, location.lon) : 0;
  const kaabaDistance = location ? distanceKm([location.lat, location.lon], [21.4225, 39.8262]) : null;
  const difference = heading === null ? null : ((bearing - heading + 540) % 360) - 180;
  const aligned = difference !== null && Math.abs(difference) <= 4;
  useEffect(() => {
    if (aligned && !latch.current) haptic(50);
    latch.current = aligned;
  }, [aligned]);
  useEffect(() => {
    if (!enabled) return;
    let received = false, absoluteReceived = false;
    const handle = (raw: DeviceOrientationEvent) => {
      const event = raw as CompassEvent;
      let value: number;
      if (typeof event.webkitCompassHeading === 'number' && event.webkitCompassHeading >= 0) {
        value = event.webkitCompassHeading; setAccuracy(event.webkitCompassAccuracy ?? null);
      } else if (event.absolute && event.alpha !== null) { value = 360 - event.alpha; absoluteReceived = true; }
      else { if (absoluteReceived) return; return; }
      const screenAngle = screen.orientation?.angle ?? 0;
      value = (value + screenAngle + 360) % 360;
      const previous = lastHeading.current;
      const continuous = previous === null ? value : previous + ((value - previous + 540) % 360 - 180);
      lastHeading.current = continuous;
      setHeading(continuous); received = true;
      setMessage('Hold the phone flat. Turn until the gold qibla needle meets the top marker.');
    };
    window.addEventListener('deviceorientationabsolute', handle as EventListener);
    window.addEventListener('deviceorientation', handle);
    const timeout = window.setTimeout(() => { if (!received) setMessage('No north-referenced sensor was detected. Use the true bearing below with a compass or map.'); }, 5000);
    return () => { window.removeEventListener('deviceorientationabsolute', handle as EventListener); window.removeEventListener('deviceorientation', handle); clearTimeout(timeout); };
  }, [enabled]);
  async function enable() {
    if (typeof DeviceOrientationEvent === 'undefined') { setMessage('This device has no browser compass. Use the bearing and Sun direction below.'); return; }
    try {
      const api = DeviceOrientationEvent as PermissionOrientation;
      if (api.requestPermission && await api.requestPermission() !== 'granted') { setMessage('Compass permission was declined. Your qibla bearing is still available.'); return; }
      setEnabled(true); setMessage('Looking for an absolute compass heading…');
    } catch { setMessage('Compass access is unavailable. Use the bearing below, or try this page over HTTPS.'); }
  }
  const times = location ? timesFor(location, now) : null;
  const daylight = times && now >= times.sunrise && now <= times.maghrib;
  const sun = location ? sunBearing(location, now) : 0;
  return <Screen title="Qibla" seed={hash(`qibla:${dateKey()}`)}><div class="worship"><div class="w-grid">
    <section class="w-card w-centre w-stack"><div><span class="w-eyebrow">A direction, wherever you are</span><h2>Turn towards Makkah</h2></div>{location ? <><CompassRose bearing={bearing} heading={heading} aligned={aligned} /><div><div class="w-numeral">{bearing.toFixed(1)}° <span style={{ fontSize: 16 }}>{directions[Math.round(bearing / 22.5) % 16]}</span></div><p class="w-note">Clockwise from true north · {location.name}</p><p class="w-note">{kaabaDistance?.toLocaleString(undefined, { maximumFractionDigits: 1 })} km to the Kaaba · great-circle distance</p></div><p class="w-status" role="status">{aligned ? 'Aligned with the qibla' : difference !== null ? `Turn ${Math.abs(difference).toFixed(0)}° ${difference >= 0 ? 'clockwise' : 'anticlockwise'}` : 'Gold marks the qibla. North is at the top.'}</p></> : <div style={{ padding: '50px 12px' }}><Icon name="compass" size={80} /><p class="w-note">Choose a location to draw your qibla bearing.</p></div>}</section>
    <div class="w-stack"><section class="w-card"><LocationPicker location={location} onChange={setLocation} /></section><section class="w-card w-stack"><span class="w-eyebrow">Find your orientation</span><Button variant="primary" onClick={enable} disabled={enabled}>{enabled ? 'Compass enabled' : 'Enable live compass'}</Button><p class="w-note" role="status">{message}</p>{accuracy !== null && <p class="w-note">Reported compass accuracy: {accuracy < 0 ? 'unreliable; recalibrate your device' : `±${Math.round(accuracy)}°`}</p>}<p class="w-note">Move away from metal, magnets and electronic equipment. Phone sensors may use magnetic north; the bearing above uses true north.</p></section><section class="w-card w-stack"><div class="w-row"><h3>The Sun as a guide</h3><Icon name="spark" size={24} /></div>{location ? <p class="w-note">{daylight ? `The Sun is approximately ${sun.toFixed(0)}° from true north right now (${directions[Math.round(sun / 22.5) % 16]}). Use a shadow or a map to orient the rose, then turn towards the gold needle.` : 'The Sun is below your calculated daylight horizon. Use a north-marked map or a physical compass with the bearing above.'}</p> : <p class="w-note">A Sun-direction hint appears once you choose your location.</p>}<p class="w-note">An approximate orientation aid. Never look directly at the Sun.</p></section></div>
  </div></div></Screen>;
}
