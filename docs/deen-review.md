# Deen packs: fact-check

Checked on 24 December 2026: surahs, prophets, khulafa, tajweedrules, adab, ramadan, hajj, aqidah and islamichistory (766 items, 177 story questions), and the citations in `app/src/features/faraid`. `quranwords` was not part of this check.

This is a check against sources by an AI agent, not a scholar's approval. Every item still says `reviewed: false`.

**How it was checked**

- Surahs: name, number, ayah count, place and order of all 114 were compared by script with `quran/index.json` and with the alquran.cloud metadata. No mismatch.
- Qur'an references: each one was looked up and read beside the statement it supports. No Qur'an Arabic is typed in any pack.
- Hadith: each number was read in the hadith-api editions. sunnah.com links use the same numbers.
- Fiqh: every ruling was compared with the Arabic of Mukhtasar al-Quduri and, for fasting, Nur al-Idah. Al-Hidayah and Maraqi al-Falah were used where those needed explaining.
- Aqidah: every item was compared with the Tahawiyyah, in English and in Arabic.
- Tajweed: the rules were compared with al-Jazariyyah and Tuhfat al-Atfal, with al-Tamhid for lahn, a commentary on al-Shatibiyyah for the special cases, and Tanzil for the pause marks.
- History: dates and map points were compared with Wikipedia articles, including the items marked `ih-std`. Wikipedia gave no map point for about a dozen places, so those points rest on general knowledge.

The corrections are in both the packs and `content/deen/*.mjs`. A rebuild gives the same files.

## Corrections

123 corrections: 24 high (a learner would have been taught something wrong, or a question had two right answers), 53 medium (misleading, incomplete or wrongly cited), 46 low.

### surahs

- [L] 29 theme lines: was "names of prophets without (AS)"; now "(AS) added after each name or group of names". Why: honorifics. Source: https://quran.com

### prophets

- [H] ibrahim-story: was "Each set, and each time he said he did not love the ones that set. He then turned … What did Ibrahim say about the star, the moon and the sun when they set? … Surah 6, ayah 76 and the following ayahs: each time he said he did not love those that set. … He did not love those that set … He chose the brightest of them … He asked..."; now "When the star set, he said he did not love those that set. When the moon set, he said that without his Lord’s guidance he would be astray. When the sun set, he declared himself free of what his people joined with Allah. He then turned … What did Ibrahim say when the star set? … Surah 6, ayah 76. The words about the moon (6:77...". Why: only 6:76 (the star) has these words; 6:77 and 6:78 say something else. Source: https://quran.com/6/76
- [H] nuh-reward: was "Said to his people, I do not ask you for any payment for this … Qur’an 26:109. Meaning: Nuh told his people he asked no reward for his message, as his reward was with the Lord of the worlds. … prophets-quran:26:109"; now "Said he had called his people night and day, but the more he called, the more they fled … Qur’an 71:5-6. Meaning: Nuh told his Lord that he had called his people night and day, and his call only made them flee further. … prophets-quran:71:5-6". Why: Hud, Salih, Lut and Shu‘ayb say the same words (26:127, 145, 164, 180), so two choices were right. Source: https://quran.com/26/127
- [M] khidr-story: was "Each time the servant explained that he had acted by Allah’s command, and he gave the reason (18:71-82)."; now "Each time the servant reminded him of his promise. When they parted, he explained the reason for each event and said he had not done it of his own accord (18:71-82).". Why: the explanation comes only at the parting. Source: https://quran.com/18/78
- [M] khalil-vs-kalim: was "The prophet to whom Allah spoke directly"; now "The prophet of whom Surah 4 says that Allah spoke to him with direct speech". Why: “the” prophet Allah spoke to was too absolute (see 2:253). Source: https://quran.com/4/164
- [M] ibrahim-khalil: was "The prophet whom Allah took as an intimate friend"; now "The prophet of whom the Qur’an says that Allah took him as an intimate friend". Why: the Prophet ﷺ said that Allah took him too as khalil (Muslim 532). Source: https://sunnah.com/muslim:532
- [M] yunus-fish: was "the fish swallowed him while he blamed himself"; now "the fish swallowed him while he was to blame". Why: mulim: one who has done something blameworthy. Source: https://quran.com/37/142
- [M] yunus-story: was "as he blamed himself (37:142)"; now "while he was to blame for leaving (37:142)". Why: as above. Source: https://quran.com/37/142
- [M] isa-story: was "Allah sent His spirit to her in the form of a man"; now "Allah sent the angel to her, called “Our Spirit”, in the form of a man". Why: made clear that the Spirit is the angel. Source: https://quran.com/19/17
- [M] seal-story: was "To follow only the last one"; now "To accept some and reject others". Why: the old wrong choice could be read as denying that all must now follow the Prophet ﷺ. Source: https://quran.com/4/150
- [L] ayyub: was "Qur’an 21:83. Meaning: He said harm had touched him and that his Lord is the most merciful of the merciful."; now "Qur’an 21:83. Meaning: He said harm had touched him and that his Lord is the most merciful of the merciful. The words “an excellent servant” are in 38:44.". Why: 21:83 does not contain “excellent servant”. Source: https://quran.com/38/44
- [L] ayyub-story: was "The Qur’an says no more about the harm than this."; now "The Qur’an does not say what the harm was.". Why: 38:41 does add “hardship and torment”. Source: https://quran.com/38/41
- [L] muhammad-seal … ahmad: was "one wrong choice only (“Not every prophet is named”)"; now "each now has two other prophets as wrong choices". Why: question quality. Source: https://quran.com/33/40

