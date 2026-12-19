import { useEffect, useState } from 'preact/hooks';
import { distanceKm, hash, qibla } from '../../core';
import { Button, Icon, Screen } from '../../ui';
import { bearingTo, dateKey, LocationPicker, read, useSaved, write } from '../prayer/shared';
import type { Location } from '../prayer/shared';

type Mosque = { id: string; name: string; lat: number; lon: number; address?: string };
type Cache = { at: number; radius: number; places: Mosque[] };
type Element = { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> };
function cacheKey(location: Location) { return `mosques:${location.lat.toFixed(3)}:${location.lon.toFixed(3)}`; }
function parseElements(value: unknown): Mosque[] {
  if (!value || typeof value !== 'object' || !('elements' in value) || !Array.isArray(value.elements)) throw new Error('The map service returned an unreadable response.');
  const places: Mosque[] = [];
  for (const element of value.elements as Element[]) {
    const lat = element.lat ?? element.center?.lat, lon = element.lon ?? element.center?.lon;
    if (typeof lat !== 'number' || typeof lon !== 'number' || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const tags = element.tags || {};
    places.push({ id: `${element.type}/${element.id}`, name: tags['name:en'] || tags.name || (tags['addr:street'] ? `Mosque · ${tags['addr:street']}` : 'Mosque'), lat, lon, address: [tags['addr:street'], tags['addr:city']].filter(Boolean).join(', ') });
  }
  return places.filter((place, index) => !places.slice(0, index).some(other => distanceKm([place.lat, place.lon], [other.lat, other.lon]) < .03 && place.name === other.name));
}
const endpoints = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
async function query(location: Location, radius: number, signal: AbortSignal, onAttempt: (message: string) => void) {
  const body = new URLSearchParams({ data: `[out:json][timeout:6];nwr["amenity"="place_of_worship"]["religion"="muslim"](around:${radius * 1000},${location.lat},${location.lon});out center tags;` });
  for (const [index, endpoint] of endpoints.entries()) {
    if (signal.aborted) throw new Error('Search cancelled.');
    const controller = new AbortController();
    const cancel = () => controller.abort();
    signal.addEventListener('abort', cancel, { once: true });
    const timeout = window.setTimeout(cancel, 6000);
    onAttempt(`Searching within ${radius} km · attempt ${index + 1} of ${endpoints.length} · ${new URL(endpoint).hostname}`);
    try {
      const response = await fetch(endpoint, { method: 'POST', body, signal: controller.signal });
      if (!response.ok) throw new Error(`Map service returned ${response.status}.`);
      return parseElements(await response.json());
    } catch {
      if (signal.aborted) throw new Error('Search cancelled.');
    } finally {
      clearTimeout(timeout);
      signal.removeEventListener('abort', cancel);
    }
  }
  throw new Error('The three map services could not complete your search. Check your connection and retry.');
}
function Radar({ location, mosques, radius }: { location: Location; mosques: (Mosque & { distance: number; bearing: number })[]; radius: number }) {
  const bearing = qibla(location.lat, location.lon);
  return <svg class="w-dial" viewBox="0 0 360 360" role="img" aria-label={`Mosque radar within ${radius} kilometres, north at top. Gold line shows qibla.`}>
    <defs><radialGradient id="mosque-radar"><stop offset="0" stop-color="var(--turq)" stop-opacity=".14" /><stop offset="1" stop-color="var(--turq)" stop-opacity=".02" /></radialGradient></defs>
    <circle cx="180" cy="180" r="148" fill="url(#mosque-radar)" stroke="var(--gold)" stroke-opacity=".6" />
    {[49.33, 98.67, 148].map((r, i) => <g key={r}><circle cx="180" cy="180" r={r} fill="none" stroke="var(--line)" /><text x="185" y={180 - r + 13} fill="var(--muted)" font-size="9">{(radius * (i + 1) / 3).toFixed(1)} km</text></g>)}
    {Array.from({ length: 16 }, (_, i) => <line key={i} x1="180" y1="32" x2="180" y2="328" transform={`rotate(${i * 22.5} 180 180)`} stroke="var(--line)" stroke-opacity=".5" />)}
    <g transform={`rotate(${bearing} 180 180)`}><path d="M180 180V32" stroke="var(--gold)" stroke-width="2" stroke-dasharray="5 4" /><path d="M180 27 174 40H186Z" fill="var(--gold)" /></g>
    {mosques.map((place, i) => { const a = (place.bearing - 90) * Math.PI / 180, r = Math.max(12, Math.min(148, place.distance / radius * 148)), x = 180 + Math.cos(a) * r, y = 180 + Math.sin(a) * r; return <g key={place.id}><title>{`${i + 1}. ${place.name}, ${place.distance.toFixed(2)} km`}</title><circle cx={x} cy={y} r="7" fill="var(--lapis)" stroke="var(--surface)" stroke-width="2" />{i < 9 && <text x={x} y={y + 3} font-size="8" text-anchor="middle" fill="#fff">{i + 1}</text>}</g>; })}
    <circle cx="180" cy="180" r="6" fill="var(--turq)" stroke="var(--surface)" stroke-width="2" />
    <text x="180" y="17" fill="var(--text)" text-anchor="middle" font-size="13">N</text><text x="345" y="184" fill="var(--muted)" text-anchor="middle" font-size="11">E</text><text x="180" y="348" fill="var(--muted)" text-anchor="middle" font-size="11">S</text><text x="15" y="184" fill="var(--muted)" text-anchor="middle" font-size="11">W</text>
  </svg>;
}
export default function Mosques() {
  const [location, setLocation] = useSaved<Location | null>('location', null);
  const key = location ? cacheKey(location) : '';
  const [result, setResult] = useState(() => ({ key, cache: key ? read<Cache | null>(key, null) : null }));
  const cache = result.key === key ? result.cache : null;
  const [busy, setBusy] = useState(false), [status, setStatus] = useState(''), [refresh, setRefresh] = useState(0);
  const [failed, setFailed] = useState(false), [fromCache, setFromCache] = useState(!!cache);
  useEffect(() => {
    setBusy(false); setFailed(false); setStatus('');
    if (!location) { setResult({ key: '', cache: null }); return; }
    const saved = read<Cache | null>(key, null);
    setResult({ key, cache: saved }); setFromCache(!!saved);
    if (!navigator.onLine) { setFailed(true); setStatus(saved ? 'You’re offline. Showing saved places.' : 'You’re offline. Connect once to find nearby mosques; results will be saved on this device.'); return; }
    const controller = new AbortController();
    let cancelled = false;
    setBusy(true);
    (async () => {
      try {
        let radius = 5;
        const report = (message: string) => { if (!cancelled) setStatus(message); };
        let places = await query(location, radius, controller.signal, report);
        if (!places.length) { radius = 15; places = await query(location, radius, controller.signal, report); }
        if (cancelled) return;
        const next = { places, radius, at: Date.now() };
        setResult({ key, cache: next }); setFromCache(false);
        let storageNote = '';
        try { write(key, next); } catch { storageNote = ' Device storage is full; these results could not be saved.'; }
        setStatus((places.length ? `Found ${places.length} mapped ${places.length === 1 ? 'mosque' : 'mosques'} within ${radius} km.` : 'No mosques are mapped within 15 km. Try a nearby city or ask your local community.') + storageNote);
      } catch (error) {
        if (!cancelled) { setFailed(true); setStatus(`${error instanceof Error ? error.message : 'Could not reach the map service.'}${saved ? ' Showing your saved results.' : ''}`); }
      } finally { if (!cancelled) setBusy(false); }
    })();
    return () => { cancelled = true; controller.abort(); };
  }, [location?.lat, location?.lon, refresh]);
  const mosques = location && cache ? cache.places.map(place => ({ ...place, distance: distanceKm([location.lat, location.lon], [place.lat, place.lon]), bearing: bearingTo(location, place.lat, place.lon) })).sort((a, b) => a.distance - b.distance) : [];
  return <Screen title="Nearby mosques" seed={hash(`mosques:${dateKey()}:${location?.name || ''}`)}><div class="worship"><div class="w-grid"><div class="w-stack"><section class="w-card"><LocationPicker location={location} onChange={setLocation} /></section><section class="w-card w-stack"><div class="w-row"><div><span class="w-eyebrow">Your neighbourhood</span><h2>A place to gather</h2></div><Icon name="minaret" size={30} /></div>{location ? <Radar location={location} mosques={mosques} radius={cache?.radius || 5} /> : <p class="w-note">Use your location or choose a city to find nearby mosques.</p>}<p class="w-note w-centre">Turquoise: you · lapis: mosques · gold: qibla</p><p class="w-note">Distances are straight-line estimates. Walking times use 80 metres per minute and do not account for roads, access or opening hours.</p></section></div><section class="w-card w-stack"><div class="w-row"><h3>Nearby places</h3><Button variant="ghost" disabled={!location || busy} onClick={() => setRefresh(n => n + 1)}>{busy ? 'Searching…' : failed ? 'Retry' : 'Refresh'}</Button></div>{cache && fromCache && <p class="w-note">From your last search{busy ? ' · refreshing nearby places' : ''}.</p>}{status && <p role="status" aria-live="polite" class="w-status">{status}</p>}<ol class="w-list">{mosques.map((place, i) => <li key={place.id} class="w-mosque"><div class="w-row"><h3>{i + 1}. {place.name}</h3><svg width="28" height="28" viewBox="0 0 28 28" role="img" aria-label={`${Math.round(place.bearing)} degrees from north`} style={{ flexShrink: 0, color: 'var(--gold)' }}><path d="M14 3 7 14l7-3 7 3Z M14 11v14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" transform={`rotate(${place.bearing} 14 14)`} /></svg></div><p class="w-note">{place.distance < 1 ? `${Math.round(place.distance * 1000)} m` : `${place.distance.toFixed(1)} km`} · about {Math.max(1, Math.ceil(place.distance * 1000 / 80))} min walking</p>{place.address && <p class="w-note">{place.address}</p>}<div class="w-row"><a class="w-map-link" href={`geo:${place.lat},${place.lon}?q=${place.lat},${place.lon}(${encodeURIComponent(place.name)})`}>Open in maps <span aria-hidden="true">↗</span></a><a class="w-source" href={`https://www.openstreetmap.org/?mlat=${place.lat}&mlon=${place.lon}#map=17/${place.lat}/${place.lon}`} target="_blank" rel="noreferrer">Web map</a></div></li>)}</ol>{cache && <p class="w-note">Saved {new Date(cache.at).toLocaleString()}. Map details may be incomplete.</p>}<a class="w-source" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">Map data © OpenStreetMap contributors · ODbL</a></section></div></div></Screen>;
}
