import { F, Q, T, U, fix } from './lib.mjs';

// Hanafi rulings only. Each item cites the chapter of Mukhtasar al-Quduri (English translation read online) or Nur al-Idah
// (English translation by Wesam Charkawi, read online). The app does not issue rulings; these are study notes. Consult a scholar.
const P = '\uFDFA';
const Qd = (key, cue, ans, chap, conf, note) => F(key, cue, ans, note ?? `Mukhtasar al-Quduri, Fasting (Siyam), ${chap}.`, { src: `rm-quduri:${chap}`, conf });
const Nu = (key, cue, ans, chap, conf, note) => F(key, cue, ans, note ?? `Nur al-Idah, Book IV: Fasting, ${chap}.`, { src: `rm-nur:${chap}`, conf });
const S = (key, title, body, qs, src) => T(key, title, body, qs, { src });

export const meta = {
  id: 'ramadan', title: 'Fasting and Ramadan (Hanafi)', titleAr: '\u0623\u062D\u0643\u0627\u0645 \u0627\u0644\u0635\u064A\u0627\u0645', order: 35, icon: 'moon',
  track: 'Fiqh (Hanafi)', src: 'rm-quduri',
  desc: 'The Hanafi rulings of fasting, from the intention and the sighting of the moon to what breaks the fast, expiation, excuses, i\u2018tikaf and sadaqat al-fitr. Every item names its chapter in Mukhtasar al-Quduri or Nur al-Idah. Study notes, not fatwas: ask a scholar about your own case. Awaiting scholar review.'
};
export const sources = [
  { id: 'rm-quduri', title: 'al-Quduri, Mukhtasar al-Quduri, English translation of the chapters on Fasting (Siyam) and Pilgrimage (Hajj), as hosted on archive.org (mukhtasar-quduri)', url: 'https://archive.org/details/mukhtasar-quduri', license: 'The matn is a classical text, public domain. Facts only; Nuqta summaries and questions are original, CC0-1.0. The translation is not reproduced.' },
  { id: 'rm-nur', title: 'al-Shurunbulali, Nur al-Idah, Book IV: Fasting and the chapter on Sadaqat al-Fitr, English translation by Wesam Charkawi (archive.org: nur-al-idah-arabic-english-transl-charkawi)', url: 'https://archive.org/details/nur-al-idah-arabic-english-transl-charkawi', license: 'The matn is a classical text, public domain. Facts only; Nuqta summaries and questions are original, CC0-1.0. The translation is not reproduced.' }
];

