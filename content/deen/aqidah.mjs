import { F, Q, T, U, fix } from './lib.mjs';

// Everything here follows al-Aqidah al-Tahawiyyah, read in the English translation by Iqbal Ahmad Azami (masud.co.uk).
// The translation has no numbered paragraphs, so each item names the part of the creed it comes from.
const P = '\uFDFA';
const A = (key, cue, ans, part, conf, note) => F(key, cue, ans, note ?? `al-Aqidah al-Tahawiyyah, ${part}.`, { src: `aq-tahawi:${part}`, conf });
const S = (key, title, body, qs, src) => T(key, title, body, qs, { src });

export const meta = {
  id: 'aqidah', title: 'Aqidah: the Six Articles of Faith', titleAr: '\u0627\u0644\u0639\u0642\u064A\u062F\u0629 \u0627\u0644\u0637\u062D\u0627\u0648\u064A\u0629', order: 37, icon: 'lamp',
  track: 'Creed', src: 'aq-tahawi',
  desc: 'Belief in Allah, His angels, His books, His messengers, the Last Day and the decree, as set out in al-Aqidah al-Tahawiyyah by Imam al-Tahawi, with the creed\u2019s own teaching on the Qur\u2019an, faith and the Companions. Awaiting scholar review.'
};
export const sources = [
  { id: 'aq-tahawi', title: 'al-Tahawi, al-\u2018Aqidah al-Tahawiyyah, English translation by Iqbal Ahmad Azami (masud.co.uk). Items are cited by the part of the creed they come from, since the translation is unnumbered', url: 'https://www.masud.co.uk/ISLAM/misc/tahawi.htm', license: 'The creed is a classical text, public domain. Facts only; Nuqta summaries and questions are original, CC0-1.0. The translation is not reproduced.' }
];

const ONE = 'the opening on the oneness of Allah';
const ATTR = 'the attributes of Allah';
const QUR = 'the Qur\u2019an as the speech of Allah';
const MESS = 'the messengers and the Prophet ' + P;
const LAST = 'the Last Day';
const QADAR = 'the decree (qadar)';
const FAITH = 'faith and the people of the qiblah';
const ANG = 'the angels';
const BEL = 'the passage on the friend of Allah, the angels, the prophets and the books';
const CLOSE = 'the Companions and the close of the creed';
const SUM = 'the definition of faith';

