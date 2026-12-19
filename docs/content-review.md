# Nuqta content review: preparation for a Hanafi scholar

Reviewer: `content-review` (automated read-only audit, not a scholar). Date: 2026-12-19.

Scope: `app/src/content/packs/*.json`. Fiqh packs `wudu` (36 items) and `salah` (45 items) and the `seerah` pack (12 chapters) were checked item by item. `adhkar`, `juzamma`, `pillars`, `nawawi40`, `names99`, `alphabet` and `learning` received structural and wording checks only. Nothing in this file was changed in the packs.

How to read this: I compared each statement with what I reliably recall of Nur al-Idah (al-Shurunbulali), Mukhtasar al-Quduri, and for seerah Ibn Hisham and al-Raheeq al-Makhtum. I had no text of these books open during the audit. Confidence means my confidence that the item is a real problem, not that my correction is right. Where I am unsure of the relied-upon position I say so. The scholar's judgement overrides everything here. No finding below is a ruling.

Overall result: the fiqh packs are cautious and mostly match the standard Hanafi positions. I found no statement I am highly confident is wrong. The main weaknesses are missing conditions, a few fard/wajib/sunnah classifications that need checking, and source citations that are too coarse to verify.

---

## 1. Items that may be wrong or not the relied-upon Hanafi position

| # | Item id | What it says | Relied-upon Hanafi position (as I recall it) | Confidence it is a problem |
|---|---|---|---|---|
| 1 | `salah.prostrate` (and `salah.nose`) | Under the fard unit: "Place the forehead and nose in prostration." Under wajib: nose and forehead together are wajib. | Placing the forehead is the fard element of sujud. Placing the nose with it is wajib in the fatwa position. Abu Hanifa's own view allowed either forehead or nose alone, and the two companions required the forehead. The fard item folds the nose into the fard sentence, so a learner may read the nose as fard. Split them: forehead fard, nose wajib. | Medium |
| 2 | `salah.bismillah` | "Say Bismillah quietly before al-Fatihah in each rakat." | The Hanafi books I recall differ on whether Bismillah before al-Fatihah is recited in every rakat or only in the first (a difference reported between Abu Yusuf and Muhammad). I cannot say which Nur al-Idah gives. The item states "each rakat" without qualification. | Medium-low. Needs verification against the text. |
| 3 | `salah.takbir` | "The opening takbir is essential to entering salah." Note says al-Quduri lists it among "six essentials". | Quduri does list six items preceding prayer, with takbir al-tahrima the sixth. Later Hanafi texts classify takbir al-tahrima as a condition (shart) of the prayer, not as one of the pillars (arkan: standing, recitation, ruku, sujud, final sitting). The item sits in the unit "The essential acts" next to the pillars. Not wrong, but the classification needs a scholar's wording. | Low-medium |
| 4 | `wudu.right` | Filed under the sunnah unit: "Begin with the right arm and right foot before the left." | In Hanafi sources I recall, beginning with the right is a mustahabb/adab matter, not a sunnah of the wudu list. The text says Nur al-Idah "includes" it in its description, which is vague. The unit title ("A complete wudu") may be covering it, but the classification word is missing. | Low-medium |
| 5 | `adhkar.evening` | Arabic is given with `بِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ`, claimed as "the evening wording actually preserved in Abu Dawud 5068". | In the narrations I recall, the evening form ends with "wa ilayk al-masir" rather than "al-nushur", and the morning form uses "bika asbahna ... ilayk al-nushur". The pack's own note says other narrations vary. This is hadith text, not fiqh, but the claim "actually preserved" should be checked against the bundled Abu Dawud data. | Low-medium (could be a dataset difference) |

No item in `wudu` was found to state a position contrary to Hanafi law.

---

## 2. Items that are imprecise, ambiguous or missing an important condition

