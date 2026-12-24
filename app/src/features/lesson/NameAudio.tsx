import { useEffect,useRef } from 'preact/hooks';
import { bindClip } from '../../clip';

const letters='alif baa taa saa jeem haa khaa daal zaal raa zaa seen sheen swaad dwaad twaa zwaa aeen gwaeen faa qaaf kaaf laam meem nun s_haa waaw yaa'.split(' ');
export default function NameAudio({id,clip}:{id:string;clip?:string}){
  const ref=useRef<HTMLButtonElement>(null);
  const [pack,n]=id.split('.'), letter=pack==='alphabet' && letters[+n-1];
  const src=clip || (letter ? 'https://raw.githubusercontent.com/nawazpaya92/noorani-qaida/20790e939998c4ea82c9cbe70f4214a562e6f9d7/src/assets/audio/letters/'+letter+'.m4a'
    : 'https://6a0371d6d2c0468550d1fdea--gleaming-tapioca-363d34.netlify.app/'+Number(n)+'.mp3');
  useEffect(()=>bindClip(ref.current!,new Audio(src)),[src]);
  return <button ref={ref} type="button" class="nq-listen" title={clip?'Recitation · Mishary Alafasy':letter?'Arabic letter · Noorani Qaida':'Arabic pronunciation · Asma Al Husna API'}/>;
}