export const units = [
  U('What fasting is', [
    Qd('def', 'Fasting (sawm) in fiqh', 'Abstaining from eating, drinking and sexual intercourse by day, with the intention', 'The Obligation of Fasting', ['time', 'conditions']),
    Qd('time', 'The time of the fast each day', 'From the rising of the second dawn until sunset', 'The Obligation of Fasting', ['def']),
    Nu('conditions', 'Conditions that make Ramadan obligatory', 'Islam, sanity and maturity', 'The Conditions That Obligate', ['def']),
    Nu('valid', 'What makes a fast valid', 'The intention, freedom from menstruation or postnatal bleeding, and freedom from what breaks the fast', 'The Conditions That Validate', ['conditions']),
    Qd('intent-night', 'The intention for the Ramadan fast', 'Valid from the night; if forgotten, it suffices until before the legal midday (halfway between true dawn and sunset)', 'The Intention', ['intent-make']),
    Qd('intent-make', 'The intention for a make-up fast, a vow with no fixed date or an expiation fast', 'It must be made from the night', 'The Intention', ['intent-night']),
    Qd('intent-nafl', 'The intention for a voluntary (nafl) fast', 'Valid if made before the legal midday (halfway between true dawn and sunset)', 'The Intention', ['intent-night']),
    Nu('types', 'The six types of fast', 'Fard, wajib, sunnah, recommended, voluntary and disliked', 'The Fasts And The Description Of Each', ['def']),
    Nu('ashura', 'Fasting Ashura, the tenth of Muharram, together with the ninth', 'A sunnah fast', 'The Fasts And The Description Of Each', ['types']),
    S('def-story', 'What a day of fasting asks for', [
      'In the Hanafi texts, a fast is to abstain from eating, drinking and intercourse from the second dawn to sunset, with an intention. A person must be Muslim, sane and mature for fasting to be obligatory.',
      'The intention for Ramadan itself is valid from the night, and if it was missed it still suffices until before the legal midday (halfway between true dawn and sunset). A make-up day, a vow with no fixed date or an expiation fast needs its intention from the night.'
    ], [
      ['When does the daily fast begin?', 'At the second dawn', 'At sunrise', 'At midday', 'Mukhtasar al-Quduri says from the rising of the second dawn.'],
      ['Which fast needs an intention made from the night?', 'A make-up fast', 'A Ramadan fast', 'A voluntary fast', 'A make-up fast needs an intention from the night, while Ramadan and nafl may be intended until before the legal midday.']
    ], 'rm-quduri:The Obligation of Fasting')
  ]),

  U('Sighting the moon', [
    Qd('s29', 'The people look for the new moon of Ramadan on', 'The twenty-ninth of Sha\u2018ban', 'Sighting the Crescent', ['s30']),
    Qd('s30', 'If the moon is hidden on the twenty-ninth of Sha\u2018ban', 'Complete Sha\u2018ban as thirty days, then fast', 'Sighting the Crescent', ['s29']),
    Qd('alone', 'Someone who alone sees the new moon of Ramadan', 'Fasts, even if the imam does not accept his testimony', 'Sighting the Crescent', ['alone-eid']),
    Qd('alone-eid', 'Someone who alone sees the new moon of Shawwal', 'Does not stop fasting', 'Sighting the Crescent', ['alone']),
    Qd('cloud', 'Sighting Ramadan when the sky is obstructed', 'The imam accepts one upright Muslim, man or woman, free or slave', 'Sighting the Crescent', ['clear']),
    Qd('clear', 'Sighting Ramadan when the sky is clear', 'A large multitude is needed, by whose report certain knowledge is reached', 'Sighting the Crescent', ['cloud']),
    Qd('eid-cloud', 'Sighting the Eid moon when the sky is obstructed', 'Two men, or one man and two women', 'Sighting the Crescent', ['cloud']),
    Nu('doubt', 'The day of doubt (yawm al-shakk)', 'The mufti tells people to wait, and not to fast with an obligatory intention', 'The Day Of Doubt', ['s30']),
    S('moon-story', 'Starting and ending Ramadan', [
      'The community looks for the moon on the twenty-ninth of Sha\u2018ban. If it is seen, they fast the next day. If it is hidden, they complete thirty days of Sha\u2018ban.',
      'When the sky is cloudy, one upright Muslim is enough for Ramadan. When the sky is clear, a large multitude is needed. For Eid, with clouds, two men or one man and two women are required. Someone who alone sees the Shawwal moon does not break his fast.'
    ], [
      ['What is done if the Ramadan moon is hidden on the twenty-ninth of Sha\u2018ban?', 'Sha\u2018ban is completed as thirty days', 'People start fasting anyway', 'They wait for a decree from Makkah', 'The Hanafi text says to complete thirty days.'],
      ['If the sky is clear, what is needed for sighting Ramadan?', 'A large multitude', 'One upright person', 'Two judges', 'With no obstruction, the report of a large multitude is needed.']
    ], 'rm-quduri:Sighting the Crescent')
  ]),

  U('What does not break the fast', [
    Qd('forget', 'Eating, drinking or intercourse out of forgetfulness', 'The fast is not broken, if he forgot that he was fasting', 'Things that do not break the fast', ['vomit']),
    Qd('vomit', 'Being overcome by vomiting', 'The fast is not broken, when it was not his choice', 'Things that do not break the fast', ['forget']),
    Qd('oil', 'Oiling the head, kohl in the eyes, or blood-letting', 'None of these breaks the fast', 'Things that do not break the fast', ['forget']),
    Qd('dream', 'A wet dream after sleeping', 'No effect on the fast', 'Things that do not break the fast', ['forget']),
    Nu('janaba', 'Waking up in a state of janabah after dawn', 'The fast is sound, though ghusl must not be delayed past a prayer', 'What Nullifies The Fast', ['dream']),
    Nu('backbite', 'Backbiting while fasting', 'The fast is not broken, but it is a sin', 'What Nullifies The Fast', ['forget']),
    Nu('smoke', 'Smoke, dust or a fly entering the throat unintentionally', 'The fast stands, since it was unintentional', 'What Nullifies The Fast', ['forget']),
    Nu('ear', 'Water entering the ears while bathing', 'The fast stands', 'What Nullifies The Fast', ['forget']),
    Qd('drops', 'Drops put in the urethra', 'Do not break the fast according to Abu Hanifah, while Abu Yusuf said they do', 'Things that do not break the fast', ['forget']),
    fix(Q('safe-seq', 'Put these in order for someone who realises he ate by mistake while fasting', ['Stop eating', 'Remember that the fast is not broken by forgetful eating', 'Continue the fast until sunset', 'Pray and complete the day'], 'Based on Mukhtasar al-Quduri: forgetful eating does not break the fast.', { src: 'rm-quduri:Things that do not break the fast' }), { steps: ['Remember that you are fasting', 'Stop eating at once', 'Continue the fast until sunset'] })
  ]),

  U('What is disliked while fasting', [
    Qd('taste', 'Tasting something with the mouth without need', 'Disliked, though the fast is not broken', 'Things that are Disliked for the Fasting Person', ['gum']),
    fix(Qd('gum', 'Chewing plain mastic (\u2018ilk) that gives off nothing', 'Does not break the fast, but it is disliked', 'Things that are Disliked for the Fasting Person', ['taste']), { note: 'Mukhtasar al-Quduri, Fasting (Siyam), Things that are Disliked for the Fasting Person. Al-Hidayah explains that this is because nothing of it reaches the inside. If parts of it do, the fast breaks, so sweetened or flavoured gum is not covered by this.' }),
    Qd('chew-infant', 'A woman chewing food for her infant', 'Disliked, if she has some alternative', 'Things that are Disliked for the Fasting Person', ['taste']),
    Nu('saliva', 'Gathering saliva in the mouth and swallowing it', 'Disliked', 'What Is Disliked When Fasting and What Is Recommended', ['gum']),
    Nu('kiss-unsure', 'Kissing or caressing when unsure of self-control', 'Disliked, because of the risk of emission or intercourse', 'What Is Disliked When Fasting and What Is Recommended', ['kiss-safe']),
    Nu('kiss-safe', 'Kissing or caressing when sure of self-control', 'Not disliked', 'What Is Disliked When Fasting and What Is Recommended', ['kiss-unsure']),
    Nu('siwak', 'Using the siwak while fasting', 'Sunnah at the beginning and the end of the day', 'What Is Disliked When Fasting and What Is Recommended', ['taste']),
    Nu('cupping', 'Cupping or blood-letting that may weaken one', 'Disliked if one believes it will tire him', 'What Is Disliked When Fasting and What Is Recommended', ['siwak']),
    S('disliked-story', 'Keeping the fast safe', [
      'Hanafi texts list actions that are disliked while fasting, because they risk spoiling the fast or looking like it. Tasting without need, chewing plain mastic, and gathering saliva to swallow it are disliked, though none of them breaks the fast by itself unless something reaches the inside.',
      'Kissing is not disliked if one is sure of oneself and disliked if one is not. The siwak is sunnah at any time of the day.'
    ], [
      ['When is kissing disliked for a fasting person?', 'When he is unsure of self-control', 'Always', 'Never', 'It is disliked only if he is not sure of himself.'],
      ['What does the siwak count as?', 'A sunnah at the start and end of the day', 'A disliked act', 'A forbidden act', 'Nur al-Idah says it is sunnah at both ends of the day.']
    ], 'rm-nur:What Is Disliked When Fasting and What Is Recommended')
  ]),

  U('What needs a make-up day', [
    Qd('mu-vomit', 'Deliberately making oneself vomit a mouthful', 'Breaks the fast and needs a make-up day', 'Things that Break the Fast and require Makeup', ['mu-kiss']),
    Qd('mu-kiss', 'Ejaculating because of a kiss or touch', 'Needs a make-up day, with no expiation', 'Things that Break the Fast and require Makeup', ['mu-vomit']),
    Qd('mu-swallow', 'Swallowing pebbles or iron', 'The fast is broken', 'Things that Break the Fast and require Makeup', ['mu-vomit']),
    Qd('mu-medicine', 'Medicine reaching the body cavity or the brain', 'The fast is broken, and a make-up day is due', 'Things that Break the Fast and require Makeup', ['mu-swallow']),
    Qd('mu-mistake', 'Eating suhur thinking dawn had not risen, or breaking the fast thinking the sun had set', 'If it proves wrong, needs a make-up day but no expiation', 'Things that Break the Fast and require Makeup', ['mu-kiss']),
    Qd('mu-menses', 'A woman who begins to menstruate while fasting', 'Stops fasting and makes up the days', 'Things that Break the Fast and require Makeup', ['mu-mistake']),
    Qd('mu-faint', 'Someone who loses consciousness in Ramadan', 'Does not make up the day it happened, but makes up those after it', 'Things that Break the Fast and require Makeup', ['mu-menses']),
    Qd('mu-nafl', 'Someone who starts a voluntary fast and then spoils it', 'Makes it up', 'Things that Break the Fast and require Makeup', ['mu-faint']),
    Nu('mu-pour', 'Forcibly pouring something down the throat', 'Nullifies the fast, but expiation does not apply', 'What Nullifies The Fast Without Requiring Expiation', ['mu-vomit']),
    S('makeup-story', 'Spoiled a day, how to put it right', [
      'Some things break the fast without expiation, and they require only a make-up day (qada). Deliberately vomiting a mouthful, swallowing pebbles or iron, and ejaculation after a kiss or touch are examples. A woman who menstruates stops fasting and makes up the days.',
      'Someone who eats thinking the dawn had not yet come, or breaks the fast thinking the sun had set, makes up the day. There is no expiation, since the mistake was one of timing.'
    ], [
      ['What is due after eating suhur while believing dawn had not come?', 'A make-up day only', 'A make-up day and expiation', 'Nothing', 'No expiation is due for a mistake about the time.'],
      ['What does a woman do about days of menstruation in Ramadan?', 'Makes them up later', 'Pays fidyah', 'Nothing is due', 'She stops fasting and makes up the days.']
    ], 'rm-quduri:Things that Break the Fast and require Makeup')
  ]),

  U('Expiation (kaffarah)', [
    Qd('kf-when', 'Expiation is due on someone who, while fasting Ramadan in its time, deliberately', 'Has intercourse, or eats or drinks something nourishing or medicinal', 'Things that Break the Fast, and require Makeup and Expiation', ['kf-like']),
    Qd('kf-like', 'The expiation of Ramadan is like', 'The expiation of zihar', 'Things that Break the Fast, and require Makeup and Expiation', ['kf-when']),
    Qd('kf-other', 'Spoiling a fast outside Ramadan', 'Needs no expiation', 'Things that Break the Fast, and require Makeup and Expiation', ['kf-when']),
    Nu('kf-first', 'The first choice in expiation', 'Freeing a slave', 'What Nullifies The Fast Requiring Expiation And A Make-up Day', ['kf-second', 'kf-third']),
    Nu('kf-second', 'If one cannot free a slave', 'Fast two consecutive months', 'What Nullifies The Fast Requiring Expiation And A Make-up Day', ['kf-first', 'kf-third']),
    Nu('kf-third', 'If one cannot fast two months', 'Feed sixty poor people', 'What Nullifies The Fast Requiring Expiation And A Make-up Day', ['kf-first', 'kf-second']),
    Nu('kf-saliva', 'Swallowing the saliva of one\u2019s wife or friend', 'Breaks the fast and brings expiation', 'What Nullifies The Fast Requiring Expiation And A Make-up Day', ['kf-when']),
    Nu('kf-woman', 'A woman who willingly took part in intercourse in Ramadan', 'Is also liable for expiation', 'What Nullifies The Fast Requiring Expiation And A Make-up Day', ['kf-when']),
    fix(Q('kf-seq', 'Put the expiation for a deliberately broken Ramadan fast in order', ['Free a slave', 'If that is not possible, fast two consecutive months', 'If that is not possible, feed sixty poor people', 'Make up the broken day in addition'], 'Order as given in Nur al-Idah, Book IV. The broken day itself is also made up.', { src: 'rm-nur:What Nullifies The Fast Requiring Expiation And A Make-up Day' }), { steps: ['Free a slave', 'If that is not possible, fast two consecutive months', 'If that is not possible, feed sixty poor people'] })
  ]),

  U('Excuses, make-up and fidyah', [
    Qd('ex-sick', 'A sick person who fears his illness will worsen', 'Breaks the fast and makes it up later', 'Those who may Postpone Fasting', ['ex-traveller']),
    Qd('ex-traveller', 'A traveller who is not harmed by fasting', 'Fasting is better, but making it up is also permissible', 'Those who may Postpone Fasting', ['ex-sick']),
    Qd('ex-pregnant', 'A pregnant or nursing woman who fears for her child', 'Does not fast and makes it up, with no redemption due', 'Those who may Postpone Fasting', ['ex-sick']),
    Qd('ex-makeup', 'Making up missed days of Ramadan', 'May be done separately or consecutively', 'Making up Missed Fasts', ['ex-sick']),
    Qd('ex-delay', 'Delaying a make-up until the next Ramadan', 'Fast the new Ramadan, then make up the old; no fidyah is due', 'Making up Missed Fasts', ['ex-makeup']),
    Qd('ex-old', 'An old man or woman who can no longer fast', 'Does not fast and feeds a poor person for each day', 'Redemption (Fidyah)', ['ex-fidyah']),
    Qd('ex-fidyah', 'The measure of fidyah', 'Half a sa\u2019 of wheat, or one sa\u2019 of dates or barley, for each day', 'Redemption (Fidyah)', ['ex-old']),
    Nu('ex-eight', 'The excuses that allow breaking the fast in Nur al-Idah', 'Illness, travel, coercion, pregnancy, breast-feeding, hunger, thirst and old age', 'The excuses', ['ex-sick']),
    Nu('ex-forbidden-days', 'Days on which fasting is prohibitively disliked (makruh tahriman)', 'The two Eids and the days of Tashriq', 'The Permissibility Of Breaking Voluntary Fast With Or Without A Reason', ['ex-delay']),
    S('excuse-story', 'Excuses and what follows them', [
      'The sick person who fears his illness will increase, the traveller, the pregnant or nursing woman who fears for her child, and the elderly may all leave the fast. The sick and the traveller make up the days later. A traveller who is not harmed is better off fasting.',
      'An old man who cannot fast feeds one poor person for each day. For the fidyah, Mukhtasar al-Quduri gives half a sa\u2019 of wheat or a sa\u2019 of dates or barley per day. Fasting is never done on the two Eids and the days of Tashriq.'
    ], [
      ['What does a traveller do who is not harmed by fasting?', 'Fasting is better for him', 'He must break the fast', 'He must pay fidyah', 'The Hanafi text says fasting is preferable if it does not harm him.'],
      ['What is the fidyah for each missed day?', 'Half a sa\u2019 of wheat, or a sa\u2019 of dates or barley', 'One goat', 'One day of rest', 'This is the measure given in al-Quduri.']
    ], 'rm-quduri:Redemption (Fidyah)')
  ]),

  U('I\u2018tikaf, tarawih and sadaqat al-fitr', [
    fix(Qd('it-def', 'I\u2018tikaf', 'Remaining in the mosque with fasting and the intention of seclusion', 'Seclusion (I\u2019tikaf)', ['it-forbid']), { note: 'Mukhtasar al-Quduri, Fasting (Siyam), Seclusion (I\u2019tikaf). Nur al-Idah: it is wajib when vowed, an emphasised communal sunnah in the last ten days of Ramadan, and recommended at other times. It makes fasting a condition for the vowed i\u2018tikaf only.' }),
    Qd('it-forbid', 'Forbidden to someone in i\u2018tikaf', 'Sexual intercourse and touching with lust', 'Seclusion (I\u2019tikaf)', ['it-def']),
    Qd('it-leave', 'Leaving the mosque during i\u2018tikaf', 'Only for a human need or for the Jumu\u2018ah prayer', 'Seclusion (I\u2019tikaf)', ['it-forbid']),
    Qd('it-speech', 'Speech during i\u2018tikaf', 'Speak only what is good; deliberate silence is disliked', 'Seclusion (I\u2019tikaf)', ['it-leave']),
    Qd('it-vow', 'A vowed i\u2018tikaf of a number of days', 'Is done with their nights, and the days are consecutive', 'Seclusion (I\u2019tikaf)', ['it-def']),
    Nu('it-women', 'Where a woman performs i\u2018tikaf', 'In the place she has set aside for prayer at home', 'The Definition Of I\u2019tikaf', ['it-def']),
    Nu('tar', 'The tarawih prayer', 'A sunnah for men and women, emphasised according to Abu Hanifah', 'Tarawih', ['it-def'], 'Nur al-Idah, Book II: Prayer, Tarawih.'),
    Nu('fitr-who', 'Sadaqat al-fitr is wajib on', 'A free Muslim who owns the nisab beyond housing needs and debts', 'Sadaqat al-Fitr', ['fitr-time'], 'Nur al-Idah, the chapter on Sadaqat al-Fitr.'),
    Nu('fitr-time', 'When sadaqat al-fitr becomes wajib', 'From the dawn of Eid al-Fitr', 'Sadaqat al-Fitr', ['fitr-who'], 'Nur al-Idah, the chapter on Sadaqat al-Fitr.'),
    S('fitr-story', 'The end of Ramadan', [
      'I\u2018tikaf is to stay in the mosque with fasting and the intention of seclusion. The Prophet ' + P + ' used to seclude himself in the last ten days of Ramadan (Sahih al-Bukhari 2026). A person in i\u2018tikaf avoids intercourse, leaves only for a human need or the Jumu\u2018ah prayer, and speaks only good.',
      'Sadaqat al-fitr is wajib on a free Muslim who owns the nisab beyond his needs. It becomes due at the dawn of Eid al-Fitr, and it is recommended to pay it before the Eid prayer.'
    ], [
      ['When does sadaqat al-fitr become wajib?', 'At the dawn of Eid al-Fitr', 'At the start of Ramadan', 'At sunset on Eid', 'Nur al-Idah says from the dawn of Eid.'],
      ['Who may leave the mosque during i\u2018tikaf, and why?', 'The one secluded, for a human need or Jumu\u2018ah', 'Anyone, for trade', 'No one, in any case', 'Al-Quduri allows leaving only for a human need or Jumu\u2018ah.']
    ], 'rm-quduri:Seclusion (I\u2019tikaf)')
  ])
];
