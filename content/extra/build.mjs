// Builds app/src/content/packs/{pillars,duas}.json and expands adhkar.json.
// Every Qur'an and hadith string comes from the fetched datasets; nothing is typed by hand except
// English teaching notes and meanings. Run: node content/extra/build.mjs
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here = new URL('./', import.meta.url);
const packs = fileURLToPath(new URL('../../app/src/content/packs/', here));
const cache = fileURLToPath(new URL('./cache/', here));
fs.mkdirSync(cache, { recursive: true });
const ED = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions';
const LICENSE = 'Unlicense (public-domain dedication): https://github.com/fawazahmed0/hadith-api/blob/1/LICENSE';
const must = (cond, msg) => { if (!cond) throw new Error(msg); };

function curl(url, extra = [], timeout = 40) {
  return execFileSync('curl', ['--fail', '--silent', '--show-error', '--max-time', String(timeout), '-L', ...extra, url], { maxBuffer: 128 * 1024 * 1024 });
}
function getJson(url, name) {
  const f = cache + name;
  if (!fs.existsSync(f)) {
    let out;
    try { out = curl(url); } catch (e) {
      // Some networks fail local DNS: resolve through dns.google and pin the address.
      const host = new URL(url).hostname;
      const dns = JSON.parse(curl(`https://dns.google/resolve?name=${host}&type=A`, [], 30).toString());
      const ip = dns.Answer?.find(x => x.type === 1)?.data;
      if (!ip) throw e;
      out = curl(url, ['--resolve', `${host}:443:${ip}`], 240);
    }
    JSON.parse(out.toString('utf8'));
    fs.writeFileSync(f, out);
  }
  return JSON.parse(fs.readFileSync(f, 'utf8'));
}
const write = (name, obj) => fs.writeFileSync(packs + name, JSON.stringify(obj, null, 2) + '\n', 'utf8');

