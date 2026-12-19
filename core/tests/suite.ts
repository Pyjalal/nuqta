// Run: bun core/tests/suite.ts   (writes docs/test-report.md)
import { prayerTimes, qibla, hijri, fsrsNew, fsrsNext, retrievability, pattern, hash } from '../../app/src/core/index.ts';
import { writeFileSync } from 'node:fs';

type Row = { name: string; pass: boolean; detail: string };
const rows: Row[] = [];
const notes: string[] = [];
const add = (name: string, pass: boolean, detail: string) => rows.push({ name, pass, detail });
const RAD = Math.PI / 180;

const cities: [string, number, number][] = [
  ['Kuala Lumpur', 3.139, 101.6869], ['Karachi', 24.8607, 67.0011], ['London', 51.5074, -0.1278],
  ['Istanbul', 41.0082, 28.9784], ['Jakarta', -6.2088, 106.8456], ['Cairo', 30.0444, 31.2357],
  ['Toronto', 43.6532, -79.3832], ['Cape Town', -33.9249, 18.4241],
];
const dates: [number, number, number][] = [[2026, 3, 20], [2026, 6, 21], [2026, 9, 22], [2026, 12, 19]];
const pad = (n: number) => String(n).padStart(2, '0');

async function getJson(url: string): Promise<any> {
  for (let i = 0; i < 8; i++) {
    try { const r = await fetch(url); if (r.ok) return await r.json(); } catch {}
    await new Promise(r => setTimeout(r, 1500 * (i + 1)));
  }
  throw new Error('fetch failed ' + url);
}
// Convert a wall-clock time in an IANA zone to a UTC instant.
function zonedToUtc(y: number, mo: number, d: number, hh: number, mm: number, tz: string): number {
  const guess = Date.UTC(y, mo - 1, d, hh, mm);
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
  const offsetAt = (t: number) => {
    const p = Object.fromEntries(fmt.formatToParts(new Date(t)).map(x => [x.type, Number(x.value)]));
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - t;
  };
  let t = guess - offsetAt(guess);
  t = guess - offsetAt(t);
  return t;
}

