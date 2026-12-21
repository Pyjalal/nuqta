import { useEffect, useState } from 'preact/hooks';

export function UpdateNotice({home}:{home:boolean}){
  const [worker,setWorker]=useState<ServiceWorker>();
  useEffect(()=>{
    if(!('serviceWorker' in navigator))return;
    let reg:ServiceWorkerRegistration|undefined, closed=false;
    const inspect=()=>{
      if(reg?.waiting&&reg.active&&!closed)setWorker(reg.waiting);
    };
    const track=()=>reg?.installing?.addEventListener('statechange',inspect);
    const check=()=>{if(!document.hidden)reg?.update().catch(()=>{});};
    navigator.serviceWorker.register('./sw.js').then(r=>{
      if(closed)return;
      reg=r;inspect();track();
      r.addEventListener('updatefound',track);
      document.addEventListener('visibilitychange',check);
    }).catch(()=>{});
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
