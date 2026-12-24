import { F, Q, T, U, fix } from './lib.mjs';

// Hanafi rulings only, from Mukhtasar al-Quduri, Pilgrimage (Hajj), in the English translation read online.
// The app does not issue rulings; these are study notes. Consult a scholar about your own journey.
const P = '\uFDFA';
const Qd = (key, cue, ans, chap, conf) => F(key, cue, ans, `Mukhtasar al-Quduri, Pilgrimage (Hajj), ${chap}.`, { src: `hj-quduri:${chap}`, conf });
const S = (key, title, body, qs, src) => T(key, title, body, qs, { src });

export const meta = {
  id: 'hajj', title: 'Hajj and Umrah (Hanafi)', titleAr: '\u0623\u062D\u0643\u0627\u0645 \u0627\u0644\u062D\u062C', order: 36, icon: 'kaaba',
  track: 'Fiqh (Hanafi)', src: 'hj-quduri',
  desc: 'The Hanafi rulings of hajj and umrah: the obligation, the fard and wajib acts, the miqats, ihram, the rites from Tarwiyah to the farewell tawaf, qiran and tamattu\u2019, and the sacrifice. Every item names its chapter in Mukhtasar al-Quduri. Study notes, not fatwas: ask a scholar about your own journey. Awaiting scholar review.'
};
export const sources = [
  { id: 'hj-quduri', title: 'al-Quduri, Mukhtasar al-Quduri, English translation of the chapter on Pilgrimage (Hajj), as hosted on archive.org (mukhtasar-quduri)', url: 'https://archive.org/details/mukhtasar-quduri', license: 'The matn is a classical text, public domain. Facts only; Nuqta summaries and questions are original, CC0-1.0. The translation is not reproduced.' }
];