/* ---------------- pillars ---------------- */
function buildPillars() {
  const eng = getJson(`${ED}/eng-nawawi.json`, 'eng-nawawi.json').hadiths;
  const h2 = eng.find(h => h.hadithnumber === 2).text;
  const h3 = eng.find(h => h.hadithnumber === 3).text;
  // q(): returns a phrase only if it is a verbatim substring of the dataset text.
  const q = (text, s) => { must(text.includes(s), `Not verbatim: ${s}`); return s; };
  const shahada = q(h3, 'testifying that there is no deity worthy of worship except Allah and that Muhammad is the Messenger of Allah');
  const salah = q(h3, 'establishing the salah (prayer)');
  const zakat = q(h3, 'paying the zakat (obligatory charity)');
  const hajj = q(h3, 'making the hajj (pilgrimage) to the House');
  const sawm = q(h3, 'fasting in Ramadhan');
  const built = q(h3, 'Islam has been built on five [pillars]');
  const iman = q(h2, 'It is that you believe in Allah and His angels and His Books and His Messengers and in the Last Day, and in fate (qadar), both in its good and in its evil aspects.');
  const ihsan = q(h2, 'It is that you should serve Allah as though you could see Him, for though you cannot see Him yet He sees you.');
  const islamAns = q(h2, 'Islam is that you should testify that there is no deity worthy of worship except Allah and that Muhammad is His Messenger');
  const hour = q(h2, 'About that the one questioned knows no more than the questioner.');
  const taught = q(h2, 'That was Jibril. He came to teach you your religion.');
  const setting = q(h2, 'there appeared before us a man dressed in extremely white clothes and with very black hair. No traces of journeying were visible on him, and none of us knew him.');
  const articles = ['Allah', 'His angels', 'His Books', 'His Messengers', 'the Last Day', 'fate (qadar), both in its good and in its evil aspects'];
  articles.forEach(a => q(iman, a));
  const srcs = [
    { id: 'nawawi-2', title: 'Forty Hadith of an-Nawawi, Hadith 2 (the Hadith of Jibril), narrated in Sahih Muslim', url: `${ED}/eng-nawawi/2.json`, license: LICENSE },
    { id: 'nawawi-3', title: 'Forty Hadith of an-Nawawi, Hadith 3 (Islam is built on five), narrated in Bukhari and Muslim', url: `${ED}/eng-nawawi/3.json`, license: LICENSE },
  ];
  const note3 = 'Quoted from Nawawi 40, hadith 3 (Bukhari and Muslim). Narrations differ on whether hajj or fasting is listed first; this is the order in the dataset text.';
  const pil = (id, tr, text, extra) => ({ id: `pillars.${id}`, kind: 'fact', tr, en: text, note: `${note3} ${extra}`, src: 'nawawi-3', reviewed: false });
  const pillarIds = ['shahada', 'salah', 'zakat', 'hajj', 'sawm'].map(x => `pillars.${x}`);
  const pillarItems = [
    pil('shahada', 'First pillar: the testimony of faith', shahada, 'The first pillar is the declaration of faith (shahada).'),
    pil('salah', 'Second pillar: the prayer', salah, 'The second pillar is the five daily prayers.'),
    pil('zakat', 'Third pillar: obligatory charity', zakat, 'The third pillar is zakat.'),
    pil('hajj', 'Fourth pillar: pilgrimage', hajj, 'The fourth pillar is hajj, for those able to make the journey.'),
    pil('sawm', 'Fifth pillar: fasting in Ramadan', sawm, 'The fifth pillar is the fast of Ramadan.'),
  ];
  pillarItems.forEach(i => { i.confusable = pillarIds.filter(x => x !== i.id); });
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const seq = { id: 'pillars.seq', kind: 'sequence', tr: 'The five pillars in order', en: 'Put the five pillars in the order given in hadith 3',
    steps: [shahada, salah, zakat, hajj, sawm].map(cap), note: note3, src: 'nawawi-3', reviewed: false };
  const overview = { id: 'pillars.built', kind: 'fact', tr: 'Islam is built on five', en: `${built}: ${[shahada, salah, zakat, hajj, sawm].join(', ')}.`,
    note: 'Nawawi 40, hadith 3 (Bukhari and Muslim), as worded in the dataset.', src: 'nawawi-3', reviewed: false, confusable: ['pillars.iman'] };
  const artTr = ['First article: Allah', 'Second article: the angels', 'Third article: the Books', 'Fourth article: the Messengers', 'Fifth article: the Last Day', 'Sixth article: qadar (divine decree)'];
  const artItems = articles.map((a, i) => ({ id: `pillars.art${i + 1}`, kind: 'fact', tr: artTr[i], en: `Believe in ${a}`,
    note: 'Nawawi 40, hadith 2 (Muslim): the answer to "Inform me about Iman (faith)." The six articles are listed in this order.', src: 'nawawi-2', reviewed: false }));
  artItems.forEach(i => { i.confusable = artItems.map(x => x.id).filter(x => x !== i.id); });
  const artSeq = { id: 'pillars.artseq', kind: 'sequence', tr: 'The six articles in order', en: 'Put the six articles of faith in the order given in hadith 2',
    steps: articles.map(a => `Belief in ${a}`), note: 'Nawawi 40, hadith 2 (Muslim).', src: 'nawawi-2', reviewed: false };
  const islamQ = { id: 'pillars.islam', kind: 'fact', tr: 'Islam, in the Hadith of Jibril', en: `${islamAns}.`, note: 'Nawawi 40, hadith 2 (Muslim): the first answer. The full answer goes on to list the five pillars.', src: 'nawawi-2', reviewed: false, confusable: ['pillars.iman', 'pillars.ihsan'] };
  const imanQ = { id: 'pillars.iman', kind: 'fact', tr: 'Iman, in the Hadith of Jibril', en: iman, note: 'Nawawi 40, hadith 2 (Muslim): the second answer.', src: 'nawawi-2', reviewed: false, confusable: ['pillars.islam', 'pillars.ihsan'] };
  const ihsanQ = { id: 'pillars.ihsan', kind: 'fact', tr: 'Ihsan, in the Hadith of Jibril', en: ihsan, note: 'Nawawi 40, hadith 2 (Muslim): the third answer.', src: 'nawawi-2', reviewed: false, confusable: ['pillars.islam', 'pillars.iman'] };
  const story = { id: 'pillars.jibril', kind: 'story', tr: 'The Hadith of Jibril', en: 'Islam, Iman and Ihsan',
    body: [
      `Umar (RA) related that while they sat with the Messenger of Allah ﷺ, ${setting}`,
      `Asked about Islam, the Messenger of Allah ﷺ replied: "${islamAns}" and went on to list the prayer, zakah, fasting in Ramadan and Hajj.`,
      `Asked about Iman, he answered: "${iman}"`,
      `Asked about Ihsan, he answered: "${ihsan}"`,
      `Asked about the Hour, he said: "${hour}"`,
      `Afterwards he said: "${taught}"`,
    ],
    questions: [
      { q: 'What did the Messenger of Allah ﷺ say Ihsan is?', choices: ['To serve Allah as though you could see Him, for though you cannot see Him yet He sees you', 'To pay the zakah in Ramadan', 'To believe in the Last Day', 'To perform Hajj if you are able'], answer: 0, explain: 'Nawawi 40, hadith 2: Ihsan is to serve Allah as though you could see Him.' },
      { q: 'How many articles of faith are listed in the answer about Iman?', choices: ['Three', 'Four', 'Five', 'Six'], answer: 3, explain: 'Allah, His angels, His Books, His Messengers, the Last Day, and fate (qadar).' },
      { q: 'What did the Messenger of Allah ﷺ say the questioner had come to do?', choices: ['To teach you your religion', 'To announce the Hour', 'To ask for charity', 'To lead the prayer'], answer: 0, explain: 'Nawawi 40, hadith 2: "He came to teach you your religion."' },
    ], src: 'nawawi-2', reviewed: false };
  return {
    id: 'pillars', title: 'Foundations of faith', titleAr: 'أركان الإسلام والإيمان',
    desc: 'The five pillars of Islam and the six articles of faith, learned from the Hadith of Jibril and the hadith of the five pillars. Wording is quoted from the open Nawawi 40 dataset; not yet reviewed by a scholar.',
    order: 5, icon: 'minaret', domain: 'islam', sources: srcs,
    units: [
      { id: 'pillars.u1', title: 'The five pillars of Islam', requires: [], items: [overview, ...pillarItems, seq] },
      { id: 'pillars.u2', title: 'The six articles of faith', requires: ['pillars.u1'], items: [...artItems, artSeq] },
      { id: 'pillars.u3', title: 'Islam, Iman and Ihsan', requires: ['pillars.u2'], items: [islamQ, imanQ, ihsanQ, story] },
    ],
  };
}