export const units = [
  U('The creed and its author', [
    A('au-name', 'The author of al-Aqidah al-Tahawiyyah', 'Imam Abu Jafar al-Tahawi, an Egyptian scholar of hadith and fiqh', 'the preface of the translation', ['au-years']),
    A('au-years', 'The years of Imam al-Tahawi', '239 to 321 AH', 'the preface of the translation', ['au-name']),
    A('au-school', 'The school of fiqh the author followed', 'The Hanafi school', 'the preface of the translation', ['au-years']),
    A('au-aim', 'What the creed sets out', 'The beliefs of Ahl al-Sunnah wa-l-Jamaah, according to Abu Hanifah, Abu Yusuf and Muhammad al-Shaybani', 'the opening', ['au-name']),
    A('au-method', 'How the creed begins its statements', 'By saying: we say about Allah\u2019s unity, believing by Allah\u2019s help', 'the opening', ['au-aim']),
    A('au-sources', 'The sources of these beliefs, according to the preface', 'The Qur\u2019an and the established hadith', 'the preface of the translation', ['au-aim']),
    fix(A('au-unsure', 'When our knowledge about something is unclear', 'We say, Allah knows best', ONE, ['au-method']), { note: 'al-Aqidah al-Tahawiyyah, faith and the people of the qiblah.', src: 'aq-tahawi:faith and the people of the qiblah' }),
    S('au-story', 'A short creed with a long reach', [
      'Imam al-Tahawi lived from 239 to 321 AH in Egypt and followed the Hanafi school. His creed is brief, but it is used as a basic text across many schools to state what Muslims believe about Allah, the Qur\u2019an, the prophets, the Last Day and the decree.',
      'He presents it as the belief of Ahl al-Sunnah wa-l-Jamaah as held by Abu Hanifah, Abu Yusuf and Muhammad al-Shaybani. Where knowledge is unclear, the creed teaches us to say that Allah knows best.'
    ], [
      ['Which school of fiqh did Imam al-Tahawi follow?', 'The Hanafi school', 'The Maliki school', 'The Hanbali school', 'The preface states that he joined the Hanafi school.'],
      ['What does the creed teach us to say when our knowledge is unclear?', 'Allah knows best', 'This cannot be known', 'Whatever seems best', 'The creed says to say Allah knows best.']
    ], 'aq-tahawi:the preface of the translation')
  ]),

  U('Article one: belief in Allah', [
    A('a1-one', 'Allah in the creed', 'One, without any partner', ONE, ['a1-like']),
    A('a1-like', 'Is anything like Allah', 'There is nothing like Him', ONE, ['a1-one'], 'al-Aqidah al-Tahawiyyah, the opening on the oneness of Allah, citing Qur\u2019an 42:11.'),
    A('a1-eternal', 'Allah\u2019s existence', 'Eternal without a beginning and enduring without end', ONE, ['a1-one']),
    A('a1-living', 'Allah\u2019s life', 'He is living and never dies, and is the Sustainer of all (al-Qayyum) who never sleeps', ONE, ['a1-eternal']),
    A('a1-imagine', 'Can imagination conceive Allah', 'No imagination can conceive Him and no understanding can comprehend Him', ONE, ['a1-like']),
    A('a1-attrib', 'Allah and His attributes', 'He has always existed together with His attributes, and creation added nothing to them', ONE, ['a1-eternal']),
    A('a1-direction', 'Allah and the six directions', 'He is not contained by them as created things are, and has no parts or limbs', ATTR, ['a1-imagine']),
    A('a1-vision', 'Seeing Allah in the Garden', 'It is true, without encompassing Him and without knowing how', ATTR, ['a1-direction'], 'al-Aqidah al-Tahawiyyah, on the attributes of Allah, citing Qur\u2019an 75:22-23.'),
    A('a1-asked', 'Is Allah asked about what He does', 'He is not asked about what He does, but they are asked', QADAR, ['a1-one'], 'al-Aqidah al-Tahawiyyah, on the decree, citing Qur\u2019an 21:23.'),
    A('a1-islam', 'The religion in the sight of Allah', 'Islam', CLOSE, ['a1-asked'], 'al-Aqidah al-Tahawiyyah, the close of the creed, citing Qur\u2019an 3:19.')
  ]),

  U('Article two: belief in the angels', [
    A('an-believe', 'The creed lists belief in angels', 'Alongside belief in the prophets and the books', BEL, ['an-kiram']),
    A('an-kiram', 'The Kiraman Katibin', 'The noble angels who write down our actions', ANG, ['an-believe']),
    A('an-death', 'The Angel of Death', 'The angel charged with taking the spirits of all the worlds', ANG, ['an-kiram']),
    A('an-questions', 'Munkar and Nakir', 'The two who question in the grave about the Lord, the religion and the prophet', ANG, ['an-death']),
    A('an-grave', 'The grave, according to the creed', 'Either one of the meadows of the Garden or one of the pits of the Fire', ANG, ['an-questions']),
    A('an-punish', 'Punishment in the grave', 'It is true for those who deserve it, as reported in the ahadith', ANG, ['an-grave']),
    A('an-decree', 'The angels and the decree', 'No angel near the Throne has been given knowledge of its secret', QADAR, ['an-death']),
    A('an-spirit', 'The Trustworthy Spirit', 'Jibril (AS), who came down with the Qur\u2019an and taught it to the Prophet ' + P, QUR, ['an-kiram']),
    S('an-story', 'The unseen angels', [
      'The creed counts belief in angels as part of faith. It names the noble angels who write down our actions, the Kiraman Katibin, and the Angel of Death, who takes the spirits.',
      'It also teaches belief in the questioning in the grave by Munkar and Nakir, about one\u2019s Lord, religion and prophet. The grave is, in the words of the creed, a meadow of the Garden or a pit of the Fire.'
    ], [
      ['Who writes down our actions, in the creed?', 'The Kiraman Katibin', 'Munkar and Nakir', 'The Angel of Death', 'The noble recorders are the Kiraman Katibin.'],
      ['What do Munkar and Nakir ask in the grave?', 'About the Lord, the religion and the prophet', 'About wealth and travel', 'About one\u2019s family', 'The creed lists these three questions.']
    ], 'aq-tahawi:' + ANG)
  ]),

  U('Article three: belief in the books', [
    A('bk-speech', 'The Qur\u2019an in the creed', 'The speech of Allah', QUR, ['bk-uncreated']),
    A('bk-uncreated', 'Is the Qur\u2019an created', 'No. It is the speech of Allah and is not created, unlike human speech', QUR, ['bk-speech']),
    fix(A('bk-human', 'Someone who hears the Qur\u2019an and says it is human speech', 'Has become an unbeliever, according to the creed', QUR, ['bk-speech']), { note: 'al-Aqidah al-Tahawiyyah, the Qur\u2019an as the speech of Allah. This is the creed\u2019s statement of principle. Judging any particular person is left to qualified scholars.' }),
    A('bk-revealed', 'How the Qur\u2019an reached the Prophet ' + P, 'Allah sent it down on His Messenger as revelation', QUR, ['bk-speech']),
    A('bk-ref', 'The ayahs the creed cites on the Qur\u2019an', 'Surah 74, ayahs 25 and 26', QUR, ['bk-human'], 'al-Aqidah al-Tahawiyyah, on the Qur\u2019an as the speech of Allah, citing Qur\u2019an 74:25-26.'),
    A('bk-all', 'The books revealed to the messengers', 'We believe in them, and that all of them followed the manifest truth', BEL, ['bk-speech']),
    A('bk-no-argue', 'Arguing about the Qur\u2019an', 'We do not argue about it, and we say it is the speech of the Lord of the worlds', FAITH, ['bk-human']),
    fix(A('bk-mushabbih', 'Likening Allah to a human being', 'Whoever does so has become an unbeliever', QUR, ['bk-human']), { note: 'al-Aqidah al-Tahawiyyah, the Qur\u2019an as the speech of Allah. This is the creed\u2019s statement of principle. Judging any particular person is left to qualified scholars.' }),
    S('bk-story', 'The Qur\u2019an in the creed', [
      'Imam al-Tahawi writes that the Qur\u2019an is the word of Allah. It came from Him as speech, without it being possible to say how. He sent it down on His Messenger as revelation, and the believers accept it as true.',
      'It is not created, unlike human speech. The creed adds that we do not argue about the Qur\u2019an, and it is the speech of the Lord of the worlds, brought by the Trustworthy Spirit.'
    ], [
      ['What is the Qur\u2019an in the creed?', 'The speech of Allah', 'The work of the Prophet ' + P, 'A human commentary', 'The creed states it is the word of Allah.'],
      ['Who brought it down to the Prophet ' + P + '?', 'The Trustworthy Spirit', 'A scribe of Makkah', 'A man from Madinah', 'The creed says the Trustworthy Spirit came down with it. This is Jibril (AS); see Qur\u2019an 26:193-194.']
    ], 'aq-tahawi:' + QUR)
  ]),

  U('Article four: belief in the messengers', [
    A('ms-seal', 'Muhammad ' + P + ' in the creed', 'The seal of the prophets and the most honoured of all the messengers', MESS, ['ms-claim']),
    A('ms-claim', 'A claim to prophethood after Muhammad ' + P + '', 'Falsehood and deceit', MESS, ['ms-seal']),
    A('ms-all', 'Those to whom Muhammad ' + P + ' was sent', 'All the jinn and all mankind, with truth and guidance', MESS, ['ms-seal']),
    A('ms-nodiff', 'The messengers, one by one', 'We make no distinction between them and accept as true what they brought', FAITH, ['ms-seal']),
    A('ms-khalil', 'Ibrahim (AS) in the creed', 'Allah took him as an intimate friend', BEL, ['ms-musa']),
    A('ms-musa', 'Musa (AS) in the creed', 'Allah spoke to him directly', BEL, ['ms-khalil']),
    A('ms-miraj', 'The Mi\u2019raj', 'True: he was taken by night and ascended in his bodily form, while awake', MESS, ['ms-seal'], 'al-Aqidah al-Tahawiyyah, on the messengers and the Prophet, citing Qur\u2019an 53:11.'),
    A('ms-hawd', 'Al-Hawd', 'The pool Allah will grant the Prophet ' + P + ' for his ummah on the Day of Judgement', MESS, ['ms-miraj']),
    A('ms-shafaah', 'Al-Shafa\u2019ah', 'The intercession stored up for Muslims', MESS, ['ms-hawd']),
    A('ms-awliya', 'A prophet and the saintly', 'No wali is preferred over any prophet; any one prophet is better than all the awliya put together', CLOSE, ['ms-seal'])
  ]),

  U('Article five: belief in the Last Day', [
    A('ld-return', 'After death', 'We believe in being brought back to life and recompensed on the Day of Judgement', LAST, ['ld-reckon']),
    A('ld-reckon', 'The reckoning', 'We believe in the presentation of deeds (al-ard) and the reckoning (al-hisab)', LAST, ['ld-return']),
    A('ld-sirat', 'The Bridge', 'Al-Sirat', LAST, ['ld-mizan']),
    A('ld-mizan', 'The Balance', 'Al-Mizan', LAST, ['ld-sirat']),
    A('ld-created', 'The Garden and the Fire', 'Created things that never come to an end', LAST, ['ld-return']),
    A('ld-sinners', 'Those of the Prophet\u2019s ummah who die as believers with grave sins', 'They will not be in the Fire forever; they are subject to Allah\u2019s will and judgement', FAITH, ['ld-created'], 'al-Aqidah al-Tahawiyyah, on faith and the people of the qiblah, citing Qur\u2019an 4:116.'),
    A('ld-dajjal', 'Al-Dajjal, in the creed', 'The deceiver whose appearance is one of the signs of the Hour', LAST, ['ld-isa']),
    A('ld-isa', 'Isa ibn Maryam (AS) before the Hour', 'His descent from heaven is one of the signs of the Hour', LAST, ['ld-dajjal']),
    fix(A('ld-sun', 'The sun before the Hour', 'It will rise from where it sets', LAST, ['ld-isa']), { note: 'al-Aqidah al-Tahawiyyah, the Last Day. The creed names the emergence of the Beast from the earth beside it.' }),
    S('ld-story', 'The Day after the grave', [
      'The creed teaches that after death we will be brought back to life and recompensed for our deeds. It names the presentation of deeds, the reckoning, the reading of the record, the Bridge and the Balance.',
      'The Garden and the Fire have been created and will not come to an end. The creed lists signs of the Hour: the Dajjal, the descent of Isa ibn Maryam (AS), the sun rising from where it sets, and the emergence of the Beast from the earth.'
    ], [
      ['What do the Garden and the Fire do, in the creed?', 'They never come to an end', 'They end on the Day of Judgement', 'They are created later', 'The creed says they are created and never end.'],
      ['Which of these is a sign of the Hour named in the creed?', 'The descent of Isa ibn Maryam (AS)', 'The migration to Madinah', 'The building of the Ka\u2018bah', 'It names the descent of Isa (AS).']
    ], 'aq-tahawi:' + LAST)
  ]),

  U('Article six: belief in the decree', [
    A('qd-all', 'The decree, good and evil', 'Both are from Allah', SUM, ['qd-will']),
    A('qd-will', 'Will and creation', 'Nothing happens except what He wills', ONE, ['qd-all']),
    A('qd-knew', 'Before creating', 'Allah knew everything they would do', ONE, ['qd-will']),
    A('qd-pen', 'The Pen', 'It has dried, having written all that will exist until the Day of Judgement', QADAR, ['qd-knew']),
    A('qd-tablet', 'The Tablet and the Pen', 'We believe in them and in all that is written on them', QADAR, ['qd-pen']),
    A('qd-act', 'People\u2019s actions', 'Created by Allah, but earned by people', QADAR, ['qd-all']),
    A('qd-ability', 'What people are charged with', 'Only what they are able to do', QADAR, ['qd-act'], 'al-Aqidah al-Tahawiyyah, on the decree, citing Qur\u2019an 2:286.'),
    A('qd-delve', 'Delving into the secret of the decree', 'It is forbidden, and leads to loss and rebellion', QADAR, ['qd-ability']),
    A('qd-two', 'The two kinds of knowledge', 'Knowledge within reach of creation, and knowledge out of reach', QADAR, ['qd-delve']),
    S('qd-story', 'What is written and what we do', [
      'The creed says that everything happens by Allah\u2019s decree and will. He knew what His creatures would do before He created them, and the Pen has dried, with all that will be until the Day of Judgement written.',
      'People\u2019s actions are created by Allah and earned by people, and people are only charged with what they can do. The creed tells us not to delve into the secret of the decree, because Allah has kept that knowledge from us.'
    ], [
      ['What has the Pen done, in the creed?', 'Dried, with all that will be already written', 'Stopped writing for a while', 'Been lost', 'The Pen has dried having written all until the Day of Judgement.'],
      ['Are people charged beyond their ability?', 'No, only with what they can do', 'Yes, in some matters', 'Only in worship', 'The creed cites Qur\u2019an 2:286.']
    ], 'aq-tahawi:' + QADAR)
  ]),

  U('Faith, the people of the qiblah and the Companions', [
    A('fa-def', 'Faith (iman), in the creed', 'Affirmation by the tongue and acceptance by the heart', SUM, ['fa-same']),
    A('fa-same', 'Faith among believers', 'At base, the same for everyone, with superiority through fear and awareness of Allah', SUM, ['fa-def']),
    A('fa-six', 'The six articles', 'Belief in Allah, His angels, His books, His messengers, the Last Day, and that the decree, good and bad, is from Allah', SUM, ['fa-def']),
    A('fa-sin', 'A person of the qiblah who does wrong', 'We do not call him an unbeliever for it, so long as he does not consider the act lawful', FAITH, ['fa-def']),
    A('fa-hope', 'Between hope and fear', 'Feeling certain of safety from Allah\u2019s reckoning, and despair of His mercy, both take one out of the religion; the path lies between them', FAITH, ['fa-sin']),
    A('fa-prayer', 'Prayer behind and over the people of the qiblah', 'We pray behind any of them, whether right-acting or wrong-acting, and pray the funeral prayer over them', FAITH, ['fa-hope']),
    A('fa-khuff', 'Wiping over leather socks', 'We agree with it, on a journey or at home', CLOSE, ['fa-prayer']),
    fix(A('fa-ten', 'The number of Companions the creed names as promised the Garden', 'Ten, named by the Messenger ' + P, CLOSE, ['fa-prayer']), { note: 'al-Aqidah al-Tahawiyyah, the Companions and the close of the creed. They are Abu Bakr, Umar, Uthman, Ali, Talhah, al-Zubayr, Sa\u2018d, Sa\u2018id, Abd al-Rahman ibn Awf and Abu Ubaydah (RA).' }),
    A('fa-love', 'Loving the Companions', 'Part of Islam and faith; we do not go to excess for any one of them or disown any', CLOSE, ['fa-ten']),
    A('fa-khilafah', 'The order of the caliphate after the Prophet ' + P, 'Abu Bakr, Umar, Uthman, then Ali (RA)', CLOSE, ['fa-ten'])
  ]),

  U('The six articles together', [
    Q('six-seq', 'Put the six articles of faith in the order the creed gives them', ['Belief in Allah', 'Belief in His angels', 'Belief in His books', 'Belief in His messengers', 'Belief in the Last Day', 'Belief that the decree, good and bad, is from Allah'], 'The order in which al-Aqidah al-Tahawiyyah lists them.', { src: 'aq-tahawi:' + SUM }),
    A('s-god', 'Article one', 'Belief in Allah', SUM, ['s-ang']),
    A('s-ang', 'Article two', 'Belief in His angels', SUM, ['s-god']),
    A('s-books', 'Article three', 'Belief in His books', SUM, ['s-ang']),
    A('s-mess', 'Article four', 'Belief in His messengers', SUM, ['s-books']),
    A('s-last', 'Article five', 'Belief in the Last Day', SUM, ['s-mess']),
    A('s-qadar', 'Article six', 'Belief in the decree, its good and its bitter', SUM, ['s-last']),
    A('s-one', 'The creed on the religion of Allah', 'There is only one: Islam', CLOSE, ['s-god']),
    S('six-story', 'Faith in six parts', [
      'In its words, faith consists of belief in Allah, His angels, His books, His messengers, the Last Day, and the decree, the good of it and the bitter of it, all from Allah. It adds that we make no distinction between any of the messengers.',
      'Faith is affirmed by the tongue and accepted by the heart. The creed ends by asking Allah to keep us firm in this belief and to seal our lives with it.'
    ], [
      ['Which article comes last in the creed\u2019s list?', 'The decree', 'The Last Day', 'The books', 'The decree, good and bad, is the sixth.'],
      ['How is faith described?', 'Affirmation by the tongue and acceptance by the heart', 'Words alone', 'Deeds alone', 'This is the creed\u2019s description of faith.']
    ], 'aq-tahawi:' + SUM)
  ])
];
