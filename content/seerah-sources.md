# Seerah content source and validation notes

The generator is `content/seerah.mjs`. It exports `seerahPack()` without performing I/O. The content agent writes its returned value to `app/src/content/packs/seerah.json`.

## Rights and method

The historical source is Ibn Hisham's medieval Arabic **al-Sirah al-Nabawiyyah**, preserving Ibn Ishaq's account. The underlying medieval work is public domain. The pack contains original English educational paraphrases and original questions, offered as CC0-1.0. It reproduces neither a modern English translation nor modern critical apparatus. Rights in a hosting site's interface, editing or added notes are not claimed to be public domain.

An openly accessible Arabic scan is available from [Arabic Wikisource](https://upload.wikimedia.org/wikisource/ar/2/24/السيرة_النبوية_لابن_هشام.pdf). The pack's individual source records point to readable Arabic chapter transcriptions. Each record states the underlying text's public-domain status and distinguishes it from modern editorial material. This is not a claim that the hosting websites have licensed their entire databases under CC0.

**Ar-Raheeq al-Makhtum** was investigated as a possible cross-reference but its modern English publisher's edition states that rights are reserved. No passage or translation from that edition is bundled or assigned an open licence. The pack therefore relies on Ibn Hisham, an explicitly permitted source in the assignment, rather than inventing permission for a modern translation.

## Chapter references

1. **Makkah and the Year of the Elephant:** Ibn Hisham, birth and upbringing of the Messenger ﷺ; [birth chapter transcription](https://hadits.net/ar/sirah/books/ibn-hisham-taha/141), together with the expedition of the elephant in the Arabic work. No exact day of birth is asserted. The CE year is a conventional approximate map date.
2. **A life of trust:** Ibn Hisham, [marriage to Khadijah (RA)](https://rosettalibrary.com/read/sirat-ibn-hisham/ar/48). The account connects the trading arrangement to truthfulness and reliability and gives age twenty-five at marriage. Disputed details of the marriage arrangements and travel miracles are excluded.
3. **The beginning of revelation:** Ibn Hisham, [beginning of revelation and revelation of the Qur'an](https://hadits.net/ar/sirah/first-revelation). The page groups the relevant Arabic chapters. No Qur'an words are generated or reproduced.
4. **Seeking safety in Abyssinia:** Ibn Hisham, [first migration to Abyssinia](https://hadits.net/ar/sirah/books/ibn-hisham/344-1). The account explicitly gives refuge from persecution and the justice of the ruler as the reasons for this migration. The regional marker is not an assertion of an archaeological site.
5. **Loss and the journey to Ta’if:** Ibn Hisham, [seeking support from Thaqif](https://hadits.net/ar/sirah/books/ibn-hisham-taha/351), following the deaths of Abu Talib and Khadijah (RA). The text reports seeking protection and acceptance of the message. Detailed dialogue and the disputed strength of individual reports are avoided.
6. **The pledges at Aqabah:** Ibn Hisham, [the first pledge and Mus‘ab ibn Umayr (RA)](https://hadits.net/ar/sirah/books/ibn-hisham/454); the later pledge is in the same work's subsequent Aqabah chapters. The first pledge concerns faith and conduct; the later pledge includes protection. The marker represents the Aqabah area.
7. **The Hijrah to Madinah:** Ibn Hisham, [migration of the Messenger ﷺ](https://hadits.net/ar/sirah/books/ibn-hisham/503). This covers Abu Bakr (RA), departure, travel, arrival and mosque building. The lunar calendar's epoch refers to the Hijrah year; the prose does not claim that its first day was the day of arrival.
8. **A community tested at Badr:** Ibn Hisham, [the great battle of Badr](https://hadits.net/ar/sirah/books/ibn-hisham-taha/486). The account is deliberately concise, without contested exact headcounts or invented speeches. Date: Ramadan, 2 AH.
9. **Uhud and the defence of Madinah:** Ibn Hisham, [Uhud](https://hadits.net/ar/sirah/books/ibn-hisham/797) and [the Trench in 5 AH](https://hadits.net/ar/sirah/books/ibn-hisham/951). These are explicitly distinguished as events in 3 AH and 5 AH. The map marker locates Uhud, not the full extent of the later trench. No physical description or graphic account is included.
10. **Peace at Hudaybiyah:** Ibn Hisham, [Hudaybiyah, the pledge and agreement](https://hadits.net/ar/ibnhisham/73). The chapter describes the intended umrah, negotiations, return and later visit in original words. Date: 6 AH.
11. **The return to Makkah:** Ibn Hisham, [causes of the march and opening of Makkah](https://hadits.net/ar/sirah/books/ibn-hisham/1126). The breach involving allied tribes, public safety and removal of idols are summarised. The text says limited fighting, avoiding an inaccurate claim that no fighting occurred. Date: Ramadan, 8 AH.
12. **The Farewell Pilgrimage:** Ibn Hisham, [Farewell Pilgrimage](https://hadits.net/ar/sirah/books/ibn-hisham/1338). The summary includes widely attested duties in the addresses without presenting a stitched modern “Farewell Sermon” as a single verbatim text. Date: 10 AH.

All source URLs were checked through web search during production. Some hosts reject the browsing tool's direct page-open request even when their chapter text is search indexed; this access limitation is not presented as a source review by a scholar.

## Editorial limits

- Every story has `reviewed: false`. These are educational summaries awaiting scholar review.
- Each story has three substantive short paragraphs and three questions with explanations.
- Twelve chapters run chronologically from the Year of the Elephant through the Farewell Pilgrimage.
- Gregorian dates and map locations are approximate navigation aids. The desc and relevant chapter prose state this. The date of the Prophet's ﷺ birth is not treated as an undisputed exact CE year.
- Prophet references use ﷺ; named Companions use (RA). Historical relatives who were not Companions do not receive that label.
- No physical descriptions, images, generated Qur'an quotations or invented dialogue appear.

Validation performed by importing the actual generator in Node and checking twelve unique unit and item identifiers, sequential prerequisites, source presence, three paragraphs, three valid questions, non-empty text, `reviewed: false`, and numeric geographic metadata.
