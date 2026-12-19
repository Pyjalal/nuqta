import { chromium } from './qa-lib.mjs';
// usage: node shot2.mjs <url> <name> <width> [full]
const [url,name,w,full]=process.argv.slice(2);
const b=await chromium.launch({channel:'chrome'});const c=await b.newContext({viewport:{width:+w,height:+w>700?800:812}});
await c.addInitScript(()=>{localStorage.setItem('nuqta:onboarded','true');localStorage.setItem('nuqta:location','{"lat":3.139,"lon":101.6869,"name":"Kuala Lumpur"}')});
const p=await c.newPage();await p.goto(url);await p.waitForTimeout(2500);
console.log(name,'overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),'height',await p.evaluate(()=>document.documentElement.scrollHeight));
await p.screenshot({path:'./shots/'+name+'.png',fullPage:!!full});await b.close();
