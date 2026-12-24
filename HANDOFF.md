# Nuqta handoff

Written 2026-12-25. Read this first, then `README.md`. `SPEC.md` is the original design spec; where it disagrees with the code, trust the code.

## Where things stand

| Thing | State on 2026-12-25 |
| --- | --- |
| Repo | https://github.com/Pyjalal/nuqta, branch `main` |
| Live site | https://nuqta.fly.dev/ (Fly v10, released 2026-12-25; roll back to v9) |
| Working tree | Clean except the untracked `svgmodel/`. Ask before each commit, push or deploy |
| Desktop app | New build in `desktop/dist/2026-12-25/Nuqta-win32-x64`. The user's old one runs from `desktop/dist/Nuqta-win32-x64`: quit it from the tray before replacing it |
| Android | `android/android/app/build/outputs/apk`: `debug/app-debug.apk` (7.2 MB) installs; `release/app-release-unsigned.apk` (3.6 MB) needs the user's signing key |
| Vercel | Not deployed. `vercel.json` exists |

`svgmodel/` belongs to the user's other project in `Documents\learning_agent`. Ask before committing or deleting it.

## The release of 2026-12-25

**Celebrations.** `art/Finale.tsx`, `confetti.ts`, `finale.css` and `lesson/beats.ts`: Nuqta's full-screen moments after a lesson, first lesson of the day, finished unit, new level and achievements. Also "N in a row" in lessons, a small Nuqta on the answer bar, a welcome after setup, and endings for Seerah and Memorise. The desktop companion celebrates too.

**Smaller and faster**, measured on a simulated slow phone (4x slower CPU, 9 Mbps):

| | Before | After |
| --- | --- | --- |
| Largest first-screen content | 1476 ms | 352 ms |
| Today usable | 1846 ms | 1316 ms |
| Reopen Qur'an, Learn, Wisdom, Pattern atlas | 399, 206, 399, 264 ms | 132, 80, 169, 34 ms |
| First visit | 281 kB, 22 requests | 242 kB, 14 requests |
| Built web app | 10.1 MB | 4.8 MB |
| Repository files | 36.6 MB | 11.7 MB |
| Desktop app | 365 MB | 339 MB |

Hand-written app code did not shrink (1.14 to 1.21 MB, celebrations included).

How it works now:

- `app.html` carries its styles and a first frame, drawn at build time from the real components (`src/shell.tsx`, `vite.config.ts`).
- The app opens from the device. `sw.js` installs a new build in the background; it takes over when the app is next opened with no other window open.
- The desktop and Android apps keep no web copy (`UpdateNotice.tsx`), because their files are already on disk.
- The search index is built from `app/corpus` and the packs by `app/search-index.mjs` on each start or build. It is not in Git.
- Every surah opens offline from bundled data (`features/quran`, `content/rag.ts`).
- `src/art`, `src/ui` and `src/content` must only define things: the build drops anything they do by themselves when loaded.
- `src/pixels.ts` adds "px" to numbers in `style`. Preact 11 does that only with `preact/compat`, which is no longer loaded. Use `onInput`, not `onChange`, for fields that react while typing.
- `core.wasm` is no longer loaded: the TypeScript gave the same patterns at the same speed. `app/public/core.wasm`, `core/src` and `Cargo.*` can go if the user agrees; `core/check.mjs` still uses them.
- Android: the page stays clear of the system bars, and Back closes a panel, then goes back a screen, then leaves the app.

**Checked:** `tsc`, all unit tests, search check, offline and update tests, and an element-by-element comparison of 33 screens with the previous version at 1280 and 390 px. Both apps were run: rooms, search, Qur'an and a whole lesson, on Android with no connection.

**Not checked:** real phones, Safari, Firefox and screen readers; recording in the Recitation coach; the new README pictures on GitHub.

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
npm --prefix desktop run package            # or: node desktop/scripts/package.cjs <folder>
npm --prefix android run sync               # then Gradle in android/android
```

Android Gradle on this PC, from `android/android`:

```sh
JAVA_TOOL_OPTIONS='-Djdk.net.unixdomain.tmpdir=C:\tmp\ud -Djava.net.preferIPv4Stack=true' ./gradlew.bat --no-daemon assembleDebug assembleRelease
```

Emulator: start it with `-gpu host`. The software renderer crashes in the 3D Circuit Workshop. `PixelPack_Cloud_API35` belongs to another project of the user; make a separate one.

Tests: every `app/src/**/*.test.mjs` with `node`, `app/src/features/create/parser.test.ts` with `node --experimental-strip-types`, `node app/sw.test.mjs`, and `node content/rag/verify.mjs`. Deploy: `fly deploy --remote-only` from the root. Ask first.

## Code map

- `app/src/features/*/route.tsx`: one folder per screen, found automatically
- `app/src/engine`: FSRS-6 scheduling, XP, streaks, quests, pack import
- `app/src/core`: patterns, prayer times, qibla, Hijri date. `core/` is a Rust cross-check
- `app/src/art`: patterns, live background, mascot, celebrations
- `app/src/content/packs`: 42 courses as JSON. `content/fixes.mjs` holds corrections: run it after any pack rebuild
- `desktop/` Electron, `android/` Capacitor, `fly/` Docker image, `swarm/` agent runners and audits
- User data stays on the device under the `nuqta:` localStorage prefix

## Agents and tools

- **Codex: do not use for now** (user's instruction, 2026-12-24, after it hit its limit). `swarm/run.sh` refuses while `swarm/NO_CODEX` exists.
- **desktop-ai (the user's CLI, preferred):** `swarm/desk.sh ilmu <name>` runs a writer in its own worktree at `app/.wt/<name>`. Copy the finished folder back into the main tree after review, then remove the worktree. Leave the user's other job (`swarm2.py`) alone; it uses the normal slots.
- **WorkBuddy is out of credits** (2026-12-24): use Opus subagents for its tasks. Reviews through ILMUcode: `swarm/ask.sh ilmu <name>` (read-only). ILMUcode writers must use `--mode edit`; `build` cannot write.
- **Kiro: use sparingly** (user, 2026-12-24). `swarm/krun.sh <name> [model]`, default `claude-sonnet-5.5`.
- **Mobbin:** its connector is not currently connected in the session that wrote this.

## Known problems

- Landing pictures in `app/public/landing` are AVIF now: export retaken ones the same way.
- `core/check.mjs` fails at "Prayer ordering at latitude -89", as it did before this change.
- `nuqta.fly.dev` had only an IPv6 DNS record on 2026-12-19, so some IPv4-only networks may not reach it. A few connections timed out just after the v9 deploy, then all worked.
- The desktop app allows one instance per data folder and prefers port 47821. To test beside the user's own, add `--user-data-dir=<folder>`.
- Git Bash rewrites arguments that start with `/`: pass routes without the slash.
- Riyad as-Salihin is missing from the hadith source. Mosque search depends on outside map servers, which often answer 502 or 504.
- Needs people: a scholar (`docs/deen-review.md`), an Arabic teacher (`docs/arabic-review.md`), a licence decision on the Qur'an word data (`docs/words-sources.md`).
