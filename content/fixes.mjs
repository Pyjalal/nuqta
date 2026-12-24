// Corrections made after the packs were generated. Run after any pack rebuild, from the project root:
//   node content/fixes.mjs    applies FIXES, restores Pickthall's wording and writes content/avoid.json into the packs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { restorePickthall } from '../app/src/content/pickthall.mjs';
const FIXES = {
  // Names: Arabic vowels, transliteration, spelling and three weak glosses.
  'names99.8': { en: 'The Almighty' },
  'names99.33': { en: 'The Magnificent' }, 'names99.39': { ar: 'الْمُقِيتُ' }, 'names99.40': { ar: 'الْحَسِيبُ' }, 'names99.47': { tr: 'Al Wadood' },
  'names99.60': { tr: 'Al Muhyi' }, 'names99.66': { ar: 'الْوَاحِدُ' }, 'names99.67': { ar: 'الْأَحَدُ' }, 'names99.68': { en: 'The Eternal Refuge' },
  'names99.72': { tr: 'Al Mu’akhkhir' }, 'names99.73': { ar: 'الْأَوَّلُ' }, 'names99.80': { ar: 'التَّوَّابُ', en: 'The Accepter of Repentance' },
  'names99.84': { en: 'The Owner / Sovereign of All' }, 'names99.89': { tr: 'Al Mughni' }, 'names99.91': { ar: 'الضَّارُّ', tr: 'Ad Daarr' }, 'names99.97': { en: 'The Inheritor' },
  'pillars.built': { en: 'The testimony of faith, prayer, zakat, hajj and fasting in Ramadan' },
  'pillars.islam': { en: 'To testify to faith, establish the prayer, pay zakat, fast Ramadan, and make hajj if you are able', note: 'Nawawi 40, hadith 2 (Muslim): the first answer to Jibril, in summary.' },
  'pillars.shahada': { tr: 'First pillar of Islam' }, 'pillars.salah': { tr: 'Second pillar of Islam' }, 'pillars.zakat': { tr: 'Third pillar of Islam' },
  'pillars.hajj': { tr: 'Fourth pillar of Islam, as this hadith lists them' }, 'pillars.sawm': { tr: 'Fifth pillar of Islam, as this hadith lists them' },
  'pillars.art1': { tr: 'First article of faith' }, 'pillars.art2': { tr: 'Second article of faith' }, 'pillars.art3': { tr: 'Third article of faith' },
  'pillars.art4': { tr: 'Fourth article of faith' }, 'pillars.art5': { tr: 'Fifth article of faith' }, 'pillars.art6': { tr: 'Sixth article of faith' },
  'salah.fajr-count': { en: '2 fard rakats' }, 'salah.dhuhr-count': { en: '4 fard rakats for a resident' }, 'salah.asr-count': { en: '4 fard rakats for a resident' },
  'salah.maghrib-count': { en: '3 fard rakats' }, 'salah.isha-count': { en: '4 fard rakats for a resident' }, 'salah.witr-count': { en: 'Wajib: 3 rakats with one concluding salam' },
  'duas.20-25': { tr: 'Musa (AS) asks for his chest to be opened' },
  'quranwords.v-ataa-perf-3ms': { en: 'he gave (you all)' },
  'islamichistory.cap2': { tr: 'Seat of the Fatimid caliphate from 973', note: 'Founded by the Fatimids beside Fustat in 969. The caliph al-Mu‘izz moved his court there in 973.' },
  'surahs.s15': { en: 'The Rocky Tract' }, 'surahs.s107': { en: 'Small Kindnesses' },
  'surahs.s11': { tr: 'Surah 11, named after the prophet sent to ‘Ad' }, 'surahs.s20': { tr: 'Surah 20, opening with two letters, then the story of Musa (AS)' },
  'surahs.s31': { tr: 'Surah 31, named after a wise father who counsels his son' }, 'surahs.s36': { tr: 'Surah 36, on messengers sent to a town, and the resurrection' },
  'surahs.s38': { tr: 'Surah 38, named after its opening letter, with Dawud and Ayyub (AS)', en: 'Saad' }, 'surahs.s50': { tr: 'Surah 50, named after its opening letter, on the record of deeds', en: 'Qaaf' },
  'surahs.s47': { tr: 'Surah 47, named after the Prophet ﷺ' }, 'surahs.s106': { tr: 'Surah 106, on a tribe’s safety, trade and gratitude' },
  'adab.ch-spy': { tr: 'In Qur’an 49:12, after avoiding suspicion, believers are told not to', en: 'Spy on or backbite one another' },
  'adab.ch-trust': { tr: 'How a believer learns from being harmed' },
  'adab.par-ahqaf': { tr: 'Qur’an 46:15, on what a mother goes through for her child' },
  'adab.mx-parents': { tr: 'What Qur’an 17:23 joins to goodness to parents', en: 'The command to worship Allah alone' },
  'adab.sp-anger': { tr: 'What the Prophet ﷺ repeated to a man who asked him for advice' },
  'aqidah.a1-one': { tr: 'How al-Tahawi’s creed begins its description of Allah' },
  'hajj.mis-sewn': { tr: 'Wearing sewn clothing or covering the head in ihram' },
  'memory.18': { note: 'Whose review analysed 317 experiments on spreading practice out?' },
  'memory.20': { note: 'Who tested review gaps against test delays in more than 1,350 people?' },
};
// Names whose short glosses overlap across units.
const NAMES = [[14, 34, 82], [53, 54, 69, 70], [58, 95], [10, 33, 36, 37, 78], [41, 48, 65, 33], [17, 39, 68], [3, 77, 84], [62, 63, 96], [94, 98], [66, 67], [7, 38, 43], [19, 31], [16, 42], [49, 60], [96, 97], [1, 2]];
const dir = 'app/src/content/packs/', avoid = {}, link = (a, b) => { (avoid[a] ??= new Set()).add(b); (avoid[b] ??= new Set()).add(a); };
for (const [a, b] of JSON.parse(readFileSync('content/avoid.json', 'utf8'))) link(a, b);
for (const group of NAMES) for (const a of group) for (const b of group) if (a < b) link(`names99.${a}`, `names99.${b}`);
const unused = new Set(Object.keys(FIXES));
for (const file of readdirSync(dir)) {
  const before = readFileSync(dir + file, 'utf8'), pack = JSON.parse(before);
  for (const unit of pack.units) for (const item of unit.items) {
    const fix = FIXES[item.id];
    if (fix) {
      if (pack.id === 'names99') item.note = item.note.replace(item.tr, () => fix.tr ?? item.tr).replace(`"${item.en}"`, () => `"${fix.en ?? item.en}"`);
      Object.assign(item, fix); unused.delete(item.id);
    }
    if (item.quranRef && pack.id === 'duas') item.en = restorePickthall(item.en);
    // A pack may ship its own list; this adds to it.
    if (avoid[item.id]) item.avoid = [...new Set([...(item.avoid ?? []), ...avoid[item.id]])].sort();
  }
  const after = JSON.stringify(pack, null, 2) + '\n';
  if (after !== before.replace(/\r\n/g, '\n')) { writeFileSync(dir + file, after); console.log('updated', file); }
}
if (unused.size) { console.error('No item for:', [...unused].join(', ')); process.exitCode = 1; }
