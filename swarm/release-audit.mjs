import {chromium} from './qa-lib.mjs';
import assert from 'node:assert/strict';
const base=process.env.NUQTA_BASE||'http://127.0.0.1:4399/';
const browser=await chromium.launch({channel:'chrome'});
try{
 for(const width of [320,375,1280]){
  const p=await browser.newPage({viewport:{width,height:812},reducedMotion:'reduce',serviceWorkers:'block'});
  p.setDefaultTimeout(12000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(t=>{
    localStorage.setItem('nuqta:onboarded','true');
    localStorage.setItem('nuqta:theme',JSON.stringify(t));
    const Original=window.Audio;
    window.Audio=class extends Original{constructor(src){super(src);window.testAudio=this;}};
  },width===375?'light':'dark');
  await p.goto(base+'app.html#/lesson/names99');
  const mark=p.locator('.nqt-mark');
  await mark.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  const check=await mark.evaluate(e=>{
    const label=e.querySelector('.nqt-mark-name'),rect=e.getBoundingClientRect(),l=label.getBoundingClientRect();
    return !document.querySelector('.nqt-pointer')&&getComputedStyle(e).backgroundColor.startsWith('rgb(')&&l.left>=rect.left&&l.right<=rect.right&&l.bottom<=rect.bottom;
  });
  assert(check,'Tutor needs opaque background and contained label');
  await mark.screenshot({path:'swarm/shots/mark-'+width+'.png'});
  const listen=p.locator('.nq-listen');
  await listen.click();
  await p.waitForFunction(()=>window.testAudio?.currentTime>0);
  console.log(width,'played',await p.evaluate(()=>window.testAudio.currentSrc.split('/').at(-1)));
  await listen.click();
  assert(await p.evaluate(()=>window.testAudio.paused));
  await listen.click();
  await p.waitForFunction(()=>window.testAudio.currentTime>0);
  await p.locator('.nqt-mark button').click();
  await p.locator('.nqt-actions button').first().click();
  await p.evaluate(()=>location.hash='/gallery');
  await p.locator('.nq-atlas-tile').first().waitFor();
  assert(await p.evaluate(()=>window.testAudio.paused));
  const art=()=>p.locator('.nq-livebg>div').evaluate(e=>e.style.backgroundImage);
  const original=await art();
  for(const i of [0,1]){
    const prior=await art();
    await p.locator('.nq-atlas-tile').nth(i).click();
    await p.locator('.nq-atlas-primary').click();
    await p.locator('.atlas-applied').waitFor();
    await p.waitForFunction(old=>document.querySelector('.nq-livebg>div').style.backgroundImage!==old,prior);
    assert.equal(await p.locator('dialog[open]').count(),0);
    const selected=await art();
    assert.notEqual(original,selected);
    await p.reload();
    await p.waitForFunction(expected=>document.querySelector('.nq-livebg>div')?.style.backgroundImage===expected,selected);
    await p.locator('.atlas-applied a').click();
    await p.locator('.study-cue').waitFor();
    assert.equal(await art(),selected);
    await p.evaluate(()=>location.hash='/gallery');
    await p.locator('.atlas-applied button').waitFor();
  }
  await p.locator('.atlas-applied button').click();
  await p.waitForFunction(old=>document.querySelector('.nq-livebg>div').style.backgroundImage===old,original);
  assert.deepEqual(errors,[]);
  console.log(width,'passed tutor, replay, cleanup, two themes, reload, navigation and reset');
  await p.close();
 }
}finally{await browser.close()}
