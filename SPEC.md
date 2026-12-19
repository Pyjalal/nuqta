# NUQTA — build spec (single source of truth for every agent)

Nuqta (نقطة, "the dot": the unit of proportion in Arabic calligraphy) is a gamified, local-first
Islamic learning app. Islam is a deen, a whole way of life, so the app pairs learning with daily
worship tools. Targets: web PWA (Vercel), desktop (Electron shell from open-pointer), Android (Capacitor).
Step 1 = Islamic learning. Step 2 = the same engine learns any skill via generic "course packs".

HARD DEADLINE: everything builds and runs by 14:15 local time. No stubs, no TODO screens, no lorem ipsum.

## 0. Non-negotiable rules (Shariah, Hanafi madhhab) — violating any of these fails review
1. NO depictions of animate beings: no people, animals, faces, eyes, hands, silhouettes, and no emoji of
   them (no 🙂🕌 is fine? use NO emoji at all; use the geometric icon set). Art is geometric, vegetal
   (stylised, inanimate) or calligraphic only.
2. NO depiction of Prophets, Companions or angels in any form. Seerah is told with maps, timelines,
   places and calligraphy. Write ﷺ after the Prophet's name, "(RA)" after Companions.
3. Qur'an text is never typed, generated or altered by an agent. It comes only from the verified
   source data (Tanzil Uthmani via API, see content). Never use ayat as decoration, in fail states,
   in the mascot, or in jokes. Render Arabic with the Amiri font, dir="rtl", never split a word.
4. NO music and no musical instruments. Sound = optional soft non-tonal ticks only. Recitation audio
   only from the listed reciter API.
5. NO chance or wager mechanics (maysir): no loot boxes, spin wheels, random chests, "double or nothing".
   Every reward is deterministic and earned. No fake users or bot leaderboards (deception).
6. Salah comes first. Never punish a streak for prayer time; reminders are anchored AFTER prayers.
   Acts of worship (prayer log, Qur'an reading, fasting, zakat) are private: never ranked or shared.
7. Fiqh is Hanafi only. Every fiqh/seerah/hadith item carries a `src` citation. The app never issues
   rulings: the Ask feature is retrieval-only (quotes sources) and tells the user to consult a scholar.
   Content not yet checked by a scholar has `reviewed:false` and the Sources screen says so.
8. Prayer times: Asr uses the Hanafi shadow factor 2. Default angles: Karachi (Fajr 18°, Isha 18°),
   changeable in settings. Zakat: Hanafi nisab (silver 612.36 g / gold 87.48 g), 2.5%.
9. Tone: respectful, warm, humble. No humiliation, no showing off.

## 1. Stack (blazing fast, tiny)
- `app/`: Vite + Preact + @preact/signals + TypeScript. NO other runtime deps (no router lib, no UI
  lib, no chart lib, no map lib, no CSS framework). Hand-written CSS with tokens. Target: < 70 KB gzip
  JS for first load; every feature lazy-loaded. 60 fps, no layout thrash, SVG/canvas visuals.
- `core/`: Rust -> `app/public/core.wasm` (wasm32-unknown-unknown, no wasm-bindgen, opt-level z).
  `app/src/core/` exposes the API below with a pure-TS fallback so the app works if wasm fails.
- Local-first: all state in localStorage (prefix `nuqta:`) via `app/src/store.ts`. No backend, no login.
- Scaffold already exists in `app/` (package.json, vite.config.ts, tsconfig.json, index.html,
  src/main.tsx) and deps are installed. DO NOT run `npm install <pkg>`; if you truly need a dep, write
  a line in `swarm/board.md` and work without it.

## 2. Ownership (touch ONLY your paths; never edit another agent's files; never `git commit`)
| agent | owns |
|---|---|
| foundation | `app/index.html`, `app/src/main.tsx`, `app/src/app.tsx`, `app/src/router.ts`, `app/src/store.ts`, `app/src/styles/`, `app/src/ui/`, `app/src/features/home/`, `app/src/features/onboarding/`, `app/src/features/settings/`, `app/public/manifest.webmanifest`, `app/public/sw.js`, icons |
| core | `core/`, `app/src/core/`, `app/public/core.wasm` |
| art | `app/src/art/`, `app/src/features/gallery/` |
| engine | `app/src/engine/` |
| content | `content/`, `app/src/content/`, `app/public/data/`, `app/src/features/ask/`, `app/src/features/sources/` |
| learn-ui | `app/src/features/learn/`, `lesson/`, `review/`, `profile/` |
| worship | `app/src/features/prayer/`, `qibla/`, `mosques/`, `calendar/`, `dhikr/`, `zakat/`, `fasting/` |
| quran | `app/src/features/quran/`, `tajweed/`, `seerah/` |
| shells | `desktop/`, `android/`, `vercel.json`, root `package.json` scripts, `README.md` |

Coordination: append one-line notes to `swarm/board.md` (`[agent] HH:MM note`). Read it before you finish.
If an API you need from another agent is missing when you build, code to the signatures below, and
at the end re-run `npm run build` in `app/` and fix only errors in YOUR files.

## 3. Routing — zero shared edits
Each feature folder has `route.tsx`:
```ts
import type { RouteDef } from '../../router';
export default { path: '/prayer', title: 'Prayer', icon: 'mihrab', nav: 'tab'|'more'|undefined, order: 2,
  load: () => import('./Prayer') } satisfies RouteDef;   // module default-exports a Preact component
```
`router.ts` collects them with `import.meta.glob('./features/*/route.tsx', { eager: true })`. Hash routing
(`#/prayer`, params `#/lesson/:packId/:unitId`). `navigate(path)`, `useRoute()` exported from router.
Tabs (max 5, order): Today `/`, Learn `/learn`, Qur'an `/quran`, Prayer `/prayer`, More `/more` (grid of
all other features, built by foundation from routes with nav:'more').