### khulafa

- [M] speak-story: was "Whoever speaks of them badly is not on the right path, and we speak only well of them."; now "We hate anyone who hates them or does not speak well of them, and we speak only well of them.". Why: “not on the right path” is said there of those who speak badly of the scholars, in a later article. Source: https://www.masud.co.uk/ISLAM/misc/tahawi.htm
- [L] ab-ridda: was "Campaigns against tribes that rebelled and against those who claimed prophethood"; now "Campaigns against tribes that withheld zakat or left Islam and against those who falsely claimed prophethood". Why: cause stated as in Bukhari 1399-1400. Source: https://sunnah.com/bukhari:1399
- [L] ab-story: was "several tribes of Arabia broke away, and some followed men who claimed to be prophets"; now "several tribes of Arabia left Islam or refused zakat, and some followed men who falsely claimed to be prophets". Why: as above. Source: https://sunnah.com/bukhari:1399
- [L] al-clan: was "Fatima bint Asad,"; now "Fatimah bint Asad (RA),". Why: honorific added. Source: https://en.wikipedia.org/wiki/Fatimah_bint_Asad
- [L] ab-quran: was "no hadith cited"; now "Sahih al-Bukhari 4986 cited". Why: read and confirmed. Source: https://sunnah.com/bukhari:4986
- [L] ut-copies: was "no hadith cited"; now "Sahih al-Bukhari 4987 cited". Why: read and confirmed. Source: https://sunnah.com/bukhari:4987
- [L] ab-title: was "no hadith cited"; now "Sahih al-Bukhari 3675 cited". Why: read and confirmed. Source: https://sunnah.com/bukhari:3675
- [L] ab-cave: was "no hadith cited"; now "Sahih al-Bukhari 3653 cited". Why: read and confirmed. Source: https://sunnah.com/bukhari:3653

### tajweedrules

