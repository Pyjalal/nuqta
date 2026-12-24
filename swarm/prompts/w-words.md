Name: w-words. You own app/src/features/words/ , app/public/data/words/, content/words/ and app/src/content/packs/quranwords.json.
Build "Words of the Qur'an" (كلمات القرآن), route /words, nav 'more': learn the words that occur most, so the Qur'an opens up.
- Script in content/words/ computes real frequencies from the project's own verified Tanzil Uthmani text or the api.alquran.cloud quran-uthmani edition (fetch once, cache outside app/). Never type or alter Qur'an text.
- About 300 high-frequency words and forms in 30 sets, each with root, plain meaning, count, and 2 example ayah references whose text is loaded at runtime with loadSurah from app/src/content/quran.ts and highlighted.
  Check roots and glosses against a published source (for example corpus.quran.com) and record it. `reviewed:false`.
- Root explorer: pick a root and see its family as a branching vegetal or star diagram (SVG), every form with meaning and count.
- "How much can you follow?": from the words the user has mastered, compute the real share of running words in the Qur'an, per surah too, precomputed compactly. This number must be true.
- Practice uses the existing engine through the pack quranwords.json (exact schema of alphabet.json, domain "islam", order 29, units of 10) and links to #/lesson/quranwords/<unit>.
Match the visual quality of features/wisdom and features/circuit. Data files under 60 kB gzip total, loaded only on this screen.
