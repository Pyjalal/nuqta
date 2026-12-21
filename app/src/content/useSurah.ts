import {useEffect,useState} from 'preact/hooks';
import {loadSurah,type Surah} from './quran';

export function useSurah(n:number|null, message:string){
  const [data,set]=useState<Surah|number>();
  useEffect(()=>{
    let active=true;
    set(undefined);
    if(n)loadSurah(n).then(s=>{if(active)set(s)},()=>{if(active)set(n)});
    return ()=>{active=false};
  },[n]);
  const surah=typeof data==='object' && data.n===n ? data : null;
  return {surah,error:data===n?message:'',loading:!!n && !surah && data!==n};
}
