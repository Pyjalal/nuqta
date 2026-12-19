import { chromium } from './qa-lib.mjs';
const routes=process.argv.slice(2);
const b=await chromium.launch({channel:'chrome'});const c=await b.newContext({viewport:{width:375,height:812}});
await c.addInitScript(()=>{localStorage.setItem('nuqta:onboarded','true');localStorage.setItem('nuqta:location','{"lat":3.139,"lon":101.6869,"name":"Kuala Lumpur"}')});
const p=await c.newPage();
for(const r of routes){await p.goto('http://localhost:4181/#'+r);await p.waitForTimeout(1200);
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 console.log(r,'overflow',ov);
 await p.screenshot({path:'./shots/'+(r.replace(/\W+/g,'_')||'home')+'.png',fullPage:!!process.env.FULL});}
await b.close();
