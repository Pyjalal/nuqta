import { readFileSync } from 'node:fs';
import { F, T, U } from './lib.mjs';

// Name, meaning, ayah count and place come from app/public/data/quran/index.json, the catalogue behind surahList().
const index = JSON.parse(readFileSync(new URL('../../app/public/data/quran/index.json', import.meta.url), 'utf8'));

const themes = [
  'Praise of Allah, worship of Him alone, and the request to be guided on the straight path.',
  'Guidance for the God-fearing, Adam (AS) and Bani Isra\u2019il, the qiblah, fasting, hajj, law and finance, and a closing prayer.',
  'The truth of revelation, the family of Imran, Maryam and Isa (AS), lessons of Uhud, and steadfastness.',
  'Family rights, orphans, inheritance, justice and the order of the community.',
  'Keeping covenants, lawful and unlawful food, justice, and the disciples of Isa (AS).',
  'Tawhid argued from creation, rejection of idolatrous customs, and Ibrahim\u2019s (AS) reasoning.',
  'Prophets and their peoples, the covenant of Adam\u2019s (AS) children, and the cost of heedlessness.',
  'Lessons of Badr, the spoils of war, trust in Allah and unity.',
  'Rules after the treaties, the Tabuk expedition, and sincerity set against hypocrisy.',
  'Revelation and tawhid, the people of Yunus (AS), and the examples of Nuh and Musa (AS).',
  'Hud, Salih, Shu\u2019ayb, Lut and Nuh (AS) and their peoples; staying steady in the call.',
  'The life of Yusuf (AS): patience, trust in Allah and a good ending.',
  'Signs in creation, truth and falsehood, and the truth of the Qur\u2019an.',
  'Ibrahim\u2019s (AS) prayers, gratitude, and messengers sent in their people\u2019s language.',
  'Allah\u2019s protection of the Qur\u2019an, Iblis\u2019s refusal, and the people of Lut (AS).',
  'Allah\u2019s blessings in nature, gratitude, justice and good conduct.',
  'The night journey, kindness to parents, a list of ethical duties, and the Qur\u2019an as guidance.',
  'Four accounts: the youths in the cave, the owner of two gardens, Musa and Khidr (AS), and Dhul-Qarnayn.',
  'Zakariyya, Yahya, Maryam and Isa, Ibrahim (AS), and the oneness of Allah.',
  'Musa (AS) sent to Pharaoh, Adam\u2019s (AS) test, and the Qur\u2019an as a reminder.',
  'The prophets one after another with one message, and the nearness of the reckoning.',
  'The hajj, the reminder of the Hour, permission to defend, and signs of Allah.',
  'Qualities of successful believers, the stages of human creation, and the call of the prophets.',
  'Rules of modesty and household etiquette, and the light of Allah.',
  'The Qur\u2019an as the criterion, replies to objections, and the servants of the Most Merciful.',
  'The accounts of Musa, Ibrahim, Nuh, Hud, Salih, Lut and Shu\u2019ayb (AS), and how their peoples answered.',
  'Musa, Dawud and Sulayman, Salih and Lut (AS), and Allah\u2019s knowledge and power.',
  'The story of Musa (AS) from his birth to his mission, and the pride of Qarun.',
  'Trials of faith, Nuh and Ibrahim (AS), and patience under test.',
  'Signs in creation, a foretold turn in the fortunes of Rome, and tawhid.',
  'Luqman\u2019s counsel to his son on tawhid, gratitude, prayer and humility.',
  'Revelation, creation, accountability, and those who fall down in prostration.',
  'The Battle of the Trench, conduct within the Prophet\u2019s household, and community ethics.',
  'Dawud and Sulayman (AS), and the people of Saba who were ungrateful.',
  'Allah as Creator, the message of the Qur\u2019an, and a warning to the heedless.',
  'Revelation, messengers sent to a town, and the resurrection.',
  'Accounts of the prophets, Ibrahim\u2019s (AS) test, and tawhid.',
  'Dawud, Sulayman and Ayyub (AS), patience, and Iblis\u2019s refusal to bow to Adam (AS).',
  'Sincere worship of Allah, and the groups of people on the Day of Judgement.',
  'The believer from Pharaoh\u2019s household, forgiveness, and the call to Allah.',
  'The Qur\u2019an in clear detail, and how the proud respond to it.',
  'Consultation, one revelation to all prophets, and Allah\u2019s justice.',
  'Rejecting inherited customs, Ibrahim and Musa (AS), and the adornments of this world.',
  'Revelation on a blessed night, a warning, and the end of Pharaoh.',
  'Signs in the heavens and the earth, and every nation kneeling on the Day.',
  'The people of Ad, the jinn who listened to the Qur\u2019an, and patience.',
  'Striving in Allah\u2019s cause, the constancy of believers, and the hypocrites.',
  'The treaty of Hudaybiyyah, victory, and the pledge under the tree.',
  'Manners: respecting the Prophet \u00FA, checking news, avoiding mockery and suspicion, and brotherhood.',
  'Resurrection, the record of deeds, and Allah\u2019s nearness to the human being.',
  'Signs, provision, the guests of Ibrahim (AS), and worship as the purpose of creation.',
  'An oath, the Day of reckoning, and the reward of the God-fearing.',
  'Revelation to the Prophet \u00FA, the ascent, and personal accountability.',
  'The splitting of the moon, warnings from earlier nations, and the Qur\u2019an made easy to remember.',
  'Allah\u2019s mercy and favours, asked of men and jinn, and a description of Paradise and Hell.',
  'Three groups on the Day of Judgement, signs in creation, and the Qur\u2019an.',
  'Allah\u2019s attributes, spending in His cause, and the passing nature of worldly life.',
  'A woman\u2019s plea heard by Allah, the rule on zihar, and manners in gatherings.',
  'The expulsion of Banu Nadir, the Beautiful Names, and the Muhajirun and Ansar.',
  'Loyalty and conduct toward non-Muslims, women who migrated, and Ibrahim (AS) as an example.',
  'Acting on what we say, the call of Isa (AS), and standing firm together.',
  'The Friday prayer, and the Prophet \u00FA as a teacher of the book and wisdom.',
  'The traits of hypocrites, and remembering Allah before wealth and children.',
  'The Day of mutual loss, belief, spending, and family as a test.',
  'Divorce rules, the waiting period, and taqwa with provision.',
  'The household of the Prophet \u00FA, repentance, and women who were examples of faith.',
  'Allah\u2019s sovereignty, the order of creation, and a warning.',
  'The Prophet\u2019s \u00FA character, the owners of the garden, and patience.',
  'The Inevitable Hour, the reckoning, and the truth of the Qur\u2019an.',
  'The Day of Judgement, and the traits of the steadfast who guard their prayer.',
  'Nuh\u2019s (AS) call to his people, their rejection, and his prayer.',
  'The jinn who heard the Qur\u2019an and believed, and tawhid.',
  'Night prayer, measured recitation, and patience.',
  'The call to warn, steadfastness, and accountability.',
  'Resurrection, and the human being as a witness against himself.',
  'The creation of the human being, the reward of the grateful, and those who feed the needy.',
  'Warnings of the Day of Decision and woe to those who deny.',
  'The Great News, signs in creation, and the Day of Decision.',
  'Resurrection, Musa (AS) and Pharaoh, and restraining the self.',
  'Respect for the seeker of knowledge, the Qur\u2019an as a reminder, and the blessings given to humankind.',
  'The upheavals of the Last Day and the truth of the Qur\u2019an.',
  'The splitting of the sky, the noble recorders, and accountability.',
  'Cheating in weights and measures, and the records of the righteous and the wrongdoers.',
  'The splitting of the sky, the human being striving toward his Lord, and receiving the record.',
  'The People of the Trench and the steadfastness of the believers.',
  'The Qur\u2019an as a decisive word, the human being\u2019s origin, and resurrection.',
  'Glorifying the Lord, reminder, and the success of the one who purifies himself.',
  'The Overwhelming Day, signs in creation, and reminder.',
  'Past nations, testing through wealth, and the soul at peace.',
  'Makkah, the struggle of human life, and the steep path of freeing and feeding.',
  'Oaths by creation, purifying the soul, and the people of Thamud.',
  'Two ways of striving: giving and fearing Allah, or withholding.',
  'Reassurance to the Prophet \u00FA, gratitude, and care for the orphan and the needy.',
  'Relief of the chest, and the promise that with hardship comes ease.',
  'The human being created in the best form, faith and good deeds, and accountability.',
  'The first revelation: read, knowledge through the pen, and a warning against arrogance.',
  'The Night of Decree and the descent of the Qur\u2019an.',
  'The clear proof, sincerity in religion, and the reward of the best of creation.',
  'The earth\u2019s quaking and the weighing of every deed.',
  'Human ingratitude, and the Day when what is in the graves is scattered.',
  'The Striking Calamity and the scales of deeds.',
  'Rivalry in wealth that distracts people until they reach the graves.',
  'Time; loss for everyone except those with faith, good deeds, truth and patience.',
  'A warning to those who slander and hoard wealth.',
  'Allah\u2019s protection of the Ka\u2018bah in the Year of the Elephant.',
  'Allah\u2019s favour on Quraysh: safety, trade, and worship of the Lord of this House.',
  'Neglect of the orphan and the needy, and careless prayer.',
  'Allah\u2019s abundant gift to the Prophet \u00FA, with prayer and sacrifice.',
  'Clear separation from worshipping anything besides Allah.',
  'The help and victory of Allah, glorifying Him and asking forgiveness.',
  'The loss of Abu Lahab, who opposed the Prophet \u00FA.',
  'The oneness of Allah.',
  'Seeking refuge in Allah from harm that comes from outside.',
  'Seeking refuge in Allah from the whisperer\u2019s evil.'
].map(s => s.replace(/\u00FA/g, '\uFDFA'));
if (themes.length !== 114 || index.length !== 114) throw new Error('surah data mismatch');