## 4. Design system (art direction is strict; the critic will reject generic UI)
Source of beauty: Islamic geometric construction, manuscript illumination, Iznik and zellige colour.
Tokens (CSS variables in `styles/tokens.css`), light theme on parchment, dark theme on night ink:
- `--ink:#0E1A24` `--lapis:#1B4B7A` `--lapis-deep:#12365B` `--turq:#1FA7A0` `--emerald:#0F7B5F`
  `--gold:#C9A24B` `--gold-hi:#E8CC7A` `--parch:#F6EFE0` `--ivory:#FCF8EF` `--terra:#B5573A`
  `--bg` `--surface` `--text` `--muted` `--line` `--primary` `--accent` `--ok` `--warn` mapped per theme.
- Type: display "Reem Kufi" (headings, numerals), body system-ui, Arabic/Qur'an "Amiri". Fonts are
  self-hosted from `@fontsource/*` (already installed). Scale 12/14/16/20/28/40. Tabular numerals.
- Shape language: the 8-point star (khatam) is the brand shape. Cards have radius 16 and a thin double
  gold rule inset 4px (manuscript "jadwal" frame). Primary buttons are tall (52px), full-width on
  mobile, with a 3px bottom edge that compresses on press. Path nodes are khatam stars. Progress is
  shown as rosettes that gain petals, never as plain bars where a rosette fits.
- Every screen has a generated pattern header or backdrop: `<Pattern seed={...} />` from `art`, seed
  derived from route + user progress so no two screens or days look the same.
- Motion: patterns draw themselves like compass-and-straightedge construction (stroke-dashoffset),
  180–320 ms eases, celebration = pattern bloom. Respect `prefers-reduced-motion`.
- Layout: mobile-first 360–430 px; ≥ 900 px becomes a two-pane desktop layout with a left rail.
  Touch targets ≥ 44 px. Safe-area insets. RTL-safe.
- Icons: `ui/Icon.tsx`, a hand-drawn geometric SVG set: star8, hex, crescent, mihrab, book, compass,
  minaret, beads, calendar, drop, scale, map, mic, path, spark, flame (geometric), check, lock, gear,
  search, play, pause, back, more. No emoji anywhere.

UI kit exports from `app/src/ui/index.ts` (foundation writes these FIRST):
`Screen({title, back?, seed?, children, action?})`, `Button({variant:'primary'|'ghost'|'gold', onClick, disabled, children})`,
`Card({children, onClick?, frame?})`, `Icon({name, size?})`, `ProgressRosette({value /*0..1*/, size?, label?})`,
`Stat({label, value, icon?})`, `Sheet({open, onClose, children})`, `toast(msg)`, `Chip`, `Tabs`, `Empty({title, hint})`,
`Ar({children, size?})` (Arabic text span), `cx(...)`.

## 5. Mascot: Nuqta
A calligraphic letter, not a creature: the Kufic letter nun (ن) — a bowl stroke drawn with a slanted
reed-pen nib — and its rhombic dot (the nuqta) floating above. NO eyes, face, mouth or limbs. All
expression comes from motion of the dot and tilt of the bowl:
idle (dot hovers), happy (dot bounces, bowl rocks), thinking (dot orbits), encourage (dot dips and
rises), streak-risk (dot dims and sinks toward the bowl), celebrate (dot blooms into an 8-point star
with rays), rest (dot sits in the bowl). `art/Mascot.tsx`: `<Mascot mood="idle|happy|thinking|encourage|risk|celebrate|rest" size? say? />`
(`say` renders a short speech line beside it). Never built from Qur'an text or a Name of Allah.

