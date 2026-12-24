import { F, Q, T, U, fix } from './lib.mjs';

// Every item is told only from what the Qur'an says, with the surah:ayah reference. No Arabic Qur'an text is typed here;
// "Meaning:" lines are Nuqta's English paraphrase of the verses, not a translation.
const P = (key, cue, ans, q, meaning, x = {}) => F(key, cue, ans, `Qur\u2019an ${q}. Meaning: ${meaning}`, { q, src: `prophets-quran:${q}`, ...x });
const S = (key, title, body, qs, q) => T(key, title, body, qs, { q, src: `prophets-quran:${q}` });
const AS = '(AS)';

export const meta = {
  allowDupAnswers: true, id: 'prophets', title: 'The Prophets in the Qur\u2019an', titleAr: '\u0623\u0646\u0628\u064A\u0627\u0621 \u0627\u0644\u0642\u0631\u0622\u0646', order: 31, icon: 'star',
  track: 'Prophets and history', src: 'prophets-quran',
  desc: 'The Prophets named in the Qur\u2019an, told only from what the Qur\u2019an itself says, each with its surah and ayah reference. Nothing from Isra\u2019iliyyat reports. Awaiting scholar review.'
};
export const sources = [
  {
    id: 'prophets-quran', title: 'The Noble Qur\u2019an, Tanzil Uthmani text with Pickthall translation, read at the cited surah:ayah to check every reference (AlQuran Cloud API)',
    url: 'https://api.alquran.cloud/v1/surah/1/editions/quran-uthmani,en.pickthall',
    license: 'Arabic: Tanzil Project (tanzil.net) Uthmani text. English: Marmaduke Pickthall as distributed by Tanzil. Nothing from either is reproduced in this pack: each item gives the reference and an original Nuqta English paraphrase labelled as meaning, CC0-1.0.'
  }
];

