import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { performance } from 'node:perf_hooks';
import { pattern, fsrsNew, fsrsNext, retrievability, qibla, prayerTimes, distanceKm, hijri, hash, initCore } from '../app/src/core/index.ts';

const day = 86400000;
assert.equal(hash('hello'), 0x4f9f2cab);
assert.ok(Math.abs(qibla(3.139, 101.6869) - 292.5) < .1);
assert.equal(distanceKm([3, 101], [3, 101]), 0);
assert.ok(Math.abs(distanceKm([0, 0], [0, 1]) - 111.195) < .01);
assert.equal(hijri(new Date(2026, 2, 20)).y, 1447);
let card = fsrsNew(), now = 20000, previous = 0;
for (let i = 0; i < 8; i++) {
  card = fsrsNext(card, 3, now);
  const interval = card.due - now;
  assert.ok(interval > previous, `Good interval ${interval} > ${previous}`);
  assert.ok(Math.abs(retrievability(card, now + card.s) - .9) < 1e-12);
  previous = interval; now = card.due;
}
const failed = fsrsNext(card, 1, now);
assert.ok(failed.s < card.s && failed.lapses === card.lapses + 1);
assert.ok(failed.due - now < 1 / 24);
const sameDay = fsrsNext(card, 3, card.last + .01);
assert.ok(sameDay.s >= card.s);
console.log('FSRS-6: expanding Good intervals, retention curve, lapse, and same-day review pass.');

const reference = vm.createContext({});
vm.runInContext(readFileSync(new URL('./reference/PrayTimes.cjs', import.meta.url), 'utf8'), reference);
const calculator = reference.prayTimes;
calculator.setMethod('Karachi');
calculator.adjust({ asr: 'Hanafi', highLats: 'AngleBased' });
for (const [city, lat, lon, timezone] of [['Kuala Lumpur', 3.139, 101.6869, 8], ['London', 51.5074, -.1278, 0]]) {
  const actual = prayerTimes(lat, lon, new Date(2026, 2, 15));
  const ref = calculator.getTimes([2026, 3, 15], [lat, lon], 0, 0, 'Float');
  let max = 0;
  for (const [name, value] of Object.entries(actual)) {
    const utcHours = ((value.getTime() - Date.UTC(2026, 2, 15)) / 3600000 + 24) % 24;
    const error = Math.abs(utcHours - ref[name]);
    const minutes = Math.min(error, 24 - error) * 60;
    max = Math.max(max, minutes);
    assert.ok(minutes < 2, `${city} ${name}: ${minutes.toFixed(3)} min reference difference`);
  }
  console.log(`${city}: all six times within ${max.toFixed(3)} min of PrayTimes 2.3, 2026-03-15, Karachi/Hanafi.`);
  try {
    const response = await fetch(`https://api.aladhan.com/v1/timings/15-03-2026?latitude=${lat}&longitude=${lon}&method=1&school=1`, { signal: AbortSignal.timeout(2500) });
    const { data } = await response.json();
    for (const [name, value] of Object.entries(actual)) {
      const text = data.timings[name[0].toUpperCase() + name.slice(1)];
      const [hh, mm] = text.split(':').map(Number);
      const expected = Date.UTC(2026, 2, 15, hh - timezone, mm);
      const error = Math.abs(value.getTime() - expected) / 60000;
      assert.ok(error < 2, `${city} ${name} Aladhan discrepancy: ${error} min`);
    }
    console.log(`${city}: live Aladhan reference passed.`);
  } catch (error) {
    if (error instanceof assert.AssertionError) throw error;
    console.log(`${city}: Aladhan unavailable (${error.name}); independent bundled reference passed.`);
  }
}
for (const lat of [-89, -70, 70, 89]) for (const month of [0, 5]) {
  const times = Object.values(prayerTimes(lat, 20, new Date(2026, month, 15))).map(d => d.getTime());
  assert.ok(times.every(Number.isFinite));
  assert.ok(times.every((t, i) => i === 0 || t >= times[i - 1]), `Prayer ordering at latitude ${lat}`);
}

const baseline = [];
for (let tiling = 0; tiling < 5; tiling++) {
  const result = pattern(12345, 400, 200, { tiling });
  assert.deepEqual(result, pattern(12345, 400, 200, { tiling }));
  assert.equal(result.paths.length, 3);
  assert.ok(result.paths.every(p => p.length > 50 && !/NaN|Infinity/.test(p)));
  assert.ok(result.paths[2].endsWith('Z'));
  baseline.push(result);
  for (let i = 0; i < 10; i++) pattern(1000 + i, 400, 200, { tiling });
  const start = performance.now();
  for (let i = 0; i < 40; i++) pattern(9000 + i, 400, 200, { tiling });
  const elapsed = (performance.now() - start) / 40;
  console.log(`Tiling ${tiling}: TypeScript ${elapsed.toFixed(2)} ms per uncached 400×200 pattern.`);
  assert.ok(elapsed < 3, `Tiling ${tiling} exceeds 3 ms (${elapsed})`);
}

const wasm = readFileSync(new URL('../app/public/core.wasm', import.meta.url));
const { instance: { exports: e } } = await WebAssembly.instantiate(wasm, {});
const result = () => JSON.parse(new TextDecoder().decode(new Uint8Array(e.memory.buffer, e.result_ptr(), e.result_len())));
const numbers = s => (s.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
for (let tiling = 0; tiling < 5; tiling++) {
  e.pattern(12345, 400, 200, tiling, -1, -1);
  const generated = result(), ts = baseline[tiling];
  assert.equal(generated.tiling, ts.tiling);
  assert.equal(generated.angle, ts.angle);
  for (let layer = 0; layer < 3; layer++) {
    assert.equal(generated.paths[layer].replace(/-?\d+(?:\.\d+)?/g, ''), ts.paths[layer].replace(/-?\d+(?:\.\d+)?/g, ''));
    const a = numbers(generated.paths[layer]), b = numbers(ts.paths[layer]);
    assert.equal(a.length, b.length);
    assert.ok(a.every((n, i) => Math.abs(n - b[i]) <= .011), `TS/wasm coordinate parity, tiling ${tiling}`);
  }
}
card = fsrsNew(); now = 20000;
for (const rating of [3, 3, 4, 2, 1, 3, 4, 3]) {
  e.fsrs_next(card.d, card.s, card.last, card.reps, card.lapses, rating, now);
  card = fsrsNext(card, rating, now);
  const rust = result();
  for (const k of Object.keys(card)) assert.ok(Math.abs(card[k] - rust[k]) < 1e-8, `TS/wasm FSRS ${k}`);
  assert.ok(Math.abs(e.retrievability(card.s, card.last, now + 1) - retrievability(card, now + 1)) < 1e-12);
  now = card.due;
}
const originalFetch = globalThis.fetch;
globalThis.fetch = async () => new Response(wasm, { status: 200 });
await initCore();
assert.deepEqual(pattern(12345, 400, 200, { tiling: 1 }), baseline[1]);
globalThis.fetch = originalFetch;
console.log(`WebAssembly: ${wasm.length.toLocaleString()} bytes; pattern, FSRS, and initCore switch parity pass.`);
console.log('All core checks passed.');