## 6. Art engine (thousands of screens) — `app/src/core` + `app/src/art`
Hankin "polygons in contact" on tilings: square, hexagonal, triangular, 4.8.8, 3.12.12, 4.6.12,
3.6.3.6. Parameters: tiling, contact angle (30–78°), offset delta, band width, interlace on/off,
palette, scale, rotation — all derived from a 32-bit seed. Output is SVG.
```ts
// app/src/core/index.ts
export function initCore(): Promise<void>;                       // loads wasm, falls back silently
export function pattern(seed: number, w: number, h: number, opts?: { tiling?: number; angle?: number; scale?: number }): { paths: string[]; viewBox: string; tiling: number; angle: number };  // paths = SVG path "d" strings (layers)
export function hash(s: string): number;                         // 32-bit seed from a string
export type Card = { d: number; s: number; due: number; last: number; reps: number; lapses: number };  // FSRS state, times in days since epoch
export function fsrsNew(): Card;
export function fsrsNext(c: Card, rating: 1|2|3|4, nowDays: number): Card;
export function retrievability(c: Card, nowDays: number): number;
export function prayerTimes(lat: number, lon: number, date: Date, opts?: { fajr?: number; isha?: number; asr?: 1|2 }): { fajr: Date; sunrise: Date; dhuhr: Date; asr: Date; maghrib: Date; isha: Date };  // asr default 2 (Hanafi)
export function qibla(lat: number, lon: number): number;         // bearing in degrees from north
export function distanceKm(a: [number, number], b: [number, number]): number;
export function hijri(date: Date): { y: number; m: number; d: number; monthName: string };
```
`art/` exports: `Pattern({seed, height?, animate?, opacity?, tone?})`, `Mascot`, `Bloom({trigger})` (celebration),
`GrowingRosette({days})` (the user's streak garden: one petal ring per streak day), `SunArc({times, now})`,
`Construction({seed})` (animated compass-and-straightedge build). Gallery feature: infinite scroll of
generated patterns with seed, tiling and angle shown, tap to set as today's theme.

## 7. Learning engine (symbolic, no neural net) — `app/src/engine`
Content-agnostic. Reads course packs, keeps per-item FSRS state, composes sessions by rules:
- Session = 8 exercises ≈ 3 minutes: ~60% due/weak reviews, ~30% new items from the unlocked frontier,
  ~10% interleaved older material. If nothing is due, more new.
- Aim for ~85% success: pick exercise form by retrievability (new/weak: recognition mcq; medium: cued
  recall, match, order; strong: typed recall, cloze). Distractors come from the item's `confusable` list,
  then same-unit items.
- Successive relearning: a missed item returns later in the same session until answered right once.
- Prerequisites: a unit unlocks when every unit in `requires` has ≥ 80% of items at stability ≥ 2 days.
- Pretest: the first exercise of a new unit is a question on unseen material (no penalty).
- Gamification state: XP (10 per correct, +5 first try, session bonus 20), levels with titles
  (Seeker, Student, Reader, Reciter, Keeper, Guide), daily goal (default 1 session), streak with
  earned grace days (1 per 7-day run, max 2; auto-used on a missed day), streak-at-risk after Asr,
  achievements (deterministic milestones). Daily credit also from tajweed practice or Qur'an reading.
```ts
export type Exercise = { id: string; itemId: string; type: 'mcq'|'match'|'order'|'cloze'|'type'|'story';
  prompt: string; promptAr?: string; choices?: string[]; answer: number | string | number[];
  pairs?: [string, string][]; explain?: string; audio?: string; isNew: boolean; src?: string };
export const engine: {
  ready(): Promise<void>; packs(): Pack[]; pack(id: string): Pack | undefined;
  unitState(packId: string, unitId: string): { unlocked: boolean; mastery: number /*0..1*/; done: boolean };
  session(packId?: string, unitId?: string, size?: number): Exercise[];
  answer(ex: Exercise, correct: boolean, ms: number): { xp: number; requeue: boolean };
  finishSession(): { xp: number; streak: number; newAchievements: Achievement[]; levelUp?: string };
  dueCount(packId?: string): number; progress(packId: string): { mastered: number; seen: number; total: number };
  xp(): number; level(): { n: number; title: string; cur: number; next: number };
  streak(): { days: number; todayDone: boolean; grace: number; atRisk: boolean; best: number };
  credit(kind: 'lesson'|'tajweed'|'quran'|'dhikr', xp: number): void;
  achievements(): Achievement[]; changed: Signal<number>;  // bump on any state change
};
```
Pack schema (`app/src/content/packs/<id>.json`, loaded with import.meta.glob, lazy):
```json
{ "id": "names99", "title": "The 99 Names", "titleAr": "…", "desc": "…", "order": 1, "icon": "star8",
  "domain": "islam", "sources": [{ "id": "s1", "title": "…", "url": "…", "license": "…" }],
  "units": [{ "id": "u1", "title": "…", "requires": [], "items": [
    { "id": "names99.1", "kind": "fact", "ar": "…", "tr": "Ar-Rahman", "en": "The Most Merciful",
      "note": "…", "audio": "…", "src": "s1", "reviewed": false, "confusable": ["names99.2"] },
    { "id": "wudu.seq", "kind": "sequence", "en": "Order the acts of wudu", "steps": ["…"], "src": "s2" },
    { "id": "seerah.1", "kind": "story", "en": "title", "body": ["para", "…"],
      "questions": [{ "q": "…", "choices": ["…"], "answer": 0, "explain": "…" }], "src": "s3" } ] }] }
```
Step 2: any pack with `"domain"` other than islam works unchanged; ship one demo general pack and a
"Import pack (JSON)" action in Learn.

## 8. Features (all real, all working offline where possible)
Today: greeting by prayer period, Hijri date, next-prayer countdown, streak + growing rosette, daily
goal, "Continue" lesson, due reviews, ayah/hadith of the day, mascot. Onboarding: niyyah (why are you
learning), pick first path, daily goal, location for prayer times (optional). Learn: winding path of
khatam nodes per pack, unit states. Lesson: exercise player, instant feedback, explain line with
source, combo, finish screen with bloom. Review: due queue. Profile: level, XP chart, achievements,
streak calendar. Qur'an: surah list, reader (Uthmani + translation), audio, bookmarks, khatm progress.
Tajweed coach: record a recitation of a chosen ayah, analyse pacing and pauses against the reciter's
audio (energy envelope, pause detection, duration ratio), waveform comparison, practice-day points.
It gives pacing feedback only, never claims to judge pronunciation. Seerah quest: chapter map along
a timeline from Makkah to Madinah, each chapter a short story + challenge that unlocks the next.
Prayer: five times + sunrise, sun arc dial, per-prayer log, qada counter, method settings. Qibla:
compass (DeviceOrientation where available, bearing readout otherwise). Mosque finder: geolocation +
OpenStreetMap Overpass (`amenity=place_of_worship` + `religion=muslim`), radar plot by bearing and
distance with the qibla line, list with distance, "open in maps". Calendar: Hijri month grid, key
dates. Dhikr: tasbih counter with haptics, morning/evening adhkar. Zakat calculator. Fasting tracker
(Ramadan + sunnah fasts). Ask: retrieval-only search over bundled sources. Sources: licences, review
status. Gallery: the pattern explorer. Settings: theme, calc method, location, reminders, data export.

## 9. Quality bar
`npm run build` in `app/` passes with zero TS errors. No console errors. Works at 360 px and 1280 px.
No placeholder text. Every number shown is real state. Every screen has distinctive generated art.

## 10. Addenda (binding)
- foundation also owns `app/src/features/more/`.
- New agent `rag` owns `content/rag/`, `app/src/content/rag.ts`, `app/public/data/rag/`, `app/src/features/ask/`,
  `app/src/features/sources/` (the `content` agent does NOT own ask/sources).
- `engine.importPack(pack: Pack): void` (persists a user pack in localStorage) and types `Pack, Unit, Item,
  Achievement` are exported from `app/src/engine/index.ts`.
- `app/src/content/quran.ts` (content agent): `surahList(): {n:number; ar:string; en:string; tr:string; ayahs:number; place:'Meccan'|'Medinan'}[]`,
  `loadSurah(n): Promise<{n:number; ayahs:{n:number; g:number /*global ayah no*/; ar:string; en:string}[]}>` (bundled for
  surah 1 and 78–114, otherwise fetched from https://api.alquran.cloud/v1/surah/{n}/editions/quran-uthmani,en.pickthall and cached in
  localStorage), `audioUrl(g): string` = `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${g}.mp3`.
- `app/src/content/rag.ts` (rag agent): `search(q: string, k?: number): Promise<{ text: string; ar?: string; ref: string; source: string; score: number }[]>`.
- Pack ids shipped by content: `names99`, `alphabet`, `wudu`, `salah`, `seerah`, `nawawi40`, `juzamma`, `adhkar`, `learning` (general demo, domain "general").
- Research briefs: `docs/research/mobbin.md` (UX hooks) and `docs/research/learning.md` (engine rules). Read the one that applies to you.
