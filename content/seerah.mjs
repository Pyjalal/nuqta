// Original educational prose based on the public-domain Arabic work of Ibn Hisham.
// Rebuild: import { seerahPack } from './content/seerah.mjs'; JSON.stringify(seerahPack()).
const q = (question, choices, answer, explain) => ({ q: question, choices, answer, explain });
const chapters = [
  {
    title: 'Makkah and the Year of the Elephant', year: 570, place: 'Makkah', lat: 21.4225, lon: 39.8262,
    chapter: 'The expedition of the elephant; the birth and upbringing of the Messenger ﷺ', url: 'https://hadits.net/ar/sirah/books/ibn-hisham-taha/141',
    body: [
      'Muhammad ﷺ was born in Makkah among Quraysh, in the family of Banu Hashim. His birth is traditionally placed in the Year of the Elephant, remembered for the failed expedition against the Ka‘bah. The corresponding Gregorian year is approximate, usually given as 570 or 571.',
      'His father, Abdullah, died before his birth. His mother, Aminah, cared for him, and he also spent part of his early childhood with a foster family. After Aminah died, his grandfather Abdul Muttalib became his guardian.',
      'When his grandfather also died, his uncle Abu Talib took responsibility for him. These changes of home belong to the earliest part of the seerah: a childhood marked by bereavement, family care and life in Makkah.'
    ],
    questions: [
      q('In which city was Muhammad ﷺ born?', ['Makkah', 'Madinah', 'Ta’if'], 0, 'Muhammad ﷺ was born in Makkah among Quraysh.'),
      q('What does “Year of the Elephant” identify here?', ['The year of the Hijrah', 'The traditional year of his birth', 'The Farewell Pilgrimage'], 1, 'The birth is traditionally placed in the Year of the Elephant; its Gregorian equivalent is approximate.'),
      q('Who became his guardian after his grandfather died?', ['Abu Talib', 'The ruler of Abyssinia', 'A merchant in Madinah'], 0, 'His uncle Abu Talib took responsibility for his care.')
    ]
  },
  {
    title: 'A life of trust', year: 595, place: 'Makkah', lat: 21.4225, lon: 39.8262,
    chapter: 'The marriage of the Messenger ﷺ to Khadijah (RA)', url: 'https://rosettalibrary.com/read/sirat-ibn-hisham/ar/48',
    body: [
      'Makkah was a trading city. Before the beginning of revelation, Muhammad ﷺ was known for truthful speech and reliability. Khadijah (RA), who conducted trade through others, heard of his character and entrusted him with a trading journey to Syria.',
      'The journey was followed by their marriage. Ibn Hisham places his age at twenty-five. Khadijah (RA) became his wife and the mother of all his children except Ibrahim; their household would later be the first place of support when revelation began.',
      'This chapter of his life draws attention to ordinary responsibilities: keeping another person’s trust, working honestly and caring for a family. His reputation for integrity preceded the public call to Islam.'
    ],
    questions: [
      q('Why did Khadijah (RA) entrust trade to Muhammad ﷺ?', ['His reputation for honesty and trust', 'A treaty with Madinah', 'The conquest of Makkah'], 0, 'Ibn Hisham connects the trading arrangement with his truthful speech and reliability.'),
      q('How old was he at marriage in Ibn Hisham’s account?', ['Forty', 'Twenty-five', 'Sixty'], 1, 'Ibn Hisham gives his age as twenty-five.'),
      q('Which came first?', ['The Hijrah', 'The public call to Islam', 'His reputation for trustworthiness'], 2, 'His integrity was already known before revelation and the public call.')
    ]
  },
  {
    title: 'The beginning of revelation', year: 610, place: 'Hira, near Makkah', lat: 21.4575, lon: 39.8595,
    chapter: 'The beginning of revelation and the first believers', url: 'https://hadits.net/ar/sirah/first-revelation',
    body: [
      'Muhammad ﷺ would withdraw to Hira for worship and reflection. At about forty years of age, he received the first revelation through Jibril (peace be upon him). This was the beginning of his mission as Allah’s Messenger ﷺ, rather than a teaching he had devised himself.',
      'He returned to Khadijah (RA), who believed him and supported him. The first circle of believers included members of his household and close friends. Abu Bakr (RA) also accepted the message and helped others learn about it.',
      'The message called people to worship Allah alone and to live with accountability, truthfulness and care for others. Learning began among a small community before the call became public. Their commitment would soon be tested by opposition in Makkah.'
    ],
    questions: [
      q('Where did the first revelation begin?', ['Hira', 'Badr', 'Hudaybiyah'], 0, 'The first revelation came at Hira near Makkah.'),
      q('Who supported the Prophet ﷺ when revelation began?', ['Khadijah (RA)', 'The opposing leaders of Quraysh', 'No one'], 0, 'Khadijah (RA) believed him and supported him from the beginning.'),
      q('What was central to the message?', ['Worship of tribal idols', 'Worship of Allah alone', 'Wealth as the measure of worth'], 1, 'The call centred on worshipping Allah alone and living responsibly.')
    ]
  },
  {
    title: 'Seeking safety in Abyssinia', year: 615, place: 'Abyssinia, approximate regional marker', lat: 14.13, lon: 38.72,
    chapter: 'The first migration to Abyssinia', url: 'https://hadits.net/ar/sirah/books/ibn-hisham/344-1',
    body: [
      'As the call spread, some Muslims in Makkah suffered persecution. Family protection was uneven, and the Prophet ﷺ could not prevent every harm done to his companions. He directed a group to seek refuge across the Red Sea in Abyssinia.',
      'The reason given was the justice of its ruler: people were not wronged under his protection. The migrants left their homes to preserve their faith and find safety. This journey preceded the later Hijrah to Madinah.',
      'Migration brought hardship as well as relief. The believers had to live away from familiar homes and relatives, but protecting their religion mattered more than remaining where they were unsafe. The map marker indicates the region, not a verified site of their residence.'
    ],
    questions: [
      q('Why did the Muslims leave for Abyssinia?', ['To seek safety for their faith', 'To conquer Makkah', 'To perform the Farewell Pilgrimage'], 0, 'They sought refuge from persecution while preserving their faith.'),
      q('What quality of its ruler was important?', ['Great wealth alone', 'Justice toward those under his protection', 'Membership in Quraysh'], 1, 'The Prophet ﷺ described a ruler under whom people were not wronged.'),
      q('Which migration happened first?', ['The migration to Madinah', 'The migration to Abyssinia', 'Both happened together'], 1, 'The migration to Abyssinia preceded the Hijrah to Madinah.')
    ]
  },
  {
    title: 'Loss and the journey to Ta’if', year: 619, place: 'Ta’if', lat: 21.2703, lon: 40.4158,
    chapter: 'The deaths of Abu Talib and Khadijah (RA); seeking support from Thaqif', url: 'https://hadits.net/ar/sirah/books/ibn-hisham-taha/351',
    body: [
      'During the Makkan years, the Prophet ﷺ lost his uncle Abu Talib, whose protection had restrained some of Quraysh’s hostility, and soon afterwards Khadijah (RA), his steadfast supporter. In Ibn Hisham’s order Abu Talib died first. Their deaths made an already difficult period more painful.',
      'He travelled to Ta’if to invite its people to Islam and seek support from the leaders of Thaqif. They rejected his appeal, and he suffered further mistreatment. The journey did not bring the protection he had sought. The Isra and Mi‘raj, the night journey, is also placed in the later Makkan years, but this path does not tell it.',
      'He nevertheless continued his mission. He returned toward Makkah and kept presenting Islam to people who came for the pilgrimage seasons. The seerah here records perseverance through rejection, without making worldly success the measure of whether a person has fulfilled a duty.'
    ],
    questions: [
      q('Which two supporters died?', ['Khadijah (RA) and Abu Talib', 'Abu Bakr (RA) and Umar (RA)', 'The leaders of Thaqif'], 0, 'The loss of Khadijah (RA) and Abu Talib deeply affected the Prophet ﷺ.'),
      q('Why did the Prophet ﷺ travel to Ta’if?', ['To seek support and invite people to Islam', 'To sign the Hudaybiyah treaty', 'To begin the Hijrah to Abyssinia'], 0, 'He sought support from Thaqif and invited them to accept Islam.'),
      q('What followed the rejection at Ta’if?', ['He abandoned the call', 'He continued presenting Islam', 'He settled permanently in Ta’if'], 1, 'He continued his mission and spoke to people during pilgrimage seasons.')
    ]
  },
  {
    title: 'The pledges at Aqabah', year: 621, place: 'Aqabah, Mina', lat: 21.421, lon: 39.873,
    chapter: 'The beginning of Islam among the Ansar; the first and second pledges at Aqabah', url: 'https://hadits.net/ar/sirah/books/ibn-hisham/454',
    body: [
      'Visitors from Yathrib encountered the Prophet ﷺ during the pilgrimage seasons and accepted Islam. They took news of the message home. At Aqabah, twelve men pledged to worship Allah alone and to avoid grave wrongdoing.',
      'The Prophet ﷺ sent Mus‘ab ibn Umayr (RA) to teach the new believers. Through patient instruction, Islam spread among households in Yathrib. Teaching and trust helped prepare a community before the migration took place.',
      'In the following year seventy-three men and two women made a further pledge, promising support and protection. The place marker stands for the Aqabah area, where both meetings were held. These meetings opened a path for Muslims facing persecution in Makkah. Yathrib would become known as Madinah, and its Muslim helpers as the Ansar.'
    ],
    questions: [
      q('The people making these pledges came from which city?', ['Yathrib', 'Badr', 'Abyssinia'], 0, 'They came from Yathrib, later known as Madinah.'),
      q('Who was sent to teach them?', ['Mus‘ab ibn Umayr (RA)', 'The ruler of Abyssinia', 'Abu Talib'], 0, 'Mus‘ab ibn Umayr (RA) taught the new Muslim community.'),
      q('What did the later pledge include?', ['Ending all teaching', 'Support and protection', 'Returning to idol worship'], 1, 'The later pledge included support and protection for the Prophet ﷺ.')
    ]
  },
  {
    title: 'The Hijrah to Madinah', year: 622, place: 'Quba and Madinah', lat: 24.4393, lon: 39.6173,
    chapter: 'The migration of the Messenger ﷺ; arrival at Quba and Madinah', url: 'https://hadits.net/ar/sirah/books/ibn-hisham/503',
    body: [
      'Muslims gradually left Makkah for Madinah. When permission came for the Prophet ﷺ to migrate, Abu Bakr (RA) accompanied him. Their journey required careful preparation as well as trust in Allah.',
      'They stayed in the cave of Thawr before continuing by a less usual route with a guide. The journey eventually brought them to Quba, near Madinah. The Muslims there welcomed the Prophet ﷺ after the years of hardship in Makkah.',
      'He then entered Madinah, where the mosque became a place of worship and community life. The Hijrah marks a major turning point in the seerah. It later became the starting point of the Muslim calendar, which counts lunar years from this migration.'
    ],
    questions: [
      q('Who accompanied the Prophet ﷺ on the Hijrah?', ['Abu Bakr (RA)', 'Abu Talib', 'The leaders of Thaqif'], 0, 'Abu Bakr (RA) accompanied him from Makkah toward Madinah.'),
      q('Where did they stay before continuing the journey?', ['The cave of Thawr', 'Mount Uhud', 'The plain of Arafat'], 0, 'They stayed in the cave of Thawr before continuing.'),
      q('Which event is the starting point of the Muslim calendar?', ['The first trading journey', 'The Hijrah', 'The treaty at Hudaybiyah'], 1, 'The Muslim calendar counts its years from the Hijrah.')
    ]
  },
  {
    title: 'A community tested at Badr', year: 624, place: 'Badr', lat: 23.7833, lon: 38.7833,
    chapter: 'The great battle of Badr; consultation and the encounter', url: 'https://hadits.net/ar/sirah/books/ibn-hisham-taha/486',
    body: [
      'In Madinah, the Muhajirun who had migrated and the Ansar who received them built a shared community. Worship, mutual assistance and keeping agreements were part of its daily responsibilities. Conflict with Quraysh, however, had not ended.',
      'In Ramadan of 2 AH, an expedition connected with a Quraysh caravan developed into a confrontation at Badr. The Prophet ﷺ consulted his companions. The Muslims faced a larger force and sought Allah’s help while making practical preparations.',
      'The Muslims prevailed, but the event also brought deaths, captives and difficult decisions. Badr became a defining moment for the young community. Its place in the seerah includes reliance on Allah, consultation and responsibility in a time of danger.'
    ],
    questions: [
      q('In which Hijri year did Badr take place?', ['2 AH', '8 AH', '10 AH'], 0, 'Badr took place in Ramadan of 2 AH.'),
      q('What did the Prophet ﷺ do before the encounter?', ['Consulted his companions', 'Abandoned Madinah permanently', 'Held the Farewell Pilgrimage'], 0, 'Consultation with the companions is an important part of the account.'),
      q('Which two things does the chapter pair with reliance on Allah at Badr?', ['Consultation and practical preparation', 'Silence and avoiding all decisions', 'Withdrawal from Madinah'], 0, 'The chapter describes consultation and practical preparation alongside seeking Allah’s help.')
    ]
  },
  {
    title: 'Uhud and the defence of Madinah', year: 625, place: 'Uhud, Madinah', lat: 24.5036, lon: 39.6139,
    chapter: 'The battle of Uhud; the battle of the Trench in 5 AH', url: 'https://hadits.net/ar/sirah/books/ibn-hisham/797',
    body: [
      'Quraysh returned in 3 AH, and the Muslims met them near Uhud. The Prophet ﷺ stationed archers with instructions to hold their position. When many left their post during the battle, the Muslims became vulnerable and suffered severe losses.',
      'Hamzah (RA) was among those killed. The community had to face grief and learn from what had happened. Uhud was a reminder that courage does not remove the need for discipline and obedience.',
      'In 5 AH, allied forces again threatened Madinah. The Muslims worked to dig a trench across an exposed approach to the city. The siege brought hunger and fear, but the attackers eventually withdrew. The two events belong to different years: Uhud in 3 AH and the Trench in 5 AH.'
    ],
    questions: [
      q('What were the archers instructed to do at Uhud?', ['Hold their assigned position', 'Leave whenever they wished', 'Travel to Abyssinia'], 0, 'They were instructed to remain at their position.'),
      q('Which companion was killed at Uhud?', ['Hamzah (RA)', 'Abu Bakr (RA)', 'Umar (RA)'], 0, 'Hamzah (RA) was among those killed at Uhud.'),
      q('How did the Muslims defend an exposed approach in 5 AH?', ['By digging a trench', 'By leaving Arabia', 'By cancelling the Hijrah'], 0, 'A trench helped defend Madinah during the siege of the Confederates.')
    ]
  },
  {
    title: 'Peace at Hudaybiyah', year: 628, place: 'Hudaybiyah', lat: 21.437, lon: 39.625,
    chapter: 'Hudaybiyah in 6 AH; the pledge and the peace agreement', url: 'https://hadits.net/ar/ibnhisham/73',
    body: [
      'In 6 AH, the Prophet ﷺ and his companions set out intending to perform umrah. Quraysh prevented their entry into Makkah. The Muslims stopped at Hudaybiyah, where envoys travelled between the two sides.',
      'Negotiations led to a peace agreement. The Muslims would return that year and come for umrah the following year. It was a truce of ten years. One clause returned to Quraysh anyone who came to the Muslims without his guardian’s permission. Some terms were difficult for the companions to accept, yet the Prophet ﷺ upheld the agreement.',
      'The truce created greater space for people to meet and hear about Islam. What felt disappointing at first became an important opening. This chapter teaches the place of patience, negotiation and keeping a commitment even when its benefits are not immediately clear.'
    ],
    questions: [
      q('What was the purpose of the journey to Hudaybiyah?', ['To perform umrah', 'To migrate to Abyssinia', 'To fight at Uhud'], 0, 'The Muslims set out intending to perform umrah.'),
      q('What did the agreement say about their visit that year?', ['Return and come the following year', 'Remain in Makkah permanently', 'Never visit Makkah again'], 0, 'They returned that year and were permitted to come the following year.'),
      q('Which response reflects the Prophet’s ﷺ conduct?', ['Keeping the agreement', 'Ignoring every difficult condition', 'Ending all contact with others'], 0, 'He upheld the peace agreement despite the difficulty of some terms.')
    ]
  },
  {
    title: 'The return to Makkah', year: 630, place: 'Makkah', lat: 21.4225, lon: 39.8262,
    chapter: 'The breach of the agreement and the opening of Makkah in Ramadan, 8 AH', url: 'https://hadits.net/ar/sirah/books/ibn-hisham/1126',
    body: [
      'The Hudaybiyah agreement was undermined when an allied tribe attacked allies of the Muslims with support from people of Quraysh. In Ramadan of 8 AH, the Prophet ﷺ led a large force toward Makkah.',
      'The city came under Muslim authority with limited fighting. Safety was announced for people who took the stated places of refuge or remained in their homes. The return was governed by restraint rather than unrestricted revenge for earlier persecution. A small number of named individuals were excluded from the general amnesty; this summary does not list them.',
      'The Prophet ﷺ went to the Ka‘bah, and the idols were removed from its sanctuary. Worship there was restored to Allah alone. The city from which the Muslims had been driven now became a centre of Islam, while the Prophet ﷺ continued to make Madinah his home.'
    ],
    questions: [
      q('When did the opening of Makkah occur?', ['Ramadan, 8 AH', 'Ramadan, 2 AH', 'Before revelation'], 0, 'The opening of Makkah took place in Ramadan of 8 AH.'),
      q('What helped bring about the march to Makkah?', ['A breach involving the treaty’s allies', 'The first revelation', 'The migration to Abyssinia'], 0, 'The attack on allies of the Muslims undermined the Hudaybiyah agreement.'),
      q('What happened at the Ka‘bah?', ['The idols were removed', 'A new set of idols was installed', 'Worship was forbidden forever'], 0, 'The idols were removed and the sanctuary was dedicated to worship of Allah alone.')
    ]
  },
  {
    title: 'The Farewell Pilgrimage', year: 632, place: 'Arafat, near Makkah', lat: 21.3549, lon: 39.9841,
    chapter: 'The Farewell Pilgrimage and the address to the people, 10 AH', url: 'https://hadits.net/ar/sirah/books/ibn-hisham/1338',
    body: [
      'In 10 AH, the Prophet ﷺ travelled from Madinah to perform Hajj. Large numbers of Muslims joined him and learned the rites through his teaching and practice. This pilgrimage is remembered as the Farewell Pilgrimage.',
      'His addresses reminded the people of the sanctity of life and property, the duty to return trusts and the rejection of pre-Islamic claims of vengeance. The accounts also include the abolition of riba and the completion of the religion, and he instructed them to fulfil responsibilities toward women and to treat them well.',
      'The gathering linked worship with responsibility toward other people. Those who heard the teaching were to carry it to others. This journey closes our twelve-chapter path with duties that remain part of Muslim life: worship Allah, respect people’s rights and pass on knowledge faithfully. The Prophet ﷺ passed away in 11 AH, the year after this pilgrimage; that event is not part of this path.'
    ],
    questions: [
      q('In which year was the Farewell Pilgrimage?', ['10 AH', '1 AH', '5 AH'], 0, 'The Farewell Pilgrimage took place in 10 AH.'),
      q('Which responsibility was emphasised?', ['Protecting life, property and trusts', 'Renewing tribal revenge', 'Neglecting family duties'], 0, 'The addresses emphasised people’s rights and the fulfilment of trusts.'),
      q('What were those who heard the teaching to do?', ['Carry it faithfully to others', 'Keep all knowledge private', 'Replace worship with travel'], 0, 'Those present were to convey the teaching to others.')
    ]
  }
];

