import { F, Q, T, U, ref, fix } from './lib.mjs';

// Every hadith number below was read online during the build in the hadith-api edition "eng-bukhari" (Sahih al-Bukhari);
// the wording is Nuqta's paraphrase of the checked text. Muslim and other collections are left out because their numbering was not confirmed.
const P = '\uFDFA';
const H = (key, cue, ans, num, note, conf) => F(key, cue, ans, `Sahih al-Bukhari ${num}. ${note}`, { src: `adab-bukhari:${num}`, conf, reference: `Sahih al-Bukhari ${num}` });
const A = (key, cue, ans, q, note, conf) => F(key, cue, ans, `Qur\u2019an ${q}. Meaning: ${note}`, { q, src: `adab-quran:${q}`, conf });
const S = (key, title, body, qs, src) => T(key, title, body, qs, { src });

export const meta = {
  id: 'adab', title: 'Adab: Manners of a Muslim', titleAr: '\u0622\u062F\u0627\u0628 \u0627\u0644\u0645\u0633\u0644\u0645', order: 34, icon: 'heart',
  track: 'Character', src: 'adab-bukhari',
  desc: 'Manners of eating, greeting, speech, neighbours, parents and the seeking of knowledge. Each teaching gives its hadith collection and number, checked online, or a Qur\u2019an reference with an English paraphrase. Awaiting scholar review.'
};
export const sources = [
  { id: 'adab-bukhari', title: 'Sahih al-Bukhari, hadith numbers and wording checked in the hadith-api edition eng-bukhari (fawazahmed0/hadith-api)', url: 'https://github.com/fawazahmed0/hadith-api', license: 'Hadith numbers and short facts only. Nuqta paraphrases and questions are original, CC0-1.0; the edition\u2019s English translation is not reproduced.' },
  { id: 'adab-quran', title: 'The Noble Qur\u2019an, Tanzil Uthmani text with Pickthall translation, read at each cited surah:ayah to check the references (AlQuran Cloud API)', url: 'https://api.alquran.cloud/v1/surah/1/editions/quran-uthmani,en.pickthall', license: 'Arabic: Tanzil Project (tanzil.net). English: Marmaduke Pickthall as distributed by Tanzil. Nothing from either is reproduced: each item gives the reference and an original Nuqta paraphrase labelled as meaning, CC0-1.0.' },
  { id: 'adab-abudawud', title: 'Sunan Abi Dawud, hadith numbers, wording and grading checked in the hadith-api edition eng-abudawud (fawazahmed0/hadith-api)', url: 'https://sunnah.com/abudawud', license: 'Facts and citations only; Nuqta summaries are original, CC0-1.0.' }
];

