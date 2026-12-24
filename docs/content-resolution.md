# Content review resolution: seerah, citations, honorifics (non-fiqh)

Worker: sprint-history. Source of findings: `docs/content-review.md`. Wudu and salah findings belong to another worker and are not covered here. All items stay `reviewed:false`. No Qur'an text was touched.

Files changed: `content/seerah.mjs`, `app/src/content/packs/seerah.json` (rebuilt from `seerahPack()` only), `content/adhkar.mjs`, `app/src/content/packs/adhkar.json` (two note strings patched in place; the pack was not regenerated).

## Resolved

| Finding | Resolution |
|---|---|
| Sec 2 #29 `seerah.2` "most of his children" | Now "all his children except Ibrahim". |
| Sec 2 #30 `seerah.5` order of deaths, Isra and Mi'raj gap | Text says Abu Talib died first in Ibn Hisham's order, then Khadijah (RA). Adds that the Isra and Mi'raj belongs to the later Makkan years and is not told in this path. |
| Sec 2 #31 `seerah.6` counts | Twelve men (first pledge), seventy-three men and two women (second). Marker note says it stands for the Aqabah area where both meetings were held. |
| Sec 2 #32 `seerah.10` | Adds the ten-year truce and the clause returning those who came without a guardian's permission. |
| Sec 2 #33 `seerah.11` | States that a small number of named individuals were excluded from the amnesty (names not listed). |
| Sec 2 #34 `seerah.12` | Adds abolition of riba and completion of the religion; states the Prophet's passing in 11 AH is outside the path. |
| Sec 2 #35 `seerah.8` Q3 | Replaced with a question that tests the chapter content (consultation and preparation). |
| Sec 3 #8 `seerah.9` double `src` | `src` is now the single id `seerah-source-9`. The Trench stays as its own source record `seerah-trench`, referenced from the source 9 title. |
| Sec 3 #6, #7, #9 hosts and edition | Every seerah source title now says it is an online Arabic transcription whose host does not state the edition. The mixed hosts (`hadits.net`, `rosettalibrary.com`) are unchanged: the pages were not re-verified (see below). |
| Sec 4 honorifics, `seerah.3` Jibril | "Jibril (peace be upon him)". The Prophet's name already carries the sign and Companions carry (RA). |
| Sec 1 #5 `adhkar.evening` wording | Checked against the bundled `content/raw/adhkar-ara-abudawud.json.br`, hadith 5068. That text ends the evening form with "wa ilayka al-nushur", exactly as the pack has it. The pack Arabic is correct for the bundled data; the reviewer's recollection of "al-masir" is a different narration. The note now says "in the bundled text of Sunan Abi Dawud 5068" instead of "actually preserved". |
| Sec 3 #10 adhkar "graded sahih" | Notes now read "labelled Sahih in the source dataset (a dataset label, not a ruling by Nuqta)". The raw data lists gradings by Al-Albani, Shuaib Al Arnaut and others. The dataset's own book and hadith numbers (Book 43, Hadith 296) are kept and labelled as dataset numbers by the source record. |
| Sec 4 Qur'an text | No change needed. `juzamma` holds references only. A byte comparison of bundled Arabic with Tanzil was not run in this task. |

## Left unresolved or deferred

- Seerah URLs were not deep-checked against a printed edition. The sandbox cannot confirm that the `hadits.net/ar/sirah/first-revelation` and `rosettalibrary.com` pages match Ibn Hisham's text. Scholar or librarian to confirm, or swap for a named edition (al-Saqqa et al. or Taha Abd al-Rauf Sa'd).
- al-Raheeq al-Makhtum is not cited. `content/seerah-sources.md` records that its English edition is rights-reserved, so no passage was bundled. Facts that come from later books (Trench year, Aqabah counts, Farewell contents) still rest on the Ibn Hisham mirror pages and need scholar confirmation.
- `nawawi40` and `pillars` use mixed honorific styles and carry the Jibril physical description ("a man dressed in extremely white clothes..."). Both are retained dataset translations of hadith text, not Nuqta wording. Changing them means editing quoted translation. Left for the scholar's decision (normalise style, keep or drop the description).
- `nawawi40` single source id `nawawi-api` and "Hadith N" references (Sec 3 #11) are not changed. Splitting by original collection needs data not in the raw file.
- `juzamma` pack title: the pack id suggests surahs 78 to 114 but holds surah 1 and 105 to 114. The description already says so; the id was not renamed to avoid breaking stored progress.
- Hadith chapter order and the "Muhammad ﷺ" wording in `seerah.1` were not otherwise changed.
- The seerah `reviewed:false` flag stays on all twelve items.
