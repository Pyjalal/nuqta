import { useEffect, useState } from 'preact/hooks';
import { get, set } from '../../store';
import { prayerTimes } from '../../core';
import { Button, Icon } from '../../ui';
import './worship.css';

export type Location = { lat: number; lon: number; name: string; tz?: string };
export type Method = { fajr: number; isha: number };
export const cities: Location[] = [
  { name: 'Kuala Lumpur', lat: 3.139, lon: 101.687, tz: 'Asia/Kuala_Lumpur' },
  { name: 'Makkah', lat: 21.4225, lon: 39.8262, tz: 'Asia/Riyadh' },
  { name: 'Madinah', lat: 24.4672, lon: 39.6111, tz: 'Asia/Riyadh' },
  { name: 'Riyadh', lat: 24.7136, lon: 46.6753, tz: 'Asia/Riyadh' },
  { name: 'Dubai', lat: 25.2048, lon: 55.2708, tz: 'Asia/Dubai' },
  { name: 'Doha', lat: 25.2854, lon: 51.531, tz: 'Asia/Qatar' },
  { name: 'Karachi', lat: 24.8607, lon: 67.0011, tz: 'Asia/Karachi' },
  { name: 'Lahore', lat: 31.5204, lon: 74.3587, tz: 'Asia/Karachi' },
  { name: 'Islamabad', lat: 33.6844, lon: 73.0479, tz: 'Asia/Karachi' },
  { name: 'Dhaka', lat: 23.8103, lon: 90.4125, tz: 'Asia/Dhaka' },
  { name: 'Delhi', lat: 28.6139, lon: 77.209, tz: 'Asia/Kolkata' },
  { name: 'Mumbai', lat: 19.076, lon: 72.8777, tz: 'Asia/Kolkata' },
  { name: 'Jakarta', lat: -6.2088, lon: 106.8456, tz: 'Asia/Jakarta' },
  { name: 'Singapore', lat: 1.3521, lon: 103.8198, tz: 'Asia/Singapore' },
  { name: 'Istanbul', lat: 41.0082, lon: 28.9784, tz: 'Europe/Istanbul' },
  { name: 'Cairo', lat: 30.0444, lon: 31.2357, tz: 'Africa/Cairo' },
  { name: 'Amman', lat: 31.9539, lon: 35.9106, tz: 'Asia/Amman' },
  { name: 'Baghdad', lat: 33.3152, lon: 44.3661, tz: 'Asia/Baghdad' },
  { name: 'Tehran', lat: 35.6892, lon: 51.389, tz: 'Asia/Tehran' },
  { name: 'Kabul', lat: 34.5553, lon: 69.2075, tz: 'Asia/Kabul' },
  { name: 'Tashkent', lat: 41.2995, lon: 69.2401, tz: 'Asia/Tashkent' },
  { name: 'Casablanca', lat: 33.5731, lon: -7.5898, tz: 'Africa/Casablanca' },
  { name: 'Lagos', lat: 6.5244, lon: 3.3792, tz: 'Africa/Lagos' },
  { name: 'Cape Town', lat: -33.9249, lon: 18.4241, tz: 'Africa/Johannesburg' },
  { name: 'London', lat: 51.5074, lon: -0.1278, tz: 'Europe/London' },
  { name: 'Paris', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris' },
  { name: 'Berlin', lat: 52.52, lon: 13.405, tz: 'Europe/Berlin' },
  { name: 'New York', lat: 40.7128, lon: -74.006, tz: 'America/New_York' },
  { name: 'Toronto', lat: 43.6532, lon: -79.3832, tz: 'America/Toronto' },
  { name: 'Sydney', lat: -33.8688, lon: 151.2093, tz: 'Australia/Sydney' },
];
export function read<T>(key: string, fallback: T): T { return get<T>(key, fallback); }
export function write<T>(key: string, value: T) { set(key, value); window.dispatchEvent(new CustomEvent('nuqta:worship', { detail: key })); }
export function useSaved<T>(key: string, fallback: T): [T, (value: T) => void] {
  const [value, update] = useState(() => read(key, fallback));
  useEffect(() => {
    const refresh = () => update(read(key, fallback));
    window.addEventListener('nuqta:worship', refresh);
    window.addEventListener('storage', refresh);
    return () => { window.removeEventListener('nuqta:worship', refresh); window.removeEventListener('storage', refresh); };
  }, [key]);
  return [value, next => { write(key, next); update(next); }];
}
export function dateKey(date = new Date()) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
export function shiftDay(date: Date, days: number) { const copy = new Date(date); copy.setDate(copy.getDate() + days); return copy; }
export function useNow() {
  const [now, update] = useState(new Date());
  useEffect(() => { const timer = window.setInterval(() => update(new Date()), 1000); return () => clearInterval(timer); }, []);
  return now;
}
export function clock(date: Date, location?: Location | null) {
  return Number.isFinite(date.getTime()) ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', ...(location?.tz ? { timeZone: location.tz } : {}) }) : 'Unavailable';
}
export const defaultMethod: Method = { fajr: 18, isha: 18 };
export function timesFor(location: Location, date = new Date(), method = read('prayer:method', defaultMethod)) { return prayerTimes(location.lat, location.lon, date, { ...method, asr: 2 }); }
export function haptic(ms = 12) { navigator.vibrate?.(ms); }
export function bearingTo(a: Location, lat: number, lon: number) {
  const r = Math.PI / 180, delta = (lon - a.lon) * r;
  return (Math.atan2(Math.sin(delta) * Math.cos(lat * r), Math.cos(a.lat * r) * Math.sin(lat * r) - Math.sin(a.lat * r) * Math.cos(lat * r) * Math.cos(delta)) / r + 360) % 360;
}
export function LocationPicker({ location, onChange }: { location: Location | null; onChange: (loc: Location) => void }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  function locate() {
    if (!navigator.geolocation) { setError('Location is unavailable in this browser. Choose a city below.'); return; }
    setBusy(true); setError('');
    navigator.geolocation.getCurrentPosition(position => {
      setBusy(false);
      onChange({ lat: position.coords.latitude, lon: position.coords.longitude, name: 'Current location', tz: Intl.DateTimeFormat().resolvedOptions().timeZone });
    }, err => { setBusy(false); setError(err.code === 1 ? 'Location permission was declined. You can still choose a city.' : 'Could not find your position. Choose a city or try again outdoors.'); }, { timeout: 12000, maximumAge: 300000 });
  }
  return <div class="w-location">
    <div class="w-row"><div><span class="w-eyebrow">Your horizon</span><strong>{location?.name || 'Choose your location'}</strong></div><Icon name="compass" size={25} /></div>
    <div class="w-location-controls"><Button variant="ghost" onClick={locate} disabled={busy}>{busy ? 'Finding location…' : 'Use my location'}</Button>
      <label class="w-field"><span class="w-sr">Choose a city</span><select aria-label="Choose a city" value={cities.find(c => c.name === location?.name)?.name || ''} onChange={e => { const city = cities.find(c => c.name === e.currentTarget.value); if (city) { onChange(city); setError(''); } }}><option value="" disabled>Or choose a city</option>{cities.map(city => <option key={city.name} value={city.name}>{city.name}</option>)}</select></label></div>
    {error && <p role="status" class="w-note">{error}</p>}
  </div>;
}
export function Counter({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return <div class="w-counter"><div><span class="w-eyebrow">{label}</span><strong class="w-numeral">{value}</strong></div><div class="w-stepper"><button aria-label={`Decrease ${label}`} disabled={value <= 0} onClick={() => onChange(Math.max(0, value - 1))}>−</button><button aria-label={`Increase ${label}`} onClick={() => onChange(value + 1)}>+</button></div></div>;
}
export function PrivateNote() { return <p class="w-private"><Icon name="lock" size={14} /> Only on this device. No ranking or sharing.</p>; }
export const fastingSource = 'https://seekersguidance.org/answers/general-counsel/the-complete-guide-to-fasting/';
export const sunnahSource = 'https://seekersguidance.org/answers/hanafi-fiqh/should-i-fast-on-the-white-days-or-mondays-and-thursdays/';
