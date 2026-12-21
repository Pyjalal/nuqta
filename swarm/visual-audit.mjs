import { chromium } from './qa-lib.mjs';
import fs from 'node:fs';
const base=process.env.NUQTA_BASE || 'http://localhost:4191/';
const dir='swarm/shots/critique';
fs.mkdirSync(dir,{recursive:true});
const routes=fs.readdirSync('app/src/features').flatMap(f=>{
 const file='app/src/features/'+f+'/route.tsx';
 if(!fs.existsSync(file)) return [];
 return [fs.readFileSync(file,'utf8').match(/path:\s*['"]([^'"]+)/)[1].replace(':packId/:unitId?','algebra/u1')];
});
routes.push('/lesson/nawawi40','/lesson/names99','/lesson/circuits','site');
const b=await chromium.launch({channel:'chrome'}), rows=[];
async function check(width,theme){
 const ctx=await b.newContext({viewport:{width,height:width>900?860:812},colorScheme:theme,reducedMotion:'reduce',serviceWorkers:'block'});
 await ctx.route('**/*',r=>r.request().url().startsWith(base)||r.request().url().startsWith('data:')?r.continue():r.abort());
 await ctx.addInitScript(t=>{
  localStorage.setItem('nuqta:theme',JSON.stringify(t));
  localStorage.setItem('nuqta:onboarded',String(!location.hash.includes('onboarding')));
  localStorage.setItem('nuqta:location','{"lat":3.139,"lon":101.6869,"name":"Kuala Lumpur"}')
 },theme);
 const p=await ctx.newPage();
 let errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 for(const r of routes){
  if(process.argv.length>2&&!process.argv.slice(2).includes(r))continue;
  errors=[];
  const name=width+'-'+theme+'-'+(r.replace(/^\//,'').replaceAll('/','-')||'home');
  try{
   await p.goto(base+(r==='site'?'index.html':'app.html#'+r),{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>document.body.innerText.length>30&&!document.querySelector('.loading-pattern'),null,{timeout:4500});
   await p.evaluate(()=>document.fonts.ready);
   await p.waitForTimeout(270);
   const metrics=await p.evaluate(()=>({
    overflow:document.documentElement.scrollWidth-innerWidth,
    clipped:[...document.querySelectorAll('button,a,h1,h2,h3,input,select')].filter(e=>{
      if(!e.clientWidth || e.scrollWidth<=e.clientWidth+4 || getComputedStyle(e).textOverflow==='ellipsis')return false;
      if(e.matches('input,select'))return true;
      const rect=e.getBoundingClientRect(), range=document.createRange();
      const nodes=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);
      while(nodes.nextNode()){
        if(!nodes.currentNode.textContent.trim())continue;
        range.selectNodeContents(nodes.currentNode);
        for(const r of range.getClientRects())if(r.width && (r.left<rect.left-2||r.right>rect.right+2))return true;
      }
      return false;
    }).map(e=>[e.className,e.innerText?.slice(0,26)]).slice(0,5),
    fail:!!document.querySelector('.route-error')||document.body.innerText.includes('not available offline yet'),
    title:document.querySelector('h1,h2')?.innerText?.slice(0,40)
   }));
   await p.screenshot({path:dir+'/'+name+'.png',animations:'disabled',fullPage:true,timeout:10000});
   rows.push({name,...metrics,errors})
  }catch(e){rows.push({name,errors:[...errors,e.message.slice(0,90)]})}
 }
 await ctx.close();
}
try{await Promise.all([[375,'light'],[1280,'dark'],[320,'dark']].map(a=>check(...a)))}
finally{await b.close()}
fs.writeFileSync(dir+'/audit.json',JSON.stringify(rows,null,2));
const flagged=rows.filter(r=>r.overflow||r.clipped?.length||r.fail||r.errors.length);
console.log(rows.length,'views',flagged.length,'flags',JSON.stringify(flagged).slice(0,1500));
if(!rows.length || rows.some(r=>r.overflow||r.clipped?.length||r.errors.length||r.fail))process.exitCode=1;
