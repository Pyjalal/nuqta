Name: w-deen. You own app/src/content/packs/{surahs,prophets,khulafa,tajweedrules,adab,ramadan,hajj,aqidah,islamichistory}.json, content/deen/ and docs/deen-sources.md.
Write nine large lesson packs. Match the exact schema of app/src/content/packs/seerah.json and optics.json (domain "islam", add "track" string, orders 30 to 38, units of 6 to 10 items, `requires` chains).
Use rich kinds: facts with confusable distractors, sequences, and stories (body paragraphs plus 2 to 3 questions with explanations). At least 60 items per pack; surahs has all 114 (name, meaning,
Makki/Madani, ayah count, main theme; take name, count and place from surahList() data in app/src/content/quran.ts, never from memory).
- prophets: the Prophets named in the Qur'an, told only from what the Qur'an itself says, with surah:ayah references in src/quranRef. No Isra'iliyyat. "(AS)" after names, ﷺ for the Prophet Muhammad.
- khulafa: the four Rightly Guided Caliphs (RA): respectful, mainstream Sunni, no polemic about disputes among Companions.
- tajweedrules: noon sakinah and tanween, meem sakinah, madd, qalqalah, makharij, sifat, stopping signs (Hafs from Asim).
- adab: manners of eating, greeting, speech, neighbours, parents, seeking knowledge, with hadith collection and number.
- ramadan, hajj: Hanafi rulings only, citing al-Hidayah, Nur al-Idah or Mukhtasar al-Quduri by chapter. aqidah: the six articles by al-Aqidah al-Tahawiyyah.
- islamichistory: Madinah to the Ottomans, places and dates with meta lat/lon/year.
Hard rules: never write Qur'an Arabic text yourself; give the reference and an English paraphrase labelled as meaning. Cite a hadith number only if you verified it online now (use web tools or
https://api.hadith.gading.dev or the fawazahmed0 hadith-api); otherwise leave the item out. `reviewed:false` on all. Validate every pack with validatePack from app/src/engine and check that answer indexes are varied.
