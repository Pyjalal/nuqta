import { chromium } from './qa-lib.mjs';
import assert from 'node:assert/strict';
const base=process.env.NUQTA_BASE||'http://localhost:4191/';
const browser=await chromium.launch({channel:'chrome'});
try {
 for(const width of [375,1280]){
  const p=await browser.newPage({viewport:{width,height:812},reducedMotion:'reduce',colorScheme:width===375?'light':'dark',serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>localStorage.setItem('nuqta:onboarded','true'));
  p.setDefaultTimeout(5000);
  const go=async r=>{await p.goto(base+'app.html#/'+r);await p.locator('.screen').waitFor()};
  const click=selector=>p.locator(selector).first().click();
  await go('lesson/names99');
  await p.locator('.nq-choice').first().waitFor();
  const bottom=await p.locator('.nq-choice').last().evaluate(e=>e.getBoundingClientRect().bottom);
  assert(bottom<(width===375?742:812),'Choices obscured at '+width);
  await click('.nqt-actions button');
  await click('.nqt-actions button');
  assert.equal(await p.locator('.nq-choice:enabled').count(),2);
  await click('.nq-choice:enabled');
  await p.locator('.nq-feedback').waitFor();
  assert.equal(await p.locator('.lesson-track').getAttribute('aria-valuenow'),'1');
  await click('.nq-feedback button');
  await p.getByText(/^2 of /).first().waitFor();
  await click('.screen-heading button');
  await p.getByText('Keep learning').click();
  await go('lesson/nawawi40');
  await click('.nq-original summary');
  const original=p.locator('.nq-original [lang=ar]');
  assert((await original.innerText()).length>20);
  await click('.nq-story button');
  assert.equal(await p.locator('.nq-choice').count(),4);
  await click('.nq-choice');
  await p.locator('.nq-feedback').waitFor();
  await go('circuit');
  await p.locator('.circuit-canvas').waitFor();
  const bounds=await p.locator('.circuit-canvas').boundingBox();
  assert(bounds.y+100<740);
  const bench=p.locator('.circuit-canvas');
  const pixels=()=>bench.evaluate(e=>e.toDataURL());
  await p.waitForFunction(()=>{
   const el=document.querySelector('.circuit-canvas');
   return el?.width>0 && el.getContext('2d').getImageData(0,0,1,1).data[3]===255;
  });
  const initial=await pixels();
  await p.waitForTimeout(360);
  assert(initial===await pixels(),'Reduced-motion bench must stay still');
  await bench.press('ArrowRight');
  assert(initial!==await pixels(),'Keyboard orbit must change the projection');
  await bench.press('Home');
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.waitForTimeout(160);
  assert(initial!==await pixels(),'Current must animate while the bench is visible');
  await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
  await p.waitForTimeout(400);
  if(await bench.evaluate(e=>e.getBoundingClientRect().bottom<0)){
   const idle=await pixels();
   await p.waitForTimeout(240);
   assert(idle===await pixels(),'Offscreen bench must stop drawing');
  }
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.getByLabel('First resistance').selectOption('330');
  await p.getByText('Check experiment',{exact:true}).click();
  await p.locator('.circuit-complete').waitFor();
  for(const i of [1,2,3]){
   await p.locator('.circuit-missions button').nth(i).click();
   assert.equal(await p.locator('.circuit-missions button[aria-pressed=true]').count(),1);
  }
  await p.locator('.circuit-curve').waitFor();
  await go('learn');
  await p.locator('.nq-domain-switch button').nth(1).click();
  await p.locator('.nq-node').first().click();
  await p.getByRole('dialog').waitFor();
  assert.deepEqual(errors,[]);
  console.log(width,'passed lesson, hints, answers, pause, original text, circuit and library. Last answer bottom',Math.round(bottom));
  await p.close();
 }
}finally{await browser.close()}
