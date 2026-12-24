# Sources for the Observatory

Screen: `app/src/features/observatory/`. Generator and names: `content/sky/`.

## Stars

HYG Database v4.1, David Nash / Astronomy Nexus, licensed CC BY-SA 4.0 (attribution is shown on the screen).
Pinned file: `astronexus/HYG-Database`, revision `c7f7f883fe678cc7680169a50ccd7dcc49b060ce`, `hyg/CURRENT/hygdata_v41.csv`, sha256 `d9f69fd86bbf90a4e4d52b4c5c53eacfa6dfc0bfdef85bfd94f095e0bebe4ebd`.

`node content/sky/generate.mjs hygdata_v41.csv` writes `catalogue.ts` and `words.ts`; `--check` compares them. The catalogue holds the 330 brightest stars and 44 fainter ones that the mansions and joining lines need: 374 in all. Positions are J2000 with proper motion carried to 2026, stored to 0.02°, then precessed to the chosen date (IAU 1976). `catalogue.ts` is an adaptation of HYG under the same licence.

`node content/sky/verify.mjs hygdata_v41.csv` compares all 47 named stars with the IAU Catalog of Star Names. Largest difference: 16.5 arcseconds in HYG (Rigil Kentaurus, a close binary), 48.2 in the packed catalogue. The same script also asks SIMBAD, which did not answer on 24 December 2026, so that comparison has not been made.

## Names, mansions and joining lines

- Star names in Arabic: al-Sufi, *Kitab al-Kawakib* (about 964), as identified in Khalid al-Ajaji's critical edition and digested in the Stellarium sky culture "Arabic (Al-Sufi)"; older names from "Arabic (Ancient)" and "Arabic (Lunar Stations)". English names: IAU Catalog of Star Names. The source of each name is marked in `names.json`.
- The 28 mansions: order and stars from "Arabic (Lunar Stations)", order cross-checked with Wikipedia, "Lunar station".
- Joining lines: Stellarium "western" sky culture (CC BY-SA), plain lines only.

Where sources differ, this is what we show:

| Item | Shown | Other reading |
| --- | --- | --- |
| Mansion 7, al-Dhira | Procyon and Gomeisa (al-Ajaji) | Castor and Pollux |
| Mansion 9, al-Tarf | the stars in al-Ajaji's lines | κ Cancri and λ Leonis |
| Mansions 26 and 27 | front spout α and β Pegasi, rear spout γ Pegasi and α Andromedae | al-Ajaji's prose swaps the two, his lines do not |
| Betelgeuse | mankib al-jawza | yad al-jawza |
| Rigel | rijl al-jawza | rijl al-jabbar |

## The Sun, Moon and planets

Sun: US Naval Observatory approximate coordinates. Moon: Jean Meeus, *Astronomical Algorithms*, 2nd ed., chapters 47 and 53, terms above 0.0017° kept. Planets: Standish, JPL approximate elements, Table 1. Lunar maria: IAU Gazetteer of Planetary Nomenclature. Days of the month: the Umm al-Qura calendar the app uses.

## Checked against published values

`node app/src/features/observatory/astro.test.mjs` cites each value beside its test. Largest differences on 24 December 2026:

| Quantity | Reference | Difference |
| --- | --- | --- |
| Sidereal time | Meeus 12.a and 12.b, USNO | 0.00002° |
| Altitude and azimuth of 18 stars at five places | USNO celestial navigation data | 0.011° |
| Sun | JPL Horizons, USNO | 0.003° |
| Moon position; distance; lit part | JPL Horizons | 0.010°; 23 km; 0.002 % |
| Five planets | JPL Horizons | 0.065° |
| Conjunctions | USNO | 0.7 minutes |
| Sunset at five places | USNO | 0.5 minutes |
| Qibla from six cities | AlAdhan API | 0.0001° |
| Height read from the astrolabe against the computed height, 1,269 readings | our own sky | under 1e-11° |

`missions.test.mjs` sets all seven tasks at ten latitudes from 78° S to the North Pole on nine dates, and checks that each is refused at the start and can be solved with the controls.

## Limits

No refraction, except the standard −0.833° for sunrise and sunset. No terrain, weather or extinction data. Planet and Moon theory is meant for 1950 to 2050, the range of the date picker. The Sun and Moon are drawn larger than life. Stars south of the far tropic lie outside the rim of an astrolabe and are left off it. The Moon panel is astronomy, not a declaration of the month.