| # | Item id | Issue |
|---|---|---|
| 1 | `wudu.sleep` | Gives only "seat no longer firmly settled" and "lying down". Missing: sleep in a prayer posture (standing, bowing, prostrating in the sunnah manner) is treated differently in Hanafi books, and sleeping while leaning on something that would fall if removed breaks wudu. The conditions are the whole ruling. |
| 2 | `wudu.blood` | "Flows beyond its point of exit" omits the usual Hanafi wording: it must flow to a place that must be purified (in wudu or ghusl). Also silent on pus and watery discharge from sores, which the books group with blood. |
| 3 | `wudu.toilet` | Lists urine, stool, wind. The texts state it as anything exiting the two passages, including madhy, wady and similar. Items on those exist nowhere in the pack. |
| 4 | `wudu.vomit` | "A mouthful" is not defined. Hanafi books define it (what cannot be held back without effort). The note defers to a teacher, which is acceptable but incomplete. |
| 5 | `wudu.laugh` and `salah.laugh` | Neither separates the three levels the books separate (smile; laughter heard only by oneself; laughter heard by others). Only the loud level breaks wudu; the middle level breaks the prayer but not wudu. `salah.laugh` omits the conditions "adult, awake, in a prayer with ruku and sujud" that `wudu.laugh` states. Both omit that funeral prayer and the prostration of recitation are outside the rule. |
| 6 | `wudu.face` | "Between the ears" is a short form of the standard boundary (hairline to chin, and from earlobe to earlobe). Beard handling is absent. Acceptable for an introduction but flag it. |
| 7 | `wudu.ghusl-required` | Omits the wet dream case (finding the discharge after waking) and the condition for menstrual bleeding (ghusl after it stops, and the relevant limits). The note already refers the learner to a teacher. |
| 8 | `wudu.tayammum-need` | Says "water is unavailable" without the Hanafi measure of distance (about a mile) or the condition of severe cold, and gives no hint that delaying until the end of the time is preferred if water is expected. |
| 9 | `wudu.tayammum-material` | "Soil, sand or stone" is correct in spirit but omits that the relied-upon view includes things of the earth's kind (such as lime) and excludes wood, metals, grain and ash. A learner may infer the opposite. |
| 10 | `wudu.tayammum-end` | Does not state that sighting or gaining water while already in prayer also ends it. |
| 11 | `wudu.barriers` | "Tight ring must be moved". The books distinguish a loose ring (water usually passes) from a tight one. Fine, but the loose case is not stated. |
| 12 | `wudu.seq` | Sequence omits the intention of each sunnah act and the right/left detail for the ears. It says "wash the face, arms and feet three times" but the sequence steps give no count. Note and steps differ slightly. |
| 13 | `salah.recite` | Calls recitation fard "for the imam and the person praying alone" without the minimum measure (a verse of sufficient length or three short verses) or that fard recitation is required in only two rakats of a fard prayer. The following wajib items cover some of this, but the fard item stands alone in a quiz. |
| 14 | `salah.intention` | "Identify the obligatory prayer being performed" is accurate for fard prayers. Missing: voluntary prayers need only a general intention; the learner may take the rule as universal. |
| 15 | `salah.qibla` | "Faces its direction" is right for someone far from Makkah. Missing: a person who can see the Kaabah must face the Kaabah itself. |
| 16 | `salah.raise` | Does not say how high. Hanafi texts give a difference for men (to the ears) and women (to the shoulders). Without it a learner may use a different position. |
| 17 | `salah.transitions` and `salah.seq` | Neither mentions "sami'a Allahu liman hamidah" and "rabbana lakal-hamd" (who says which), which a learner will otherwise omit. The sequence also omits the hand placement and the two sittings' posture. |
| 18 | `salah.qunut` | Omits the takbir with raised hands before the qunut supplication, which Hanafi texts include. |
| 19 | `salah.turn` | "Turning the chest" lacks the condition that deliberate or prolonged turning invalidates, while an unintended turn corrected at once is treated differently. |
| 20 | `salah.excess-move` | "Excessive" is undefined. The books give measures. The note defers to a teacher. |
| 21 | `salah.deliberate-hadath` | Deliberately avoids the Hanafi rule of continuing after an involuntary loss of wudu (building on the prayer). Saying "start again" is safe, but a scholar should confirm that the pack is deliberately not teaching the other option. |
| 22 | `salah.calm` | Says calmness is wajib, which is the position of Abu Hanifa and Muhammad. Abu Yusuf held it fard. Hanafi books note this disagreement; the pack states one view as plain fact. |
| 23 | `salah.salam` | "Wajib" is right per the position I recall. The books also state that exiting the prayer by one's own act is fard (a point of Abu Hanifa); the pack does not mention this, so the fard list is shorter than some Hanafi lists. |
| 24 | `salah.fatihah` and `salah.later-fatiha` | Both correct as I recall. In the third and fourth rakats of a fard prayer the books give a choice among reciting al-Fatihah, silence, or tasbih, with reciting preferred. "Sunnah" without that choice can read as a stricter rule. |
| 25 | `salah.witr-time` | "After Isha": the books require witr to be after Isha is prayed (order), not merely after Isha time has begun. The note about delaying to the night is fine. |
| 26 | `salah.eat-drink` | The remnant between the teeth is left to a "separate issue". Hanafi books give a size measure. Acceptable if the app links it to a scholar. |
| 27 | `salah.speech` | States forgetful speech invalidates, which is the Hanafi view. It omits that sounds of pain, a reply to a sneeze and a response to a greeting are all counted as speech. |
| 28 | `salah.clean` | "Legally unexcused impurity" hides the Hanafi measures (the size of a dirham for heavy impurity, a quarter for light). Pack says it is out of scope; acceptable. |
| 29 | `seerah.2` | "Mother of most of his children": the standard account is that Khadijah (RA) bore all of his children except Ibrahim (RA). "Most" understates it. |
| 30 | `seerah.5` | Does not give the order of the two deaths, and skips the Isra and Mi'raj, which sits between the Year of Sorrow and the Aqabah pledges in the usual chronology. Not an error but a gap in a chapter path that claims to be a complete route. |
| 31 | `seerah.6` | The first pledge was twelve men, the second seventy-three men and two women. The text says "a group" and "a larger group" which is correct but unspecific. The place marker "Aqabah, Mina" applies to both meetings. |
| 32 | `seerah.10` | Lists the umrah-next-year term but omits the ten-year truce and the clause about returning those who came without a guardian's permission, which explains why "some terms were difficult". |
| 33 | `seerah.11` | "Restraint rather than unrestricted revenge" is accurate but omits that a small number of named individuals were excluded from the general amnesty. A scholar may want it stated or deliberately omitted. |
| 34 | `seerah.12` | The addresses also included the abolition of riba and the completion of the religion; the text lists some items. Also, the path ends at 10 AH and does not include the passing of the Prophet ﷺ in 11 AH. |
| 35 | `seerah.8` Q3 | "Which statement best describes Badr?" with the right answer phrased as an abstract summary. The other options are obviously wrong, so the question teaches nothing. Wording, not accuracy. |

