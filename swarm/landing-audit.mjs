import {chromium} from './qa-lib.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=process.env.NUQTA_BASE||'http://127.0.0.1:4399/';
const out='swarm/shots/landing';
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
try{
for(const width of [320,375,768,1280,1747])for(const colorScheme of ['light','dark']){
 const page=await browser.newPage({viewport:{width,height:900},colorScheme,reducedMotion:'reduce',serviceWorkers:'block'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base);
 await page.evaluate(()=>document.fonts.ready);
 const name=out+'/'+width+'-'+colorScheme;
 if(width===375||width===1280){
  const audio=page.locator('.try-nuqta audio');
  await audio.evaluate(el=>el.play());
  await page.waitForFunction(()=>document.querySelector('audio').currentTime>0);
  await audio.evaluate(el=>{el.pause();el.currentTime=0;});
  for(const section of await page.locator('main section,footer').all()){
   const id=await section.evaluate(el=>el.id||el.className||'footer');
   await section.screenshot({path:name+'-'+id+'.jpg',type:'jpeg',quality:85});
  }
  await page.evaluate(()=>window.scrollTo(0,0));
 }
 await page.screenshot({path:name+'.jpg',type:'jpeg',fullPage:true,quality:88});
 await page.locator('#learn').screenshot({path:name+'-learn.png'});
 const measures=await page.evaluate(()=>{
  const sections=[...document.querySelectorAll('main section,footer')];
  const cards=[...document.querySelectorAll('#learn article.tile')];
  const bad=cards.filter(e=>{
   const style=getComputedStyle(e);

   const text=e.querySelector('p').getBoundingClientRect();
   const rect=e.getBoundingClientRect();
   return style.backgroundImage.includes('url(')||
    text.bottom>rect.bottom||text.left<rect.left||text.right>rect.right||
    e.querySelector('.no').getBoundingClientRect().bottom>e.querySelector('h3').getBoundingClientRect().top;
  });
  const clipped=[...document.querySelectorAll('section :is(h2,h3,p,a,button,article),footer p')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2);
  return {sections:sections.length,tiles:cards.length,overflow:document.documentElement.scrollWidth-innerWidth,
    failures:[...bad,...clipped].map(x=>x.innerText.slice(0,50)),links:[...document.links].filter(a=>a.hash&&a.pathname==='/').every(a=>document.getElementById(a.hash.slice(1)))};
 });
 console.log(width,colorScheme,JSON.stringify(measures));
 assert.equal(measures.tiles,6);assert(measures.sections>=9);
 assert.deepEqual(errors,[]);assert(!measures.overflow&&!measures.failures.length&&measures.links);
 await page.close();
}
}finally{await browser.close()}
