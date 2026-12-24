import { useEffect, useState } from 'preact/hooks';
import { whenIdle } from './idle';

const installed=()=>'nuqtaShell' in window||!!(window as {Capacitor?:{isNativePlatform?:()=>boolean}}).Capacitor?.isNativePlatform?.();
async function removeWebCopy(){
  for(const reg of await navigator.serviceWorker.getRegistrations())await reg.unregister();
  for(const key of await caches.keys())if(key.startsWith('nuqta-'))await caches.delete(key);
}

export function UpdateNotice({home}:{home:boolean}){
  const [worker,setWorker]=useState<ServiceWorker>();
  useEffect(()=>{
    if(!('serviceWorker' in navigator))return;
    // The desktop and Android apps hold every file already: a second copy would only open the old version once after an upgrade.
    if(installed()){whenIdle(removeWebCopy);return;}
    let reg:ServiceWorkerRegistration|undefined, closed=false;
    const inspect=()=>{
      if(reg?.waiting&&reg.active&&!closed)setWorker(reg.waiting);
    };
    const track=()=>reg?.installing?.addEventListener('statechange',inspect);
    const check=()=>{if(!document.hidden)reg?.update().catch(()=>{});};
    // Installing saves the whole app for offline use, so it waits until the first screen is up.
    whenIdle(()=>navigator.serviceWorker.register('./sw.js').then(r=>{
      if(closed)return;
      reg=r;inspect();track();
      r.addEventListener('updatefound',track);
      document.addEventListener('visibilitychange',check);
    }).catch(()=>{}));
    return ()=>{closed=true;reg?.removeEventListener('updatefound',track);document.removeEventListener('visibilitychange',check);};
  },[]);
  if(!worker||!home)return null;
  function apply(){
    if(worker?.state!=='installed'){location.reload();return;}
    navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});
    worker.postMessage('SKIP_WAITING');
  }
  return <div class="atlas-applied update-notice" role="status">A new version is ready. <button onClick={apply}>Update now</button><button onClick={()=>setWorker(undefined)}>Later</button></div>;
}
