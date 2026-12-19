# Agent k-homepage — product homepage for Nuqta

You own ONLY the new directory `site/` (create it). Touch nothing else. Do not run npm install anywhere.

Build the public product homepage for Nuqta as a static site: `site/index.html` plus at most `site/site.css` and `site/site.js`. Zero dependencies, zero build step, no frameworks, no CDN scripts, no raster images (inline SVG and CSS only; one system-font stack plus optional Amiri loaded from `../app/public` only if a font file already exists there — otherwise system serif/naskh fallbacks). Total weight under 60 KB uncompressed. Must open correctly by double-clicking the file and when served from GitHub Pages under a subpath (relative URLs only).

Read `SPEC.md` and `README.md` first for accurate facts; skim `app/src/styles/base.css` for the colour tokens (lapis, gold, parchment) and `app/src/art/geometry.ts` for how the girih/rosette patterns are constructed so the page's art is the same family. Do not claim features that are not in the repo.

Product story (use as the spine, write real copy, no lorem, no emoji):
- Nuqta ("the dot", نقطة — the point every Arabic letter is measured from). A tiny, fast learning app: daily deen streaks, tajweed coach, seerah quest, Hanafi-reviewed content, spaced repetition (FSRS), a calligraphic mascot that teaches.
- Vision: rekindling the Islamic Golden Age — a House of Wisdom (بيت الحكمة) in your pocket that can teach anything: algebra, optics, astronomy, medicine, a 3D Circuit Workshop; "Teach me anything" turns any text into a deck. Desktop companion (Electron, derived from open-pointer), Android, PWA.
- Lightness as a feature: state the real numbers you can measure from `app/dist` if it exists (JS size, wasm core ~72 KB); otherwise say "under 100 KB of app code".

Art direction (this is judged hard): NOT a generic Islamic app landing page. Go wild with Islamic geometric art done with real construction: an animated hero where an 8/10/12-fold girih star-and-rosette pattern is drawn from its construction circles (stroke-dashoffset), a mihrab/multifoil arch framing the hero, muqarnas-like stepped band between sections, zellige colour-blocked feature tiles, kufic-style square dividers, a shamsa medallion. Deep lapis + gold leaf + parchment, light and dark via prefers-color-scheme. Absolutely no faces, eyes, people, animals or figures. Honour prefers-reduced-motion. No horizontal overflow at 375px; great at 1280px.

Sections: hero (name, Arabic, one-line promise, primary button "Open the app" -> `../app/dist/index.html` fallback text link to the GitHub repo https://github.com/Pyjalal/nuqta), what you learn (deen tracks), House of Wisdom (sciences + circuit workshop), how it teaches (learning science: spaced repetition, retrieval, interleaving, the teaching mascot), light & fast (numbers), platforms (web/PWA, desktop, Android), principles (Hanafi-reviewed, no faces, private/offline-first), footer.

Accessibility: semantic landmarks, lang="ar" dir="rtl" on Arabic spans, AA contrast, focus styles, skip link.

When done, append to `swarm/board.md`: `[k-homepage] HH:MM done: <one line>, weight <bytes>`.