- [H] sp-basmalah: was "Hafs allows saying the basmalah, a short sakt, or joining the two without basmalah … al-Shatibiyyah, on the special cases of Hafs."; now "Hafs always says the basmalah, except between Surah 8 and Surah 9 … al-Shatibiyyah, chapter on the basmalah: Asim says it between every two surahs. A sakt, or joining without basmalah, belongs to other readings such as Warsh. Between al-Anfal and at-Tawbah one stops, makes a sakt or joins, with no basmalah.". Why: sakt and wasl without basmalah are not in Hafs from Asim. Source: https://shamela.ws/book/95577/26
- [H] sp-sajdah: was "“the prostration at the verses marked for it in the mushaf”, no ruling, cited to al-Shatibiyyah"; now "wajib, fourteen places, with 22:77 excluded, cited to al-Quduri". Why: the mushaf marks 22:77 too; the Hanafi ruling was missing and the citation was wrong. Source: [quduri]
- [H] md-story: was "Which madd reaches six counts? … The necessary madd is six counts."; now "Which madd is always six counts in Hafs? … The necessary madd is always six. Madd leen may be two, four or six at a stop.". Why: madd leen can also be six, so two choices were right. Source: https://alitkaan.com/%D8%AA%D8%AD%D9%81%D8%A9-%D8%A7%D9%84%D8%A3%D8%B7%D9%81%D8%A7%D9%84/
- [M] sp-ishmam: was "Rounding the lips at the start of a pronounced letter in one word, Surah 12:11"; now "Rounding the lips without a sound during the doubled noon of one word, Surah 12:11". Why: ishmam is silent and falls in the merged noon, not at the start of a letter. Source: https://shamela.ws/book/95577
- [M] sf-story: was "A letter has one from each pair."; now "A letter has one from each pair, except that five letters stand between shiddah and rakhawah.". Why: al-Jazariyyah: “between soft and strong: lin umar”. Source: https://shamela.ws/book/12093
- [M] sf-rakhawah: was "The sound flows on after the point of exit"; now "The sound flows on as the letter is said; five letters are between this and shiddah". Why: the middle quality was missing. Source: https://shamela.ws/book/12093
- [M] ns-izhar: was "with no ghunnah or blending"; now "with no added ghunnah or blending". Why: a noon always has its own ghunnah. Source: https://alitkaan.com/%D8%AA%D8%AD%D9%81%D8%A9-%D8%A7%D9%84%D8%A3%D8%B7%D9%81%D8%A7%D9%84/
- [M] hv-letters: was "Kha, sad, dad, ghayn, ta, qaf, za"; now "Khaa (خ), sad (ص), dad (ض), ghayn (غ), heavy taa (ط), qaf (ق), zaa (ظ)". Why: plain “ta” and “za” could be read as the light letters ta and zay. Source: https://shamela.ws/book/12093
- [M] qq-story: was "kha, sad, dad, ghayn, ta, qaf and za … Five letters echo when they carry sukun: qaf, ta, ba, jim and dal. … Qaf, ta, ba, jim and dal."; now "khaa, sad, dad, ghayn, the heavy taa (ط), qaf and zaa (ظ) … Five letters echo when they carry sukun: qaf, the heavy taa (ط), ba, jim and dal. … Qaf, the heavy taa (ط), ba, jim and dal.". Why: as above. Source: https://shamela.ws/book/12093
- [M] sf-itbaq: was "four letters: sad, dad, ta, za"; now "four letters: sad (ص), dad (ض), taa (ط), zaa (ظ)". Why: as above. Source: https://shamela.ws/book/12093
- [M] wq-lazim: was "A small meem, meaning one should stop here"; now "A small meem: stop here, so that the meaning is not confused". Why: sense of the sign. Source: https://tanzil.net/docs/pause_marks
- [M] wq-story: was "a meem for a stop that is required"; now "a meem for a stop that should be kept so the meaning is not confused". Why: al-Jazariyyah: no stop in the Qur’an is a religious duty or forbidden except for a reason. Source: https://shamela.ws/book/12093
- [M] mk-count, mk-specific, mk-jawf, mk-halq, mk-deep, mk-lips, mk-khayshum, mk-tongue, mk-dad: was "tw-tuhfa"; now "tw-jazari:the points of exit of the letters". Why: Tuhfat al-Atfal has no chapter on the points of exit. Source: https://shamela.ws/book/12093
- [M] lam-shams, lam-qamar, lam-count: was "tw-jazari"; now "tw-tuhfa:the lam of the definite article". Why: this chapter is in Tuhfat al-Atfal, not in al-Jazariyyah. Source: https://alitkaan.com/%D8%AA%D8%AD%D9%81%D8%A9-%D8%A7%D9%84%D8%A3%D8%B7%D9%81%D8%A7%D9%84/
- [M] tj-lahn, tj-jali, tj-khafi: was "tw-jazari"; now "tw-tamhid:the meaning and kinds of lahn". Why: al-Jazariyyah does not define the two kinds of lahn. Source: https://shamela.ws/book/8194
- [M] tj-hafs: was "tw-jazari"; now "tw-wiki:Hafs from Asim". Why: a fifteenth-century poem cannot support a statement about today. Source: https://en.wikipedia.org/wiki/Hafs
- [M] tj-isti: was "tw-jazari"; now "tw-shatibi:the isti‘adhah". Why: not treated in al-Jazariyyah. Source: https://quran.com/16/98
- [M] tj-tartil: was "tw-jazari"; now "tw-wiki:tartil". Why: not treated in al-Jazariyyah. Source: https://quran.com/73/4
- [M] wq-lazim, wq-la: was "tw-jazari"; now "tw-tanzil:pause marks". Why: al-Jazariyyah does not describe printed signs. Source: https://tanzil.net/docs/pause_marks
- [L] md-leen: was "when stopping at the end of a word"; now "when stopping at the end of a word: two, four or six counts". Why: counts added. Source: https://alitkaan.com/%D8%AA%D8%AD%D9%81%D8%A9-%D8%A7%D9%84%D8%A3%D8%B7%D9%81%D8%A7%D9%84/
- [L] sp-tashil: was "Easing the second hamzah in one word, Surah 41:44"; now "Easing the second hamzah, required in one word, Surah 41:44". Why: optional tashil exists elsewhere (such as 6:143, 10:59, 27:59). Source: https://shamela.ws/book/95577
- [L] sf-infitah: was "The tongue does not touch the palate; all other letters"; now "The tongue stays open from the palate and is not pressed to it; all other letters". Why: letters such as qaf and jim do touch the palate. Source: https://shamela.ws/book/12093
- [L] ns-story: was "the letters of the Arabic alphabet. Every letter after a noon sakinah or tanween belongs to exactly one of the four rules."; now "the letters of the Arabic alphabet, counting the hamzah and not the silent alif. Every letter that can follow falls under one of the four rules. The next unit gives the one exception, inside a single word.". Why: clashed with izhar mutlaq in the next unit. Source: https://alitkaan.com/%D8%AA%D8%AD%D9%81%D8%A9-%D8%A7%D9%84%D8%A3%D8%B7%D9%81%D8%A7%D9%84/
- [L] qq-small: was "in the middle of a word"; now "in the middle of a word, or when reading on without stopping". Why: al-Jazariyyah: “make it clear when it has sukun, and clearer at a stop”. Source: https://shamela.ws/book/12093
- [L] hv-mnemonic: was "Khusa daghtin qizh"; now "Khussa daghtin qizh". Why: spelling. Source: https://shamela.ws/book/12093
- [L] sf-story: was "Sad, dad, ta and za."; now "Sad (ص), dad (ض), taa (ط) and zaa (ظ).". Why: as above. Source: https://shamela.ws/book/12093

