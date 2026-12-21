// Serve two production builds with identical preview settings. Fresh context per sample.
import {chromium} from './qa-lib.mjs';
import assert from 'node:assert/strict';
const targets=process.argv.slice(2);
assert.equal(targets.length,2,'Pass baseline and candidate base URLs (include trailing slash)');
const browser=await chromium.launch({channel:'chrome'});
const routes={'':'.study-cue','lesson/names99':'.nq-choice',gallery:'.nq-atlas-tile'};
const runs=9;
try{
 console.log('Chrome',browser.version(),'fresh desktop contexts, milliseconds, median of',runs);
 for(const [path,selector] of Object.entries(routes)){
  const times=[[],[]],filters=[[],[]];
  for(let r=-1;r<runs;r++) for(const version of (r%2?[1,0]:[0,1])){
    const page=await browser.newPage({viewport:{width:1280,height:860},serviceWorkers:'block'});
    await page.addInitScript(()=>localStorage.setItem('nuqta:onboarded','true'));
    await page.goto(targets[version]+'app.html#/'+path,{waitUntil:'commit'});
    const elapsed=await page.evaluate(async sel=>{
      const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
      while(!document.querySelector(sel)){
        if(performance.now()>10000)throw Error(sel);
        await frame();
      }
      await frame();
      return performance.now();
    },selector);
    if(r>=0)times[version].push(elapsed);
    if(path==='gallery'){
      const ms=await page.evaluate(async()=>{
        const start=performance.now();
        document.querySelector('.nq-atlas-filters button:last-child').click();
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        return performance.now()-start;
      });
      if(r>=0)filters[version].push(ms);
    }
    await page.context().close();
  }
  function report(label,data){
    const [a,b]=data.map(values=>values.sort((x,y)=>x-y)[Math.floor(runs/2)]);
    console.log(label,a.toFixed(1),b.toFixed(1),(a/b).toFixed(2)+'x');
  }
  report(path||'today',times);
  if(path==='gallery')report('filter',filters);
 }
}finally{await browser.close()}