/* ---------------- duas ---------------- */
function buildDuas() {
  const plan = [
    { id: 'u1', title: 'Prayers for this life and the next', items: [[2, 201, 'Good in this world and the next'], [2, 286, 'Do not burden us beyond our capacity'], [3, 8, 'Do not let our hearts deviate'], [3, 193, 'Forgive our sins and gather us with the righteous'], [3, 194, 'Grant what You promised']] },
    { id: 'u2', title: 'Prayers for forgiveness and family', items: [[7, 23, 'Admitting wrong and asking mercy'], [14, 40, 'Keep me and my children in prayer'], [14, 41, 'Forgive me, my parents and the believers'], [17, 24, 'Mercy for my parents'], [25, 74, 'Comfort in spouses and children']] },
    { id: 'u3', title: 'Prayers for knowledge, relief and mercy', items: [[20, 25, 'Expand my chest, ease my task'], [20, 114, 'My Lord, increase me in knowledge'], [21, 87, 'Turning to Allah in distress'], [23, 118, 'Forgive and have mercy'], [59, 10, 'Forgive us and our brothers in faith']] },
  ];
  const conf = { '2:201': ['3:8'], '3:8': ['2:201'], '3:193': ['3:194'], '3:194': ['3:193'], '14:40': ['14:41'], '14:41': ['14:40', '17:24'], '17:24': ['14:41'], '23:118': ['7:23'], '7:23': ['23:118'] };
  const sources = [], units = [];
  for (const u of plan) {
    const items = [];
    for (const [s, a, title] of u.items) {
      const j = getJson(`https://api.alquran.cloud/v1/ayah/${s}:${a}/editions/quran-uthmani,en.pickthall`, `ayah-${s}-${a}.json`);
      const ar = j.data.find(d => d.edition.identifier === 'quran-uthmani');
      const en = j.data.find(d => d.edition.identifier === 'en.pickthall');
      must(ar && en && ar.surah.number === s && ar.numberInSurah === a, `bad ayah ${s}:${a}`);
      const sid = `quran-${s}-${a}`;
      sources.push({ id: sid, title: `Qur'an ${s}:${a}, Tanzil Uthmani text with Pickthall translation`,
        url: `https://api.alquran.cloud/v1/ayah/${s}:${a}/editions/quran-uthmani,en.pickthall`,
        license: 'Arabic: Tanzil Project (tanzil.net) Uthmani text, unmodified, under the Tanzil terms (verbatim copying with attribution). English: Marmaduke Pickthall, The Meaning of the Glorious Koran, as distributed by Tanzil. Served by AlQuran Cloud.' });
      const key = `${s}:${a}`;
      items.push({ id: `duas.${s}-${a}`, kind: 'fact', ar: ar.text, en: en.text, tr: title, note: `Qur'an ${s}:${a}`,
        src: sid, reviewed: false, surah: s, ayah: a, quranRef: key,
        ...(conf[key] ? { confusable: conf[key].map(k => `duas.${k.replace(':', '-')}`) } : {}) });
    }
    const prev = u.id === 'u1' ? [] : [`duas.${u.id === 'u2' ? 'u1' : 'u2'}`];
    units.push({ id: `duas.${u.id}`, title: u.title, requires: prev, items });
  }
  return { id: 'duas', title: "Supplications from the Qur'an", titleAr: 'أدعية من القرآن',
    desc: "Fifteen supplications that are verses of the Qur'an, shown exactly as in the verified source text with the Pickthall translation. Not yet reviewed by a scholar.",
    order: 10, icon: 'book', domain: 'islam', sources, units };
}

