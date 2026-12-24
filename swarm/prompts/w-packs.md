Name: w-packs. You own app/src/engine/, app/vite.config.ts and app/public/sw.js. (Do not edit app/src/content/packs/*; other agents are adding about 20 new packs there now.)
Problem: bundled.ts eagerly bundles every pack into one 319 kB chunk, so more content makes the app slower. Make content cost nothing until opened, with a library of 60+ packs.
- Generate a small manifest at build and in dev (a Vite virtual module from a plugin in vite.config.ts, no checked-in artefact): per pack id, title, titleAr, desc, order, icon,
  domain, optional `track` string, sources, and per unit id, title, requires, meta, item ids and kinds and count. Everything heavy (en, ar, note, body, questions...) stays in one lazy chunk per pack.
- Keep the public engine API working for every existing caller (grep them: features/learn, lesson, review, home, wisdom, seerah, create, profile, sources). Callers are synchronous today:
  packs()/progress/next-up must work from the manifest, and lesson/session/review must await the bodies they need. If a caller outside your paths must change, make the API backwards compatible
  instead; if truly impossible, write the exact needed edit in swarm/board.md.
- Due reviews must load only the packs that own due items. Preload the next-up pack when idle. Saved progress must survive untouched.
- User packs from importPack stay as they are. validatePack still runs on every bundled pack, in tests rather than at every start.
- Service worker: opened packs work offline; do not precache all of them.
- Update integration tests; add a test that the manifest matches the packs and that start-up loads no pack body. Report main-chunk and first-load gzip before and after, measured.


CONTINUATION: an earlier agent stopped early and left partial files in the folder you own. Read them first and keep what is good; replace what is not. Everything in the brief still has to be finished.
