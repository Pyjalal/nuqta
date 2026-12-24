import './player.css';

const clock = (s:number) => Number.isFinite(s) ? Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0') : '–:––';

// Keep the platform controls accessible for playback speed, casting and downloads.
export function player(audio: HTMLAudioElement | null) {
  if (!audio || !audio.controls || audio.previousElementSibling?.matches('.nq-audio')) return;
  const bar=document.createElement('div');
  bar.className='nq-audio';
  bar.innerHTML='<button type="button" aria-label="Play"><svg viewBox="0 0 24 24" width="22" aria-hidden="true"><path d="M6 3L21 12L6 21Z"/></svg></button><input type="range" min="0" step=".01" value="0" aria-label="Seek"><span></span><button type="button" aria-expanded="false" aria-label="Volume and more playback controls">•••</button>';
  const [play,more]=bar.querySelectorAll('button'), seek=bar.querySelector<HTMLInputElement>('input')!, time=bar.querySelector('span')!;
  let preview: number | null=null;
  const update=()=>{
    const at=preview??audio.currentTime;
    const total=audio.duration;
    seek.disabled=!Number.isFinite(total)||!total;
    seek.max=String(seek.disabled?1:total);
    seek.value=String(at);
    time.textContent=clock(at)+' / '+clock(total);
    seek.setAttribute('aria-valuetext',time.textContent);
    seek.style.setProperty('--at',(seek.disabled?0:100*at/total)+'%');
  };
  const state=()=>{
    play.setAttribute('aria-label',audio.error?'Retry':audio.paused?'Play':'Pause');
    play.querySelector('path')!.setAttribute('d',audio.paused?'M6 3L21 12L6 21Z':'M5 4H10V20H5ZM14 4H19V20H14Z');
  };
  play.onclick=()=>{if(audio.error)audio.load();if(audio.paused)audio.play().catch(()=>{time.textContent='Try again';state()});else audio.pause()};
  seek.oninput=()=>{
    if(!Number.isFinite(audio.duration)||!audio.duration)return update();
    preview=seek.valueAsNumber;update();
  };
  seek.onchange=()=>{
    if(!Number.isFinite(audio.duration)||!audio.duration)return;
    const at=seek.valueAsNumber;
    preview=null;
    if(audio.currentTime!==at)audio.currentTime=at;
    update();
  };
  const cancel=()=>{
    if(preview===null)return;
    preview=null;update();
  };
  seek.addEventListener('keydown',(e: KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();cancel()}});
  seek.addEventListener('pointercancel',cancel);
  seek.addEventListener('blur',cancel);
  more.onclick=()=>{audio.hidden=!audio.hidden;more.setAttribute('aria-expanded',String(!audio.hidden))};
  for(const name of ['play','pause','ended','error'])audio.addEventListener(name,state);
  for(const name of ['timeupdate','durationchange','loadedmetadata'])audio.addEventListener(name,update);
  update();audio.before(bar);audio.hidden=true;
}
