# Nuqta

Nuqta (the dot, the unit of proportion in Arabic calligraphy) is a gamified, local-first Islamic learning
app: short spaced-repetition lessons, Qur'an and tajweed practice, seerah, plus daily worship tools
(prayer times with the Hanafi Asr, qibla, mosque finder, dhikr, zakat, calendar). No depictions of living
beings, no music, no chance mechanics. Fiqh follows the Hanafi madhhab and all content carries a citation;
unreviewed content is labelled. See `SPEC.md`.

## Targets
- **Web (PWA, Vercel)**: `npm run build` (root) builds `app/` to `app/dist`. Dev: `cd app && npm run dev`. Deploy by importing the repo in Vercel; `vercel.json` sets the build and headers.
- **Desktop (Electron)**: `npm --prefix desktop install`, then `npm run desktop`. Package: `cd desktop && npm run package` (needs `app/dist`). Includes a small always-on-top companion with the next prayer and your streak.
- **Android (Capacitor)**: `cd android && npm install`, build the web app, `npx cap add android` (first time), `npm run sync`, then `cd android/android && gradlew assembleDebug` (needs the Android SDK).

The desktop shell is derived from the author's MIT project Open Pointer (see `desktop/LICENSE-NOTE.md`).
