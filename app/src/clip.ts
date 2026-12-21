import './clip.css';

export function bindClip(button:HTMLButtonElement,audio:HTMLAudioElement){
  const label=button.title;
  const reset=()=>button.setAttribute('aria-label','Play '+label);
  button.onclick=()=>{
    if(!audio.paused){audio.pause();audio.currentTime=0;return}
    if(audio.error)audio.load();
    audio.play().catch(()=>button.setAttribute('aria-label','Retry '+label));
  };
  audio.onplay=()=>button.setAttribute('aria-label','Stop '+label);
  audio.onpause=audio.onended=reset;
  reset();
  return ()=>{audio.pause();button.onclick=audio.onplay=audio.onpause=audio.onended=null};
}
