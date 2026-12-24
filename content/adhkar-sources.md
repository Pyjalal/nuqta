# Daily remembrance source record

Arabic is extracted programmatically, without rewriting or normalisation, from downloaded original Arabic hadith records in the fawazahmed0/hadith-api repository.
The pack contains ten items in two units. English meanings and teaching notes are original plain-language paraphrases. Every item has `reviewed:false`; no scholar review is claimed.

## Open data and licence

- Arabic Sahih Muslim: https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-muslim.json
- Arabic Sunan Abi Dawud: https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-abudawud.json
- Repository licence: https://github.com/fawazahmed0/hadith-api/blob/1/LICENSE — Unlicense, public-domain dedication. This is the repository's stated licence; no text is copied from the independent verification site's English translation.
- Retrieval date: 2026-12-19. Original responses are kept, Brotli-compressed (read them with `content/raw.mjs`), in `content/raw/adhkar-ara-muslim.json.br` and `content/raw/adhkar-ara-abudawud.json.br`.

## Reference verification

The dataset's `hadithnumber` is its API index. For Sahih Muslim it differs from the familiar hadith number, which is held in `arabicnumber`. Sources display the familiar reference and link to the exact API record.

| Reference | API index | Teaching point | Independent reference |
| --- | --- | --- | --- |
| Sunan Abi Dawud 5068 | 5068 | Morning and evening supplications; this narration uses “resurrection” in both forms | https://sunnah.com/abudawud:5068 |
| Sunan Abi Dawud 5088 | 5088 | Protection supplication three times morning and evening | https://sunnah.com/abudawud:5088 |
| Sunan Abi Dawud 5074 | 5074 | Well-being in this world and the next; explicitly labelled opening excerpt | https://sunnah.com/abudawud:5074 |
| Sahih Muslim 2692 | 6843 | Glory and praise one hundred times morning and evening | https://sunnah.com/muslim:2692 |
| Sahih Muslim 591 | 1334 | Seeking forgiveness three times after prayer, followed by the peace supplication | https://sunnah.com/muslim:591 |
| Sahih Muslim 593a | 1338 | Declaration of oneness and acknowledging Allah as giver after salam | https://sunnah.com/muslim:593a |
| Sahih Muslim 597a | 1352 | Tasbih, tahmid and takbir thirty-three each, then one declaration completing one hundred | https://sunnah.com/muslim:597a |

The three selected Sunan Abi Dawud reports are graded sahih in the downloaded dataset. Sahih Muslim reports belong to that collection. Reports with disputed or weak grading encountered during selection were omitted.
No Qur'an text is included in this pack.

## Rebuilding and validation

Import `adhkarPack()` from `content/adhkar.mjs` to obtain the SPEC pack object. Call `fetchAdhkarSources(true)` to refresh raw responses. Run `node content/adhkar.mjs --fetch` to fetch missing responses and print the complete pack. Run `node content/adhkar.mjs --validate` to validate unique item ids, source references, nonempty strings and review flags, and print item counts. Construction asserts that every Arabic excerpt exists verbatim in its exact source record.