export const units = [
  U('The obligation of hajj', [
    Qd('ob-who', 'Hajj is obligatory on', 'Free, sane, healthy adult Muslims who can afford the journey beyond their home, needs and family\u2019s upkeep, with a safe road', 'Obligation of Hajj', ['ob-woman']),
    Qd('ob-woman', 'A woman and the three-day journey to Makkah', 'She needs her husband or a mahram to go with her', 'Obligation of Hajj', ['ob-who']),
    Qd('ob-youth', 'A youth who reaches maturity, or a slave who is freed, after entering ihram', 'It does not count as the hajj of Islam', 'Obligation of Hajj', ['ob-who']),
    Qd('fard-ihram', 'Fard rite: the first act', 'Ihram, before any other rite', 'Fard Rites in Hajj', ['fard-arafah', 'fard-tawaf']),
    Qd('fard-arafah', 'Fard rite: standing at Arafah', 'For at least a moment between the decline of the sun on the 9th of Dhul-Hijjah and the dawn of the 10th', 'Fard Rites in Hajj', ['fard-ihram', 'fard-tawaf']),
    Qd('fard-tawaf', 'Fard rite: the tawaf after standing at Arafah', 'The tawaf of visiting (ziyarah), with intention', 'Fard Rites in Hajj', ['fard-ihram', 'fard-arafah']),
    Qd('fard-order', 'Order among the fard acts', 'Ihram, then standing at Arafah, then the tawaf of visiting', 'Fard Rites in Hajj', ['fard-ihram']),
    Qd('fard-abstain', 'Before the standing at Arafah', 'Keep away from sexual intercourse', 'Fard Rites in Hajj', ['fard-order']),
    Q('fard-seq', 'Put the three fard acts of hajj in order', ['Ihram', 'Standing at Arafah', 'The tawaf of visiting'], 'Order stated in Mukhtasar al-Quduri, Obligation of Hajj, Fard Rites.', { src: 'hj-quduri:Fard Rites in Hajj' })
  ]),

  U('Wajib acts of hajj', [
    Qd('wj-muzd', 'Wajib: the standing at Muzdalifah', 'For at least a moment between dawn and sunrise on the 10th of Dhul-Hijjah', 'Wajib Acts in Hajj', ['wj-sai']),
    Qd('wj-sai', 'Wajib: running between Safa and Marwah', 'Sa\u2019y', 'Wajib Acts in Hajj', ['wj-muzd']),
    Qd('wj-pelt', 'Wajib: the stoning', 'Pelting the jamarat', 'Wajib Acts in Hajj', ['wj-sai']),
    Qd('wj-wida', 'Wajib: the tawaf of leaving', 'For everyone except menstruating women and the residents of Makkah', 'Wajib Acts in Hajj', ['wj-pelt']),
    Qd('wj-hair', 'Wajib: the hair', 'Cutting or shaving the head within the Haram, in the Days of Immolation', 'Wajib Acts in Hajj', ['wj-wida']),
    Qd('wj-miqat', 'Wajib: the place of ihram', 'Not delaying ihram beyond the miqat', 'Wajib Acts in Hajj', ['wj-hair']),
    Qd('wj-sunset', 'Wajib at Arafah', 'Staying until after sunset and until the imam sets out', 'Wajib Acts in Hajj', ['wj-muzd']),
    Qd('wj-prayers', 'Wajib on the night of Muzdalifah', 'Delaying Maghrib and Isha until Muzdalifah', 'Wajib Acts in Hajj', ['wj-sunset']),
    Qd('wj-animal', 'Wajib for one performing tamattu\u2019 or qiran', 'Slaughtering a ewe', 'Wajib Acts in Hajj', ['wj-hair']),
    S('wj-story', 'Fard and wajib', [
      'In the Hanafi school, the fard acts of hajj are ihram, standing at Arafah and the tawaf of visiting, and they must be done in that order. Without a fard act, the hajj is not valid.',
      'The wajib acts include the stay at Muzdalifah, sa\u2019y, the stoning, the farewell tawaf (not for menstruating women or residents of Makkah), and cutting or shaving the hair. Leaving a wajib act does not nullify the hajj, but a sacrificial blood or charity is due.'
    ], [
      ['What is the order of the three fard acts?', 'Ihram, standing at Arafah, tawaf of visiting', 'Tawaf, ihram, standing at Arafah', 'Standing at Arafah, ihram, stoning', 'Mukhtasar al-Quduri keeps this order.'],
      ['Who is excused from the tawaf of leaving?', 'Menstruating women and the residents of Makkah', 'All women', 'The sick only', 'These two groups are excepted.']
    ], 'hj-quduri:Wajib Acts in Hajj')
  ]),

  U('The miqat and the months of hajj', [
    Qd('mq-madinah', 'The miqat of the people of Madinah', 'Dhul-Hulayfah', 'The Mawaqit', ['mq-iraq', 'mq-sham']),
    Qd('mq-iraq', 'The miqat of the people of Iraq', 'Dhat Irq', 'The Mawaqit', ['mq-madinah', 'mq-najd']),
    Qd('mq-sham', 'The miqat of the people of the Levant', 'Al-Juhfah', 'The Mawaqit', ['mq-iraq', 'mq-yemen']),
    Qd('mq-najd', 'The miqat of the people of Najd', 'Qarn al-Manazil', 'The Mawaqit', ['mq-sham', 'mq-yemen']),
    Qd('mq-yemen', 'The miqat of the people of Yemen', 'Yalamlam', 'The Mawaqit', ['mq-najd', 'mq-madinah']),
    Qd('mq-before', 'Entering ihram before the miqat', 'It is valid', 'The Mawaqit', ['mq-after']),
    Qd('mq-after', 'The miqat of someone who lives between the miqats and Makkah', 'Al-Hill, the area between the miqats and the Haram', 'The Mawaqit', ['mq-before']),
    Qd('mq-makkah', 'The miqat of someone in Makkah for hajj', 'The Haram', 'The Mawaqit', ['mq-after']),
    Qd('mq-umrah', 'The miqat of someone in Makkah for umrah', 'The Hill (al-hill)', 'The Mawaqit', ['mq-makkah']),
    Qd('mq-months', 'The months of hajj', 'Shawwal, Dhul-Qa\u2019dah and the first ten days of Dhul-Hijjah', 'The Mawaqit', ['mq-before'])
  ]),

  U('Ihram', [
    Qd('ih-wash', 'Preparing for ihram', 'Ghusl or wudu, and ghusl is better', 'Entering Ihram', ['ih-cloth']),
    Qd('ih-cloth', 'What a man wears in ihram', 'Two cloths: an izar (waist-wrapper) and a rida\u2019 (upper garment), new or washed', 'Entering Ihram', ['ih-wash']),
    Qd('ih-prayer', 'Before pronouncing talbiyah', 'Pray two rak\u2018ahs', 'Entering Ihram', ['ih-wash']),
    Qd('ih-enter', 'When one enters ihram', 'On pronouncing the talbiyah, after the intention', 'Forbidden Deeds during Ihram', ['ih-prayer']),
    Qd('ih-talbiyah', 'The talbiyah', 'It begins Labbayk Allahumma labbayk, and none of its words should be left out', 'Entering Ihram', ['ih-enter']),
    Qd('ih-forbid1', 'The first three things forbidden in ihram', 'Sexual intercourse or talk of it, sins, and arguing', 'Forbidden Deeds during Ihram', ['ih-forbid2']),
    Qd('ih-forbid2', 'Clothing forbidden to a man in ihram', 'A shirt, trousers, a turban, a cap or a gown, and covering the head or face', 'Forbidden Deeds during Ihram', ['ih-forbid1']),
    Qd('ih-forbid3', 'Grooming forbidden in ihram', 'Perfume, shaving, cutting the hair or beard, and clipping the nails', 'Forbidden Deeds during Ihram', ['ih-forbid2']),
    Qd('ih-ok', 'Things permitted in ihram', 'Ghusl, a bath-house, shade under a roof or canopy, and a money belt', 'Permissible Deeds during Ihram', ['ih-forbid3']),
    Qd('ih-hunt', 'Hunting in ihram', 'Forbidden: no killing game, pointing it out or directing someone to it', 'Forbidden Deeds during Ihram', ['ih-forbid1'])
  ]),

  U('From Makkah to Mina', [
    Qd('rt-arrival', 'The tawaf of arrival', 'Sunnah, not obligatory, and not due from the people of Makkah', 'The Tawaf of Arrival', ['rt-sai']),
    Qd('rt-hatim', 'In every tawaf the circuits go', 'Around the hatim as well as the House', 'The Tawaf of Arrival', ['rt-arrival']),
    Qd('rt-raml', 'Raml in the tawaf of arrival', 'For men, quick steps in the first three circuits, then calm walking in the remaining four', 'The Tawaf of Arrival', ['rt-hatim']),
    Qd('rt-maqam', 'After the tawaf', 'Two rak\u2018ahs at the Maqam of Ibrahim (AS), or wherever one can in the Mosque', 'The Tawaf of Arrival', ['rt-raml']),
    Qd('rt-sai', 'The sa\u2019y', 'Seven rounds from Safa to Marwah, beginning at Safa and ending at Marwah', 'The Sa\u2019y', ['rt-arrival']),
    Qd('rt-valley', 'In the sa\u2019y, inside the valley', 'Men run between the two green posts; women walk', 'The Sa\u2019y', ['rt-sai']),
    Qd('rt-tarwiyah', 'The Day of Tarwiyah', 'The pilgrim prays Fajr in Makkah, then goes out to Mina', 'Going out to Mina', ['rt-sai']),
    Qd('rt-mina', 'In Mina before Arafah', 'He stays until he has prayed Fajr on the Day of Arafah', 'Going out to Mina', ['rt-tarwiyah']),
    Qd('rt-take', 'The imam\u2019s sermon on the day before Tarwiyah', 'It teaches going out to Mina, the prayer at Arafat, the standing and the ifadah', 'Going out to Mina', ['rt-mina'])
  ]),

  U('Arafah, Muzdalifah and the stoning', [
    fix(Qd('ar-prayer', 'At Arafah on the Day of Arafah', 'The imam leads Zuhr and Asr together, in the time of Zuhr, with one adhan and two iqamahs', 'Arafah', ['ar-time']), { note: 'Mukhtasar al-Quduri, Pilgrimage (Hajj), Arafah. Abu Hanifah: this joining is for those who pray with the imam. Whoever prays alone at his camp prays each in its own time.' }),
    Qd('ar-time', 'Whoever stands at Arafah between the decline of the sun on the 9th and dawn on the Day of Immolation', 'Has caught the hajj', 'Arafah', ['ar-prayer']),
    Qd('ar-valley', 'Which part of Arafah is not a place of standing', 'The valley of Uranah', 'Arafah', ['ar-time']),
    Qd('ar-sleep', 'Someone who passed through Arafah asleep or unaware', 'It suffices him as the standing', 'Arafah', ['ar-time']),
    Qd('mz-prayer', 'The prayers at Muzdalifah', 'Maghrib and Isha together, with one adhan and iqamah', 'Muzdalifah', ['mz-valley']),
    Qd('mz-valley', 'Which part of Muzdalifah is not a place of standing', 'The valley of Muhassir', 'Muzdalifah', ['mz-prayer']),
    Qd('jr-first', 'On the Day of Immolation', 'Pelt Jamrat al-Aqabah with seven pebbles, saying takbir with each', 'Pelting Jamrat al-Aqabah', ['jr-talbiyah']),
    Qd('jr-talbiyah', 'The talbiyah ends', 'With the first pebble of Jamrat al-Aqabah', 'Pelting Jamrat al-Aqabah', ['jr-first']),
    Qd('jr-hair', 'After the sacrifice on the Day of Immolation', 'Shorten or shave the hair, shaving being better; everything except marital relations is then permitted', 'Pelting Jamrat al-Aqabah', ['jr-first']),
    S('ar-story', 'Three days of rites', [
      'On the ninth of Dhul-Hijjah the pilgrims stand at Arafah from the decline of the sun. After sunset they go on to Muzdalifah and pray Maghrib and Isha together there. Standing at Arafah is fard, and staying at Muzdalifah is wajib.',
      'On the Day of Immolation, the pilgrim pelts Jamrat al-Aqabah with seven pebbles, stops the talbiyah with the first, slaughters if he is performing ifrad and likes, and shaves or shortens his hair.'
    ], [
      ['Which of these is fard?', 'Standing at Arafah', 'Staying at Muzdalifah', 'The farewell tawaf', 'Standing at Arafah is fard; Muzdalifah is wajib.'],
      ['When does the pilgrim stop the talbiyah?', 'With the first pebble at Jamrat al-Aqabah', 'On reaching Arafah', 'At the tawaf of visiting', 'The talbiyah ends with the first pebble.']
    ], 'hj-quduri:Muzdalifah')
  ]),

  U('Tawaf of visiting and the way home', [
    Qd('tz-days', 'The tawaf of visiting is done', 'On the day of immolation or the day after or the day after that, seven circuits', 'The Tawaf of Pouring Forth (Ifadah) or Visiting (Ziyarah)', ['tz-late']),
    Qd('tz-fard', 'The tawaf of visiting is', 'The fard tawaf in hajj', 'The Tawaf of Pouring Forth (Ifadah) or Visiting (Ziyarah)', ['tz-days']),
    Qd('tz-late', 'Delaying the tawaf of visiting beyond those days', 'Disliked, and a sacrificial blood is due according to Abu Hanifah', 'The Tawaf of Pouring Forth (Ifadah) or Visiting (Ziyarah)', ['tz-days']),
    Qd('tz-women', 'After the tawaf of visiting', 'Marital relations also become permitted', 'The Tawaf of Pouring Forth (Ifadah) or Visiting (Ziyarah)', ['tz-fard']),
    Qd('st-three', 'The three jamarat', 'Pelted after the sun declines, each with seven pebbles, starting with the one by the Khayf mosque', 'Stoning the Jamarat', ['st-hasten']),
    Qd('st-hasten', 'A pilgrim who wishes to leave early', 'Departs to Makkah after the pelting of the third day of immolation (the 12th); otherwise he pelts again on the fourth day (the 13th)', 'Stoning the Jamarat', ['st-three']),
    Qd('wd-def', 'The tawaf of leaving', 'Seven circuits without raml, when departing from Makkah; wajib for non-residents', 'The Tawaf of Farewell (Wida)', ['tz-fard']),
    Qd('wd-menses', 'A woman who menstruates after the tawaf of visiting', 'May leave, with nothing due for the farewell tawaf', 'Special regulations for women', ['wd-def']),
    S('tz-story', 'Finishing the rites', [
      'After pelting Jamrat al-Aqabah and shaving, the pilgrim goes to Makkah and performs the tawaf of visiting, which is fard. It is done on the day of immolation or the two days after. Delaying it further is disliked.',
      'The pilgrim then returns to Mina and pelts all three jamarat on the days after the sun declines. Before leaving Makkah, he performs the tawaf of leaving, which is wajib except for the residents of Makkah and menstruating women.'
    ], [
      ['What is the tawaf of visiting?', 'The fard tawaf of hajj', 'The first tawaf of arrival', 'A sunnah tawaf', 'The tawaf of visiting is fard.'],
      ['When are the jamarat pelted in the days after the Eid?', 'After the sun declines', 'Before dawn', 'At night only', 'Quduri gives the time after the decline of the sun.']
    ], 'hj-quduri:Stoning the Jamarat')
  ]),

  U('Ifrad, qiran, tamattu\u2019 and women', [
    Qd('kinds-best', 'Which type of hajj is best, in the Hanafi school', 'Qiran, then tamattu\u2019, then ifrad', 'Qiran', ['kinds-ifrad']),
    Qd('kinds-ifrad', 'Ifrad', 'Entering ihram for hajj alone', 'Components of Hajj (Ifrad)', ['kinds-best']),
    Qd('kinds-qiran', 'Qiran', 'Entering ihram for umrah and hajj together from the miqat', 'Qiran', ['kinds-tam']),
    Qd('kinds-tam', 'Tamattu\u2019', 'Umrah in the months of hajj, leaving ihram, then entering ihram for hajj on the Day of Tarwiyah', 'Tamattu\u2019', ['kinds-qiran']),
    Qd('kinds-blood', 'The sacrifice of qiran and tamattu\u2019', 'A goat, a cow, a camel, or a seventh of a camel', 'The Sacrificial Blood of Qiran', ['kinds-fast']),
    Qd('kinds-fast', 'If one cannot find the sacrifice for qiran or tamattu\u2019', 'Fast three days in hajj and seven on return', 'The Sacrificial Blood of Qiran', ['kinds-blood']),
    Qd('kinds-makkah', 'Residents of Makkah', 'May perform only ifrad, not qiran or tamattu\u2019', 'Tamattu\u2019', ['kinds-best']),
    Qd('w-head', 'A woman in ihram, regarding her head and face', 'She does not uncover her head and she uncovers her face', 'Special regulations for women', ['w-voice']),
    Qd('w-voice', 'A woman\u2019s talbiyah', 'She does not raise her voice', 'Special regulations for women', ['w-head']),
    Qd('w-hair', 'A woman\u2019s hair at the end', 'She shortens it and does not shave', 'Special regulations for women', ['w-voice'])
  ]),

  U('Mistakes and compensation', [
    Qd('mis-perfume', 'Perfuming a whole limb or more in ihram', 'A sacrificial blood is due', 'Transgressions of the Ihram; Sexual Transgressions', ['mis-less']),
    Qd('mis-less', 'Perfuming less than a limb', 'A charity is due', 'Transgressions of the Ihram; Sexual Transgressions', ['mis-perfume']),
    Qd('mis-sewn', 'Wearing sewn clothing or covering the head for a complete day', 'A sacrificial blood if it was for a complete day, a charity if for less', 'Transgressions of the Ihram; Sexual Transgressions', ['mis-perfume']),
    Qd('mis-shave', 'Shaving a quarter of the head or more', 'A sacrificial blood; shaving less than a quarter brings a charity', 'Transgressions of the Ihram; Sexual Transgressions', ['mis-sewn']),
    Qd('mis-excuse', 'If shaving, perfume or sewn clothing was due to an excuse, the choice is', 'A ewe, or three sa\u2019 of food to six poor people, or three days of fasting', 'Transgressions of the Ihram; Sexual Transgressions', ['mis-shave']),
    Qd('mis-before', 'Intercourse before the standing at Arafah', 'Nullifies the hajj, with a ewe due and a make-up hajj', 'Transgressions of the Ihram; Sexual Transgressions', ['mis-after']),
    Qd('mis-after', 'Intercourse after the standing at Arafah and before shaving', 'Does not nullify the hajj, but a badanah (a camel or a cow) is due', 'Transgressions of the Ihram; Sexual Transgressions', ['mis-before']),
    Qd('mis-sai', 'Omitting the sa\u2019y', 'The hajj is complete, but a ewe is due', 'Other Miscellaneous Transgressions', ['mis-before']),
    Qd('mis-arafah', 'Leaving Arafah before the imam, that is, before sunset', 'A sacrificial blood is due upon him', 'Other Miscellaneous Transgressions', ['mis-sai']),
    Qd('mis-fawat', 'Missing the standing at Arafah until dawn on the Day of Immolation', 'The hajj is missed; one does tawaf and sa\u2019y, leaves ihram and makes it up next year', 'Ihsar; Fawat', ['mis-before'])
  ]),

  U('Umrah and the sacrifice', [
    Qd('um-rule', 'The ruling on umrah', 'Sunnah', 'Umrah', ['um-parts']),
    Qd('um-parts', 'The parts of umrah', 'Ihram, tawaf, sa\u2019y, and shaving or cutting the hair', 'Umrah', ['um-rule']),
    Qd('um-days', 'Days when umrah is disliked', 'The Day of Arafah, the Day of Immolation, and the Days of Tashriq', 'Umrah', ['um-parts']),
    Qd('sa-min', 'The smallest animal for the sacrifice of hajj', 'A ewe', 'The Sacrificial Animal', ['sa-seven']),
    Qd('sa-seven', 'A camel or a cow suffices for', 'Seven people, if each intends devotion', 'The Sacrificial Animal', ['sa-min']),
    Qd('sa-defect', 'An animal not permitted as a sacrifice', 'One that is blind in one or both eyes, too lame to walk to the place, emaciated, or with its ear or tail mostly cut off', 'The Sacrificial Animal', ['sa-min']),
    Qd('sa-eat', 'Whose sacrifice may be eaten from', 'Voluntary, tamattu\u2019 and qiran sacrifices', 'The Sacrificial Animal', ['sa-defect']),
    fix(Qd('ud-who', 'Udhiyah (qurbani) is wajib on', 'Every free, resident, well-off Muslim', 'Immolation (Udhiyah/Qurbani)', ['ud-time']), { note: 'Mukhtasar al-Quduri, Pilgrimage (Hajj), Immolation (Udhiyah/Qurbani). On minor children: al-Quduri includes them, while al-Hidayah reports that in the main transmitted view (zahir al-riwayah) it is not wajib on a father for them.' }),
    Qd('ud-time', 'The days of udhiyah', 'Three days: the Day of Immolation and the two after it', 'Immolation (Udhiyah/Qurbani)', ['ud-who']),
    S('um-story', 'Umrah and sacrifice', [
      'In the Hanafi school, umrah is sunnah. Its parts are ihram, tawaf, sa\u2019y and shaving or cutting the hair. It may be done through the year except on five days: the Day of Arafah, the Day of Immolation and the Days of Tashriq.',
      'The sacrifice must be sound: an animal that is blind, lame or emaciated does not suffice. Udhiyah is wajib on every free, resident, well-off Muslim, and may be offered on the three days of immolation.'
    ], [
      ['What is the Hanafi ruling on umrah?', 'Sunnah', 'Fard', 'Wajib', 'Mukhtasar al-Quduri says umrah is sunnah.'],
      ['How many days may udhiyah be offered?', 'Three', 'One', 'Seven', 'The Day of Immolation and the two days after it.']
    ], 'hj-quduri:Immolation (Udhiyah/Qurbani)')
  ])
];