export function seerahPack() {
  const sources = chapters.map((c, i) => ({
    id: `seerah-source-${i + 1}`,
    title: `Ibn Hisham, al-Sirah al-Nabawiyyah: ${c.chapter} (online Arabic transcription; edition not stated by the host)${i === 8 ? '. The Trench is listed separately as seerah-trench' : ''}`,
    url: c.url,
    license: 'Underlying medieval Arabic text: public domain. Original Nuqta English summaries and questions: CC0-1.0. Website design, modern editorial notes and translations are not reproduced.'
  }));
  sources.push({
    id: 'seerah-trench', title: 'Ibn Hisham, al-Sirah al-Nabawiyyah: the Trench in 5 AH',
    url: 'https://hadits.net/ar/sirah/books/ibn-hisham/951',
    license: 'Underlying medieval Arabic text: public domain. Original Nuqta English summary: CC0-1.0. Modern editorial material is not reproduced.'
  });
  return {
    id: 'seerah', title: 'The Prophetic Journey', titleAr: 'السيرة النبوية',
    desc: 'Twelve chapters from the Year of the Elephant to the Farewell Pilgrimage, with maps and questions. Dates and map markers are approximate. Awaiting scholar review.',
    order: 6, icon: 'map', domain: 'islam', sources,
    units: chapters.map((c, i) => ({
      id: `seerah.u${i + 1}`, title: c.title, requires: i ? [`seerah.u${i}`] : [],
      items: [{
        id: `seerah.${i + 1}`, kind: 'story', en: c.title, body: [...c.body], questions: c.questions.map(x => ({...x, choices:[...x.choices]})),
        src: `seerah-source-${i + 1}: Ibn Hisham, al-Sirah al-Nabawiyyah, ${c.chapter}`,
        reviewed: false, meta: { year: c.year, place: c.place, lat: c.lat, lon: c.lon }
      }]
    }))
  };
}