const sizes = [8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 9, 9];
const nameOf = s => `${s.tr}`;
const units = [];
let at = 0;
sizes.forEach((size, ui) => {
  const chunk = index.slice(at, at + size);
  at += size;
  const facts = chunk.map(s => F(`s${s.n}`, `${s.tr} (surah ${s.n})`, s.en,
    `${s.place}, ${s.ayahs} ayahs. Main theme: ${themes[s.n - 1]}`));
  const pick = (i, n = chunk.length) => chunk[(i + ui) % n];
  // Story 1: place and length, generated from the catalogue so the data is never retyped
  const a = pick(0), b = pick(3), c = pick(5);
  const other = place => chunk.find(s => s.place !== place);
  const lens = s => { const base = new Set([s.ayahs]); [s.ayahs + 3, Math.max(2, s.ayahs - 4), s.ayahs + 11, s.ayahs + 29].forEach(v => { if (base.size < 3 && v !== s.ayahs) base.add(v); }); return [...base].filter(v => v !== s.ayahs).slice(0, 2); };
  const placeQ = s => [`Where was ${s.tr} revealed, in the Makkan or the Madinan period?`, s.place, s.place === 'Meccan' ? 'Medinan' : 'Meccan', `The catalogue lists ${s.tr} as ${s.place}.`];
  const lenQ = s => { const [x, y] = lens(s); return [`How many ayahs does ${s.tr} have?`, String(s.ayahs), String(x), String(y), `${s.tr} has ${s.ayahs} ayahs in the catalogue.`]; };
  const themeQ = (s, t1, t2) => { const mix = chunk.filter(x => x.place !== s.place); const m = mix[0]; return m && s.place === 'Meccan' ? [`Which of these surahs is Madinan?`, m.tr, ...chunk.filter(x => x.place === 'Meccan' && x !== s).slice(0, 2).map(x => x.tr), `${m.tr} is Madinan; the other two are Makkan.`] : [`Which surah is called \u201C${s.en}\u201D in English?`, s.tr, t1.tr, t2.tr, `${s.tr} means \u201C${s.en}\u201D. Theme summary: ${themes[s.n - 1]}`]; };
  const rest = chunk.filter(s => s !== a);
  const story = T(`r${ui + 1}`, `Place, length and theme: surahs ${chunk[0].n} to ${chunk[chunk.length - 1].n}`, [
    `This group runs from ${chunk[0].tr} (${chunk[0].en}) to ${chunk[chunk.length - 1].tr} (${chunk[chunk.length - 1].en}).`,
    `Surahs are called Makkan if they were revealed before the Hijrah and Madinan if they came after it. Ayah counts and places here come from the Tanzil catalogue. The one-line themes are Nuqta summaries and wait for scholar review.`
  ], [placeQ(b), lenQ(c), themeQ(a, rest[1], rest[3])]);
  units.push(U(`Surahs ${chunk[0].n} to ${chunk[chunk.length - 1].n}`, [...facts, story]));
});

export const meta = {
  id: 'surahs', title: 'The 114 Surahs', titleAr: '\u0633\u0648\u0631 \u0627\u0644\u0642\u0631\u0622\u0646', order: 30, icon: 'book',
  track: 'Qur\u2019an', src: 'surahs-tanzil',
  desc: 'Every surah by name, meaning, place of revelation, number of ayahs and main theme. Names, counts and places come from the Tanzil catalogue; the themes are short summaries awaiting scholar review.'
};
export const sources = [
  { id: 'surahs-tanzil', title: 'Tanzil Quran metadata: surah names, ayah counts and Meccan/Medinan classification (same data as the Nuqta Qur\u2019an catalogue); English names after Pickthall as distributed by Tanzil', url: 'https://tanzil.net/docs/quran_metadata', license: 'Tanzil metadata, verbatim use with attribution under the Tanzil terms. Theme summaries and questions are original Nuqta text, CC0-1.0.' }
];
export { units };

