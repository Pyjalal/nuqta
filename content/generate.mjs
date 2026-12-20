import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {alphabetPack,learningPack} from './basics.mjs';
import {fiqhPacks} from './fiqh.mjs';
import {seerahPack} from './seerah.mjs';
const read=async n=>JSON.parse(await readFile(`content/raw/${n}`,'utf8'));
const write=async (p,v)=>writeFile(p,JSON.stringify(v,null,2)+'\n');
await mkdir('app/src/content/packs',{recursive:true}); await mkdir('app/public/data/quran',{recursive:true});
const rawIndex=await read('surahs.json');
if(rawIndex.code!==200||rawIndex.data.length!==114||rawIndex.data.reduce((s,x)=>s+x.numberOfAyahs,0)!==6236) throw Error('Quran index must contain 114 surahs and 6236 ayahs');
const index=rawIndex.data.map(x=>({n:x.number,ar:x.name,en:x.englishNameTranslation,tr:x.englishName,ayahs:x.numberOfAyahs,place:x.revelationType}));
await write('app/public/data/quran/index.json',index);
const copyright='Tanzil Quran Text. Copyright (C) 2007-2021 Tanzil Project. License: Creative Commons Attribution 3.0. This copy of the Quran text is carefully produced, highly verified and continuously monitored by a group of specialists in Tanzil Project. Permission is granted to copy and distribute verbatim copies of this text, but CHANGING IT IS NOT ALLOWED. Source: https://tanzil.net ; license and full notice: https://tanzil.net/docs/text_license ; updates: https://tanzil.net/updates/';
const bundled=[1,...Array.from({length:37},(_,i)=>i+78)];
const hashes=[];
for(const n of bundled){
 const path=`content/raw/quran-${n}.json`; const bytes=await readFile(path);const raw=JSON.parse(bytes);
 if(raw.code!==200||raw.data.length!==2) throw Error(`Bad Quran response ${n}`);
 const ar=raw.data.find(x=>x.edition.identifier==='quran-uthmani');const en=raw.data.find(x=>x.edition.identifier==='en.pickthall');
 if(!ar||!en||ar.number!==n||en.number!==n||ar.ayahs.length!==index[n-1].ayahs||en.ayahs.length!==ar.ayahs.length) throw Error(`Quran count/edition mismatch ${n}`);
 const offset=index.slice(0,n-1).reduce((s,x)=>s+x.ayahs,0);
 const ayahs=ar.ayahs.map((a,i)=>{const e=en.ayahs[i];if(a.numberInSurah!==i+1||e.numberInSurah!==i+1||a.number!==offset+i+1||e.number!==a.number||!a.text||!e.text)throw Error(`Ayah alignment ${n}:${i+1}`);return{n:a.numberInSurah,g:a.number,ar:a.text,en:e.text}});
 await write(`app/public/data/quran/${n}.json`,{n,ayahs,copyright,source:`https://api.alquran.cloud/v1/surah/${n}/editions/quran-uthmani,en.pickthall`});
 hashes.push({n,ayahs:ayahs.length,sha256:createHash('sha256').update(bytes).digest('hex')});
}
await write('content/quran-manifest.json',{indexAyahs:6236,indexSurahs:114,bundledSurahs:38,bundledAyahs:hashes.reduce((s,x)=>s+x.ayahs,0),files:hashes});
await writeFile('app/public/data/quran/LICENSE.txt',copyright+'\n\nEnglish: Mohammed Marmaduke Pickthall (1930), public-domain translation in Malaysia and other life + 70 jurisdictions (died 1936). Check local rights before redistribution in other jurisdictions. Text obtained unchanged from the en.pickthall API edition.\n');
const sourceQ=[{id:'quran-uthmani',title:'Tanzil Uthmani Quran via AlQuran Cloud',url:'https://api.alquran.cloud/v1/surah',license:'Tanzil Quran Text, Copyright (C) 2007-2021 Tanzil Project. CC BY 3.0 with verbatim-only terms: https://tanzil.net/docs/text_license . Source: https://tanzil.net . Text must not be altered.'},{id:'pickthall',title:'The Meaning of the Glorious Koran, M. M. Pickthall (1930)',url:'https://api.alquran.cloud/v1/edition/en.pickthall',license:'Public domain in Malaysia and other life + 70 jurisdictions; Pickthall died 1936. API text preserved verbatim.'}];
const names=await read('names99.json'); if(names.code!==200||names.data.length!==99)throw Error('Expected 99 Names');
const similar=[[1,2,32,83],[3,84,77],[4,5],[6,94,98],[7,38,43,50,55],[8,9,15,53,54,69,70],[10,33,36,37,41,48,65,78,85],[11,12,13,58,95],[14,34,80,82],[16,17,39,42,79,89,92],[18,44],[19,26,27,31,45,57],[20,21],[22,23,24,25],[28,29,40,46,86],[30,47],[35,56],[49,59,60,61],[51,73,74,75,76],[52,63,68,88],[62,96,97],[64,87],[66,67],[71,72],[81,91],[90,92],[93,94],[99,32]];
const namesPack={id:'names99',title:'The 99 Names',titleAr:'أسماء الله الحسنى',desc:'Learn the Arabic names, their transliterations and short English meanings. These brief glosses are an introduction, not a complete account of their meanings.',order:1,icon:'star8',domain:'islam',sources:[{id:'aladhan-names',title:'AlAdhan: Asma al-Husna API',url:'https://api.aladhan.com/v1/asmaAlHusna',license:'Freely accessible Islamic Network API; no named data licence stated. Names and glosses retained from the requested API. Terms: https://aladhan.com/credits-and-terms ; original Nuqta learning notes: CC0-1.0.'}],units:Array.from({length:10},(_,u)=>({id:`u${u+1}`,title:`Names ${u*10+1}–${Math.min(u*10+10,99)}`,requires:u?[`u${u}`]:[],items:names.data.slice(u*10,u*10+10).map(x=>({id:`names99.${x.number}`,kind:'fact',ar:x.name,tr:x.transliteration.trim(),en:x.en.meaning,note:'A short meaning from the source API. Study related names together while keeping their distinct meanings in view.',src:'aladhan-names',reviewed:false,confusable:[...new Set(similar.filter(g=>g.includes(x.number)).flat())].filter(n=>n!==x.number).map(n=>`names99.${n}`)}))}))};
import { readingQuestions } from './nawawi-questions.mjs';
const titles=['Intentions','Islam, faith and excellence','The five pillars','Creation and the final deeds','Rejecting invented religious matters','The lawful, the unlawful and the heart','Religion is sincere counsel','The testimony and inviolability','Avoid prohibitions and do what you can','Good provision and accepted supplication','Leave what makes you doubt','Leave what does not concern you','Love good for your brother','The sanctity of life','Good speech, neighbours and guests','Do not give way to anger','Excellence in every action','Mindfulness and good character','Be mindful of Allah','Modesty','Faith and steadfastness','Obligations and entering Paradise','Purity and remembrance','Allah has forbidden oppression','Many ways to give charity','Daily acts of charity','Righteousness and wrongdoing','Hold to the prophetic way','The gates of goodness','The limits set by Allah','Detachment from worldly attachment','Do not cause harm','Evidence and claims','Responding to wrongdoing','Brotherhood and mutual rights','Help others and seek knowledge','The recording of good and bad deeds','Drawing near to Allah','Mistakes, forgetfulness and coercion','Live as a traveller','Desire and revealed guidance','The vastness of forgiveness'];
const eng=(await read('eng-nawawi.json')).hadiths; const ara=(await read('ara-nawawi.json')).hadiths;
if(eng.length!==42||ara.length!==42)throw Error('Nawawi collection expected 42');
const hadithSource={id:'nawawi-api',title:'Forty Hadith of an-Nawawi: English and Arabic open dataset',url:'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/eng-nawawi.json',license:'The Unlicense, public-domain dedication: https://github.com/fawazahmed0/hadith-api/blob/1/LICENSE . Arabic counterpart: https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-nawawi.json'};
const nawawiPack={id:'nawawi40',title:'Nawawi’s Forty Hadith',titleAr:'الأربعون النووية',desc:'The traditional collection contains 42 narrations. Read the Arabic and English with the collection number; individual reports differ in grading, and this pack has not had scholar review.',order:6,icon:'book',domain:'islam',sources:[hadithSource],units:Array.from({length:6},(_,u)=>({
 id:`u${u+1}`,title:['Intention and foundations','Careful choices','Character and consistency','Worship and kindness','Community and responsibility','Hope and the journey'][u],requires:u?[`u${u}`]:[],
 items:eng.slice(u*7,u*7+7).map(x=>{
 const a=ara.find(y=>y.hadithnumber===x.hadithnumber);
 if(!a?.text||!x.text)throw Error(`Hadith alignment ${x.hadithnumber}`);
 return {id:`nawawi40.${x.hadithnumber}`,kind:'story',tr:titles[x.hadithnumber-1],en:titles[x.hadithnumber-1],ar:a.text,body:[x.text],note:`Al-Nawawi, Forty Hadith, no. ${x.hadithnumber}. Source text retained; see a teacher for explanation and grading.`,src:'nawawi-api',reference:`Al-Nawawi, Forty Hadith, ${x.hadithnumber}`,reviewed:false,questions:readingQuestions(titles,x.hadithnumber)};
 })}))};