### adab

- [H] mn-greet: was "Ask permission > Give salam > Sit and speak good words > Do not stay too long"; now "Give salam > Ask to enter > Enter with permission > Do not burden the host (Abu Dawud 5177)". Why: the Sunnah order is salam first, then asking. Source: https://sunnah.com/abudawud:5177
- [H] mn-anger: was "four steps in an order found in no hadith"; now "the order taught in Abu Dawud 4782: standing > sit > lie down". Why: the three cited hadith give no such order. Source: https://sunnah.com/abudawud:4782
- [M] par-mothers: was "She carried him with hardship upon hardship"; now "She carried him in weakness upon weakness". Why: 31:14 says weakness upon weakness; hardship is 46:15. Source: https://quran.com/31/14
- [M] mx-soft: was "Bukhari 6024: how the Prophet ﷺ answered rude words to Aishah (RA)"; now "Bukhari 6024: what the Prophet ﷺ told Aishah (RA) when visitors cursed him". Why: the curse was aimed at the Prophet ﷺ, not at Aishah (RA). Source: https://sunnah.com/bukhari:6024
- [L] eat-bismillah: was "Before eating, the Prophet ﷺ told a boy to"; now "The first thing the Prophet ﷺ told a boy to do when eating". Why: the same hadith also names the right hand and the near side, which were wrong choices. Source: https://sunnah.com/bukhari:5376
- [L] nb-jibril: was "Jibril kept advising me"; now "The Prophet ﷺ said: Jibril (AS) kept advising me". Why: speaker and honorific added. Source: https://sunnah.com/bukhari:6014
- [L] eat-three: was "said the Prophet ﷺ used to take three breaths."; now "said the Prophet ﷺ used to take three breaths. The breaths are taken away from the vessel, as Bukhari 5630 forbids breathing into it.". Why: removes an apparent clash with the item before it. Source: https://sunnah.com/bukhari:5630

### ramadan

