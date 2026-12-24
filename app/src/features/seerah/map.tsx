export type ChapterPlace = { id: string; title: string; lat?: number; lon?: number; place?: string; year?: string | number; done: boolean; unlocked: boolean };

// Most chapters happen within a day's walk of Makkah, so a true-to-scale map stacks
// them on one dot. Each place keeps its real direction but is spread out to be legible.
const spots: Record<string, [number, number, ('start' | 'end')?]> = {
  Uhud: [246, 46], Quba: [222, 108], Badr: [150, 178], Hira: [262, 250], Makkah: [200, 300, 'end'],
  Hudaybiyah: [132, 352], Aqabah: [284, 304], Arafat: [294, 362], 'Ta’if': [322, 422], Abyssinia: [44, 440],
};
const star = 'M0-13 4-9 9-9 9-4 13 0 9 4 9 9 4 9 0 13-4 9-9 9-9 4-13 0-9-4-9-9-4-9Z';
const spotOf = (c: ChapterPlace): [number, number, ('start' | 'end')?] | undefined => {
  const key = Object.keys(spots).find(k => c.place?.startsWith(k));
  if (key) return spots[key];
  if (!Number.isFinite(c.lat) || !Number.isFinite(c.lon)) return;
  return [Math.min(370, Math.max(30, 130 + (c.lon! - 38.5) * 70)), Math.min(450, Math.max(30, 300 - (c.lat! - 21.4) * 65))];
};

export default function JourneyMap({ chapters, onOpen }: { chapters: ChapterPlace[]; onOpen: (id: string) => void }) {
  const stops = chapters.map((c, i) => ({ ...c, n: i + 1, at: spotOf(c) })).filter(c => c.at);
  const line = (list: typeof stops) => list.map(c => `${c.at![0]},${c.at![1]}`).join(' ');
  const places = new Map<string, typeof stops>();
  for (const stop of stops) { const key = line([stop]); places.set(key, [...(places.get(key) || []), stop]); }
  return <figure class="nq-journey-map"><svg viewBox="0 0 400 480" role="group" aria-label="Schematic map of chapter places in the Hijaz. A gold route marks completed chapters.">
    <path class="nq-map-sea" d="M0 0H46L58 70 84 128 98 190 92 262 104 330 128 392 176 480H112L62 392 0 326Z" />
    <path class="nq-map-coast" d="M46 0 58 70 84 128 98 190 92 262 104 330 128 392 176 480M112 480 62 392 0 326" />
    <text class="nq-map-region" transform="rotate(80 40 170)" x="0" y="176">Red Sea</text>
    <text class="nq-map-region" x="292" y="196">Hijaz</text>
    <polyline class="nq-map-route" points={line(stops)} />
    <polyline class="nq-map-route is-done" points={line(stops.filter(c => c.done))} />
    {[...places.values()].map(here => {
      const [x, y, anchor = 'start'] = here[0].at!;
      const target = here.find(c => c.unlocked && !c.done) || [...here].reverse().find(c => c.unlocked);
      const done = here.every(c => c.done), name = (here[0].place || '').split(/,| and /).pop()!.trim();
      const label = here[0].place?.startsWith('Quba') ? name : (here[0].place || '').split(',')[0];
      const open = () => target && onOpen(target.id);
      return <g key={here[0].id} class={`nq-map-place ${done ? 'is-done' : target ? 'is-open' : ''}`} role="button" tabIndex={target ? 0 : -1} aria-disabled={!target} aria-label={`${label}, ${here.map(c => `chapter ${c.n}: ${c.title}`).join('; ')}${done ? ', complete' : target ? ', available' : ', locked'}`} onClick={open} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } }}>
        <circle cx={x} cy={y} r="27" fill="transparent" />
        <path d={star} transform={`translate(${x} ${y})`} />
        <text x={anchor === 'end' ? x - 20 : x + 20} y={y + 6} text-anchor={anchor}>{label}<tspan dx="7">{here.map(c => c.n).join(', ')}</tspan></text>
      </g>;
    })}
  </svg><figcaption>Schematic, not to scale. Numbers are chapters.</figcaption></figure>;
}
