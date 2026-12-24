# Review of the Arabic, scholars and inventions packs

All 278 items of the first draft were read one by one, then rebuilt as four packs with 349 items: `arabicgrammar` (114), `arabicphrases` (107), `scholars` (66) and `inventions` (62). This is a check by an AI reviewer, not by an Arabic teacher, a historian or a scholar. Every item keeps `reviewed: false`. The sources are in `docs/arabic-sources.md`.

The draft had been written without opening any source. Most of its cards were also statements, not questions, so the app could not ask them fairly. Nearly every item was therefore reworded. The list below gives the errors of fact and language. Numbers are those of the draft.

| What | Items |
| --- | --- |
| Major: wrong Arabic, wrong rule, wrong fact or a legend told as fact | 33 |
| Minor: a slip of vowel or transliteration, loose wording, an unclear or repeated card | 63 |
| Dropped: filler, recaps, traps or claims with no support | 16 cards, 5 of them also counted above |

`arabicphrases.json` was also invalid JSON (trailing commas).

## arabicgrammar

### Major

- 15 | بنت was the example for the ending ة, which it does not have | now مَدْرَسَةٌ; بِنْتٌ is taught as feminine by meaning
- 21 | "shirts" given as قَمَصٌ | now قُمْصَانٌ
- 24 | the dual was vowelled قِلْمَانِ and قِلَمَانِ, with a false rule that a number word takes a singular noun | now قَلَمَانِ, and the number word is only for stress
- 37 | possessive pronouns were said to act as the subject of a past verb | subject endings are now taught as a separate set
- 43 | a two-word phrase was presented as the middle of a chain | now a plain two-word iḍāfah
- 44 | the order was called "owner-first" while the example puts the owner last | now the thing owned comes first
- 49, 53 | the feminine verb ending was given as "ti" | it is -at; the kasrah only helps it join الْ
- 51 | هُوَ was said to be folded into the predicate | it is a separate word and the subject
- 60 | "sit!" given as اُجْلِسْ, ujlis | now اِجْلِسْ, ijlis
- 70, 72 | اِسْتَمَعَ was placed in Form X | it is Form VIII from س م ع. اِسْتَخْرَجَ means he extracted, not he asked for something to be brought out
- 75 | "the predicate after inna" takes the accusative | the noun after إِنَّ does; the predicate stays nominative
- 78 | the letters that carry case were wrong | alif and yāʾ for the dual, wāw and yāʾ for the sound masculine plural

### Minor

- 10 | the list of moon letters left some out | now complete
- 12 | an article and tanwīn were shown together as a step | that form is no longer printed
- 14 | "no feminine mark means masculine" | now "most", with أُمٌّ as an exception
- 16, 52, 54 | transliteration: ḥublā, n-nāfidhata, fataḥa
- 40, 41, 47 | rules worded as if they had no exceptions
- 63 | "ten forms" | rarer ones exist
- 64, 65 | meanings of Forms II and III made exact
- 73 | claimed too much about how dictionaries are arranged

## arabicphrases

### Major

- 33, 41 | كَمْ before the article, and a poor way to ask a price | now بِكَمِ التَّذْكِرَةُ؟, bi-kami t-tadhkiratu
- 49 | بِصَحَّتِكَ was misvowelled and taught as the reply to a sneeze | dropped
- 57, 59 | ثَمَنُهُ written thamamuhu | now thamanuhu
- 70 | اِبْنٌ said to mean any boy | it means a son; a boy is وَلَدٌ

### Minor

- 2, 7, 20, 60 | joining vowels and elided alif: s-salāmu, mā smuka, bāraka llāhu, kami s-sāʿatu
- 13, 16 | the same word twice in one unit | 16 is now لَوْ سَمَحْتَ
- 23, 26, 38, 61, 62 | unusual or bare wording replaced by common polite Arabic
- 30 | a stray shaddah on صَلَاة
- 31, 67 | هَلْ before the article | now هَلِ
- 36 | case after أَيّ explained rightly
- 43, 44, 50 | ṭaʿāmun, aruzzun and the accusative after أُرِيدُ
- 12, 52 to 56, 63, 66, 68, 69, 71 to 73 | several words on one card | now one word each

## scholars