- [H] intent-night: was "Valid from the night; if forgotten, it suffices until before midday"; now "Valid from the night; if forgotten, it suffices until before the legal midday (halfway between true dawn and sunset)". Why: Nur al-Idah: “before the middle of the day, which runs from dawn, on the soundest view”; this is earlier than zawal. Source: [nur]
- [H] intent-nafl: was "Valid if made before midday"; now "Valid if made before the legal midday (halfway between true dawn and sunset)". Why: as above. Source: [nur]
- [H] def-story: was "it still suffices until before midday. … A make-up day, a vow or an expiation fast needs its intention from the night. … may be intended until before midday."; now "it still suffices until before the legal midday (halfway between true dawn and sunset). … A make-up day, a vow with no fixed date or an expiation fast needs its intention from the night. … may be intended until before the legal midday.". Why: as above. Source: [nur]
- [H] gum: was "Chewing gum … Mukhtasar al-Quduri, Fasting (Siyam), Things that are Disliked for the Fasting Person."; now "Chewing plain mastic (‘ilk) that gives off nothing … Mukhtasar al-Quduri, Fasting (Siyam), Things that are Disliked for the Fasting Person. Al-Hidayah explains that this is because nothing of it reaches the inside. If parts of it do, the fast breaks, so sweetened or flavoured gum is not covered by this.". Why: would have taught that today’s sweetened gum does not break the fast. Source: [hidayah]
- [H] disliked-story: was "Tasting without need, chewing gum, and gathering saliva"; now "Tasting without need, chewing plain mastic, and gathering saliva". Why: as above. Source: [hidayah]
- [M] intent-make: was "The intention for a make-up fast, a vow or an expiation fast"; now "The intention for a make-up fast, a vow with no fixed date or an expiation fast". Why: a vow for a fixed day may be intended until the legal midday. Source: [nur]
- [M] backbite: was "The fast is not broken"; now "The fast is not broken, but it is a sin". Why: the item could read as permission (Bukhari 1903). Source: https://sunnah.com/bukhari:1903
- [M] janaba: was "The fast is sound, even if one stays in that state all day"; now "The fast is sound, though ghusl must not be delayed past a prayer". Why: “all day” could read as leave to miss prayers. Source: [nur]
- [M] kf-when: was "Expiation is due on someone who deliberately … , in Ramadan"; now "Expiation is due on someone who, while fasting Ramadan in its time, deliberately … ". Why: it applies only to the current Ramadan fast, not to a make-up day. Source: [nur]
- [M] ex-forbidden-days: was "Days on which it is forbidden to fast"; now "Days on which fasting is prohibitively disliked (makruh tahriman)". Why: the Hanafi term used in Nur al-Idah. Source: [nur]
- [M] it-def: was "Seclusion (I’tikaf)."; now "Seclusion (I’tikaf). Nur al-Idah: it is wajib when vowed, an emphasised communal sunnah in the last ten days of Ramadan, and recommended at other times. It makes fasting a condition for the vowed i‘tikaf only.". Why: ruling was missing, and fasting is not a condition for every i‘tikaf. Source: [nur]
- [M] fitr-time: was "When sadaqat al-fitr becomes obligatory"; now "When sadaqat al-fitr becomes wajib". Why: it is wajib, not fard. Source: [quduri]
- [M] fitr-story: was "used to seclude himself in the last ten days of Ramadan. … When does sadaqat al-fitr become obligatory?"; now "used to seclude himself in the last ten days of Ramadan (Sahih al-Bukhari 2026). … When does sadaqat al-fitr become wajib?". Why: hadith number added; term corrected. Source: https://sunnah.com/bukhari:2026
- [L] safe-seq: was "Stop eating > Remember the rule > Continue > Pray and complete the day"; now "Remember > Stop at once > Continue until sunset". Why: the old order was not a real sequence. Source: [quduri]
- [L] kf-seq: was "make-up day placed as step 4"; now "make-up day moved to the note". Why: the make-up day has no fixed place in the order. Source: [nur]
- [L] mu-mistake: was "Needs a make-up day but no expiation"; now "If it proves wrong, needs a make-up day but no expiation". Why: “then it became clear” is in the text. Source: [quduri]
- [L] ex-old: was "An old man who cannot fast"; now "An old man or woman who can no longer fast". Why: Nur al-Idah names both. Source: [nur]

### hajj

- [H] ar-time: was "between the decline of the sun and sunrise on the Day of Immolation"; now "between the decline of the sun on the 9th and dawn on the Day of Immolation". Why: al-Quduri: “to the rising of dawn”; arriving after dawn misses the hajj. Source: [quduri]
- [H] ar-valley: was "The valley of Arafah"; now "The valley of Uranah". Why: Batn Uranah; the old answer named the wrong place. Source: [quduri]
- [H] ud-who: was ", also on behalf of his minor children"; now "". Why: al-Quduri has this, but al-Hidayah says the main transmitted view (zahir al-riwayah) is that it is not wajib on behalf of his children. Source: [hidayah]
- [H] mis-after: was "Intercourse after the standing at Arafah … but a she-camel is due"; now "Intercourse after the standing at Arafah and before shaving … but a badanah (a camel or a cow) is due". Why: after shaving a sheep is due; for Hanafis a badanah is a camel or a cow. Source: [hidayah]
- [M] ob-who: was "Free, sane, healthy adults who can afford provision and transport, with a safe road"; now "Free, sane, healthy adult Muslims who can afford the journey beyond their home, needs and family’s upkeep, with a safe road". Why: conditions completed. Source: [quduri]
- [M] jr-hair: was "everything but women is then permitted"; now "everything except marital relations is then permitted". Why: clear and respectful wording. Source: [quduri]
- [M] tz-women: was "Women also become permitted"; now "Marital relations also become permitted". Why: as above. Source: [quduri]
- [M] ar-prayer: was "Mukhtasar al-Quduri, Pilgrimage (Hajj), Arafah."; now "Mukhtasar al-Quduri, Pilgrimage (Hajj), Arafah. Abu Hanifah: this joining is for those who pray with the imam. Whoever prays alone at his camp prays each in its own time.". Why: Hanafi condition added. Source: [quduri]
- [M] rt-raml: was "Quick steps in the first three circuits"; now "For men, quick steps in the first three circuits". Why: women do not do raml. Source: [quduri]
- [M] rt-valley: was "The pilgrim runs between the two green posts"; now "Men run between the two green posts; women walk". Why: women do not run. Source: [quduri]
- [L] st-three: was "Khif mosque"; now "Khayf mosque". Why: spelling. Source: [hidayah]
- [L] st-hasten: was "the third day of immolation; otherwise he pelts again on the fourth day"; now "the third day of immolation (the 12th); otherwise he pelts again on the fourth day (the 13th)". Why: dates added. Source: [quduri]
- [L] wj-muzd: was "For at least a moment after dawn on the 10th"; now "For at least a moment between dawn and sunrise on the 10th". Why: Maraqi al-Falah: after dawn and before sunrise. Source: [nur]
- [L] sa-defect: was "One that is blind, lame, emaciated"; now "One that is blind in one or both eyes, too lame to walk to the place, emaciated". Why: as in the text. Source: [quduri]
- [L] mis-arafah: was "Leaving Arafah before the imam"; now "Leaving Arafah before the imam, that is, before sunset". Why: meaning explained in al-Hidayah. Source: [hidayah]
- [L] rt-maqam: was "the Maqam of Ibrahim,"; now "the Maqam of Ibrahim (AS),". Why: honorific. Source: [quduri]