export const units = [
  U('Manners of eating', [
    H('eat-bismillah', 'The first thing the Prophet ' + P + ' told a boy to do when eating', 'Mention the name of Allah', '5376', 'He told Umar ibn Abi Salamah (RA) to mention Allah\u2019s name, eat with the right hand, and eat from what is near him.', ['eat-right', 'eat-near']),
    H('eat-right', 'Which hand to eat with', 'The right hand', '5376', 'The same hadith: mention Allah\u2019s name, eat with your right hand, eat from what is near you.', ['eat-bismillah', 'eat-near']),
    H('eat-near', 'Which part of the dish to eat from', 'The part nearest to you', '5376', 'The Prophet ' + P + ' said this to the boy whose hand wandered around the dish.', ['eat-bismillah', 'eat-right']),
    H('eat-criticize', 'The Prophet\u2019s ' + P + ' way with food he was offered', 'He never criticised it: he ate if he liked it and left it if he did not', '5409', 'Abu Hurayrah (RA) reports this.', ['eat-near']),
    H('eat-intestine', 'A believer eats in one intestine', 'A believer is satisfied with a little food', '5393', 'The hadith contrasts the believer with the unbeliever who eats much, and Ibn Umar (RA) related it when a guest ate too much.', ['eat-criticize']),
    H('eat-breath', 'When drinking, do not', 'Breathe into the vessel', '5630', 'Abu Qatadah (RA) reports the Prophet ' + P + ' said not to breathe in the vessel when drinking.', ['eat-three']),
    fix(H('eat-three', 'How Anas (RA) said the Prophet ' + P + ' drank', 'With three breaths', '5631', 'Anas (RA) used to breathe two or three times while drinking and said the Prophet ' + P + ' used to take three breaths.', ['eat-breath']), { note: 'Sahih al-Bukhari 5631. Anas (RA) used to breathe two or three times while drinking and said the Prophet ' + P + ' used to take three breaths. The breaths are taken away from the vessel, as Bukhari 5630 forbids breathing into it.' }),
    H('eat-after', 'After the meal, the Prophet ' + P + ' used to', 'Praise Allah with abundant, good and blessed praise', '5458', 'Abu Umamah (RA) reports that when the dining sheet was lifted the Prophet ' + P + ' praised Allah in these words.', ['eat-bismillah']),
    Q('eat-seq', 'Put the steps of a meal in order', ['Mention the name of Allah', 'Eat with the right hand', 'Eat from the part of the dish nearest you', 'Praise Allah when you finish'], 'Based on Sahih al-Bukhari 5376 and 5458.', { src: 'adab-bukhari:5376' })
  ]),

  U('Greeting and brotherhood', [
    H('greet-young', 'Who greets whom, by age', 'The younger greets the older', '6231', 'Abu Hurayrah (RA) reports that the young should greet the old.', ['greet-passer', 'greet-group']),
    H('greet-passer', 'Who greets whom, by position', 'The passer-by greets the one who is sitting', '6231', 'The same hadith.', ['greet-young', 'greet-group']),
    H('greet-group', 'Who greets whom, by numbers', 'The small group greets the large group', '6231', 'The same hadith.', ['greet-young', 'greet-passer']),
    H('greet-best', 'One of the best qualities of Islam, said the Prophet ' + P, 'To feed the hungry and greet those you know and those you do not', '12', 'Abdullah ibn Amr (RA) reports this answer to a man who asked what is good in Islam. It is also in no. 28.', ['greet-five']),
    H('greet-five', 'The rights of a Muslim over other Muslims', 'Five: answer the greeting, visit the sick, follow the funeral, accept an invitation, and reply to one who sneezes', '1240', 'Abu Hurayrah (RA) reports this.', ['greet-best']),
    H('greet-smile', 'How the Prophet ' + P + ' met Jarir (RA)', 'He never kept him out, and smiled whenever he saw him', '6089', 'Jarir (RA) says that since he became Muslim the Prophet ' + P + ' never kept him out and met him with a smile.', ['greet-best']),
    H('greet-desert', 'Not speaking to a Muslim brother', 'It is not lawful for more than three days', '6065', 'Anas (RA) reports this with a command to be brothers and not to hate or envy one another.', ['greet-five']),
    A('greet-homes', 'Before entering homes that are not yours', 'Ask permission and give greetings to the people', '24:27', 'Believers are told not to enter houses other than their own until they ask permission and greet their people.', ['greet-desert']),
    A('greet-return', 'When someone greets you', 'Return it with something better, or at least the same', '4:86', 'When you are greeted with a greeting, greet back with better or the same.', ['greet-homes']),
    S('greet-story', 'Spreading peace', [
      'The Prophet ' + P + ' taught that salam should be given freely. In Bukhari 12 and 28, the good of Islam is to feed people and greet those one knows and those one does not know. In Bukhari 6231, the younger greets the older, the passer-by greets the one sitting, and the small group greets the large.',
      'The Qur\u2019an says to answer a greeting with a better one or with the same (4:86), and teaches that one should ask permission and give salam before entering another person\u2019s house (24:27).'
    ], [
      ['Who greets first, between a passer-by and a seated person?', 'The passer-by', 'The seated person', 'Whoever is older, always', 'Bukhari 6231 says the passer-by should greet the one sitting.'],
      ['How should a greeting be answered, in the Qur\u2019an?', 'With better, or at least the same', 'With a short nod', 'It need not be answered', 'Surah 4, ayah 86.']
    ], 'adab-bukhari:6231')
  ]),

  U('Speech', [
    H('sp-good', 'The Prophet ' + P + ' said a believer in Allah and the Last Day should', 'Speak good or keep quiet', '6018', 'Abu Hurayrah (RA) reports this with the duties to the neighbour and guest.', ['sp-word', 'sp-truth']),
    H('sp-word', 'A word said without thought', 'Can drop a person far into the Fire', '6477', 'Abu Hurayrah (RA) reports that a servant may say a word without considering whether it is right or wrong and slip into the Fire a great distance.', ['sp-good', 'sp-truth']),
    H('sp-truth', 'Truthfulness', 'Leads to righteousness, and righteousness leads to Paradise', '6094', 'Abdullah ibn Masud (RA) reports this; falsehood leads to wickedness and the Fire.', ['sp-good', 'sp-word']),
    H('sp-anger', 'Advice to the man who asked for advice', 'Do not become angry', '6116', 'Abu Hurayrah (RA) reports that the Prophet ' + P + ' repeated this to the man.', ['sp-strong']),
    H('sp-strong', 'The truly strong person', 'The one who controls himself in anger', '6114', 'The strong one is not the one who overcomes people by strength.', ['sp-anger']),
    H('sp-kind', 'What Allah loves in all matters', 'Kindness and gentleness', '6024', 'Aishah (RA) reports that the Prophet ' + P + ' told her to be calm, as Allah loves kindness in all matters.', ['sp-anger']),
    H('sp-sadaqah', 'A good word', 'Counts as sadaqah', '2989', 'Abu Hurayrah (RA) reports this together with judging justly and helping someone onto his mount.', ['sp-good']),
    H('sp-suspicion', 'Beware of suspicion', 'It is the worst of false tales', '6064', 'Abu Hurayrah (RA) reports the warning not to seek out faults, spy, envy, or desert one another.', ['sp-good']),
    A('sp-voice', 'When walking and speaking', 'Be moderate and lower your voice', '31:19', 'Luqman advises his son to be moderate in his pace and to lower his voice.', ['sp-good']),
    A('sp-mock', 'Mocking others', 'Believers are told not to let one people mock another', '49:11', 'The one mocked may be better than the one who mocks, and one should not call one another by offensive names.', ['sp-good'])
  ]),

  U('Neighbours and guests', [
    H('nb-harm', 'A believer in Allah and the Last Day should not', 'Harm his neighbour', '6018', 'Abu Hurayrah (RA) reports this.', ['nb-guest', 'nb-jibril']),
    H('nb-guest', 'A believer in Allah and the Last Day should', 'Honour his guest', '6018', 'The same hadith.', ['nb-harm', 'nb-jibril']),
    H('nb-jibril', 'The Prophet ' + P + ' said: Jibril (AS) kept advising me about the neighbour', 'Until I thought he would make the neighbour an heir', '6014', 'Aishah (RA) reports this.', ['nb-harm']),
    H('nb-safe', 'The one who does not believe, said the Prophet ' + P, 'The one whose neighbour is not safe from his harm', '6016', 'Abu Shurayh (RA) reports that he said it three times.', ['nb-harm']),
    H('nb-three', 'How long a guest is entertained with the best of food', 'A day and a night, and then up to three days in all', '6135', 'Abu Shurayh (RA) reports that what goes beyond three days is charity, and a guest should not stay so long that he burdens his host.', ['nb-guest']),
    H('nb-body', 'The believers in their mercy and love', 'Are like one body: if a part is unwell, the whole shares the fever', '6011', 'An-Numan ibn Bashir (RA) reports this.', ['nb-building']),
    H('nb-building', 'A believer to another believer', 'Is like a building whose parts strengthen one another', '6026', 'Abu Musa (RA) reports this and the Prophet ' + P + ' interlaced his fingers.', ['nb-body']),
    H('nb-need', 'Whoever fulfils the need of his brother', 'Allah will fulfil his need', '2442', 'Abdullah ibn Umar (RA) reports that a Muslim is the brother of a Muslim, neither oppressing nor abandoning him.', ['nb-body']),
    A('nb-quran', 'Do good to', 'Parents, relatives, orphans, the poor, and neighbours near and far', '4:36', 'The ayah lists those to whom kindness is owed after worship of Allah.', ['nb-harm'])
  ]),

  U('Parents and family', [
    H('par-mother', 'Who is most entitled to your best company', 'Your mother, then your mother, then your mother, then your father', '5971', 'Abu Hurayrah (RA) reports that a man asked and was told this.', ['par-deed']),
    H('par-deed', 'Deeds Allah loves most, by Abdullah (RA)', 'Prayer at its time, kindness to parents, then jihad in Allah\u2019s cause', '527', 'Abdullah ibn Masud (RA) reports this order.', ['par-mother']),
    H('par-kin', 'The one who cuts the ties of kinship', 'Will not enter Paradise, said the Prophet ' + P, '5984', 'Jubayr ibn Mut\u2018im (RA) reports this.', ['par-mother']),
    H('par-home', 'What the Prophet ' + P + ' did at home, said Aishah (RA)', 'He served his family, and went to prayer when it was time', '6039', 'Al-Aswad asked Aishah (RA) about it.', ['par-kin']),
    A('par-uff', 'When parents grow old with you', 'Do not say a word of annoyance and do not rebuke them; speak to them kindly', '17:23', 'Allah commands worship of Him alone and goodness to parents.', ['par-wing']),
    A('par-wing', 'The ayah on parents tells us to', 'Lower the wing of humility to them out of mercy, and ask Allah to have mercy on them', '17:24', 'A child prays for mercy on his parents as they cared for him when he was small.', ['par-uff']),
    A('par-mothers', 'The Qur\u2019an on a mother\u2019s burden', 'She carried him in weakness upon weakness, and his weaning took two years', '31:14', 'We are told to be thankful to Allah and to our parents.', ['par-uff']),
    A('par-ahqaf', 'Parents in another ayah', 'His mother bore him with difficulty and gave birth with difficulty', '46:15', 'Man is enjoined to be good to parents.', ['par-mothers']),
    S('par-story', 'Honouring parents', [
      'A man asked the Prophet ' + P + ' who was most entitled to his best company. He said, your mother, three times, and then your father (Bukhari 5971). In Bukhari 527, kindness to parents comes straight after prayer at its time among the deeds Allah loves most.',
      'The Qur\u2019an tells us to say no word of annoyance to parents when they are old, to speak to them gently and to lower the wing of humility to them out of mercy (17:23-24).'
    ], [
      ['In Bukhari 5971, who is named three times before the father?', 'The mother', 'The teacher', 'The neighbour', 'The mother is named three times, then the father.'],
      ['What does the Qur\u2019an say to avoid saying to old parents?', 'A word of annoyance', 'A word of thanks', 'Any word at all', 'Surah 17, ayah 23.']
    ], 'adab-bukhari:5971')
  ]),

  U('Seeking knowledge', [
    H('kn-good', 'Whoever Allah wants good for', 'He gives understanding of the religion', '71', 'Muawiyah (RA) reports this.', ['kn-best']),
    H('kn-best', 'The best of you', 'Those who learn the Qur\u2019an and teach it', '5027', 'Uthman (RA) reports this.', ['kn-good']),
    H('kn-die', 'How knowledge is taken away', 'By the death of the people of knowledge', '100', 'Abdullah ibn Amr (RA) reports that people then take ignorant leaders who give verdicts without knowledge.', ['kn-good']),
    H('kn-easy', 'The Prophet\u2019s ' + P + ' advice on teaching', 'Make things easy and do not make them hard, give good news and do not drive people away', '69', 'Anas (RA) reports this.', ['kn-good']),
    H('kn-shy', 'Asking about religion', 'Allah is not shy of the truth, so one need not be shy to ask', '130', 'Umm Salamah (RA) reports that Umm Sulaym (RA) asked the Prophet ' + P + ' a question.', ['kn-easy']),
    A('kn-more', 'The prayer for knowledge', 'My Lord, increase me in knowledge', '20:114', 'The meaning of the ayah is a prayer for more knowledge.', ['kn-die']),
    A('kn-equal', 'Are those who know and those who do not know equal', 'No, only those of understanding take heed', '39:9', 'The ayah asks the question.', ['kn-more']),
    A('kn-raise', 'Allah raises in ranks', 'Those who believe and those who are given knowledge', '58:11', 'The ayah also teaches to make room in gatherings.', ['kn-equal']),
    A('kn-fear', 'Those among His servants who truly fear Allah', 'The people of knowledge', '35:28', 'Surah Fatir, ayah 28.', ['kn-raise']),
    S('kn-story', 'Learning with ease and humility', [
      'The Prophet ' + P + ' said that when Allah wants good for someone, He gives him understanding of the religion (Bukhari 71). He also said the best people are those who learn the Qur\u2019an and teach it (5027), and told teachers to make things easy and give good news (69).',
      'Bukhari 100 warns that knowledge is taken away by the death of the scholars, so one should take knowledge from those who have it. Bukhari 130 shows that a woman can ask the Prophet ' + P + ' about religion openly, with Allah not shy of the truth.'
    ], [
      ['According to Bukhari 100, how is knowledge taken away?', 'By the death of the scholars', 'By books being lost', 'By silence in the mosque', 'The hadith says it is taken by the death of the learned.'],
      ['What does Bukhari 69 tell a teacher to do?', 'Make things easy and give good news', 'Test students until they fail', 'Teach only the advanced', 'Anas (RA) reports this advice.']
    ], 'adab-bukhari:100')
  ]),

  U('Character and modesty', [
    H('ch-haya', 'The saying of earlier prophets reported by Abu Masud (RA)', 'If you feel no shame, do what you like', '6120', 'The hadith treats modesty as a guard of behaviour.', ['ch-ease']),
    H('ch-ease', 'The Prophet ' + P + ' on the one who urinated in the mosque', 'You were sent to make things easy, not hard', '6128', 'Abu Hurayrah (RA) reports that he told the people to pour water over the place.', ['ch-haya']),
    H('ch-trust', 'The believer', 'Is not stung twice from one hole', '6133', 'Abu Hurayrah (RA) reports this.', ['ch-haya']),
    H('ch-love', 'The Prophet ' + P + ' to a bedouin about the Hour', 'You will be with those you love', '6167', 'Anas (RA) reports the man had prepared little except love of Allah and His Messenger.', ['ch-ease']),
    H('ch-hate', 'Do not hate one another, nor envy one another, nor desert one another', 'Be brothers, servants of Allah', '6065', 'Anas (RA) reports this.', ['ch-haya']),
    A('ch-kind', 'Speak to people', 'Kindly', '2:83', 'The ayah gives the command to speak kindly to people.', ['ch-ease']),
    A('ch-best', 'Tell my servants', 'To say what is best', '17:53', 'The ayah says Shaytan sows discord between them.', ['ch-kind']),
    A('ch-spy', 'Do not', 'Spy, nor backbite one another', '49:12', 'The ayah warns against suspicion, spying and backbiting.', ['ch-best']),
    A('ch-nations', 'We made you into peoples and tribes', 'So that you may know one another', '49:13', 'The most honoured in Allah\u2019s sight is the most God-fearing.', ['ch-kind'])
  ]),

  U('Putting manners together', [
    fix(Q('mn-greet', 'Put these steps of visiting a home in order', ['Give salam at the door', 'Ask: may I enter?', 'Enter when permission is given', 'Do not stay so long that you burden the host'], 'Sunan Abi Dawud 5177 (graded sahih by al-Albani): the Prophet ' + P + ' had a man taught to say salam first and then ask to enter. Sahih al-Bukhari 6135 for not burdening the host. See also Qur\u2019an 24:27.', { src: 'adab-quran:24:27' }), { src: 'adab-abudawud:5177', reference: 'Sunan Abi Dawud 5177' }),
    fix(Q('mn-anger', 'Put the Prophet\u2019s ' + P + ' advice for anger in order', ['Remember: do not become angry', 'Hold your tongue', 'Control yourself, as the strong one does', 'Speak only what is good, or stay quiet'], 'Sunan Abi Dawud 4782, from Abu Dharr (RA), graded sahih by al-Albani.', { src: 'adab-bukhari:6116' }), { steps: ['You become angry while standing', 'Sit down', 'If the anger does not leave, lie down'], src: 'adab-abudawud:4782', reference: 'Sunan Abi Dawud 4782' }),
    H('mx-soft', 'Bukhari 6024: what the Prophet ' + P + ' told Aishah (RA) when visitors cursed him', 'Be calm, because Allah loves kindness in all matters', '6024', 'A group greeted him with a curse and Aishah (RA) answered in kind.', ['sp-kind']),
    H('mx-service', 'Who serves whom at home, as the Prophet ' + P + ' showed', 'He served his own family', '6039', 'Aishah (RA) reports this.', ['par-home']),
    H('mx-tongue', 'One of the heaviest results of the tongue', 'A careless word can lead to the Fire', '6477', 'See also the command to speak good or keep quiet.', ['sp-word']),
    H('mx-truth', 'Truth and the truthful', 'A person keeps telling the truth until he is written as truthful', '6094', 'Abdullah ibn Masud (RA) reports this.', ['sp-truth']),
    A('mx-parents', 'Do good to parents', 'After worshipping Allah alone', '17:23', 'The ayah joins goodness to parents with the command to worship Allah alone.', ['par-uff']),
    S('mx-story', 'Small acts that carry weight', [
      'Many of these manners are small: say Allah\u2019s name before eating, greet someone, speak kindly, keep quiet if you have nothing good to say. The Prophet ' + P + ' tied several of them to faith itself: whoever believes in Allah and the Last Day should speak good or keep quiet, not harm the neighbour, and honour the guest (Bukhari 6018).',
      'Another hadith (6114) says the strong person is the one who controls himself when angry. The Qur\u2019an also tells us to say what is best (17:53) and warns against spying and backbiting (49:12).'
    ], [
      ['What does Bukhari 6018 link to belief in Allah and the Last Day?', 'Good speech, a good neighbour and a good guest', 'Wealth and travel', 'Silence at all times', 'The hadith links these three duties to belief.'],
      ['Who is truly strong, in Bukhari 6114?', 'The one who controls himself in anger', 'The best wrestler', 'The wealthiest', 'The strong one controls himself when angry.']
    ], 'adab-bukhari:6018')
  ])
];
