# Nuqta handoff

Written 2026-12-24. Read this first, then `README.md`. `SPEC.md` is the original design spec; where it disagrees with the code, trust the code.

## Where things stand

| Thing | State on 2026-12-24 |
| --- | --- |
| Repo | https://github.com/Pyjalal/nuqta, branch `main`, `origin/main` at `7595836`; this round is uncommitted |
| Live site | https://nuqta.fly.dev/ returns 200. It serves an **older** app build than the working tree |
| Vercel | Not deployed. `vercel.json` exists, but the team has no Nuqta project |
| Working tree | Large **uncommitted** round (see the updates at the end), plus the untracked `svgmodel/` |
| Checks, run with those edits in place | `tsc` clean, production build passes, all 5 unit/integration test files pass |
| Main bundle | 93.8 kB, 35.7 kB gzip |

### Uncommitted edits: do not overwrite

They are small robustness fixes from a later session. They type-check, build and pass the tests, but nobody has viewed them in a browser during this handoff.

- `app/src/art/LiveBackground.tsx`: caches up to 6 generated tiles, reacts to reduced motion
- `app/src/art/Bloom.tsx`: honours reduced motion
- `app/src/art/Pattern.tsx`: guards bad height and opacity values
- `app/src/clip.ts`, `app/src/player.ts`: play/retry race, seek preview, Escape cancels a seek
- `app/src/features/ask/Ask.tsx`: ignores duplicate searches, clears results with the query
- `app/src/features/gallery/Gallery.tsx`: one scroll update per frame
- `app/src/features/quran/Quran.tsx`: surah search ignores Arabic diacritics and folds digits (matching only, displayed text is untouched)

`svgmodel/` holds small smoke tests for an SVG model idea. A separate session, "Qwen-SVG learning model", works in `Documents\learning_agent`. Ask before committing or deleting `svgmodel/`.

> **Update, 2026-12-24 07:55:** the user asked for a more ambitious app with far more content. Eight agents (`swarm/prompts/w-*.md`) are building it; wave 2 briefs are `swarm/prompts/x-*.md`. House of Wisdom was redesigned (rooms plus a library of book covers). Check `swarm/status/` and `swarm/board.md` first. Vercel, Notion, Canva and Gmail connectors were turned off.

> **Update, 08:36:** landing page rebuilt and reviewed (`app/index.html`, `site.css`, `site.js`, `public/landing/`). Before release: retake the app screenshots in `public/landing/` after the visual pass, and finalise the block between the `NEW ROOMS` comments. Packs: 38, Islamic ones fact-checked (`docs/deen-review.md`). Light Bench and Girih Studio tested. Opus subagents are finishing the visual pass, Qur'an words, science fact-check, inheritance screen and Observatory; ILMUcode is writing Rihla and the Arabic packs in `app/.wt/`.

## Next steps, in order

