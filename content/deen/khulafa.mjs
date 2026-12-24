import { F, Q, T, U, fix } from './lib.mjs';

const P = '\uFDFA';
// Items cite the source the detail was checked against. Mainstream Sunni presentation; no comment is made on disputes among the Companions.
const t = (key, tr, en, note, conf) => F(key, tr, en, note, { src: 'khulafa-tahawi', conf });
const w = (key, tr, en, note, conf) => F(key, tr, en, note, { src: 'khulafa-wiki', conf });
const b = (key, tr, en, note, conf) => F(key, tr, en, note, { src: 'khulafa-sira', conf });

export const meta = {
  id: 'khulafa', title: 'The Rightly Guided Caliphs', titleAr: '\u0627\u0644\u062E\u0644\u0641\u0627\u0621 \u0627\u0644\u0631\u0627\u0634\u062F\u0648\u0646', order: 32, icon: 'crescent',
  track: 'Prophets and history', src: 'khulafa-wiki',
  desc: 'Abu Bakr, Umar, Uthman and Ali (RA): who they were, how long they served, and what the Muslim community did under each. Told with respect and without argument about disputes among the Companions. Awaiting scholar review.'
};
export const sources = [
  { id: 'khulafa-tahawi', title: 'al-Tahawi, al-\u2018Aqidah al-Tahawiyyah, English translation by Iqbal Ahmad Azami (masud.co.uk): the order of the caliphate, the ten promised the Garden, and how to speak of the Companions', url: 'https://www.masud.co.uk/ISLAM/misc/tahawi.htm', license: 'Cited for the facts only. Nuqta summaries and questions are original, CC0-1.0.' },
  { id: 'khulafa-wiki', title: 'Reign dates, battles and places checked against the summaries of the Wikipedia articles on Abu Bakr, Umar, Uthman, Ali, the Ridda wars, Yarmouk, al-Qadisiyyah, the Siege of Jerusalem (637), Fustat and Nahavand', url: 'https://en.wikipedia.org/wiki/Rashidun_Caliphate', license: 'Facts only; the article text is CC BY-SA and is not reproduced. Nuqta summaries and questions are original, CC0-1.0.' },
  { id: 'khulafa-sira', title: 'Standard Sunni biographical works: Ibn Kathir, al-Bidayah wa-l-Nihayah, and al-Suyuti, Tarikh al-Khulafa\u2019 (consulted as the common reference for clans, titles and the gathering of the Qur\u2019an; not re-read line by line for this pack)', url: 'https://archive.org/search?query=tarikh+al-khulafa', license: 'Facts only. Nuqta summaries and questions are original, CC0-1.0.' },
  { id: 'khulafa-bukhari', title: 'Sahih al-Bukhari, the hadith numbers given in the notes, read in the hadith-api edition eng-bukhari (fawazahmed0/hadith-api)', url: 'https://github.com/fawazahmed0/hadith-api', license: 'Hadith numbers and short facts only. Nuqta paraphrases and questions are original, CC0-1.0.' }
];

