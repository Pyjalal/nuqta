Name: x-arabic. You own app/src/content/packs/{arabicgrammar,arabicphrases,scholars,inventions}.json, content/arabic/ and docs/arabic-sources.md.
Write four large lesson packs in the exact schema of app/src/content/packs/alphabet.json and optics.json (units of 6 to 10 items, `requires` chains, a "track" string), at least 60 items each:
- arabicgrammar (domain "islam", order 27): the three kinds of word, definite and indefinite, gender, number, attached pronouns, idafah, nominal and verbal sentences, past, present and command forms, the ten verb forms with a regular root,
  the case endings. Plain examples you compose yourself in correct fully vowelled Arabic; never quote the Qur'an.
- arabicphrases (domain "islam", order 28): greetings, courtesy, the masjid, travel, food, numbers, time, family, with Arabic, transliteration and meaning.
- scholars (domain "science", track "Golden Age", order 52): men and women of learning across the Islamic world told through their works and places, e.g. Fatima al-Fihri, Karima al-Marwaziyya, Ibn Khaldun, al-Zahrawi, Maryam al-Asturlabi,
  al-Tusi, Ibn al-Nafis, al-Jazari, Abu Hanifah, al-Bukhari. Respectful, no portraits.
- inventions (domain "science", track "Golden Age", order 53): paper mills, the astrolabe, algebraic method, hospitals, water clocks, windmills, sugar and soap, glass, the crank and pump, navigation. Say clearly where an "invented by" claim is a popular legend.
Use facts with confusable distractors, sequences and stories (body plus 2 to 3 questions with explanations). Every source real and opened online now; `reviewed:false`. Check each file with validatePack from app/src/engine/index.ts, vary answer indexes, no duplicate ids.
