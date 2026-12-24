Name: w-sky. You own app/src/features/observatory/ and content/sky/.
Build "The Observatory" (المرصد), route /observatory, nav 'more', a working instrument in the tradition of al-Sufi, al-Biruni and Ulugh Beg.
1. Live sky: real star positions for the user's saved location (nuqta:location, fallback Makkah) and any time. Generate a compact
   catalogue (about 300 brightest stars, magnitude, RA/Dec, colour index) with a script in content/sky/ from the HYG database on GitHub,
   and give the well-attested Arabic-derived names (Aldebaran = al-dabaran, Vega = al-nasr al-waqi, ...) in Arabic script with meaning.
   Horizon projection on canvas, drag to look around, time scrubber from now to plus or minus 24 h, compass with qibla bearing marked.
   Show the 28 lunar mansions (manazil al-qamar) as an optional ring. Never draw constellation figures of beings; plain joining lines only.
2. Astrolabe: an ornate SVG/canvas planispheric astrolabe with a correct stereographic plate for the latitude, rete with named
   stars, ecliptic ring, rule. Dragging the rete turns time. Missions teach it: find a star's altitude, find the solar hour, find when the sun crosses the meridian.
   At least 6 missions, each checked by the maths, with a hint and an explanation.
3. Moon: phase drawn correctly for the date, age, illumination, and the evening elongation and altitude at sunset on day 29 and 30.
   State plainly that this is astronomy, not a declaration of the month, which follows sighting and the user's local authority.
4. One line that this is astronomy for timekeeping and wonder, not fortune-telling.
Put the maths in astro.ts with astro.test.mjs (sidereal time, alt/az, sun, moon against at least 6 published reference values, cite them).
The screen must be breathtaking: deep lapis sky, gold instrument engraving, real light. JS budget 22 kB gzip including the catalogue.


CONTINUATION: an earlier agent stopped early. Sky.tsx, Astrolabe.tsx, Observatory.tsx, astro.ts, its test, the CSS and content/sky/generate.mjs exist; catalogue.ts and names.ts are still missing. Read what exists, keep what is good, finish everything in the brief.
