import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { download } from './fetch.mjs';

const root = new URL('./raw/', import.meta.url);
const datasetUrls = {
  muslim: 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-muslim.json',
  abudawud: 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-abudawud.json',
};

export async function fetchAdhkarSources(refresh = false) {
  for (const [book, url] of Object.entries(datasetUrls)) {
    await download(url, fileURLToPath(new URL(`adhkar-ara-${book}.json`, root)), refresh);
  }
}

export function adhkarPack() {
  const books = Object.fromEntries(Object.keys(datasetUrls).map(book => [book,
    JSON.parse(readFileSync(new URL(`adhkar-ara-${book}.json`, root), 'utf8')).hadiths,
  ]));
  const get = (book, number) => {
    const item = books[book].find(h => String(h.arabicnumber) === String(number));
    if (!item?.text) throw new Error(`Missing Arabic source: ${book} ${number}`);
    return item;
  };
  // Every displayed Arabic passage is an exact, uninterrupted substring of the fetched source.
  const excerpt = (hadith, start, end) => {
    const first = hadith.text.indexOf(start);
    const last = hadith.text.indexOf(end, first);
    if (first < 0 || last < first) throw new Error(`Arabic excerpt not found: ${hadith.arabicnumber}`);
    const text = hadith.text.slice(first, last + end.length);
    if (!hadith.text.includes(text)) throw new Error('Arabic source integrity failure');
    return text;
  };
  const source = (id, book, number, title, reference) => ({
    id,
    title: `${title}; ${reference}`,
    url: `${datasetUrls[book].slice(0, -5)}/${get(book, number).hadithnumber}.json`,
    license: 'Unlicense (public-domain dedication): https://github.com/fawazahmed0/hadith-api/blob/1/LICENSE',
  });
  const dawn = get('abudawud', 5068);
  const protection = get('abudawud', 5088);
  const wellbeing = get('abudawud', 5074);
  const hundred = get('muslim', '2692');
  const peace = get('muslim', '591');
  const sovereignty = get('muslim', '593.01');
  const finish = get('muslim', '597.01');
  const fact = (id, ar, tr, en, note, src) => ({ id: `adhkar.${id}`, kind: 'fact', ar, tr, en, note, src, reviewed: false });
  return {
    id: 'adhkar', title: 'Daily Remembrance', titleAr: 'الأذكار',
    desc: 'Remember Allah in the morning, evening and after prayer, with words preserved in hadith.',
    order: 8, icon: 'beads', domain: 'islam',
    sources: [
      source('abudawud-5068', 'abudawud', 5068, 'Sunan Abi Dawud 5068', 'Book 43, Hadith 296'),
      source('abudawud-5088', 'abudawud', 5088, 'Sunan Abi Dawud 5088', 'Book 43, Hadith 316'),
      source('abudawud-5074', 'abudawud', 5074, 'Sunan Abi Dawud 5074', 'Book 43, Hadith 302'),
      source('muslim-2692', 'muslim', '2692', 'Sahih Muslim 2692', 'Book 48, Hadith 39'),
      source('muslim-591', 'muslim', '591', 'Sahih Muslim 591', 'Book 5, Hadith 171'),
      source('muslim-593a', 'muslim', '593.01', 'Sahih Muslim 593a', 'Book 5, Hadith 175'),
      source('muslim-597a', 'muslim', '597.01', 'Sahih Muslim 597a', 'Book 5, Hadith 188'),
    ],
    units: [
      { id: 'adhkar.morning-evening', title: 'Morning and evening', requires: [], items: [
        fact('morning', excerpt(dawn, 'اللَّهُمَّ بِكَ أَصْبَحْنَا', 'النُّشُورُ'),
          'Morning: by You we live',
          'O Allah, by You we reach the morning and evening; by You we live and die, and to You is the resurrection.',
          'Say in the morning. This narration specifies no repetition count. Sunan Abi Dawud 5068; labelled Sahih in the source dataset (a dataset label, not a ruling by Nuqta).', 'abudawud-5068'),
        fact('evening', excerpt(dawn, 'اللَّهُمَّ بِكَ أَمْسَيْنَا', 'النُّشُورُ'),
          'Evening: by You we live',
          'O Allah, by You we reach the evening; by You we live and die, and to You is the resurrection.',
          'Say in the evening. This is the evening wording in the bundled text of Sunan Abi Dawud 5068; other narrations have variants. No repetition count is specified.', 'abudawud-5068'),
        fact('protection', excerpt(protection, 'بِسْمِ اللَّهِ الَّذِي', 'السَّمِيعُ الْعَلِيمُ'),
          'Entrusting ourselves to Allah',
          'In Allah’s name, with whose name nothing on earth or in heaven can harm; He hears and knows all.',
          'Say three times in the morning and three times in the evening. Sunan Abi Dawud 5088; labelled Sahih in the source dataset (a dataset label, not a ruling by Nuqta).', 'abudawud-5088'),
        fact('praise', excerpt(hundred, 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ'),
          'Subhan Allahi wa bi-hamdih',
          'Glory be to Allah, and praise belongs to Him.',
          'Say one hundred times in the morning and one hundred times in the evening. Sahih Muslim 2692, Book 48, Hadith 39.', 'muslim-2692'),
        fact('wellbeing', excerpt(wellbeing, 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ', 'الدُّنْيَا وَالآخِرَةِ'),
          'Asking for well-being',
          'O Allah, I ask You for well-being in this life and the next.',
          'Opening sentence of a longer morning and evening supplication; learn this excerpt first, then read the full narration in the source. No repetition count is specified. Sunan Abi Dawud 5074.', 'abudawud-5074'),
      ] },
      { id: 'adhkar.after-prayer', title: 'After prayer', requires: [], items: [
        fact('forgiveness', excerpt(peace, 'أَسْتَغْفِرُ اللَّهَ', 'أَسْتَغْفِرُ اللَّهَ'),
          'Astaghfirullah', 'I seek Allah’s forgiveness.',
          'Say three times after completing the prayer. Then say the supplication acknowledging Allah as the source of peace. Sahih Muslim 591, Book 5, Hadith 171.', 'muslim-591'),
        fact('peace', excerpt(peace, 'اللَّهُمَّ أَنْتَ السَّلاَمُ', 'وَالإِكْرَامِ'),
          'Allahumma Anta as-Salam',
          'O Allah, You are Peace and peace comes from You. Blessed are You, Possessor of majesty and honour.',
          'Say after prayer, following the three requests for forgiveness. The narration records this supplication without a repeated count. Sahih Muslim 591.', 'muslim-591'),
        fact('sovereignty', excerpt(sovereignty, 'لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ', 'مِنْكَ الْجَدُّ'),
          'All gifts come from Allah',
          'None deserves worship but Allah alone, without partner. His is the kingdom and praise, and He has power over everything. O Allah, none can withhold what You give or give what You withhold; worldly fortune cannot avail its owner against You.',
          'The Prophet ﷺ said these words after completing the prayer and saying salam. No repeated count is specified. Sahih Muslim 593a, Book 5, Hadith 175.', 'muslim-593a'),
        { id: 'adhkar.counted-praise', kind: 'sequence', tr: 'Thirty-three, thirty-three, thirty-three',
          en: 'Remember Allah after prayer, then complete one hundred',
          steps: ['Say Subhan Allah thirty-three times.', 'Say al-hamdu lillah thirty-three times.', 'Say Allahu akbar thirty-three times.', 'Complete one hundred with the declaration of Allah’s oneness taught in the next item.'],
          note: 'This is the 33–33–33 form in Sahih Muslim 597a. Each phrase has its own count; together they total ninety-nine before the concluding declaration. Other authentic forms also exist.',
          src: 'muslim-597a', reviewed: false },
        fact('complete-hundred', excerpt(finish, 'لاَ إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ', 'قَدِيرٌ'),
          'Completing one hundred',
          'None deserves worship but Allah alone, without partner. His is the kingdom and praise, and He has power over everything.',
          'Say once to complete one hundred after thirty-three tasbih, thirty-three tahmid and thirty-three takbir after prayer. Sahih Muslim 597a, Book 5, Hadith 188.', 'muslim-597a'),
      ] },
    ],
  };
}

export function validateAdhkarPack(pack = adhkarPack()) {
  const ids = new Set();
  const sources = new Set(pack.sources.map(source => source.id));
  const noEmpty = (value, path) => {
    if (typeof value === 'string' && !value.trim()) throw new Error(`Empty field: ${path}`);
    if (value && typeof value === 'object') {
      for (const [key, field] of Object.entries(value)) noEmpty(field, `${path}.${key}`);
    }
  };
  noEmpty(pack, pack.id);
  for (const unit of pack.units) {
    for (const item of unit.items) {
      if (ids.has(item.id)) throw new Error(`Duplicate item: ${item.id}`);
      if (!sources.has(item.src)) throw new Error(`Missing source: ${item.id}`);
      if (item.reviewed !== false) throw new Error(`Unexpected review claim: ${item.id}`);
      ids.add(item.id);
    }
  }
  if (ids.size !== 10) throw new Error(`Expected 10 adhkar items; found ${ids.size}`);
  return `${pack.id}: ${ids.size} items; ${pack.units.length} units; ${sources.size} sources; validation passed`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  if (process.argv.includes('--fetch')) await fetchAdhkarSources(process.argv.includes('--refresh'));
  const pack = adhkarPack();
  const result = validateAdhkarPack(pack);
  console.log(process.argv.includes('--validate') ? result : JSON.stringify(pack, null, 2));
}
