import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const exec = promisify(execFile);
await mkdir('content/raw', {recursive:true});
export async function download(url, file, refresh=false) {
  if (!refresh) { try { const text=await readFile(file,'utf8'); JSON.parse(text); return JSON.parse(text); } catch {} }
  let text;
  try { const response=await fetch(url,{signal:AbortSignal.timeout(12000)}); if(!response.ok) throw Error(`${response.status} ${url}`); text=await response.text(); JSON.parse(text); }
  catch (original) {
    const host=new URL(url).hostname;
    const dns=await fetch(`https://dns.google/resolve?name=${host}&type=A`).then(r=>r.json());
    const ip=dns.Answer?.find(x=>x.type===1)?.data;
    if(!ip) throw original;
    const result=await exec('curl',['--fail','--silent','--show-error','--max-time','30','--resolve',`${host}:443:${ip}`,url],{maxBuffer:8*1024*1024});
    text=result.stdout; JSON.parse(text);
  }
  await writeFile(file,text); return JSON.parse(text);
}
if(process.argv[1]?.endsWith('fetch.mjs')) {
 const refresh=process.argv.includes('--refresh');
 const tasks=[['https://api.aladhan.com/v1/asmaAlHusna','names99.json'],['https://api.alquran.cloud/v1/surah','surahs.json'],['https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/eng-nawawi.json','eng-nawawi.json'],['https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-nawawi.json','ara-nawawi.json'],...[1,...Array.from({length:37},(_,i)=>i+78)].map(n=>[`https://api.alquran.cloud/v1/surah/${n}/editions/quran-uthmani,en.pickthall`,`quran-${n}.json`])];
 let cursor=0;
 await Promise.all(Array.from({length:6},async()=>{while(cursor<tasks.length){const [url,name]=tasks[cursor++];await download(url,`content/raw/${name}`,refresh); console.log(`Fetched ${name}`);}}));
}