### Major

- 20 | the astrolabe maker was called Maryam | no old source gives her a first name; she is al-Ijliyya
- 23 | the founding of the Qarawiyyin was told with a deed and a UNESCO claim | now: first recorded in the fourteenth century, with an inscription that names someone else and may have been moved
- 26 | Zaynab bint al-Kamal died "1240" | she lived 1248 to 1339. Sutayta was dropped: no page could be opened
- 35 | The Alchemy of Happiness was called al-Ghazali's autobiography | it is The Deliverer from Error
- 56 | a made-up scholar was used as a trap | dropped
- 7 | Baghdad's House of Wisdom | now follows Gutas: a palace library, with no early report of a Greek translation school

### Minor

- 2, 59 | garbled phrases ("the fictions of the treasury", "Ibn Khaldun's Epilogue")
- 8 | the title of al-Kindi's book
- 10 | al-Jahiz as an early evolutionist, and his death under books | the first is gone, the second is called a popular story
- 14 | al-Razi's comparison of two groups was treated as mere tradition | the Stanford Encyclopedia supports it
- 22, 39 | unsupported or misplaced claims
- 36 | the Nile story is now told as al-Qifti's report
- 41 | early and late accounts of Ibn Firnas are now kept apart
- 44 | Ibn Bajja died in 1139, not 1138
- 47 | no claim is made about al-Mudawwana, because no page on it could be opened
- Dropped: 32, 55, 57 and 60 (recaps, and unsupported stories about Ziryab)

## inventions

### Major

- 1 | the Talas prisoners were presented as history | the story is late, and paper was in Samarkand earlier
- 8 | a universal astrolabe credited to al-Sijzi | no support; now al-Zarqali of Toledo
- 29 | the crank began with al-Jazari | a crank and rod are known from a third-century sawmill
- 35, 43 | old mosques said to face Makkah very exactly | they differ, because several methods were used
- 39 | "cheque" derived from ṣakk | the English word comes from check in chess, from shāh
- 53 | "admiral" derived from amīr al-baḥr | from amīr; the longer form is a folk etymology

### Minor

- 9, 36 | the name Maryam again
- 13 | the date 1145 for the Latin algebra was not on the page | removed
- 26 | a "condensing coil" credited to Arabic chemists | removed
- 28 | "clear window" glass | replaced by enamelled glass
- 34 | Ibn Majid and Vasco da Gama | the story is now plainly denied
- 47 | the path from kohl to alcohol made exact
- 59 | the story of the meat | now a story only, since al-Razi died long before the Adudi hospital opened
- Dropped: 36, 50, 51, 55 to 58 and 60 (recaps and cards about the pack itself); 53 and 59 live on in new cards

## Open points for a teacher

- All Arabic should be read by a teacher. It was checked word by word against grammar and Wiktionary, and by a script that compares each vowelled word with its transliteration, but no native reader has seen it.
- The phrases are fully vowelled, standard Arabic. People drop many endings in speech. Decide whether to teach the pausal forms beside them.
- بَارَكَ اللَّهُ فِيكَ and جَزَاكَ اللَّهُ خَيْرًا are given as everyday courtesies. They also occur in hadith. No hadith is quoted.
- بِالْعَافِيَةِ and لَوْ سَمَحْتَ are common in some regions more than others.
- Fatima al-Samarqandi and Lubna rest on short general articles. The bridal-gift story is a report.
- Sinan ibn Thabit's examination of 931 is told "as commonly told"; the article cited doubts the usual reason for it.
- The date of birth of Ibn Sina, and of al-Ghazali, differs between good sources.
- Fourteenth-century Damascus: the size of al-Khalili's table comes from one article.
- Many history sources are encyclopaedia articles. Stronger ones would be better, above all for the four jurists.

## Checks that were run

- `validatePack`: passes for all four packs. Item ids are unique across the app.
- Every pair of Arabic and transliteration (388 pairs): two differ, both the usual spelling *ana* for أَنَا.
- Answers within a unit are distinct, and no answer is longer than 90 characters.
- Story questions: right answers are spread over the three places, and the right answer is the longest choice in about a quarter of them.
- `content.test.mjs`, `integration.test.mjs` and `tutor.test.mjs` pass.