### aqidah

- [H] bk-uncreated: was "No, it is not created like the speech of human beings"; now "No. It is the speech of Allah and is not created, unlike human speech". Why: the old wording could be read as “created, but in another way”. Source: [tahawi-ar]
- [H] bk-story: was "It is not created in the way that human speech is created. … The creed says the Trustworthy Spirit came down with it."; now "It is not created, unlike human speech. … The creed says the Trustworthy Spirit came down with it. This is Jibril (AS); see Qur’an 26:193-194.". Why: as above; the Spirit named. Source: [tahawi-ar]
- [H] ld-dajjal: was "A sign of the Hour named in the creed => The appearance of the Dajjal"; now "Al-Dajjal => The deceiver whose appearance is one of the signs of the Hour". Why: the descent of Isa was offered as a wrong option, but it is also such a sign. Source: https://www.masud.co.uk/ISLAM/misc/tahawi.htm
- [H] ld-isa: was "The return of Isa => The descent of Isa ibn Maryam from heaven is a sign of the Hour"; now "Isa ibn Maryam (AS) before the Hour => His descent from heaven …". Why: reworded with its pair; honorific. Source: https://www.masud.co.uk/ISLAM/misc/tahawi.htm
- [H] ld-sun: was "Another sign named in the creed => The rising of the sun … and the emergence of the Beast"; now "The sun before the Hour => It will rise from where it sets". Why: “another sign” fitted several options. Source: https://www.masud.co.uk/ISLAM/misc/tahawi.htm
- [H] ld-story: was "The splitting of the Moon … The fall of Makkah … the descent of Isa ibn Maryam, the sun … The descent of Isa ibn Maryam … It names the descent of Isa."; now "The migration to Madinah … The building of the Ka‘bah … the descent of Isa ibn Maryam (AS), the sun … The descent of Isa ibn Maryam (AS) … It names the descent of Isa (AS).". Why: Qur’an 54:1 itself ties the splitting of the moon to the Hour, so it cannot be a wrong option. Source: https://quran.com/54/1
- [M] an-story: was "It names two groups of noble angels who write down our actions, the Kiraman Katibin, and the Angel of Death"; now "It names the noble angels who write down our actions, the Kiraman Katibin, and the Angel of Death". Why: the creed has no “two groups”. Source: [tahawi-ar]
- [M] an-spirit: was "The one who came down with the Qur’an"; now "Jibril (AS), who came down with the Qur’an". Why: named. Source: https://quran.com/26/193
- [M] a1-living: was "and is eternally active and never sleeps"; now "and is the Sustainer of all (al-Qayyum) who never sleeps". Why: “eternally active” does not carry the meaning of qayyum. Source: [tahawi-ar]
- [M] ms-khalil: was "Ibrahim in the creed"; now "Ibrahim (AS) in the creed". Why: honorific. Source: https://www.masud.co.uk/ISLAM/misc/tahawi.htm
- [M] ms-musa: was "Musa in the creed"; now "Musa (AS) in the creed". Why: honorific. Source: https://www.masud.co.uk/ISLAM/misc/tahawi.htm
- [M] fa-ten: was "The Companions promised the Garden"; now "The number of Companions the creed names as promised the Garden". Why: others were also given this good news in sound hadith. Source: https://www.masud.co.uk/ISLAM/misc/tahawi.htm
- [M] bk-human: was "(no caution)"; now "note added: judging any particular person is left to scholars". Why: a learner must not apply takfir to people. Source: https://www.masud.co.uk/ISLAM/misc/tahawi.htm
- [M] bk-mushabbih: was "(no caution)"; now "note added: judging any particular person is left to scholars". Why: a learner must not apply takfir to people. Source: https://www.masud.co.uk/ISLAM/misc/tahawi.htm
- [L] ms-claim: was "A claim to prophethood after him"; now "… after Muhammad ﷺ". Why: cue did not say who. Source: https://www.masud.co.uk/ISLAM/misc/tahawi.htm
- [L] ms-all: was "He was sent to"; now "Those to whom Muhammad ﷺ was sent". Why: cue did not say who. Source: https://www.masud.co.uk/ISLAM/misc/tahawi.htm
- [L] au-unsure: was "cited to the opening on the oneness of Allah"; now "cited to the passage after the people of the qiblah". Why: wrong part of the creed. Source: https://www.masud.co.uk/ISLAM/misc/tahawi.htm