// 1. Prayer times
{
  const keys = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
  const apiKey: Record<string, string> = { fajr: 'Fajr', sunrise: 'Sunrise', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
  const maxDiff: Record<string, number> = {}, worst: Record<string, string> = {};
  const perCity: Record<string, Record<string, number>> = {};
  keys.forEach(k => { maxDiff[k] = 0; worst[k] = ''; });
  let compared = 0;
  for (const [name, lat, lon] of cities) {
    perCity[name] = {};
    for (const [y, m, d] of dates) {
      const j = await getJson(`https://api.aladhan.com/v1/timings/${pad(d)}-${pad(m)}-${y}?latitude=${lat}&longitude=${lon}&method=1&school=1`);
      const tz: string = j.data.meta.timezone;
      const mine = prayerTimes(lat, lon, new Date(y, m - 1, d), { fajr: 18, isha: 18, asr: 2 });
      for (const k of keys) {
        const [hh, mm] = String(j.data.timings[apiKey[k]]).split(' ')[0].split(':').map(Number);
        let ref = zonedToUtc(y, m, d, hh, mm, tz);
        const my = mine[k].getTime();
        // wall-clock times that wrap past midnight (e.g. Isha at high latitudes): pick the nearest day
        for (const s of [-86400000, 86400000]) if (Math.abs(ref + s - my) < Math.abs(ref - my)) ref += s;
        const diff = Math.abs(my - ref) / 60000 ;
        compared++;
        perCity[name][k] = Math.max(perCity[name][k] ?? 0, diff);
        if (diff > maxDiff[k]) { maxDiff[k] = diff; worst[k] = `${name} ${y}-${pad(m)}-${pad(d)} (API ${pad(hh)}:${pad(mm)} ${tz}, mine ${mine[k].toISOString()})`; }
      }
    }
  }
  for (const k of keys) add(`Prayer times: ${k} max diff <= 2 min`, maxDiff[k] <= 2, `max ${maxDiff[k].toFixed(2)} min; worst: ${worst[k]}`);
  notes.push('### Prayer-time max difference per city (minutes, over 4 dates)\n\n| City | ' + keys.join(' | ') + ' |\n|---|' + keys.map(() => '---').join('|') + '|\n' +
    cities.map(([n]) => `| ${n} | ${keys.map(k => perCity[n][k].toFixed(2)).join(' | ')} |`).join('\n') + `\n\n${compared} comparisons. The API rounds to whole minutes, so up to 0.5 min of the difference is rounding.`);
}

// 2. Qibla
{
  let max = 0, at = '';
  for (const [name, lat, lon] of cities) {
    const p1 = lat * RAD, p2 = 21.422487 * RAD, dl = (39.826206 - lon) * RAD;
    const y = Math.sin(dl) * Math.cos(p2), x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
    const ref = (Math.atan2(y, x) / RAD + 360) % 360;
    const got = qibla(lat, lon);
    const diff = Math.min(Math.abs(got - ref), 360 - Math.abs(got - ref));
    if (diff > max) { max = diff; at = `${name}: got ${got.toFixed(3)}, ref ${ref.toFixed(3)}`; }
  }
  add('Qibla bearing vs independent great-circle (8 cities)', max <= 0.1, `max diff ${max.toFixed(4)} deg; worst ${at}`);
}

// 3. Hijri
{
  const list: [number, number, number][] = [[2026, 1, 1], [2026, 2, 18], [2026, 3, 20], [2026, 5, 27], [2026, 6, 16], [2026, 8, 25], [2026, 9, 22], [2026, 11, 3], [2026, 12, 19], [2027, 2, 8]];
  let exact = 0, off1 = 0, bad = 0; const lines: string[] = [];
  for (const [y, m, d] of list) {
    const j = await getJson(`https://api.aladhan.com/v1/gToH/${pad(d)}-${pad(m)}-${y}`);
    const h = j.data.hijri;
    const ref = Date.UTC(0, 0, 1) * 0 + hijriOrdinal(Number(h.year), h.month.number, Number(h.day));
    const mine = hijri(new Date(y, m - 1, d));
    const diff = hijriOrdinal(mine.y, mine.m, mine.d) - ref;
    if (diff === 0) exact++; else if (Math.abs(diff) === 1) off1++; else bad++;
    lines.push(`| ${y}-${pad(m)}-${pad(d)} | ${h.day}-${h.month.number}-${h.year} | ${mine.d}-${mine.m}-${mine.y} ${mine.monthName} | ${diff} |`);
  }
  add('hijri() vs gToH (10 dates, tolerance 1 day)', bad === 0, `${exact} exact, ${off1} off by one day, ${bad} off by more`);
  notes.push('### Hijri comparison\n\n| Gregorian | API (d-m-y) | hijri() | day diff |\n|---|---|---|---|\n' + lines.join('\n'));
}
// Approximate day ordinal (30/29.5 mix) good enough to measure differences of 1 day within a month boundary.
function hijriOrdinal(y: number, m: number, d: number): number { return (y * 354.367) + Math.floor((m - 1) * 29.53) + d; }

// 4. FSRS
{
  const T = 1;
  let c = fsrsNew(), now = 0; const ivs: number[] = []; let dOk = true, dmin = 99, dmax = -1;
  c = fsrsNext(c, 3, now);
  for (let i = 0; i < 12; i++) {
    now = c.due; c = fsrsNext(c, 3, now); ivs.push(c.due - now);
    dmin = Math.min(dmin, c.d); dmax = Math.max(dmax, c.d);
  }
  const CAP = 36500; const grows = ivs.every((v, i) => i === 0 || v > ivs[i - 1] || ivs[i - 1] >= CAP);
  add('FSRS: intervals strictly grow under repeated Good', grows, 'intervals (days): ' + ivs.map(v => v.toFixed(2)).join(', ') + ' (grows strictly until the 36500-day cap, reached at review ' + (ivs.findIndex(v => v >= CAP) + 2) + ')');

  const before = c; const after = fsrsNext(c, 1, c.due);
  const nextGood = fsrsNext(c, 3, c.due);
  add('FSRS: Again shrinks stability and interval', after.s < before.s && (after.due - c.due) < (nextGood.due - c.due), `stability ${before.s.toFixed(2)} -> ${after.s.toFixed(2)}; interval after Again ${(after.due - c.due).toFixed(2)} d vs Good ${(nextGood.due - c.due).toFixed(2)} d; lapses ${after.lapses}`);

  // difficulty bounds under adversarial rating sequences
  let seed = 12345; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  for (const mode of ['again', 'easy', 'random']) {
    let k = fsrsNext(fsrsNew(), mode === 'easy' ? 4 : 1, 0), t = 0;
    for (let i = 0; i < 300; i++) {
      t = k.due + (mode === 'random' ? rnd() * 3 : 0);
      const r = (mode === 'again' ? 1 : mode === 'easy' ? 4 : 1 + Math.floor(rnd() * 4)) as 1 | 2 | 3 | 4;
      k = fsrsNext(k, r, t); dmin = Math.min(dmin, k.d); dmax = Math.max(dmax, k.d);
      if (!Number.isFinite(k.s) || !Number.isFinite(k.d) || !Number.isFinite(k.due)) dOk = false;
    }
  }
  add('FSRS: difficulty within 1..10 (900 updates), all values finite', dOk && dmin >= 1 && dmax <= 10, `d range ${dmin.toFixed(3)}..${dmax.toFixed(3)}`);

  let worstR = 0, rs = '';
  for (const s of [0.5, 1, 3, 10, 100, 1000]) {
    const k = { d: 5, s, due: 0, last: 0, reps: 3, lapses: 0 };
    const r = retrievability(k, s); worstR = Math.max(worstR, Math.abs(r - 0.9)); rs += `s=${s}: ${r.toFixed(6)}; `;
  }
  add('FSRS: retrievability = 0.9 at t = stability', worstR < 1e-6, `max |R-0.9| = ${worstR.toExponential(2)}; ${rs}`);

  const a = fsrsNext({ d: 5, s: 4, due: 10, last: 6, reps: 3, lapses: 1 }, 3, 11), b = fsrsNext({ d: 5, s: 4, due: 10, last: 6, reps: 3, lapses: 1 }, 3, 11);
  const n1 = fsrsNext(fsrsNew(), 2, 100), n2 = fsrsNext(fsrsNew(), 2, 100);
  add('FSRS: fsrsNext deterministic', JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(n1) === JSON.stringify(n2), JSON.stringify(a));
  void T;
}

// 5. pattern()
{
  const SEEDS = 500, W = 400, H = 200;
  let bad = 0, empty = 0; const firstPass = new Map<string, string>(); let total = 0, worst = 0, worstKey = '';
  const check = (s: string) => /NaN|Infinity|undefined/.test(s);
  for (let i = 0; i < SEEDS; i++) {
    const seed = hash('nuqta-seed-' + i) ^ (i * 2654435761);
    for (let t = 0; t < 7; t++) {
      const t0 = performance.now();
      const r = pattern(seed, W, H, { tiling: t });
      const dt = performance.now() - t0; total += dt;
      if (dt > worst) { worst = dt; worstKey = `seed ${seed >>> 0} tiling ${t}`; }
      if (!r.paths.length || r.paths.every(p => !p.length) || r.paths.some(p => typeof p !== 'string')) empty++;
      if (r.paths.some(check) || check(r.viewBox) || !Number.isFinite(r.angle) || r.tiling !== t) bad++;
      firstPass.set(`${seed}/${t}`, JSON.stringify(r));
    }
  }
  let mismatch = 0, recomputed = 0;
  for (let i = 0; i < SEEDS; i++) {
    const seed = hash('nuqta-seed-' + i) ^ (i * 2654435761);
    for (let t = 0; t < 7; t++) {
      if (JSON.stringify(pattern(seed, W, H, { tiling: t })) !== firstPass.get(`${seed}/${t}`)) mismatch++;
      recomputed++;
    }
  }
  const n = SEEDS * 7, avg = total / n;
  add('pattern(): non-empty path strings (500 seeds x 7 tilings)', empty === 0, `${empty} empty of ${n}`);
  add('pattern(): no NaN / Infinity / undefined, tiling echoed', bad === 0, `${bad} bad of ${n}`);
  add('pattern(): deterministic (second pass identical; 64-entry cache evicts earlier entries)', mismatch === 0, `${mismatch} mismatches of ${recomputed}`);
  add('pattern(): average time < 5 ms for 400x200', avg < 5, `average ${avg.toFixed(3)} ms, worst ${worst.toFixed(2)} ms (${worstKey}), cold calls (distinct seeds)`);
}

const pass = rows.filter(r => r.pass).length;
const table = '| # | Check | Result | Numbers |\n|---|---|---|---|\n' + rows.map((r, i) => `| ${i + 1} | ${r.name} | ${r.pass ? 'PASS' : 'FAIL'} | ${r.detail.replace(/\|/g, '/')} |`).join('\n');
const md = `# Nuqta core test report

Suite: \`core/tests/suite.ts\`, run with \`bun core/tests/suite.ts\` against \`app/src/core/index.ts\` (pure TypeScript path, wasm not loaded).
Reference data: api.aladhan.com (method 1 Karachi, school 1 Hanafi; Fajr and Isha 18 degrees). Run: ${new Date().toISOString()}.

**Result: ${pass}/${rows.length} checks passed.**

${table}

${notes.join('\n\n')}
`;
writeFileSync(new URL('../../docs/test-report.md', import.meta.url), md);
console.log(table); console.log(`\n${pass}/${rows.length}`);
process.exitCode = 0;