/* ---------------- adhkar ---------------- */
function buildAdhkar() {
  const pack = JSON.parse(fs.readFileSync(packs + 'adhkar.json', 'utf8'));
  const base = pack.units.filter(u => !u.id.startsWith('adhkar.x-'));
  const books = {};
  const get = (b, n) => {
    books[b] ??= getJson(`${ED}/ara-${b}.json`, `ara-${b}.json`).hadiths;
    const h = books[b].find(x => String(x.arabicnumber) === String(n));
    must(h, `missing ${b} ${n}`);
    return h;
  };
  // Dataset Arabic marks the spoken words with straight quotes; take the i-th quoted run.
  const quote = (h, i) => { const seg = h.text.split('"')[i]; must(seg, 'no quote'); return seg.replace(/^[\u200f\s]+|[\u200f\s]+$/g, ''); };
  const BOOK = { bukhari: ['Sahih al-Bukhari', 'ara-bukhari'], muslim: ['Sahih Muslim', 'ara-muslim'], abudawud: ['Sunan Abi Dawud', 'ara-abudawud'] };
  const sources = pack.sources.filter(s => !s.id.startsWith('x-'));
  const mk = (id, b, n, qi, pick, tr, en, note, conf) => {
    const h = get(b, n);
    let ar = quote(h, qi);
    if (pick) ar = pick(ar).trim();
    must(h.text.includes(ar) && ar.length > 3, `bad excerpt ${id}`);
    const sid = `x-${b}-${n}`;
    if (!sources.some(s => s.id === sid)) sources.push({ id: sid, title: `${BOOK[b][0]} ${n}`, url: `${ED}/${BOOK[b][1]}/${h.hadithnumber}.json`, license: LICENSE });
    return { id: `adhkar.${id}`, kind: 'fact', ar, tr, en, note: `${note} ${BOOK[b][0]} ${n}.`, src: sid, reviewed: false, ...(conf ? { confusable: conf.map(c => `adhkar.${c}`) } : {}) };
  };
  const tail = k => s => s.split('، ').slice(-k).join('، ');
  const units = [
    { id: 'adhkar.x-sleep', title: 'Sleeping and waking', requires: [], items: [
      mk('istighfar', 'bukhari', 6306, 1, s => s.split(/\s+/).slice(4).join(' '), 'The master of seeking forgiveness', 'O Allah, You are my Lord; there is no god but You. You created me and I am Your servant, keeping Your covenant and promise as best I can. I seek refuge in You from the evil I have done. I acknowledge Your favour upon me and I acknowledge my sin, so forgive me, for none forgives sins but You.', 'Taught by the Prophet ﷺ as the finest way of asking forgiveness, said with certainty of heart. Shaddad ibn Aws (RA) narrated it.', ['forgiveness']),
      mk('sleep', 'bukhari', 6312, 1, null, 'Before sleeping', 'In Your name, O Allah, I die and I live.', 'Said when going to bed. Hudhayfah (RA) narrated that the Prophet ﷺ used to say it.', ['wake']),
      mk('wake', 'bukhari', 6312, 3, null, 'On waking', 'Praise belongs to Allah who gave us life after He caused us to die, and to Him is the resurrection.', 'Said on waking from sleep. Hudhayfah (RA) narrated that the Prophet ﷺ used to say it.', ['sleep']),
    ] },
    { id: 'adhkar.x-daily', title: 'Everyday moments', requires: [], items: [
      mk('toilet-in', 'bukhari', 142, 1, null, 'Entering the toilet', 'O Allah, I seek refuge in You from the male and female evil ones.', 'Said before entering the place of relieving oneself. Anas (RA) narrated it.', ['toilet-out']),
      mk('toilet-out', 'abudawud', 30, 1, null, 'Leaving the toilet', 'I ask for Your forgiveness.', 'Said on leaving the place of relieving oneself. Aisha (RA) narrated it; graded sahih in the source dataset.', ['toilet-in']),
      mk('leave-home', 'abudawud', 5095, 1, s => s.split(/\s+/).slice(6).join(' '), 'Leaving the house', 'In the name of Allah, I place my trust in Allah; there is no might and no power except with Allah.', 'Said when leaving home; the narration says the one who says it is told he is guided, defended and protected. Anas (RA) narrated it; graded sahih in the source dataset.', ['la-hawla']),
      mk('after-meal', 'bukhari', 5458, 1, null, 'After eating', 'Praise belongs to Allah, abundant, good and blessed praise; a praise that is never enough, never abandoned, and never done without, our Lord.', 'Said when the meal is finished. Abu Umamah (RA) narrated it.', null),
      mk('sneeze', 'bukhari', 6224, 1, s => s.split(/\s+/).slice(4, 6).join(' ').replace(/[^\u0621-\u0655\s]+/g, ''), 'When sneezing', 'Praise belongs to Allah.', 'Said by the one who sneezes. The listener replies "Yarhamuk Allah" and the sneezer answers with a prayer for guidance. Abu Hurayrah (RA) narrated it.', null),
      mk('rain', 'bukhari', 1032, 1, null, 'On seeing rain', 'O Allah, let it be a beneficial downpour.', 'Said when rain is seen. Aisha (RA) narrated that the Prophet ﷺ used to say it.', null),
    ] },
    { id: 'adhkar.x-hardship', title: 'Travel, hardship and trust', requires: [], items: [
      mk('travel', 'muslim', 1342, 1, null, 'Setting out on a journey', 'Glory be to Him who has subjected this to us, though we could not have done so ourselves, and to our Lord we shall return. O Allah, we ask You in this journey for righteousness, piety and deeds that please You. Make this journey easy for us and shorten its distance. O Allah, You are our companion on the road and the guardian of the family we leave. I seek refuge in You from the hardship of travel, from a sorrowful sight, and from an evil return in wealth and family.', 'The Prophet ﷺ said Allahu akbar three times on mounting his animal, then this supplication. Ibn Umar (RA) narrated it.', null),
      mk('distress', 'bukhari', 6346, 1, null, 'In distress', 'There is no god but Allah, the Mighty, the Forbearing. There is no god but Allah, Lord of the mighty Throne. There is no god but Allah, Lord of the heavens, Lord of the earth, and Lord of the noble Throne.', 'The Prophet ﷺ used to say this at a time of distress. Ibn Abbas (RA) narrated it.', ['worry']),
      mk('worry', 'bukhari', 6369, 1, null, 'Refuge from worry and weakness', 'O Allah, I seek refuge in You from worry and grief, from weakness and laziness, from cowardice and miserliness, from the burden of debt and from being overpowered by men.', 'The Prophet ﷺ used to say it. Anas (RA) narrated it.', ['distress']),
      mk('pain', 'muslim', 2202, 1, s => { const w = s.split(/\s+/); const i = w.findIndex(x => x.replace(/[\u064b-\u065f\u0670]/g, '') === 'سبع'); return w.slice(i + 2).join(' '); }, 'For pain in the body', 'I seek refuge in Allah and in His power from the evil of what I feel and fear.', 'The Prophet ﷺ taught Uthman ibn Abi al-As (RA) to place a hand on the painful spot, say Bismillah three times, then say this seven times.', null),
      mk('la-hawla', 'bukhari', 6384, 5, tail(1), 'There is no power but with Allah', 'There is no might and no power except with Allah.', 'The Prophet ﷺ called these words a treasure from the treasures of Paradise. Abu Musa (RA) narrated it.', ['leave-home']),
      mk('two-words', 'bukhari', 6406, 1, tail(2), 'Two words dear to the Merciful', 'Glory be to Allah the Mighty; glory be to Allah and praise belongs to Him.', 'The Prophet ﷺ said these two phrases are light on the tongue, heavy in the scale and beloved to the Most Merciful. Abu Hurayrah (RA) narrated it.', ['praise']),
    ] },
  ];
  pack.sources = sources;
  pack.units = [...base, ...units];
  pack.desc = 'Remember Allah in the morning, evening, after prayer, and through the moments of the day, with words preserved in hadith.';
  return pack;
}

write('pillars.json', buildPillars());
write('duas.json', buildDuas());
write('adhkar.json', buildAdhkar());
console.log('built');
