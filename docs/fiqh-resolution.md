# Fiqh resolution: wudu and salah

Worker sprint-fiqh, 19 December 2026. Responds to the salah and wudu findings in `docs/content-review.md`. Every item stays `reviewed:false`. Nothing here is a scholar's ruling.

## Source verification

Not completed. The Nur al-Idah URL returned an empty page (118 bytes) to automated fetching, and the usul.ai Mukhtasar al-Quduri URL returned only its title and site chrome. I could confirm that the usul.ai page is titled "Mukhtasar al-Quduri", but could not read either text. The source URLs, chapter names and page-level citations remain unverified, and no statement below was checked against a book open in front of me. The chapter-title `src` strings are unchanged for that reason; a reviewer must supply the books' own headings and deep links.

## Resolved in wording (content/fiqh.mjs, wudu.json, salah.json)

- `salah.prostrate` / `salah.nose`: forehead is the fard element, nose is a separate wajib act. The forehead-or-nose difference is flagged for a scholar.
- `salah.takbir`: wording changed to "required to enter salah"; the shart versus pillar question is flagged.
- `wudu.right`: described as a recommended etiquette, with classification flagged.
- `salah.calm`: records the Abu Yusuf difference and flags it.
- Conditions added from the review: `wudu.toilet`, `wudu.blood`, `wudu.vomit`, `wudu.sleep`, `wudu.face` (ear to ear, beard deferred), `wudu.barriers` (loose ring), `wudu.tayammum-need`, `wudu.tayammum-material`, `wudu.tayammum-end`, `wudu.ghusl-required` (wet dream), `wudu.laugh`, `salah.laugh` (levels, funeral and recitation prostration excluded), `salah.recite`, `salah.intention`, `salah.qibla`, `salah.raise`, `salah.transitions` (sami'a Allahu liman hamidah), `salah.later-fatiha`, `salah.turn`, `salah.speech`, `salah.witr-time`, `wudu.seq`.
- "In the Hanafi school" prefix added to `wudu.toilet`, `wudu.blood`, `wudu.vomit`, `wudu.sleep`, `salah.speech`.

## Deferred to a scholar

- `salah.bismillah`: the "each rakat" claim was removed. Whether Bismillah is repeated in every rakat or only the first is not decided.
- Exact height of hand raising for men and women, sleep postures, the definition of a mouthful and flowing blood, pus, the full list of tayammum materials, the delay-until-end-of-time rule, cold and distance limits, menstrual and postnatal ghusl limits, `salah.excess-move`, `salah.eat-drink`, `salah.clean` measures, `salah.deliberate-hadath` (the building-on option), `salah.salam` (exiting by one's own act), `salah.qunut` (the takbir before qunut), the first and final tashahhud classification, and the follower's words on rising from bowing.
- `wudu.three` / `wudu.seq` intention per sunnah act and ear details, and the hand placement and sitting posture in `salah.seq`, were not added.

## Remaining issues

- Citations are unverified (above) and the pack still uses the title as source id.
- `app/src/engine/integration.test.mjs` fails with "Stories need paragraphs and questions with valid answer indices". That check concerns a story item outside the wudu and salah packs, which this worker does not own.
