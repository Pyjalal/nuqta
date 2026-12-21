import {chromium} from './qa-lib.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const names=JSON.parse(fs.readFileSync('app/src/content/packs/names99.json')).units.flatMap(u=>u.items);
const browser=await chromium.launch({channel:'chrome'});
const base=process.env.NUQTA_BASE||'http://127.0.0.1:4399/';
try{
 for(const width of [375,1280]){
  const p=await browser.newPage({viewport:{width,height:860},serviceWorkers:'block'});
  p.setDefaultTimeout(7000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(t=>{localStorage.setItem('nuqta:onboarded','true');localStorage.setItem('nuqta:theme',JSON.stringify(t))},width===375?'light':'dark');
  await p.goto(base+'app.html#/lesson/names99');
  const shot=name=>p.screenshot({path:'swarm/shots/'+name+width+'.png',fullPage:true});
  for(let i=0;i<15;i++){
   await p.locator('.nq-prompt-ar .arabic,.nq-finish').first().waitFor();
   if(await p.locator('.nq-finish').count())break;
   const ar=await p.locator('.nq-prompt-ar .arabic').innerText();
   const target=names.find(n=>n.ar===ar);
   const counter=await p.locator(".nq-session-progress>span").first().innerText();
   const choices=await p.locator('.nq-choice b').allInnerTexts();
   const answer=choices.indexOf(target?.en);
   assert(answer>=0,JSON.stringify({ar,choices}));
   await p.locator('.nq-choice').nth(i?answer:(answer+1)%choices.length).click();
   await p.locator(i?'.nqt--delighted':'.nqt--correction').waitFor();
   if(i===0)assert.equal(await p.locator(".nq-session-progress>span").first().innerText(),counter);
   if(width<900)assert.equal(await p.locator(".app-nav").isVisible(),false);
   if(i<2){await p.waitForTimeout(320);await shot(i?'correct':'retry');}
   await p.locator('.nq-feedback button').click();
  }
  await p.locator('.nq-finish .nqm--celebrate').waitFor();
  await p.waitForTimeout(400);
  await shot('finish');
  assert(await p.locator(".nq-finish .button").evaluate(button=>button.getBoundingClientRect().top>=button.previousElementSibling.getBoundingClientRect().bottom),"Continue must follow all achievements");
  await p.locator('.nq-finish .nqm-activate').click();
  await p.locator('.nq-finish .button').click();
  await p.locator('.path-guide button').click();
  await p.getByRole('dialog').waitFor();
  assert.deepEqual(errors,[]);
  console.log(width,'passed wrong answer, correct answer, lesson completion, celebration, next lesson preview');
  await p.close();
 }
}finally{await browser.close()}