### islamichistory

- [H] nabawi: was "options included “622 CE, Madinah” beside “622 CE, Madinah (Masjid al-Nabawi)”"; now "options now Badr, Makkah, Farewell Pilgrimage". Why: two right answers. Source: https://en.wikipedia.org/wiki/Prophet's_Mosque
- [H] quba: was "options included “622 CE, Madinah” twice in different words"; now "options now Badr, Makkah, Farewell Pilgrimage". Why: two right answers (Quba is in Madinah). Source: https://en.wikipedia.org/wiki/Quba_Mosque
- [M] damascus-mosque: was "705 CE; about 705 to 715"; now "706 CE; about 706 to 715". Why: 705 is the year al-Walid became caliph; work began in 706. Source: https://en.wikipedia.org/wiki/Umayyad_Mosque
- [M] ottoman-story: was "his successor Selim I … was founded by Osman I at about 1299 CE"; now "his grandson Selim I … was founded by Osman I in about 1299 CE". Why: Bayezid II ruled between them. Source: https://en.wikipedia.org/wiki/Selim_I
- [M] cap1: was "Seat of the Prophet ﷺ and the first four caliphs, with a short exception"; now "Seat of the Prophet ﷺ and the first three caliphs". Why: Ali (RA) governed from Kufa. Source: https://en.wikipedia.org/wiki/Kufa
- [M] seats-story: was "Which city followed Damascus as the main Abbasid capital? … Baghdad, founded 762."; now "Which city did the Abbasids found in 762 as their capital? … Al-Mansur founded Baghdad in 762.". Why: Damascus was the Umayyad capital, not an Abbasid one. Source: https://en.wikipedia.org/wiki/Round_City_of_Baghdad
- [M] abbasid-story: was "until Samarra took over in 836."; now "until Samarra took over in 836. The court returned to Baghdad in 892.". Why: left the reader thinking Baghdad was never capital again. Source: https://en.wikipedia.org/wiki/Samarra
- [L] osman: was "The traditional date"; now "The traditional date, about 1299". Why: date is approximate. Source: https://en.wikipedia.org/wiki/Osman_I
- [L] kosovo: was "An Ottoman victory in the Balkans."; now "Losses were heavy and both rulers, Murad I and Prince Lazar, were killed. It is usually counted as an Ottoman victory.". Why: reliable accounts are scarce and the outcome is debated. Source: https://en.wikipedia.org/wiki/Battle_of_Kosovo
- [L] samarra: was "It stands on the Tigris"; now "It was the seat of the caliphs until 892. It stands on the Tigris". Why: end date added. Source: https://en.wikipedia.org/wiki/Samarra
- [L] minaret: was "Built around 850 under al-Mutawakkil; the date is approximate."; now "The mosque was built from about 848 to 851 under al-Mutawakkil.". Why: dates made exact. Source: https://en.wikipedia.org/wiki/Great_Mosque_of_Samarra
- [L] dome: was "Built under Abd al-Malik"; now "Built under Abd al-Malik, 691 to 692 CE (72 AH)". Why: range given. Source: https://en.wikipedia.org/wiki/Dome_of_the_Rock
- [L] azhar: was "It became a university"; now "Work began in 970 and the first Friday prayer was held in 972. It became a university". Why: dates completed. Source: https://en.wikipedia.org/wiki/Al-Azhar_Mosque
- [L] granada1238: was "The Alhambra was built"; now "Muhammad I ibn al-Ahmar, emir since 1232, settled in Granada in 1238. The Alhambra was built". Why: explains which date is meant. Source: https://en.wikipedia.org/wiki/Emirate_of_Granada
- [L] seljuk-story: was "Nizam al-Mulk opened the Nizamiyya"; now "Nizam al-Mulk founded the Nizamiyya". Why: 1065 is the founding. Source: https://en.wikipedia.org/wiki/Nizamiyya_of_Baghdad
- [L] abbasid: was "Abbas ibn Abd al-Muttalib"; now "al-Abbas ibn Abd al-Muttalib (RA)". Why: honorific. Source: https://en.wikipedia.org/wiki/Abbasid_Caliphate
- [L] rashidun-story: was "Three battles and two garrison cities"; now "Three battles and a new city". Why: only one city is in the story. Source: https://en.wikipedia.org/wiki/Fustat
- [L] caliphate: was "The end of the last caliphate of the Ottoman line."; now "On 3 March 1924 (1342 AH), by the Grand National Assembly of Turkey.". Why: unclear sentence replaced. Source: https://en.wikipedia.org/wiki/Abolition_of_the_Caliphate
- [L] death: was "In 11 AH;"; now "In Rabi al-Awwal, 11 AH;". Why: month added. Source: https://en.wikipedia.org/wiki/Muhammad

