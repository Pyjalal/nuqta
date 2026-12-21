import { chromium } from './qa-lib.mjs';
import assert from 'node:assert/strict';
const base=process.env.NUQTA_BASE||'http://127.0.0.1:4399/';
const browser=await chromium.launch({channel:'chrome'});
try{
 for(const width of [320,1280]){
  const page=await browser.newPage({viewport:{width,height:812},serviceWorkers:'block',reducedMotion:'no-preference'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('nuqta:onboarded','true'));
  await page.goto(base+'app.html#/');
  const button=page.locator('.study-cue button');
  await button.waitFor({timeout:10000});
  const layer=page.locator('.nq-livebg>div');
  const position=()=>layer.evaluate(el=>getComputedStyle(el).transform);
  const first=await position();
  await page.waitForFunction(start=>getComputedStyle(document.querySelector('.nq-livebg>div')).transform!==start,first,{timeout:5000});
  assert.notEqual(first,await position());
  assert.match(await layer.evaluate(el=>el.style.backgroundImage),/data:image/);
  const tip=page.locator('.study-cue span');
  const seen=new Set();
  for(let i=0;i<3;i++){
   await button.press('Enter');
   assert.equal(await button.getAttribute('data-pose'),String(i));
   seen.add(await tip.innerText());
  }
  assert.equal(seen.size,3);
  await page.emulateMedia({reducedMotion:'reduce'});
  await button.click();
  assert.equal(await position(),'none');
  assert.equal(await button.getAttribute('data-pose'),'0');
  assert.deepEqual(errors,[]);
  console.log(width,'passed live tile movement, three poses, keyboard tips and reduced motion');
  await page.close();
 }
}finally{await browser.close()}