export const units = [
  U('The four in order', [
    t('ord1', 'The first Rightly Guided Caliph', 'Abu Bakr al-Siddiq (RA)', 'al-Tahawiyyah: the caliphate went first to Abu Bakr after the death of the Messenger ' + P + '.', ['ord2', 'ord3', 'ord4']),
    t('ord2', 'The second Rightly Guided Caliph', 'Umar ibn al-Khattab (RA)', 'al-Tahawiyyah: then to Umar ibn al-Khattab.', ['ord1', 'ord3', 'ord4']),
    t('ord3', 'The third Rightly Guided Caliph', 'Uthman ibn Affan (RA)', 'al-Tahawiyyah: then to Uthman.', ['ord1', 'ord2', 'ord4']),
    t('ord4', 'The fourth Rightly Guided Caliph', 'Ali ibn Abi Talib (RA)', 'al-Tahawiyyah: and then to Ali ibn Abi Talib.', ['ord1', 'ord2', 'ord3']),
    b('khalifah', 'Khalifah', 'A successor, the one who leads the Muslims after the Messenger ' + P, 'The word means successor. The four caliphs after the Prophet ' + P + ' are called al-Khulafa\u2019 al-Rashidun.'),
    b('rashidun', 'al-Khulafa\u2019 al-Rashidun', 'The Rightly Guided Caliphs', 'The title given by Sunni Muslims to the first four caliphs. al-Tahawiyyah calls them the Rightly Guided Caliphs and upright leaders.', ['khalifah']),
    Q('order-seq', 'Put the four caliphs in the order of their caliphate', ['Abu Bakr al-Siddiq (RA)', 'Umar ibn al-Khattab (RA)', 'Uthman ibn Affan (RA)', 'Ali ibn Abi Talib (RA)'], 'This is the order given in al-\u2018Aqidah al-Tahawiyyah.', { src: 'khulafa-tahawi' }),
    T('four-story', 'After the Messenger ' + P, [
      'When the Messenger of Allah ' + P + ' passed away, the Muslims chose Abu Bakr al-Siddiq (RA) to lead them. The Sunni creed of Imam al-Tahawi lists the caliphate in order: Abu Bakr, then Umar ibn al-Khattab, then Uthman, then Ali ibn Abi Talib (RA).',
      'The creed calls them the Rightly Guided Caliphs and upright leaders. Their caliphates together cover about thirty years, from 632 to 661 CE (11 to 40 AH).'
    ], [
      ['Who was the first caliph?', 'Abu Bakr (RA)', 'Umar (RA)', 'Ali (RA)', 'The caliphate went first to Abu Bakr al-Siddiq.'],
      ['Which caliph comes third in the order?', 'Uthman (RA)', 'Ali (RA)', 'Umar (RA)', 'The third is Uthman ibn Affan.']
    ], { src: 'khulafa-tahawi' })
  ]),

  U('Abu Bakr al-Siddiq (RA)', [
    b('ab-clan', 'Abu Bakr (RA): his clan within Quraysh', 'Banu Taym', 'Abu Bakr was from Banu Taym, a clan of Quraysh.', ['um-clan', 'ut-clan', 'al-clan']),
    fix(w('ab-title', 'Abu Bakr (RA): the title given by the Prophet ' + P, 'al-Siddiq, the one who affirms the truth', 'Sahih al-Bukhari 3675. On Mount Uhud the Prophet ' + P + ' called him a siddiq, and Sunni Muslims know him by this title.', ['um-title', 'ut-title']), { src: 'khulafa-bukhari:3675', reference: 'Sahih al-Bukhari 3675' }),
    w('ab-reign', 'Abu Bakr (RA): years as caliph', '632 to 634 CE (11 to 13 AH)', 'He ruled from 632 until his death in 634.', ['um-reign', 'ut-reign', 'al-reign']),
    w('ab-ridda', 'Abu Bakr (RA): the Ridda wars', 'Campaigns against tribes that withheld zakat or left Islam and against those who falsely claimed prophethood, 632 to 633 CE', 'The campaigns began soon after the death of the Prophet ' + P + ' and ended the next year.', ['um-hijri', 'ut-copies', 'um-qadisiyyah']),
    fix(b('ab-quran', 'Abu Bakr (RA): the Qur\u2019an', 'Had Zayd ibn Thabit (RA) gather the written Qur\u2019an into one collection, after many reciters were lost at Yamamah', 'Sahih al-Bukhari 4986. The first gathering of the written Qur\u2019an into one collection took place in his caliphate.', ['ut-copies', 'um-hijri', 'ab-ridda']), { src: 'khulafa-bukhari:4986', reference: 'Sahih al-Bukhari 4986' }),
    b('ab-successor', 'Abu Bakr (RA): his successor', 'He named Umar ibn al-Khattab (RA) to follow him', 'Abu Bakr consulted and nominated Umar as the next caliph.', ['um-successor', 'ut-successor']),
    fix(b('ab-cave', 'Abu Bakr (RA): the Hijrah', 'The Prophet\u2019s ' + P + ' companion on the journey and in the cave', 'Sahih al-Bukhari 3653. The Prophet ' + P + ' told him in the cave not to fear for two whose third is Allah; Qur\u2019an 9:40 speaks of the same cave.', ['ab-title']), { src: 'khulafa-bukhari:3653', reference: 'Sahih al-Bukhari 3653' }),
    w('ab-age', 'Abu Bakr (RA): the length of his caliphate', 'About two years', 'From 632 to 634 CE.', ['um-len', 'ut-len', 'al-len']),
    T('ab-story', 'Abu Bakr (RA) steadies the community', [
      'After the death of the Prophet ' + P + ' in 632 CE, several tribes of Arabia left Islam or refused zakat, and some followed men who falsely claimed to be prophets. Abu Bakr (RA) sent armies against them. These campaigns are called the Ridda wars and ended in 633.',
      'In the same caliphate, after many who had memorised the Qur\u2019an were lost at the battle of Yamamah, Zayd ibn Thabit (RA) was told to gather the written Qur\u2019an into one collection. Abu Bakr (RA) died in 634 and named Umar (RA) to succeed him.'
    ], [
      ['What are the campaigns against the breakaway tribes called?', 'The Ridda wars', 'The Hijri wars', 'The Yamamah treaty', 'The Ridda wars ran from 632 to 633.'],
      ['Who gathered the written Qur\u2019an under Abu Bakr (RA)?', 'Zayd ibn Thabit (RA)', 'Ali ibn Abi Talib (RA)', 'Abu Ubaydah (RA)', 'Zayd ibn Thabit (RA) gathered it into one collection.'],
      ['Whom did Abu Bakr (RA) name as his successor?', 'Umar (RA)', 'Uthman (RA)', 'Zayd (RA)', 'He named Umar ibn al-Khattab.']
    ], { src: 'khulafa-sira' })
  ]),

  U('Umar ibn al-Khattab (RA)', [
    b('um-clan', 'Umar (RA): his clan within Quraysh', 'Banu Adi', 'Umar ibn al-Khattab was from Banu Adi.', ['ab-clan', 'ut-clan', 'al-clan']),
    b('um-title', 'Umar (RA): his well-known title', 'al-Faruq, the one who separates truth from falsehood', 'Umar is widely known by this title.', ['ab-title', 'ut-title']),
    w('um-reign', 'Umar (RA): years as caliph', '634 to 644 CE (13 to 23 AH)', 'He ruled from August 634 until he was assassinated in 644.', ['ab-reign', 'ut-reign', 'al-reign']),
    w('um-hijri', 'Umar (RA): the calendar', 'The Hijri calendar was introduced in his time', 'It counts years from the Hijrah of the Prophet ' + P + ' from Makkah to Madinah.', ['ab-ridda', 'ut-copies']),
    w('um-qadisiyyah', 'Umar (RA): al-Qadisiyyah, November 636 CE', 'A decisive victory over the Sasanian army', 'The battle took place between the armies of the caliphate and the Sasanian Empire.', ['um-yarmuk', 'um-jerusalem']),
    w('um-yarmuk', 'Umar (RA): the battle of Yarmuk', 'A decisive victory that ended Byzantine rule in Syria', 'It was fought near the Yarmuk River.', ['um-qadisiyyah', 'um-jerusalem']),
    w('um-jerusalem', 'Umar (RA): Jerusalem, 636 to 638 CE', 'The Patriarch surrendered the city on the condition that he would submit only to the caliph', 'The siege began in November 636 under Abu Ubaydah (RA); the city surrendered after about six months.', ['um-yarmuk', 'um-qadisiyyah']),
    b('um-successor', 'Umar (RA): choosing his successor', 'He named six Companions to consult, and they chose Uthman (RA)', 'Umar did not name one person. He asked a small council to choose.', ['ab-successor', 'ut-successor']),
    T('um-story', 'Umar (RA) and the growth of the lands', [
      'During Umar\u2019s ten years as caliph, Muslim armies won the battle of the Yarmuk, which ended Byzantine rule in Syria, and the battle of al-Qadisiyyah against the Sasanian Empire in November 636. Jerusalem surrendered after a siege that began in 636. The Patriarch Sophronius would submit only to the caliph himself.',
      'Fustat, the first capital of Egypt under Muslim rule, was built by Amr ibn al-As (RA) after the conquest of Egypt in 641. The battle of Nahavand in 642 broke the Sasanian army. Umar (RA) was also the caliph in whose time the Hijri calendar was introduced.'
    ], [
      ['Who would the Patriarch of Jerusalem submit to?', 'Only the caliph', 'Only a general', 'Only a council', 'He agreed to surrender on condition that he submit only to the caliph.'],
      ['Which calendar was introduced in Umar\u2019s time?', 'The Hijri calendar', 'The solar year of the Persians', 'The Roman calendar', 'The Hijri calendar counts from the Hijrah.'],
      ['Who built Fustat?', 'Amr ibn al-As (RA)', 'Abu Ubaydah (RA)', 'Zayd ibn Thabit (RA)', 'Amr ibn al-As built it after the conquest of Egypt in 641.']
    ], { src: 'khulafa-wiki' }),
    F('um-len', 'Umar (RA): the length of his caliphate', 'About ten years', 'From 634 to 644 CE.', { src: 'khulafa-wiki', conf: ['ab-age', 'ut-len', 'al-len'] })
  ]),

  U('Uthman ibn Affan (RA)', [
    b('ut-clan', 'Uthman (RA): his clan within Quraysh', 'Banu Umayya', 'Uthman ibn Affan was from Banu Umayya.', ['ab-clan', 'um-clan', 'al-clan']),
    b('ut-title', 'Uthman (RA): his well-known title', 'Dhu al-Nurayn, the one with two lights', 'He married two daughters of the Prophet ' + P + ' in turn.', ['ab-title', 'um-title']),
    w('ut-reign', 'Uthman (RA): years as caliph', '644 to 656 CE (23 to 35 AH)', 'He was the longest-reigned of the four, ruling from 644 until he was assassinated in 656.', ['ab-reign', 'um-reign', 'al-reign']),
    fix(b('ut-copies', 'Uthman (RA): the Qur\u2019an', 'Had the Qur\u2019an copied into standard copies and sent to the main cities', 'Sahih al-Bukhari 4987. The copies were made from the pages kept by Hafsah (RA), and kept Muslims reciting from one written text.', ['ab-quran', 'um-hijri']), { src: 'khulafa-bukhari:4987', reference: 'Sahih al-Bukhari 4987' }),
    b('ut-successor', 'Uthman (RA): how he became caliph', 'The council of six named by Umar (RA) chose him', 'The council was named by Umar (RA) before his death.', ['ab-successor', 'um-successor']),
    w('ut-len', 'Uthman (RA): the length of his caliphate', 'About twelve years', 'From 644 to 656 CE.', ['ab-age', 'um-len', 'al-len']),
    b('ut-end', 'Uthman (RA): the end of his caliphate', 'He was killed in Madinah in 656 CE (35 AH)', 'Sunnis honour him as a martyr and hold back from judging the Companions in the events around it.', ['um-reign']),
    T('ut-story', 'Uthman (RA) and one written text', [
      'Uthman ibn Affan (RA) became caliph in 644 after the council of six chose him. He is the third Rightly Guided Caliph and the longest-serving of the four, with about twelve years.',
      'He is most famous for having the Qur\u2019an copied into standard copies and sent to the main cities. In Sunni tradition he is also known as Dhu al-Nurayn, since he married two of the Prophet\u2019s ' + P + ' daughters in turn. He was killed in Madinah in 656 CE (35 AH).'
    ], [
      ['What is Uthman (RA) most famous for?', 'Standard copies of the Qur\u2019an', 'The Hijri calendar', 'The Ridda wars', 'He had the Qur\u2019an copied and sent to the main cities.'],
      ['Which title is given to Uthman (RA)?', 'Dhu al-Nurayn', 'al-Faruq', 'al-Siddiq', 'He married two daughters of the Prophet ' + P + ' in turn.'],
      ['Who chose Uthman (RA) as caliph?', 'The council of six named by Umar (RA)', 'The tribes of Yemen', 'Abu Bakr (RA) by name', 'Umar (RA) named six Companions, and they chose Uthman.']
    ], { src: 'khulafa-sira' })
  ]),

  U('Ali ibn Abi Talib (RA)', [
    b('al-clan', 'Ali (RA): his clan within Quraysh', 'Banu Hashim', 'Ali was born to Abu Talib and Fatimah bint Asad (RA), in the family of the Prophet ' + P + '.', ['ab-clan', 'um-clan', 'ut-clan']),
    w('al-family', 'Ali (RA): his relation to the Prophet ' + P, 'His cousin and son-in-law, raised in his household', 'Ali was brought up in the household of the Messenger of Allah ' + P + '.', ['ab-title']),
    w('al-reign', 'Ali (RA): years as caliph', '656 to 661 CE (35 to 40 AH)', 'He ruled from 656 until he was assassinated in 661.', ['ab-reign', 'um-reign', 'ut-reign']),
    w('al-len', 'Ali (RA): the length of his caliphate', 'Nearly five years', 'From 656 to 661 CE.', ['ab-age', 'um-len', 'ut-len']),
    b('al-fatimah', 'Ali (RA): his wife', 'Fatimah (RA), the daughter of the Prophet ' + P, 'Ali married Fatimah, and their children were the grandchildren of the Prophet ' + P + '.', ['ut-title']),
    b('al-kufa', 'Ali (RA): his capital', 'Kufa, in Iraq', 'Kufa stands on the Euphrates, about 170 km south of Baghdad.', ['ab-ridda']),
    b('al-end', 'Ali (RA): the end of his caliphate', 'He was assassinated in 661 CE (40 AH)', 'He was the fourth and last of the Rightly Guided Caliphs.', ['um-reign', 'ut-end']),
    T('al-story', 'Ali (RA), the fourth caliph', [
      'Ali ibn Abi Talib (RA) was the cousin of the Prophet ' + P + ', and he grew up in the Prophet\u2019s household. He married Fatimah (RA), the Prophet\u2019s daughter.',
      'He became caliph in 656 and moved his capital to Kufa. His years as caliph were a painful time for the Muslims, with disputes among the Companions. Sunni belief is to love every Companion and say only good of them (see the unit on speaking about the Companions). He was killed in 661 CE (40 AH).'
    ], [
      ['Where was Ali\u2019s capital?', 'Kufa', 'Damascus', 'Cairo', 'Ali moved his capital to Kufa.'],
      ['How is Ali (RA) related to the Prophet ' + P + '?', 'His cousin and son-in-law', 'His uncle', 'His grandson', 'He was a cousin and married Fatimah (RA).']
    ], { src: 'khulafa-sira' })
  ]),

  U('The ten promised the Garden', [
    t('ten', 'The ten whom the Messenger ' + P + ' named as promised the Garden', 'Abu Bakr, Umar, Uthman, Ali, Talhah, Zubayr, Sa\u2018d, Sa\u2018id, Abd al-Rahman ibn Awf and Abu Ubaydah ibn al-Jarrah (RA)', 'al-Tahawiyyah lists these ten and says the Messenger ' + P + ' bore witness that they would be in the Garden.'),
    t('ten-count', 'How many Companions are listed in al-Tahawiyyah as promised the Garden by name', 'Ten', 'The creed names ten.'),
    t('ubaydah', 'The Companion whose title was the trustee of this Ummah', 'Abu Ubaydah ibn al-Jarrah (RA)', 'al-Tahawiyyah gives this title to Abu Ubaydah ibn al-Jarrah.', ['ab-successor']),
    t('love', 'The creed on loving the Companions', 'Loving them is part of Islam, part of faith and part of excellent behaviour', 'Hatred of them is, in the words of the creed, unbelief, hypocrisy and rebelliousness.'),
    t('excess', 'The creed on any one Companion', 'We do not go to excess in love for any one of them, and we do not disown any of them', 'This is the Sunni balance.'),
    t('speech', 'The creed on how to speak of the Companions', 'Only well', 'The creed says we hate anyone who does not speak well of them and we speak only well of them.'),
    t('unclear', 'The creed when knowledge about something is unclear', 'We say, Allah knows best', 'The creed also tells us to follow the Sunnah and the Jama\u2018ah of the Muslims.'),
    Q('ten-seq', 'Put the first four of the ten in the order of the caliphate', ['Abu Bakr (RA)', 'Umar (RA)', 'Uthman (RA)', 'Ali (RA)'], 'The first four of the ten are also the four Rightly Guided Caliphs, in that order.', { src: 'khulafa-tahawi' }),
    T('speak-story', 'Speaking about the Companions', [
      'Imam al-Tahawi writes that the Companions of the Messenger ' + P + ' are loved without excess and without disowning any of them. Love of them is part of Islam and faith. We hate anyone who hates them or does not speak well of them, and we speak only well of them.',
      'The creed also names ten Companions whom the Messenger ' + P + ' promised the Garden. When our knowledge of something is unclear, the creed teaches us to say, Allah knows best.'
    ], [
      ['What does the creed say to do when our knowledge is unclear?', 'Say, Allah knows best', 'Take the side of one group', 'Blame the one we like least', 'The creed tells us to say Allah knows best.'],
      ['How many Companions does the creed name as promised the Garden?', 'Ten', 'Seven', 'Twelve', 'The creed lists ten.']
    ], { src: 'khulafa-tahawi' })
  ]),

  U('A timeline of the four caliphates', [
    w('t632', 'The Ridda wars begin and Abu Bakr (RA) becomes caliph', '632 CE', 'Muhammad ' + P + ' died in 632; Abu Bakr became the first caliph.', ['t636', 't641', 't644']),
    w('t636', 'Al-Qadisiyyah and Yarmuk', '636 CE', 'Both battles were fought in 636.', ['t632', 't641', 't644']),
    w('t641', 'Fustat is founded after the conquest of Egypt', '641 CE', 'Amr ibn al-As (RA) founded Fustat next to what is now Old Cairo.', ['t632', 't642']),
    w('t642', 'The battle of Nahavand', '642 CE', 'The Sasanian king Yazdegerd III escaped and could not raise another large army.', ['t641', 't644']),
    w('t644', 'Umar (RA) is assassinated and Uthman (RA) succeeds him', '644 CE', 'Uthman ruled from 644 to 656.', ['t632', 't656']),
    w('t656', 'Uthman (RA) is assassinated and Ali (RA) succeeds him', '656 CE', 'Ali ruled from 656 to 661.', ['t644', 't661']),
    w('t661', 'The end of the Rightly Guided Caliphate with the death of Ali (RA)', '661 CE', 'The Rashidun period ends here, after about thirty years.', ['t656']),
    Q('time-seq', 'Put these events in order', ['The Ridda wars (632 to 633 CE)', 'Al-Qadisiyyah and Yarmuk (636 CE)', 'The founding of Fustat (641 CE)', 'The battle of Nahavand (642 CE)', 'Uthman (RA) becomes caliph (644 CE)', 'Ali (RA) becomes caliph (656 CE)'], 'Ordered by year, from 632 to 656.', { src: 'khulafa-wiki' }),
    T('time-story', 'Thirty years in outline', [
      'The four caliphates run from 632 to 661. In round terms, Abu Bakr (RA) served about two years, Umar (RA) about ten, Uthman (RA) about twelve and Ali (RA) nearly five.',
      'The major victories of Yarmuk and al-Qadisiyyah both fall in 636, in the time of Umar (RA). The assassination of Uthman (RA) in 656 and of Ali (RA) in 661 mark the end of this period.'
    ], [
      ['Which caliph served the longest?', 'Uthman (RA)', 'Abu Bakr (RA)', 'Ali (RA)', 'Uthman served about twelve years, the longest of the four.'],
      ['In which year were both Yarmuk and al-Qadisiyyah fought?', '636 CE', '644 CE', '661 CE', 'Both battles were fought in 636, in the caliphate of Umar (RA).']
    ], { src: 'khulafa-wiki' })
  ])
];