export const units = [
  U('Adam, Idris, Nuh, Hud and Salih', [
    P('adam-khalifah', 'The first human being, whom Allah announced as a khalifah on the earth', `Adam ${AS}`, '2:30', 'Allah told the angels He would place a successor on the earth.', { conf: ['nuh-ark', 'idris'] }),
    P('idris', 'Described as truthful, a prophet, and raised to a high station', `Idris ${AS}`, '19:56-57', 'Idris is called a man of truth and a prophet, and Allah raised him to a high place.'),
    P('nuh-ark', 'Told to build a vessel under Allah\u2019s eyes before the flood', `Nuh ${AS}`, '11:37', 'Nuh was told to make the ship under Allah\u2019s watch and revelation, and not to plead for the wrongdoers.'),
    P('nuh-years', 'Stayed among his people for a thousand years less fifty', `Nuh ${AS}`, '29:14', 'Allah sent Nuh to his people, and he remained among them for 950 years before the flood took them.'),
    P('hud', 'Sent to the people of Ad, who were known for their strength', `Hud ${AS}`, '7:65', 'To Ad, Allah sent their brother Hud, who told them to worship Allah alone.'),
    P('salih', 'Sent to Thamud, with a she-camel as a sign for them', `Salih ${AS}`, '7:73', 'To Thamud, Allah sent their brother Salih, with a clear sign from his Lord: the she-camel of Allah.'),
    S('adam-story', `Adam ${AS}: a successor on the earth`, [
      'Before Adam, Allah told the angels He would place a khalifah on the earth. The angels asked about those who would spread corruption and shed blood, and Allah answered that He knows what they do not know (2:30).',
      'Allah taught Adam the names of things. When the angels were asked, they said they had only the knowledge He had given them, and Adam was able to tell the names (2:31-33).',
      'The angels were told to prostrate to Adam. All did, but Iblis refused out of pride (2:34). Adam and his wife were told to live in the Garden and not approach one tree. Shaytan made them slip, and Adam received words from his Lord and turned to Him, and Allah accepted his repentance (2:35-37).'
    ], [
      ['What did Allah say He would place on the earth?', 'A khalifah, a successor', 'A king over all nations', 'A wall between the seas', 'Surah 2, ayah 30: Allah announced a khalifah on the earth.'],
      ['Why did Iblis refuse to prostrate?', 'Out of pride', 'Because he had not been told', 'Because Adam asked him not to', 'Surah 2, ayah 34 says he refused and was proud.'],
      ['What did Allah do when Adam turned to Him in repentance?', 'Accepted his repentance', 'Sent him back to the Garden at once', 'Told him to say nothing', 'Surah 2, ayah 37: Adam received words from his Lord, and Allah accepted his repentance.']
    ], '2:30-37'),
    S('nuh-story', `Nuh ${AS}: the call and the flood`, [
      'Nuh called his people to worship Allah alone. He told them that he feared for them the punishment of a mighty day (7:59). In Surah Nuh he says he called them night and day, and that the more he called, the more they ran away (71:5-6).',
      'Allah told him to build the ship. The people passed by and mocked him, and he answered that the mockers would soon be mocked (11:38).',
      'When Allah\u2019s command came, Nuh was told to carry a pair of every kind and his family, except those against whom the word had already gone, and the believers (11:40). His son did not come aboard. Nuh called to him, but a wave came between them and the son was among the drowned (11:42-43).'
    ], [
      ['How does Nuh describe his calling in Surah Nuh?', 'Night and day', 'Only once a year', 'Only in the market', 'Surah 71, ayah 5: he called his people night and day.'],
      ['What were people doing when they passed by while Nuh built the ship?', 'Mocking him', 'Helping him', 'Asking to join at once', 'Surah 11, ayah 38 says whenever the chiefs passed him they mocked him.'],
      ['Who was left behind after the wave came?', 'Nuh\u2019s son, who had not boarded', 'All the believers', 'Nuh himself', 'Surah 11, ayahs 42-43: a wave came between Nuh and his son, who was among the drowned.']
    ], '11:38-43')
  ]),

  U('Ibrahim, Lut, Ismail, Ishaq and Yaqub', [
    P('ibrahim-fire', 'Thrown into a fire that Allah made cool and safe', `Ibrahim ${AS}`, '21:69', 'Allah ordered the fire to be cool and safe for Ibrahim.'),
    P('ibrahim-idols', 'Broke the idols of his people and left the biggest one', `Ibrahim ${AS}`, '21:58', 'He broke them into pieces except the largest, that they might turn to it.'),
    P('ibrahim-khalil', 'The prophet of whom the Qur\u2019an says that Allah took him as an intimate friend', `Ibrahim ${AS}`, '4:125', 'Allah took Ibrahim as a khalil, a close friend.'),
    P('ibrahim-kabah', 'Raised the foundations of the House with his son Ismail', `Ibrahim ${AS}`, '2:127', 'Ibrahim and Ismail raised the foundations of the House and asked Allah to accept it from them.'),
    P('ismail', 'Called true to his promise, a messenger and prophet', `Ismail ${AS}`, '19:54', 'Ismail was true to his promise and was a messenger and a prophet.'),
    P('ishaq', 'Given as glad tidings to Ibrahim\u2019s wife, followed by Yaqub', `Ishaq ${AS}`, '11:71', 'Ibrahim\u2019s wife was told of Ishaq and, after Ishaq, of Yaqub.'),
    P('lut', 'Warned a people who committed an indecency no one before them had committed', `Lut ${AS}`, '7:80', 'Lut asked his people why they committed an act of indecency that no one in the worlds had done before.'),
    P('yaqub-patience', 'Said that beautiful patience was best when his sons brought a false story', `Yaqub ${AS}`, '12:18', 'He told his sons that their selves had made something seem good to them, and that beautiful patience was his course.'),
    S('ibrahim-story', `Ibrahim ${AS}: the search and the test`, [
      'Ibrahim looked at the star, the moon and the sun in turn. When the star set, he said he did not love those that set. When the moon set, he said that without his Lord\u2019s guidance he would be astray. When the sun set, he declared himself free of what his people joined with Allah. He then turned his face to the One who created the heavens and the earth (6:76-79).',
      'He asked his father and his people what they worshipped, and why. When they answered that they followed their forefathers, he called them to the Lord of the worlds (26:70-77). Later he broke the idols, and was thrown into the fire, which Allah made cool and safe (21:58, 21:68-69).',
      'In a great test he saw in a dream that he was sacrificing his son. His son, described as forbearing, said to do what he was commanded. Both submitted, and Allah called to Ibrahim that he had fulfilled the vision and ransomed his son with a great sacrifice (37:101-107).'
    ], [
      ['What did Ibrahim say when the star set?', 'He does not love those that set', 'He would follow it from then on', 'He asked his people to follow it', 'Surah 6, ayah 76. The words about the moon (6:77) and the sun (6:78) are different.'],
      ['What did Allah make of the fire?', 'Cool and safe for Ibrahim', 'A path to the Ka\u2018bah', 'A sign that never ended', 'Surah 21, ayah 69.'],
      ['What did Allah provide in place of Ibrahim\u2019s son?', 'A great sacrifice', 'A written covenant', 'A spring of water', 'Surah 37, ayah 107: Allah ransomed him with a great sacrifice.']
    ], '37:101-107'),
    S('lut-story', `Lut ${AS}: a warning refused`, [
      'Lut was sent to his people, and he asked them why they committed an indecency no one in the worlds had done before them (7:80-81). They had no answer except to say that Lut and his family should be driven out of the town for wanting to stay pure (7:82).',
      'Allah saved Lut and his family, except his wife, who stayed behind among the doomed (7:83). The Qur\u2019an gives the wife of Lut, with the wife of Nuh, as an example of those who rejected the truth while living with prophets (66:10). Allah rained a shower of stones on the people of the town (11:82).'
    ], [
      ['What was the people\u2019s answer to Lut\u2019s warning?', 'They said to drive his family out', 'They asked him to be their ruler', 'They moved away', 'Surah 7, ayah 82.'],
      ['Who among Lut\u2019s household did not escape?', 'His wife', 'His brother', 'All of them escaped', 'Surah 7, ayah 83 says Allah saved him and his family except his wife.']
    ], '7:80-83')
  ]),

  U('Yusuf, Ayyub and Shu\u2018ayb', [
    P('yusuf-dream', 'Saw eleven stars, the sun and the moon bowing to him in a dream', `Yusuf ${AS}`, '12:4', 'Yusuf told his father of the dream, and Yaqub advised him not to tell his brothers.'),
    P('yusuf-well', 'Cast into a well by his brothers', `Yusuf ${AS}`, '12:15', 'The brothers agreed to put him in the bottom of the well, and Allah inspired him that he would one day remind them.'),
    P('yusuf-refuse', 'Refused temptation, saying he sought refuge in Allah', `Yusuf ${AS}`, '12:23', 'He said Allah forbid, his master had treated him well, and wrongdoers do not succeed.'),
    P('yusuf-prison', 'Interpreted dreams for two fellow prisoners and called them to worship Allah alone', `Yusuf ${AS}`, '12:36-40', 'He told them of the meaning of their dreams and said that judgement belongs only to Allah.'),
    fix(P('ayyub', 'Called to his Lord when harm touched him, and was named an excellent servant', `Ayyub ${AS}`, '21:83', 'He said harm had touched him and that his Lord is the most merciful of the merciful.'), { note: 'Qur\u2019an 21:83. Meaning: He said harm had touched him and that his Lord is the most merciful of the merciful. The words \u201Can excellent servant\u201D are in 38:44.' }),
    P('shuayb', 'Sent to Madyan and told them to give full measure and weight', `Shu\u2018ayb ${AS}`, '11:84', 'He told his people to worship Allah alone and not to give short measure or weight.'),
    S('yusuf-story', `Yusuf ${AS}: patience and a good end`, [
      'The Qur\u2019an calls Surah Yusuf the best of stories (12:3). Yusuf told his father Yaqub a dream of eleven stars, the sun and the moon bowing to him. Yaqub told him not to tell his brothers (12:4-5).',
      'The brothers took him and put him in a well, and then came to their father with a false tale. Yaqub said that beautiful patience was his course, and Allah was the one to ask for help (12:15-18).',
      'Yusuf was sold in Egypt and lived in the house of an official. He refused temptation, saying he sought refuge in Allah (12:23). He was later put in prison, where he interpreted the dreams of two prisoners (12:36-42). When the king had a dream, Yusuf explained it, and the king gave him authority over the storehouses (12:43-55).',
      'His family later came to Egypt, and he raised his parents on the throne. He said this was the meaning of his earlier dream. He then prayed to be taken as a Muslim and to be joined with the righteous (12:99-101).'
    ], [
      ['What did Yaqub say when his sons brought a false story?', 'Beautiful patience is best', 'He told them to leave', 'He called for the king', 'Surah 12, ayah 18.'],
      ['What did Yusuf interpret for the king?', 'The king\u2019s dream', 'A letter from his family', 'The stars at night', 'Surah 12, ayahs 43-49: Yusuf explained the king\u2019s dream.'],
      ['What did Yusuf say his earlier dream turned out to be?', 'Its meaning had come true', 'A mistake he had made', 'A warning to leave Egypt', 'Surah 12, ayah 100: he told his father this was the meaning of his dream of old.']
    ], '12:99-101'),
    S('ayyub-story', `Ayyub ${AS}: patience under harm`, [
      'In two places, the Qur\u2019an tells of Ayyub. He called to his Lord that harm had touched him and that He is the most merciful of the merciful. Allah answered him, removed the harm, and gave him his family and the like of them with them, as a mercy and reminder (21:83-84).',
      'In Surah Sad, Allah told him to strike the ground with his foot for a cool spring to wash and drink. Allah called him patient and an excellent servant who turned back to Him (38:41-44). The Qur\u2019an does not say what the harm was.'
    ], [
      ['How does the Qur\u2019an describe Ayyub in Surah Sad?', 'Patient, an excellent servant', 'A king over many lands', 'A traveller across seas', 'Surah 38, ayah 44.'],
      ['What did Ayyub ask for?', 'To be relieved from the harm that touched him', 'A kingdom', 'To be left alone', 'Surah 21, ayah 83: he called on his Lord, who removed the harm.']
    ], '21:83-84')
  ]),

  U('Musa and Harun', [
    P('musa-born', 'Placed in the river by his mother, whose heart Allah made firm', `Musa ${AS}`, '28:7', 'Allah inspired his mother to nurse him and, when afraid, to cast him into the river, promising to return him.'),
    P('musa-fire', 'Saw a fire and was called from it in the sacred valley of Tuwa', `Musa ${AS}`, '20:9-14', 'Musa saw a fire and was told that Allah is his Lord, and to establish the prayer.'),
    P('musa-staff', 'Shown the staff and the white hand as two signs', `Musa ${AS}`, '20:17-22', 'Allah showed Musa a staff that became a serpent, and a hand that shone white without harm.'),
    P('harun', 'Asked for by Musa as a helper from his family, and joined in the mission', `Harun ${AS}`, '20:29-32', 'Musa asked for a minister from his family, Harun, and to strengthen his back with him.'),
    P('musa-sea', 'Told to strike the sea with his staff after setting out by night', `Musa ${AS}`, '26:63', 'The sea split into parts, each like a great mountain.'),
    P('musa-khidr', 'Travelled to meet a servant of Allah given knowledge from Him', `Musa ${AS}`, '18:65', 'Musa met a servant to whom Allah gave mercy and knowledge from Himself.'),
    S('musa-story', `Musa ${AS}: from the river to the sea`, [
      'Allah inspired Musa\u2019s mother to nurse him and, in fear, to cast him into the river, promising to return him and make him a messenger (28:7). Pharaoh\u2019s household took him in (28:8-9), and Allah returned him to his mother so her eye might be cooled (28:13).',
      'When Musa reached manhood, he left the city and went toward Madyan, where he met a man of Madyan and worked for him (28:22-28). On his way back he saw a fire and was called in the valley of Tuwa: Allah is his Lord, and he should establish the prayer (20:9-14).',
      'Musa and Harun went to Pharaoh with signs. Pharaoh refused. Allah told Musa to leave with the believers at night and strike the sea, which parted. Pharaoh and his army were drowned (26:52-66).'
    ], [
      ['Who took Musa in after he was placed in the river?', 'Pharaoh\u2019s household', 'The people of Madyan', 'A passing caravan from Makkah', 'Surah 28, ayahs 8-9.'],
      ['What was Musa told in the valley of Tuwa?', 'To establish the prayer', 'To sail at once', 'To return to Madyan', 'Surah 20, ayah 14: Allah told him to worship Him and establish the prayer.'],
      ['What happened to the sea when Musa struck it?', 'It parted', 'It dried completely in a night', 'It turned to fire', 'Surah 26, ayah 63: it parted, each part like a mountain.']
    ], '28:7-13'),
    S('khidr-story', `Musa ${AS} and the servant of Allah`, [
      'In Surah al-Kahf, Musa set out with a young companion to a meeting of two seas. He found a servant of Allah to whom Allah had given mercy and knowledge from Himself (18:60-65). The Qur\u2019an does not give the servant\u2019s name.',
      'Musa asked to follow him in order to learn. The servant said he would not be able to be patient, since Musa could not grasp what he had no knowledge of. Musa promised patience, and the servant told him not to ask about anything until he spoke of it himself (18:66-70).',
      'They went on, and three events puzzled Musa, who asked about them. Each time the servant reminded him of his promise. When they parted, he explained the reason for each event and said he had not done it of his own accord (18:71-82). The lesson is humility in knowledge: there is always one who knows more.'
    ], [
      ['What did the servant ask Musa to do?', 'Not to ask until he explained', 'Carry a staff at all times', 'Travel only by day', 'Surah 18, ayah 70.'],
      ['Does the Qur\u2019an name the servant?', 'No, it does not', 'Yes, as Harun', 'Yes, as Yusuf', 'The Qur\u2019an says only that he was a servant of Allah given mercy and knowledge (18:65).']
    ], '18:60-82')
  ]),

  U('Dawud and Sulayman', [
    P('dawud-zabur', 'Given the Zabur', `Dawud ${AS}`, '4:163', 'Allah revealed to Nuh and the prophets after him, and gave Dawud the Zabur.'),
    P('dawud-iron', 'Allah softened iron for him so he could make coats of mail', `Dawud ${AS}`, '34:10-11', 'Allah made iron soft for him and told him to make full-length coats of mail and measure the links well.'),
    P('dawud-mountains', 'Mountains and birds joined in glorifying Allah with him', `Dawud ${AS}`, '38:18-19', 'Allah made the mountains glorify with him at evening and sunrise, and birds gathered, all turning to Him.'),
    P('sulayman-wind', 'Given control of the wind, which blew by his command', `Sulayman ${AS}`, '21:81', 'The strong wind ran by his order to the land Allah had blessed.'),
    P('sulayman-ant', 'Smiled at the words of an ant and prayed to be thankful', `Sulayman ${AS}`, '27:18-19', 'He smiled and asked Allah to inspire him to be thankful for His favours and to do righteous deeds.'),
    P('sulayman-jinn', 'The jinn worked for him by Allah\u2019s leave', `Sulayman ${AS}`, '34:12-13', 'Some of the jinn worked before him by his Lord\u2019s permission, making what he wished.'),
    S('dawud-story', `Dawud ${AS}: strength and turning back`, [
      'Allah gave Dawud kingdom and wisdom and decisive speech (38:20), and revealed the Zabur to him (4:163). The Qur\u2019an says he was strong and always turning back to Allah (38:17). It also names him a khalifah on the earth, and tells him to judge among people with truth (38:26).',
      'Allah made iron soft for him so he could make coats of mail and measure the links (34:10-11). The Qur\u2019an says mountains and birds joined him in glorifying Allah (38:18-19).',
      'The Qur\u2019an also tells how two disputants climbed into his chamber. Dawud sought forgiveness and fell down, bowing and turning back to Allah, and Allah forgave him (38:21-25).'
    ], [
      ['Which book was given to Dawud?', 'The Zabur', 'The Injil', 'The Torah', 'Surah 4, ayah 163.'],
      ['What did Allah make soft for Dawud?', 'Iron', 'The sea', 'Wood', 'Surah 34, ayah 10: Allah made iron soft for him.'],
      ['What does Allah tell Dawud to do among people?', 'Judge with truth', 'Rule without counsel', 'Keep silent in disputes', 'Surah 38, ayah 26.']
    ], '38:17-26'),
    S('sulayman-story', `Sulayman ${AS}: gratitude in power`, [
      'Allah gave Dawud his son Sulayman (38:30). The Qur\u2019an says Sulayman inherited from Dawud and was taught the speech of birds (27:16). He was given the wind, which ran at his order (21:81), and the jinn worked for him by Allah\u2019s leave (34:12-13).',
      'When he heard an ant tell the others to enter their homes, he smiled and asked to be inspired to be thankful for Allah\u2019s favours (27:18-19). When he saw the throne brought before him, he said this was by the favour of his Lord, to test whether he would be grateful or ungrateful (27:40).',
      'At his death, the jinn did not learn of it until a creature of the earth ate away his staff. They then saw that if they had known the unseen, they would not have stayed in their humiliating labour (34:14). That unseen knowledge belongs to Allah alone.'
    ], [
      ['What did Sulayman do when he heard the ant?', 'Smiled and asked to be thankful', 'Turned away from it', 'Gave an order to the jinn', 'Surah 27, ayahs 18-19.'],
      ['What did the jinn learn from his death?', 'They did not know the unseen', 'They could keep the staff', 'They could rule the land', 'Surah 34, ayah 14.'],
      ['What did Sulayman say about the throne brought before him?', 'It is by my Lord\u2019s favour, to test me', 'It was built by his own hands', 'It would never be used', 'Surah 27, ayah 40.']
    ], '27:15-44')
  ]),

  U('Ilyas, Al-Yasa\u2018, Dhul-Kifl and Yunus', [
    P('ilyas', 'Asked his people why they called on Ba\u2018l and left the best of creators', `Ilyas ${AS}`, '37:123-126', 'He asked whether they would not fear Allah, and called them to the Lord who made them and their forefathers.'),
    P('alyasa', 'Named with Ismail and Dhul-Kifl among the best', `Al-Yasa\u2018 ${AS}`, '38:48', 'Remember Ismail, Al-Yasa\u2018 and Dhul-Kifl, each of them among the best.'),
    P('dhulkifl', 'Listed with Ismail and Idris among those who were patient', `Dhul-Kifl ${AS}`, '21:85', 'Ismail, Idris and Dhul-Kifl were all of the patient. The Qur\u2019an gives no further account of him.'),
    fix(P('yunus-fish', 'Was swallowed by a great fish after leaving in anger', `Yunus ${AS}`, '37:139-142', 'He fled to a laden ship, lots were cast, and the fish swallowed him while he blamed himself.'), { note: 'Qur\u2019an 37:139-142. Meaning: He fled to a laden ship, lots were cast, and the fish swallowed him while he was to blame.' }),
    P('yunus-dua', 'Called out in the darkness that there is no god but Allah, glory to Him', `Yunus ${AS}`, '21:87-88', 'He said there is no god but You, glory to You, I was among the wrongdoers, and Allah saved him.'),
    P('yunus-people', 'His was the only town to believe after seeing the warning, and so be spared', `Yunus ${AS}`, '10:98', 'Allah says there was no town whose belief benefited it except the people of Yunus, whose disgrace He removed.'),
    S('yunus-story', `Yunus ${AS}: the call from the darkness`, [
      'Yunus was among the messengers (37:139). The Qur\u2019an says that he left angrily and thought that Allah would not restrict him (21:87). He fled to a laden ship, and when lots were cast he was among those thrown off (37:140-141). A great fish swallowed him while he was to blame for leaving (37:142).',
      'In the darkness he called that there is no god but Allah, that He is glorified, and that he was among the wrongdoers. Allah answered and saved him, and says that He saves the believers in the same way (21:87-88).',
      'Had he not been one of those who glorify Allah, he would have remained inside until the Day of Resurrection (37:143-144). Allah cast him on the shore, ill, and caused a gourd plant to grow over him. He was sent to a hundred thousand or more, and they believed (37:145-148). Allah tells the Prophet \uFDFA not to be like the companion of the fish (68:48).'
    ], [
      ['What did Yunus say in the darkness?', 'There is no god but You, glory to You', 'Send help from the land', 'Return me to my people at once', 'Surah 21, ayah 87.'],
      ['What grew over Yunus on the shore?', 'A gourd plant', 'A date palm', 'A garden of vines', 'Surah 37, ayah 146.'],
      ['What did his people do in the end?', 'They believed', 'They drove him out', 'They scattered', 'Surah 37, ayah 148: they believed, and Allah gave them enjoyment for a time.']
    ], '37:139-148')
  ]),

  U('Zakariyya, Yahya and Isa', [
    P('zakariyya', 'Called secretly to his Lord, asking for an heir in old age', `Zakariyya ${AS}`, '19:2-6', 'His bones had grown weak and his head was white, and he asked for an heir who would be pleasing to Allah.'),
    P('yahya', 'Given wisdom as a boy, with kindness and purity', `Yahya ${AS}`, '19:12-13', 'Allah told Yahya to hold the Book with strength, and gave him judgement while still a boy, with tenderness and purity.'),
    P('isa-cradle', 'Spoke from the cradle, saying he was a servant of Allah', `Isa ${AS}`, '19:29-30', 'The child said he was a servant of Allah, who had given him the Book and made him a prophet.'),
    P('isa-signs', 'Given signs such as healing the blind and raising the dead, by Allah\u2019s leave', `Isa ${AS}`, '3:49', 'He said he came with a sign from Allah, and that he would do these things only by Allah\u2019s permission.'),
    P('isa-injil', 'The messenger to whom the Injil was given', `Isa ${AS}`, '5:46', 'Allah sent Isa son of Maryam, confirming the Torah, and gave him the Injil with guidance and light.'),
    P('isa-raised', 'The prophet about whom Allah says they did not kill him or crucify him, but Allah raised him', `Isa ${AS}`, '4:157-158', 'They did not kill him, nor crucify him, though it was made to appear so to them; Allah raised him to Himself.'),
    S('isa-story', `Isa ${AS}, son of Maryam`, [
      'Maryam withdrew from her family to a place in the east. Allah sent the angel to her, called \u201COur Spirit\u201D, in the form of a man, and she sought refuge in the Most Merciful. She was told she would have a pure son by Allah\u2019s decree (19:16-21).',
      'After the birth she brought the child to her people, who spoke against her. She pointed to the child, who spoke from the cradle and said he was Allah\u2019s servant, with the Book and prophethood (19:27-30). Allah says it is not for Him to take a son (19:35).',
      'Isa came with clear signs, and, by Allah\u2019s leave, healed and raised the dead (3:49). Allah gave him the Injil (5:46). The disciples said they were helpers of Allah (3:52).'
    ], [
      ['What did the child say in the cradle?', 'He was a servant of Allah', 'He would be a king', 'He would return to the east', 'Surah 19, ayah 30.'],
      ['By whose leave did Isa do the signs?', 'By Allah\u2019s leave', 'By his own power', 'By the leave of the elders', 'Surah 3, ayah 49.'],
      ['What was given to Isa?', 'The Injil', 'The Zabur', 'The Torah', 'Surah 5, ayah 46.']
    ], '19:16-35'),
    S('maryam-story', 'Maryam: chosen above the women of the worlds', [
      'The angels told Maryam that Allah had chosen her and purified her, and chosen her above the women of the worlds. She was told to be devout, to prostrate and to bow with those who bow (3:42-43).',
      'The Qur\u2019an says that Zakariyya took care of her. Whenever he entered her place of prayer he found provision with her, and when he asked her where it came from, she said it was from Allah (3:37).',
      'Maryam is the only woman named in the Qur\u2019an. One whole surah is named after her (19). Allah gives her and the wife of Pharaoh as examples for the believers (66:11-12).'
    ], [
      ['Who took care of Maryam?', 'Zakariyya', 'Harun', 'Ilyas', 'Surah 3, ayah 37.'],
      ['Which surah is named after her?', 'Surah 19', 'Surah 3', 'Surah 66', 'Surah 19 is Maryam. Surah 3 is Al Imran.'],
      ['What did Maryam say about the provision Zakariyya found?', 'It is from Allah', 'It came from her family', 'It came from the market', 'Surah 3, ayah 37.']
    ], '3:37-43')
  ]),

  U('Muhammad \uFDFA and the seal of the prophets', [
    fix(P('muhammad-seal', 'The one the Qur\u2019an calls the seal of the prophets', 'Muhammad \uFDFA', '33:40', 'Muhammad \uFDFA is not the father of any of your men, but the Messenger of Allah and the seal of the prophets.'), { conf: ['isa-raised', 'ibrahim-khalil'] }),
    fix(P('muhammad-mercy', 'Sent as a mercy to the worlds', 'Muhammad \uFDFA', '21:107', 'Allah says He did not send him except as a mercy to the worlds.'), { conf: ['nuh-ark', 'musa-sea'] }),
    fix(P('muhammad-example', 'In whom believers have a good example', 'Muhammad \uFDFA', '33:21', 'In the Messenger of Allah \uFDFA is a good example for whoever hopes for Allah and the Last Day and remembers Allah much.'), { conf: ['ibrahim-khalil', 'yusuf-dream'] }),
    fix(P('muhammad-character', 'Described as being of tremendous character', 'Muhammad \uFDFA', '68:4', 'Allah says that he is truly of tremendous character.'), { conf: ['ayyub', 'yahya'] }),
    fix(P('ahmad', 'Named Ahmad in Isa\u2019s glad tidings to the Children of Israel', 'Muhammad \uFDFA', '61:6', 'Isa said he was giving glad tidings of a messenger to come after him, whose name is Ahmad.'), { conf: ['yahya', 'musa-khidr'] }),
    P('unnamed', 'Some prophets are told of in the Qur\u2019an, and some are not', 'Not every prophet is named', '4:164', 'Allah says there are messengers He has told of before, and messengers He has not told of.'),
    S('seal-story', 'One message from every prophet', [
      'The Qur\u2019an says that Allah sent a messenger to every nation with the call to worship Allah alone (16:36). It says that Allah told the earlier messengers that there is no god but Him (21:25).',
      'Believers are told not to make a distinction between any of the messengers, and to say that they hear and obey (2:285). The Qur\u2019an says Allah sent messengers some of whom He has told of and others He has not (4:164, 40:78).',
      'The Qur\u2019an calls Muhammad \uFDFA the seal of the prophets (33:40), and says he was sent as a mercy to the worlds (21:107).'
    ], [
      ['What was the shared call of the messengers?', 'To worship Allah alone', 'To build a great city', 'To keep the same laws', 'Surah 16, ayah 36 and 21:25.'],
      ['What are believers told about the messengers?', 'Not to make a distinction between them', 'To rank them by country', 'To accept some and reject others', 'Surah 2, ayah 285.']
    ], '16:36')
  ]),

  U('Prophets across the stories', [
    P('khalil-vs-kalim', 'The prophet of whom Surah 4 says that Allah spoke to him with direct speech', `Musa ${AS}`, '4:164', 'Allah spoke to Musa with direct speech.', { conf: ['ibrahim-khalil'] }),
    fix(P('nuh-reward', 'Said he had called his people night and day, but the more he called, the more they fled', `Nuh ${AS}`, '26:109', 'Nuh told his people he asked no reward for his message, as his reward was with the Lord of the worlds.'), { note: 'Qur\u2019an 71:5-6. Meaning: Nuh told his Lord that he had called his people night and day, and his call only made them flee further.', src: 'prophets-quran:71:5-6', q: '71:5-6' }),
    P('thamud-sign', 'Asked his people to let Allah\u2019s she-camel feed on the earth and not harm her', `Salih ${AS}`, '7:73', 'A she-camel of Allah was a sign for them, to be left to eat on Allah\u2019s earth.', { conf: ['hud'] }),
    P('ad-winds', 'The people of Ad were destroyed by a violent wind', `Hud ${AS}`, '69:6-7', 'The wind blew for seven nights and eight days.'),
    P('madyan', 'Told the people of Madyan to fear the Day and not to act corruptly', `Shu\u2018ayb ${AS}`, '29:36', 'Shu\u2018ayb told them to worship Allah, hope for the Last Day and not to spread corruption.'),
    P('ibrahim-ismail', 'Prayed for a safe land and that his offspring would establish the prayer', `Ibrahim ${AS}`, '14:35-37', 'He asked Allah to make the land secure and to keep him and his sons from worshipping idols.'),
    Q('yusuf-seq', 'Put these parts of Surah Yusuf in order', [
      'Yusuf tells his father his dream (12:4)', 'The brothers put him in the well (12:15)', 'He refuses temptation in Egypt (12:23)', 'He interprets the dreams of two prisoners (12:36-41)',
      'The king\u2019s dream is explained (12:43-49)', 'Yusuf is given charge of the storehouses (12:54-56)', 'His parents come to him and his dream is fulfilled (12:99-100)'
    ], 'Order follows the sequence of events in Surah Yusuf, 12:4 to 12:100.', { q: '12:4-100', src: 'prophets-quran:12:4-100' }),
    Q('musa-seq', 'Put the early life of Musa in order', [
      'His mother casts him into the river (28:7)', 'Pharaoh\u2019s household takes him in (28:8-9)', 'He leaves for Madyan (28:22)', 'He sees a fire and is called in the valley (20:9-14)', 'He is sent to Pharaoh with Harun (20:42-47)'
    ], 'Order follows the Qur\u2019an\u2019s own sequence in Surahs 28 and 20.', { q: '28:7-22', src: 'prophets-quran:28:7-22' }),
    S('review-story', 'Who was sent to whom?', [
      'Hud was sent to Ad (7:65). Salih was sent to Thamud (7:73). Shu\u2018ayb was sent to Madyan (7:85). Lut was sent to his people, who committed an indecency (7:80). Nuh was sent to his people (7:59).',
      'The Qur\u2019an does not give a date or a full number for these peoples. It repeatedly says that the end of those who denied the messengers is a warning for those who think (for example 7:101).'
    ], [
      ['Which prophet was sent to Thamud?', `Salih ${AS}`, `Hud ${AS}`, `Shu\u2018ayb ${AS}`, 'Surah 7, ayah 73.'],
      ['Who was sent to Madyan?', `Shu\u2018ayb ${AS}`, `Lut ${AS}`, `Nuh ${AS}`, 'Surah 7, ayah 85.']
    ], '7:59-85')
  ])
];
