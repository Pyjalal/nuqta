import { useEffect, useState } from 'preact/hooks';
import { Screen, Card, Button, Icon, ProgressRosette } from '../../ui';
import { Shamsa, KuficDivider, Muqarnas, Mascot, GrowingRosette } from '../../art';
import { hash, hijri, prayerTimes } from '../../core';
import { engine } from '../../engine';
import { get, useStore } from '../../store';
import { navigate } from '../../router';
import './home.css';
const prayers=['fajr','dhuhr','asr','maghrib','isha'] as const;
const prayerLabel=(name:string)=>name[0].toUpperCase()+name.slice(1);
function dateKey(d:Date){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
export default function Home(){
  engine.changed.value;
  const [now,setNow]=useState(new Date());
  useEffect(()=>{const timer=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(timer);},[]);
  const day=dateKey(now),seed=hash(day)^useStore('themeSeed',0).value;
  const location=useStore<{lat:number;lon:number;name:string}|null>('location',null).value;
  const method=useStore('prayer:method',{fajr:18,isha:18}).value;
  const goal=useStore('dailyGoalMinutes',5).value;
  const streak=engine.streak(),history=engine.history();
  const sessions=history.find(d=>d.date===day)?.sessions??0,target=Math.max(1,Math.ceil(goal/3));
  const quests=engine.quests(),due=engine.dueCount(),packs=engine.packs();
  const pack=packs.find(p=>p.id===get('preferredPack','names99'))||packs[0];
  const unit=pack?.units.find(u=>{const s=engine.unitState(pack.id,u.id);return s.unlocked&&!s.done;})||pack?.units.find(u=>engine.unitState(pack.id,u.id).unlocked);
  const continuePath=pack&&unit?'/lesson/'+encodeURIComponent(pack.id)+'/'+encodeURIComponent(unit.id):'/learn';
  const date=hijri(now),times=location?prayerTimes(location.lat,location.lon,now,{...method,asr:2}):null;
  let next=times?prayers.find(n=>times[n]>now):undefined;
  let nextTime=next&&times?times[next]:undefined;
  if(times&&!next&&location){const tomorrow=new Date(now);tomorrow.setDate(now.getDate()+1);next='fajr';nextTime=prayerTimes(location.lat,location.lon,tomorrow,{...method,asr:2}).fajr;}
  const left=nextTime?Math.max(0,Math.floor((nextTime.getTime()-now.getTime())/1000)):0;
  const countdown=String(Math.floor(left/3600)).padStart(2,'0')+':'+String(Math.floor(left%3600/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
  const hadithPack=packs.find(p=>p.id==='nawawi40'),hadiths=hadithPack?.units.flatMap(u=>u.items)||[];
  const dailyHadith=hadiths.length?hadiths[hash(day)%hadiths.length]:undefined;
  const source=hadithPack?.sources.find(s=>s.id===dailyHadith?.src);
  return <Screen title="A world to understand" seed={seed} action={<a class="icon-button" href="#/settings" aria-label="Settings"><Icon name="gear" size={20}/></a>}>
    <div class="manuscript-heading"><div><span class="eyebrow">YOUR DAILY FRONTISPIECE</span><h2>Assalamu alaikum</h2></div><div class="manuscript-date"><span>{date.d} {date.monthName}</span><span>{date.y} AH · {engine.xp()} XP</span></div></div>
    <section class="frontispiece" aria-label="Your next lesson and learning streak">
      <span class="manuscript-corner corner-a" aria-hidden="true"/><span class="manuscript-corner corner-b" aria-hidden="true"/>
      <span class="manuscript-corner corner-c" aria-hidden="true"/><span class="manuscript-corner corner-d" aria-hidden="true"/>
      <div class="frontispiece-copy"><span class="eyebrow">KNOWLEDGE BEGINS WITH A SINGLE DOT</span><h2>{streak.todayDone?'Let curiosity carry you.':'Kindle a little light.'}</h2><p class="frontispiece-path">{pack?.title||'Your learning journey'}</p><h3>{unit?.title||'Find your first path'}</h3><p>One short lesson. One idea to carry into your day.</p><Button variant="gold" onClick={()=>navigate(continuePath)}><Icon name="play" size={18}/>Continue learning<Icon name="path" size={18}/></Button><span class="frontispiece-foot">About 3 minutes · {goal} minute daily intention</span></div>
      <div class="streak-shamsa"><Shamsa/><div class="streak-shamsa-value"><strong>{streak.days}</strong><span>{streak.days===1?'day of learning':'days of learning'}</span><Icon name="spark" size={18}/></div><p>{streak.todayDone?'Today’s light is kindled':'A new day. A new beginning.'}</p></div>
      <Muqarnas/>
    </section>
    <KuficDivider label="The rhythm of the day"/>
    <section class="prayer-frieze" aria-label="Daily prayers">
      <div class="prayer-frieze-heading"><span><Icon name="mihrab" size={20}/>{location?location.name:'Prayer comes first'}</span>{next?<span>{prayerLabel(next)} in <strong>{countdown}</strong></span>:<a href="#/settings">Set your location <span aria-hidden="true">↗</span></a>}</div>
      <div class="prayer-arches">{prayers.map((name,i)=><a key={name} href="#/prayer" class={'prayer-arch '+(next===name?'is-next':'')} aria-label={prayerLabel(name)+(times?' at '+times[name].toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):' prayer times')}><span class="prayer-arch-star" aria-hidden="true"><Icon name={i===0||i===4?'crescent':'star8'} size={19}/></span><span>{prayerLabel(name)}</span><strong>{times?times[name].toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',hour12:false}):'—'}</strong>{next===name&&<small>UP NEXT</small>}</a>)}</div>
      <p>Hanafi Asr · {location?'Local times, calculated on your device.':'Add a location for local times. Your location stays private.'}</p>
    </section>
    <div class="wisdom-doorway"><a href="#/wisdom" class="wisdom-portal" aria-label="Enter the House of Wisdom"><span class="wisdom-arch"><Icon name="book" size={42}/><span class="arabic" lang="ar" dir="rtl">بيت الحكمة</span></span><span class="wisdom-doorway-copy"><span class="eyebrow">BAYT AL-HIKMA</span><h2>The House of Wisdom</h2><p>Faith, language, science, craft. A place for everything you long to understand.</p><span class="wisdom-enter">Step inside <span aria-hidden="true">↗</span></span></span><Shamsa className="doorway-shamsa" size={240}/></a></div>
    <KuficDivider label="Your work, taking shape"/>
    <div class="today-grid"><div class="today-main stack">
      <div class="daily-mosaic"><Card className="goal-tile"><span class="eyebrow">DAILY INTENTION</span><div class="row between"><h3>{sessions} / {target}<small>sessions today</small></h3><ProgressRosette value={sessions/target} size={80} label={sessions>=target?'Done':Math.round(Math.min(1,sessions/target)*100)+'%'}/></div></Card><Card className="recall-tile" onClick={()=>navigate('/review')}><span class="eyebrow">THE ART OF REMEMBERING</span><div class="row between"><strong>{due}</strong><Icon name="path" size={32}/></div><span>{due?'reviews ready to revisit':'Your reviews are up to date'} <span aria-hidden="true">↗</span></span></Card></div>
      <Card className="quest-panel"><div class="row between"><div><span class="eyebrow">SMALL STEPS, LASTING KNOWLEDGE</span><h3>Today’s learning quests</h3></div><Icon name="star8" size={28}/></div><div class="quest-list">{quests.map(q=><button key={q.id} class={'quest '+(q.done?'complete':'')} onClick={()=>navigate(continuePath)}><span class="quest-check"><Icon name={q.done?'check':'hex'} size={20}/></span><span>{q.title}</span><span class="quest-xp">+{q.xp} XP</span></button>)}</div><div class="quest-footer">{quests.filter(q=>q.done).length} of {quests.length} complete · earned through learning</div></Card>
      {dailyHadith&&<Card className="daily-reading"><span class="eyebrow">A MARGIN FOR REFLECTION</span><h3>{dailyHadith.en}</h3>{dailyHadith.body?.[0]?<p class="daily-text">{dailyHadith.body[0]}</p>:dailyHadith.note&&<p>{dailyHadith.note}</p>}<p class="small muted">{source?.title||dailyHadith.src} · {dailyHadith.reviewed?'Reviewed':'Not yet scholar-reviewed'}</p><div class="row between"><a href="#/lesson/nawawi40">Study the forty hadith</a><a href="#/sources" class="small">Sources</a></div></Card>}
    </div><aside class="today-side stack"><Card className="garden-panel"><span class="eyebrow">A GARDEN OF CONSISTENCY</span><div class="garden-art"><GrowingRosette days={streak.days}/></div><h3>{streak.days} {streak.days===1?'day':'days'}, growing gently</h3><div class="week-row">{Array.from({length:7},(_,i)=>{const d=new Date(now);d.setDate(now.getDate()-6+i);const active=history.some(h=>h.date===dateKey(d)&&(h.sessions>0||h.xp>0));return <div key={i} class={i===6?'today':''} title={d.toLocaleDateString()+': '+(active?'Learning activity':'No activity recorded')}><span>{d.toLocaleDateString(undefined,{weekday:'narrow'})}</span><span class={'week-dot '+(active?'done':'')}>{active&&<Icon name="check" size={12}/>}</span></div>;})}</div><p class="small muted">{streak.grace} of 2 grace days saved. {streak.atRisk?'There is room for a small step, after salah.':'Begin again. Every day is a new intention.'}</p></Card><div class="mascot-note"><Mascot size={74} mood={streak.todayDone?'happy':'encourage'} say="A little, with care, becomes a beautiful beginning."/></div></aside></div>
  </Screen>;
}