---

## 3. Source citations that look wrong, too vague or inconsistent

| # | Where | Problem |
|---|---|---|
| 1 | All `wudu` and `salah` items | `src` is a free-text title ("Nur al-Idah, Book of Purification: Sunnahs of wudu") and the pack also uses that string as the source `id`. The SPEC defines `src` as a short id. Titles do not give a chapter name, section name or page. I could not verify the chapter titles themselves; they may not match the headings in the printed or online edition. They should be checked and given as the book's own chapter names. |
| 2 | `wudu`, `salah` source URLs | Every Nur al-Idah source points at one page: `damas-original.nur.nu/00_DATA/Kutub/Arabic/Nur-al-Idah.html` (the whole book). Every Quduri source points at `usul.ai/ar/t/mukhtasar-4`. Neither deep-links to the cited section. A reviewer cannot check a claim without searching. The `usul.ai` identifier `mukhtasar-4` is not obviously Quduri's Mukhtasar; I could not confirm it. |
| 3 | `salah.laugh`, `salah.speech` | Cited to "Mukhtasar al-Quduri, Description of prayer". In my recollection Quduri treats what invalidates prayer in its own section. Medium-low confidence. |
| 4 | `salah.takbir`, `salah.stand`, `salah.recite`, `salah.bow`, `salah.prostrate`, `salah.final-sit` | Cited to Quduri's "Description of prayer" while the pack's own unit header says the pillars are given by Nur al-Idah. Two books for one list is acceptable, but the pack should say which book gives the classification (fard vs wajib), because the books word them differently. |
| 5 | `wudu.laugh` | Cited to Nur al-Idah "Nullifiers of wudu" but also the prayer-invalidating rule is in the prayer book. The item combines both. |
| 6 | `seerah.3` | `src` names Ibn Hisham but the URL is `hadits.net/ar/sirah/first-revelation`, while the other chapters use paths under `ibn-hisham`. This one may not be Ibn Hisham's text. |
| 7 | `seerah.2` | URL is `rosettalibrary.com/read/sirat-ibn-hisham/ar/48`, a different host from the others, with no indication of edition. |
| 8 | `seerah.9` | `src` holds two sources in one string ("seerah-source-9: ...; seerah-trench: ..."), unlike every other item. Code that resolves `src` to one source id will fail to find it. |
| 9 | All `seerah` items | Citations are to an online mirror, not to a named edition (Ibn Hisham, al-Sira al-Nabawiyya, tahqiq of al-Saqqa et al., or Taha Abd al-Rauf Sa'd). al-Raheeq al-Makhtum, the other source named in the brief, is not cited at all. Some facts (the year of the Trench, the two Aqabah pledges, the Farewell address contents) are standard in later books rather than quoted from Ibn Hisham. |
| 10 | `adhkar` | Sources are from a JSON hadith dataset (`fawazahmed0/hadith-api`) with a numbering scheme "Book 43, Hadith 296". That numbering is the dataset's own, not the standard Abu Dawud number. Note says "graded sahih in the source dataset", which is a dataset label, not a scholarly grading. |
| 11 | `nawawi40` | Single source `nawawi-api` for all 42 items; hadith reference is given only as "Hadith N". Original narrators' collections are named inside the text but not in `src`. |

---

## 4. Qur'an text, honorifics, physical description, ruling-like wording

### Qur'an text
- `juzamma`: all 80-plus items are references only (`surah`, `ayah`, `quranRef`); the pack carries no typed Qur'an text. This is correct per SPEC rule 3. Note the pack is named `juzamma` but contains only surahs 1 and 105 to 114; surahs 78 to 104 are absent. The title may mislead.
- `wudu`, `salah`, `seerah`, `adhkar`, `names99`, `alphabet`, `learning`, `pillars`: I found no typed ayah. Arabic in `adhkar` is hadith text from the dataset. The Arabic in `names99` is from the AlAdhan API dataset.
- `nawawi40`: contains Qur'anic phrases only inside hadith translations. I did not verify whether any ayah is quoted in Arabic.
- Cannot confirm from the packs alone that the Arabic is unaltered from the source; a byte comparison with the source dataset should be run before release.

### Honorifics
- Seerah: every mention of the Prophet carries the ﷺ sign and every Companion has (RA). I found no missing honorific in `seerah`. I could only grep, not read every sentence in context.
- `seerah.3` names Jibril with no honorific. Angels and prophets (alayhi al-salam) are normally followed by a prayer for peace. Medium confidence.
- `salah`: the two mentions of the Prophet carry ﷺ. `wudu` makes no mention.
- `nawawi40` and `pillars` use mixed styles: "(ra)", "(may Allah be pleased with him)", "(peace and blessings of Allah be upon him)" and ﷺ. This differs from the project's own convention (ﷺ and "(RA)"). The text is a retained dataset translation, so the scholar should decide whether to normalise it.
- In `pillars.jibril` the text writes "'Umar (RA)" and "Messenger of Allah ﷺ", which follows the convention.

### Physical description
- `pillars.jibril` (the Hadith of Jibril) says the visitor was "a man dressed in extremely white clothes and with very black hair". This is a description of the angel Jibril in human form, and it is in the hadith itself. SPEC rule 2 forbids depicting angels; text is not a depiction, but a scholar should decide whether it stays. The same words appear in `nawawi40.2`.
- No description of the Prophet ﷺ or of any Companion was found in `wudu`, `salah` or `seerah`. I searched for beard, hair, tall, face, eyes, complexion and similar words; the only hits were water-and-skin sentences in `wudu` and the Jibril description above.

### Wording that reads as a ruling
- `wudu` and `salah` items use plain statements ("breaks wudu", "invalidates salah", "is fard", "is wajib"). This is description of the school's position, but the form is unqualified. Examples a reviewer may want softened or prefixed ("In the Hanafi school, ..."): `wudu.toilet`, `wudu.blood`, `wudu.vomit`, `wudu.sleep`, `salah.speech`, `salah.eat-drink`, `salah.laugh`, `salah.turn`.
- Imperatives in `salah.cover`, `salah.clean`, `salah.fatihah-first` and all `adhkar` notes ("Say three times ...") read as instructions. The `adhkar` items give counts, which are stated in the hadith, but the app is not meant to issue rulings.
- `nawawi40.14`, `nawawi40.24`, `nawawi40.30` quote hadith containing prohibitions and the capital-punishment hadith. They are quoted texts. A scholar should confirm that the app presents them as quoted hadith only.
- `wudu.tayammum-need`, `wudu.ghusl-required` and `salah.deliberate-hadath` include guidance to ask a teacher. Good practice; `wudu.sleep`, `wudu.blood`, `salah.laugh` and `salah.turn` have no such note.
- Every item is marked `reviewed:false`. That is accurate and should stay until a scholar signs off.

---

## 5. Priorities for the scholar

1. Fard, wajib and sunnah classification in the salah pack: forehead (fard) versus nose (wajib); calmness (ta'dil) and the Abu Yusuf difference; takbir al-tahrima as shart or part of the essentials; exiting the prayer by one's own act; the first and final tashahhud; qunut and its takbir; salam.
2. The Bismillah question: first rakat only or every rakat before al-Fatihah.
3. Nullifiers of wudu with their conditions: sleep postures, the definition of "flowing" blood and pus, "a mouthful" of vomit, and the three levels of laughter in prayer.
4. Tayammum: distance and cold conditions, the permitted earth materials, and what ends it, including in prayer.
5. Ghusl: causes (including the wet dream) and the menstrual and postnatal conditions.
6. Which of these conditions the beginner lessons may omit, and where each should send the learner to a teacher.
7. Seerah chronology: first and second Aqabah pledges (counts), the Isra and Mi'raj gap, the exclusions from the Makkah amnesty, the Farewell addresses, and the end of the path at 10 AH.
8. Honorific convention: add an honorific after Jibril; decide on normalising the dataset hadith style.
9. The physical description of Jibril in the Hadith of Jibril (`pillars.jibril`, `nawawi40.2`).
10. Citations: replace whole-book URLs and title-as-id sources with chapter-level references and an edition; add al-Raheeq al-Makhtum where it is the real basis for a seerah fact.
11. The morning and evening wording of Abu Dawud 5068 and the dataset's "sahih" label.

---

## Counts

| Section | Count |
|---|---|
| 1. Possibly wrong or not the Hanafi position | 5 |
| 2. Imprecise or missing a condition | 35 |
| 3. Citation problems | 11 |
| 4. Honorific, description, ruling-wording and Qur'an-text findings | 13 |
| Total | 64 |