1. View the uncommitted edits in a browser (Ask, Gallery, Qur'an search, audio seek, light and dark), then commit if the user agrees.
2. Redeploy to Fly from the repo root with `fly deploy`, then check the live URL. Ask first: this changes the public site.
3. Resume the improvement round the user asked for on 2026-12-19 and later interrupted (see "What the user wants").
4. Desktop and Android packages: rebuild before sharing. Their freshness was not checked here.
5. Ask whether Vercel is still wanted now that Fly is live.

## What the user wants

- An Islamic learning app that does not look like a generic Qur'an app: wild geometric Islamic art, thousands of generated patterns, a living background.
- A mascot that is only an Arabic calligraphic figure (the letter nun and its dot). No face, eyes or limbs. It must be expressive, interactive, and **teach**.
- Step 1 is Islamic learning. Step 2 is learning anything, themed on rekindling the Islamic Golden Age (House of Wisdom, 3D Circuit Workshop).
- Learning built on real research (FSRS, retrieval, interleaving), and as habit-forming as possible.
- Web, desktop (built on the user's open-pointer repo) and Android.
- As light and fast as possible: "think of something then make it 100x lighter".
- As many Islamic features as possible without hurting UI/UX. No stubs.
- Latest round: improve UI and performance, test every screen by looking at it, fix visual errors, keep the brand consistent, and have agents critique each other. Pace the work so usage limits are not hit.

### Hard limits

- Art must be Islamic art. No figures of living beings.
- Fiqh follows the Hanafi school, including Hanafi Asr.
- Never alter Qur'an text. Ask the Sources is a search of quoted texts, not a ruling.
- Religious content still needs a qualified scholar's review. See `docs/content-review.md`, `docs/content-resolution.md` and `docs/fiqh-resolution.md`. Do not claim certification.

### How to work

- Keep context small. Send Mobbin and other connector work to a subagent that returns short text only.
- Spend external agents before Claude usage; act as orchestrator and hard art critic. Never use Haiku.
- No emoji. No attribution lines in commits or PRs.
- Use the `cf` CLI for Cloudflare unless the project has a Wrangler config.
- Never send the user's personal details to outside services.

## Commands

From the repo root:

```sh
npm --prefix app ci
npm --prefix app run dev        # / is the product page, /app.html is the app
npm run build                   # tsc, then vite build into app/dist
npm run desktop
npm --prefix desktop run package
npm run android                 # Capacitor sync; Gradle project is android/android
```

Tests, from `app/src`:

```sh
node engine/engine.test.mjs
node engine/integration.test.mjs
node features/lesson/tutor.test.mjs
node features/circuit/solver.test.mjs
node --experimental-strip-types features/create/parser.test.ts
```

Browser audits: `docs/release-checks.md` lists each `swarm/*.mjs` script. Set `NUQTA_BASE` to the preview URL with a trailing slash.

## Code map

- `app/src/features/*/route.tsx`: one folder per screen, found automatically
- `app/src/engine`: FSRS-6 scheduling, XP, streaks, quests, pack import
- `app/src/core` and `core/`: Rust compiled to `app/public/core.wasm` with a TypeScript fallback (patterns, prayer times, qibla, Hijri date)
- `app/src/art`: patterns, live background, mascot
- `app/src/content/packs`: lesson content as JSON
- `app/public/data/rag`: search corpus for Ask the Sources
- `desktop/` Electron, `android/` Capacitor, `fly/` Docker image, `swarm/` agent runners and audits
- User data stays on the device under the `nuqta:` localStorage prefix

## Agents and tools

- **Codex: do not use for now** (user's instruction, 2026-12-24, after it hit its limit). `swarm/run.sh` refuses while `swarm/NO_CODEX` exists.
- **desktop-ai (the user's CLI, preferred):** `swarm/desk.sh ilmu <name>` runs a writer in its own worktree at `app/.wt/<name>`. Copy the finished folder back into the main tree after review, then remove the worktree. Leave the user's other job (`swarm2.py`) alone; it uses the normal slots.
- **WorkBuddy is out of credits** (2026-12-24): use Opus subagents for its tasks. Reviews through ILMUcode: `swarm/ask.sh ilmu <name>` (read-only). ILMUcode writers must use `--mode edit`; `build` cannot write.
- **Kiro: use sparingly** (user, 2026-12-24). `swarm/krun.sh <name> [model]`, default `claude-sonnet-5.5`.
- **Mobbin:** its connector is not currently connected in the session that wrote this.

## Known problems

- `nuqta.fly.dev` had only an IPv6 DNS record on 2026-12-19, so some IPv4-only networks may not reach it. It resolved normally from this PC on 2026-12-24; the DNS records were not rechecked.
- Android Gradle on this PC needs `JAVA_TOOL_OPTIONS="-Djdk.net.unixdomain.tmpdir=C:\tmp\ud -Djava.net.preferIPv4Stack=true"` and `--no-daemon`.
- The desktop app allows one instance and serves itself on `127.0.0.1:47821`. Something is listening there now, most likely an open Nuqta window. Close it before testing a new build.
- Git Bash rewrites arguments that start with `/`.
- Riyad as-Salihin is missing from the hadith source.
- Not tested so far: real phones, location prompts, and offline use through the service worker.
- `swarm/shots/C_Program_Files_Git_*.png` are junk screenshots the user can delete.

## Other session on this project

"Islamic learning gamification app" (`local_7e45252f-de66-41d6-9ce4-aee259c72a42`) uses the same folder and is waiting on the user to say whether to resume the improvement round. Run only one session at a time here, so two do not edit the same files.

## Update 24 Dec, about 09:00

- Inheritance screen rebuilt and accepted; solver test passes.
- Citations moved out of the start-up manifest into `virtual:nuqta-pack-sources` (`engine.sources()`), opened only by the Sources screen. First load on Home, fonts and wasm included: 294 to 283.5 kB gzip.
- Trial production build passes. Offline test on it: visited lessons and all workshops open; unopened lessons and Words of the Qur'an say to connect once.
- Dhikr preset race: already fixed.
- ILMUcode quick mode refuses the larger answer-check batches. An Opus agent now writes `content/avoid.json` and `swarm/tmp/pairs-text/errors.md`; now `node content/fixes.mjs` applies it (done).
- `app/.wt/x-arabic`: four packs saved, but no source was opened, `arabicphrases.json` has trailing commas (invalid JSON) and at least one vowelling slip (`phrases.41`, kam before the article). Needs a full Opus fact-check before it is copied over.
- Observatory has no `route.tsx` yet, so it is not reachable. Rihla is still being written in `app/.wt/x-rihla`.
- About 09:20: `content/fixes.mjs` holds every correction made after pack generation (Names spelling, weak clues, avoid lists). Run it after any pack rebuild. `content/juzamma.mjs` rebuilds Short Surahs: each card is now the real ayah with recitation and meaning.
- Pickthall: the online edition had "Allah" for "God" in 70 verses ("There is no Allah save Him"). `app/src/content/pickthall.mjs` restores the printed text, checked against four scans: `docs/pickthall-check.md`. Search index still to be rebuilt with `node content/rag/build.mjs`, then `content/rag/verify.mjs`, once all packs are final.
- Opus agents running: fact-check of the four Arabic and Golden Age courses; Rihla rebuild in the main tree (`features/rihla/`).
- About 09:15: visual clean-up of every screen finished and reviewed. Engine fix: a course the learner opens always gives a lesson, even with accuracy under 75% or after the day's new-item allowance (test added). First-time visitors with a deep link go straight to that screen; onboarding now only appears on Today.
- Landing: the six new rooms are links, app pictures retaken. Add a Rihla room when it passes review.
- Observatory has a route and runs; its agent is still finishing.
- About 09:26: Observatory accepted after two visual fixes (Moon seas, astrolabe labels). `#/quran?at=4:12` opens the reader at an ayah; `Verses` in `app/src/ui` turns references into links. Worktrees w-sky and x-faraid-ui removed. Still running: course fact-check, Rihla rebuild. After them: rag rebuild and verify, README (House of Wisdom section still says 80 cards in four collections), full build and offline test, then ask before commit and deploy.
- About 09:50: the four new courses are in (`arabicgrammar`, `arabicphrases`, `scholars`, `inventions`): 42 courses, 313 units, 2,521 items. x-arabic worktree removed. Arabic questions for a teacher: `docs/arabic-review.md`.
- **Search fault found and fixed:** the extra courses pushed the search manifest over the app's own size limit, so Ask returned nothing. Citations are no longer in the manifest (152 to 8.8 kB) and results show readable references. Always run `content/rag/verify.mjs` after a rebuild, and search once in the app.
- README rewritten with five fresh pictures. Only Rihla is still being built.
- About 09:54: ordering questions now show the correct order after answering, with misplaced steps marked and named (`orderSlip` in `lesson/tutor.ts`, tested). Review queue, pause/unit/course sheets and the pattern dialog were viewed in light and dark: no faults.

## State at 24 Dec, about 10:35: round finished

- Rihla (`#/rihla`) accepted after four factual corrections; added to Wisdom, the landing page and the README. Every worktree is gone; no agent is running.
- Checked on a deploy-style build: 12 test files, `node app/sw.test.mjs` (now also proves opened courses survive an update), `tsc`, search, offline use, and 32 screens at 1280, 390 and 320 px with no crash or overflow. First load 286.5 kB gzip.
- When passing routes to a script from Git Bash, leave out the leading slash: `/ask` turns into a Windows path and the test silently opens the wrong page.
- Next: user decides on commit and `fly deploy`; then rebuild desktop and Android. `svgmodel/` is not part of this work.
- Needs people: a scholar (`docs/deen-review.md`), an Arabic teacher (`docs/arabic-review.md`), a licence decision on the Qur'an word data (`docs/words-sources.md`), real phones and screen readers.