[quduri]: https://raw.githubusercontent.com/OpenITI/0450AH/master/data/0428AbuHusaynQuduri/0428AbuHusaynQuduri.Mukhtasar/0428AbuHusaynQuduri.Mukhtasar.Sham19Y0124336-ara1
[nur]: https://shamela.ws/book/12117
[hidayah]: https://shamela.ws/book/11820
[tahawi-ar]: https://raw.githubusercontent.com/OpenITI/0325AH/master/data/0321Tahawi/0321Tahawi.MatnCaqida/0321Tahawi.MatnCaqida.JK000126-ara1

## For a scholar to look at

**Fiqh**

- `ramadan.gum`: the classical texts speak of mastic that gives off nothing. The item now says that sweetened or flavoured gum is not covered. Please confirm the wording.
- `ramadan.ex-eight`: the eight excuses come from the English edition of Nur al-Idah. The Arabic text checked does not number them this way.
- `ramadan.it-def`: fasting is given as a condition for vowed i'tikaf only, as in Nur al-Idah. Other Hanafi texts discuss the sunnah i'tikaf too.
- `ramadan.ex-forbidden-days` and other "disliked" items: please confirm which are tahrimi and which are tanzihi.
- `hajj.ud-who`: al-Quduri makes udhiyah due on a father for his minor children. Al-Hidayah reports the main transmitted view that it is not wajib for them. The item now follows al-Hidayah and mentions both.
- `hajj`: "Fard Rites" and "Wajib Acts" are the English translator's headings. The lists agree with Maraqi al-Falah.
- `tajweedrules.sp-sajdah`: now states the Hanafi ruling (wajib, fourteen places, not 22:77).

**Aqidah**

- `bk-human` and `bk-mushabbih` repeat the creed's words on unbelief. A caution was added that judging a person is left to scholars. Decide whether beginners should see these two items at all.
- `a1-direction`, on limits, limbs and directions, is read differently by the Maturidi and Athari schools. The item gives only the creed's words.
- `fa-def` gives faith as affirmation and acceptance, which is the Hanafi definition. Other Sunni schools add deeds.

**Qur'an and tajweed**

- Makki and Madani labels follow the Tanzil catalogue. Scholars differ on several surahs, for example 13, 22, 55, 76, 83, 98 and 99.
- The one-line surah themes are Nuqta's own summaries.
- Surah 12:11 can be read with ishmam or rawm. Easing the hamzah is also allowed in a few other words, and 69:28 has an optional sakt. The pack teaches only the main cases.

**Prophets and history**

- Khidr is written with (AS), though scholars differ on whether he was a prophet.
- `prophets`: the paraphrases labelled "Meaning:" need a scholar's reading.
- `khulafa`: clans and titles agree with general references. The books cited for them (Ibn Kathir and al-Suyuti) are linked only to a search page, and were not read.
- `islamichistory.kosovo`: the outcome is debated. The item says it is usually counted as an Ottoman victory.

## Not changed, for the app's authors

- `app/src/features/faraid/solver.ts`, line 76: the hadith on the nearest male relative is correct but has no number. It is Sahih al-Bukhari 6732 (https://sunnah.com/bukhari:6732) and Sahih Muslim 1615 (https://sunnah.com/muslim:1615a).
- `docs/deen-sources.md` still says that only al-Bukhari is cited in `adab`. Two items now cite Sunan Abi Dawud (5177 and 4782, both graded sahih).
- The links for al-Shatibiyyah in `tajweedrules` and for Ibn Kathir and al-Suyuti in `khulafa` open an archive.org search, not the book itself.
