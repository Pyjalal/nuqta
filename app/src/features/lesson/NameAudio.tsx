// Numbered recordings from https://uthumany.github.io/asma-al-husna-api/api/names.json (HTTPS).
import { useEffect, useRef, useState } from 'preact/hooks';

export default function NameAudio({id}:{id:string}){
  const [state,setState]=useState<'ready'|'playing'|'error'>('ready');
  const player=useRef<HTMLAudioElement|null>(null);
  useEffect(()=>()=>{player.current?.pause();player.current=null;},[]);
  function toggle(){
    if(state==='playing'){
      player.current?.pause();
      player.current=null;
      setState('ready');
      return;
    }
    const audio=player.current??=new Audio('https://6a0371d6d2c0468550d1fdea--gleaming-tapioca-363d34.netlify.app/'+Number(id.split('.')[1])+'.mp3');
    const fail=()=>{
      if(player.current===audio){player.current=null;setState('error');}
    };
    audio.onended=()=>setState('ready');
    audio.onerror=fail;
    setState('playing');
    audio.play().catch(fail);
  }
  return <><button type="button" class="nq-listen" title="Arabic pronunciation · Asma Al Husna API" onClick={toggle}>
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      {state==='playing'?<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>:<path d="M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 5Q25 12 19 19"/>}
    </svg>{state==='playing'?'Stop':state==='error'?'Retry':'Listen'}</button>
    {state==='error'&&<small role="status">Audio unavailable. Check your connection and retry.</small>}</>;
}
