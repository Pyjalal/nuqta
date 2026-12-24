// Short surahs: each card is one ayah, copied unchanged from the bundled Tanzil text, with Pickthall's meaning.
//   node content/juzamma.mjs    writes app/src/content/packs/juzamma.json
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { restorePickthall } from '../app/src/content/pickthall.mjs';
const json = path => JSON.parse(readFileSync(path, 'utf8'));
export function juzammaPack(index, sources) {
  const opening = json('app/public/data/quran/1.json').ayahs[0].ar.replace(/^\uFEFF/, '');
  const numbers = [1, ...Array.from({ length: 10 }, (_, i) => i + 105)];
  return { id: 'juzamma', title: 'Short surahs, steady recitation', titleAr: 'السور القصيرة',
    desc: 'Al-Fatihah and surahs 105–114, one ayah at a time: read it, hear it recited and learn what it means. Practise your recitation with a qualified teacher.',
    order: 7, icon: 'book', domain: 'islam', sources,
    units: numbers.map((n, u) => ({ id: `s${n}`, title: index[n - 1].tr, requires: u ? [`s${numbers[u - 1]}`] : [],
      items: json(`app/public/data/quran/${n}.json`).ayahs.map(a => {
        // The source joins the basmala to the first ayah. The reader shows it above the surah, so the card leaves it out too.
        const ar = n > 1 && a.n === 1 && a.ar.replace(/^\uFEFF/, '').startsWith(opening) ? a.ar.replace(/^\uFEFF/, '').slice(opening.length).trimStart() : a.ar.replace(/^\uFEFF/, '');
        return { id: `juzamma.${n}.${a.n}`, kind: 'fact', ar, tr: `${index[n - 1].tr} ${n}:${a.n}`, en: restorePickthall(a.en),
          note: `${index[n - 1].tr}, ayah ${a.n} of ${index[n - 1].ayahs}. The meaning is Pickthall’s translation. Listen, repeat, then practise with a teacher.`,
          audio: `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${a.g}.mp3`, surah: n, ayah: a.n, quranRef: `${n}:${a.n}`, src: 'quran-uthmani', reviewed: false };
      }) })) };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const path = 'app/src/content/packs/juzamma.json';
  writeFileSync(path, JSON.stringify(juzammaPack(json('app/public/data/quran/index.json'), json(path).sources), null, 2) + '\n');
}