const juz={id:'juzamma',title:'Short surahs, steady recitation',titleAr:'السور القصيرة',desc:'Begin with Al-Fatihah and surahs 105–114. Each study card points to the verified bundled ayah text. Practise recitation with a qualified teacher.',order:7,icon:'book',domain:'islam',sources:sourceQ,units:[1,...Array.from({length:10},(_,i)=>i+105)].map((n,u)=>({id:`s${n}`,title:index[n-1].tr,requires:u?[`s${u===1?1:n-1}`]:[],items:Array.from({length:index[n-1].ayahs},(_,i)=>({id:`juzamma.${n}.${i+1}`,kind:'fact',tr:`${index[n-1].tr} ${n}:${i+1}`,en:`Recite ayah ${i+1} of ${index[n-1].tr}`,note:'Open the referenced ayah in the Qur’an reader, listen, then practise with a teacher. The scripture text is loaded unchanged from the bundled data.',surah:n,ayah:i+1,quranRef:`${n}:${i+1}`,src:'quran-uthmani',reviewed:false}))}))};
const {adhkarPack}=await import('./adhkar.mjs');
const packs=[namesPack,alphabetPack(),...fiqhPacks(),seerahPack(),nawawiPack,juz,adhkarPack(),learningPack()];
for(const pack of packs){await write(`app/src/content/packs/${pack.id}.json`,pack);console.log(`${pack.id}: ${pack.units.flatMap(u=>u.items).length} items`)}
console.log(`Quran: 114 surahs, 6236 total ayahs; ${hashes.length} bundled surahs, ${hashes.reduce((s,x)=>s+x.ayahs,0)} bundled ayahs.`);
