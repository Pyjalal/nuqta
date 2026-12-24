import './clip.css';

export function bindClip(button:HTMLButtonElement,audio:HTMLAudioElement){
  const label=button.title;
  const reset=()=>button.setAttribute('aria-label','Play '+label);
  let attempt=0;
  button.onclick=()=>{
    attempt++;
    if(!audio.paused){audio.pause();audio.currentTime=0;return}
    if(audio.error)audio.load();
    const id=attempt;
    audio.play().catch(()=>{if(id===attempt)button.setAttribute('aria-label','Retry '+label)});
  };
  const stop=()=>button.setAttribute('aria-label','Stop '+label);
  audio.onplay=stop;
  audio.onpause=audio.onended=reset;
  if(audio.paused)reset();else stop();
  return ()=>{attempt++;audio.pause();button.onclick=audio.onplay=audio.onpause=audio.onended=null};
}
