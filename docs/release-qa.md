# Release QA (sprint-verify)

Run: 2026-12-19 about 15:05-15:15 local. Isolated build (`vite build --outDir swarm/tmp/qa-build`, removed afterwards), served on a private port, Chromium headless via Playwright at 390x844 and 1280x800.

## Unit and integration tests
| Suite | Result |
|---|---|
| `engine/engine.test.mjs` | PASS |
| `features/lesson/tutor.test.mjs` | PASS (7/7) |
| `features/circuit/solver.test.mjs` | PASS |
| `features/create/parser.test.ts` (node --experimental-strip-types) | PASS |
| `engine/integration.test.mjs` | **FAIL** |

Integration failure: `validatePack` throws "Stories need paragraphs and questions with valid answer indices." on bundled `content/packs/nawawi40.json`. All 42 `kind:"story"` items have `body` but no `questions`. The lesson itself renders and runs in the browser, so the break is validator strictness against content, not a runtime crash. Fix is either to add questions or to relax the validator for stories without questions (owners: content / engine).

## Browser, mobile and desktop
- Production build succeeds; entry chunk `app` is 93.5 kB (35.4 kB gzip).
- 25 routes (tabs, all More features, `/lesson/alphabet`) on both viewports: no page errors, no console errors, no empty screens, no horizontal overflow, no emoji.
- Fresh load shows the landing page; "Open Nuqta" goes to onboarding; four steps complete and land on Today with `nuqta:onboarded` set. Mobile and desktop behave the same.
- Lessons: alphabet (40 interactions), 99 Names and Nawawi unit 1 load and accept answers; XP and progress update.
- Create: pasted text with a title builds "My test pack" (4 items). Ask returns a quoted source with citation. Zakat accepts input and computes. Circuit loads. Dark theme toggle works.
- Touch targets under 40 px (buttons/links): calendar day cells (31 on mobile), fasting (9), sources (4-5), and 1 each on mosques, zakat and settings. Calendar and fasting are the ones worth checking against the 44 px rule.

## Fly reachability (no system changes)
- `Resolve-DnsName nuqta.fly.dev` returns only an AAAA record (2a09:8280:1::260:7d0f:0), no A record.
- `curl https://nuqta.fly.dev/` from this machine fails: "Could not resolve host" (also with `-6`). The Windows resolver path does not work for it here.
- `curl --resolve nuqta.fly.dev:443:66.241.124.163` returns HTTP 200, so the app is up on the Fly IPv4 address.
- Users on IPv4-only networks may fail to resolve the host unless an A record or shared IPv4 is allocated for the app. Not changed here.

## Not done
- Real-device checks, audio, geolocation prompts and the service worker offline path were not exercised.
- The Fly page was not re-driven in a browser in this run (DNS-level check only; an earlier `swarm/tmp/fly-check.mjs` exists).
