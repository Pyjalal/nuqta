import { useEffect, useState } from 'preact/hooks';
import { Screen, Card, Button, Icon, ProgressRosette } from '../../ui';
import { Shamsa, Muqarnas, Mascot, GrowingRosette } from '../../art';
import { hash, hijri, prayerTimes } from '../../core';
import { engine } from '../../engine';
import { get, useStore } from '../../store';
import { painted, whenIdle } from '../../idle';
import { dateKey } from '../../engine/pure';
import { navigate } from '../../router';
import './home.css';
const prayers=['fajr','dhuhr','asr','maghrib','isha'] as const;
const prayerLabel=(name:string)=>name[0].toUpperCase()+name.slice(1);
const weekday=new Intl.DateTimeFormat(undefined,{weekday:'narrow'}),fullDate=new Intl.DateTimeFormat();
function Countdown({until}:{until:number}){
  const [now,tick]=useState(Date.now());
  useEffect(()=>{const timer=setInterval(()=>tick(Date.now()),1000);return()=>clearInterval(timer);},[]);
  const left=Math.max(0,Math.floor((until-now)/1000));
  const countdown=String(Math.floor(left/3600)).padStart(2,'0')+':'+String(Math.floor(left%3600/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
  return <strong>{countdown}</strong>;
}
const cues=['I’m Nuqta. Tap me for a study tip.','Read once. Look away. What can you recall?','Try explaining it in your own words.','Check what you missed. Try again tomorrow.'];
export default function Home(){
  const [cue,setCue]=useState(0);
  engine.changed.value;
  useEffect(()=>{if(!engine.isLoaded('nawawi40'))whenIdle(()=>engine.pack('nawawi40'));},[]);
  const [now,setNow]=useState(new Date());

  const day=dateKey(now),seed=hash(day);
  const location=useStore<{lat:number;lon:number;name:string}|null>('location',null).value;
  const method=useStore('prayer:method',{fajr:18,isha:18}).value;
  const goal=useStore('dailyGoalMinutes',5).value;
  const streak=engine.streak(),history=engine.history();
  const sessions=history.find(d=>d.date===day)?.sessions??0,target=Math.max(1,Math.ceil(goal/3));
  const quests=engine.quests(),due=engine.dueCount(),packs=engine.packs();
  const preferred=get('preferredPack','names99'),pack=packs.find(p=>p.id===preferred)||packs[0];
  const unit=pack?.units.find(u=>{const s=engine.unitState(pack.id,u.id);return s.unlocked&&!s.done;})||pack?.units.find(u=>engine.unitState(pack.id,u.id).unlocked);
  const continuePath=pack&&unit?'/lesson/'+encodeURIComponent(pack.id)+'/'+encodeURIComponent(unit.id):'/learn';
  const date=hijri(now),times=location?prayerTimes(location.lat,location.lon,now,{...method,asr:2}):null;
  let next=times?prayers.find(n=>times[n]>now):undefined;
  let nextTime=next&&times?times[next]:undefined;
  if(times&&!next&&location){const tomorrow=new Date(now);tomorrow.setDate(now.getDate()+1);next='fajr';nextTime=prayerTimes(location.lat,location.lon,tomorrow,{...method,asr:2}).fajr;}
  const changeAt=nextTime?.getTime();
  useEffect(()=>{
    const refresh=()=>setNow(new Date());
    const midnight=new Date(now).setHours(24,0,0,0);
    const timer=setTimeout(refresh,Math.max(1,Math.min(midnight,changeAt??midnight)-Date.now()+10));
    document.addEventListener('visibilitychange',refresh);
    return ()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',refresh);};
  },[day,changeAt]);
  const hadithPack=packs.find(p=>p.id==='nawawi40'),hadiths=engine.isLoaded('nawawi40')?hadithPack?.units.flatMap(u=>u.items)||[]:[];
  const dailyHadith=hadiths.length?hadiths[seed%hadiths.length]:undefined;
  const source=hadithPack?.sources.find(s=>s.id===dailyHadith?.src);
  return <Screen title="Assalamu alaikum" seed={seed} action={<a class="icon-button" href="#/settings" aria-label="Settings"><Icon name="gear" size={20}/></a>}>
    <div class="manuscript-date"><span>{date.d} {date.monthName} {date.y} AH</span><span>{engine.xp()} XP</span></div>
    <section class="frontispiece" aria-label="Your next lesson and learning streak">
      <div class="frontispiece-copy">
        <div class="study-cue"><Mascot size={112} label="Nuqta, give me a study tip" mood={cue===1?'thinking':cue===3?'happy':'encourage'} onTap={()=>setCue(i=>i%3+1)}/><span aria-live="polite">{cues[cue]}</span></div>
        <p class="frontispiece-path">{pack?.title||'Your learning journey'}</p>
        <h2>{unit?.title||'Find your first path'}</h2>
        <Button variant="gold" onClick={()=>navigate(continuePath)}>
          <Icon name="play" size={18}/>{pack && engine.progress(pack.id).seen ? 'Continue learning' : 'Start learning'}
        </Button>
        <span class="frontispiece-foot">About 3 minutes · your goal is {goal} a day</span>
      </div>
      <div class="streak-panel">
        <div class="streak-shamsa"><Shamsa/><strong>{streak.days || <Icon name="spark" size={24}/>}</strong></div>
        <div class="streak-record">
          <p>{streak.days ? (streak.days===1?'Day of learning':'Days of learning') : 'Your week'}</p>
          <div class="week-row">{Array.from({length:7},(_,i)=>{
            const d=new Date(now);
            d.setDate(now.getDate()-6+i);
            const active=history.some(h=>h.date===dateKey(d)&&(h.sessions>0||h.xp>0));
            return <div key={i} class={i===6?'today':''} role="img" aria-label={fullDate.format(d)+': '+(active?'Learning activity':'No activity recorded')}>
              <span>{weekday.format(d)}</span>
              <span class={'week-dot '+(active?'done':'')}>{active&&<Icon name="check" size={12}/>}</span>
            </div>;
          })}</div>
        </div>
      </div>
      <Muqarnas/>
    </section>
    <section class="prayer-frieze" aria-label="Daily prayers">
      <div class="prayer-frieze-heading"><span><Icon name="mihrab" size={20}/>{location?location.name:'Prayer comes first'}</span>{next?<span>{prayerLabel(next)} in <Countdown until={nextTime!.getTime()}/></span>:<a href="#/settings">Set your location <span aria-hidden="true">↗</span></a>}</div>
      <div class="prayer-arches">{prayers.map((name,i)=><a key={name} href="#/prayer" class={'prayer-arch '+(next===name?'is-next':'')} aria-label={prayerLabel(name)+(times?' at '+times[name].toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):' prayer times')}><Icon name={i===0||i===4?'crescent':'star8'} size={18}/><span>{prayerLabel(name)}</span><strong>{times?times[name].toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',hour12:false}):'—'}</strong></a>)}</div>
      <p>Hanafi Asr · {location?'Local times, calculated on your device.':'Add a location for local times. Your location stays private.'}</p>
    </section>
    {/* Below the first screenful: drawn right after it, so it does not hold it up. */}
    {painted.value&&<><div class={'today-grid '+(dailyHadith||streak.days?'':'is-single')}>
      <Card className="today-card">
        <div class="today-goal">
          <ProgressRosette value={sessions/target} size={88} label={sessions>=target?'Done':sessions+'/'+target}/>
          <div><h2>Today</h2><p>{sessions>=target?'You have met your intention for today.':`${sessions} of ${target} sessions finished.`}</p></div>
        </div>
        <div class="quest-list">
          {quests.map(q=><button key={q.id} class={'quest '+(q.done?'complete':'')} onClick={()=>navigate(q.id.endsWith(':explore')?'/learn':q.id.endsWith(':recall')&&due?'/review':continuePath)}><Icon name={q.done?'check':'hex'} size={22}/><span>{q.title}</span><small>+{q.xp} XP</small></button>)}
          <button class="quest quest-review" onClick={()=>navigate('/review')}><Icon name="path" size={22}/><span>{due?`${due} ${due===1?'review':'reviews'} ready to revisit`:'Your reviews are up to date'}</span><Icon name="arrow" size={18}/></button>
        </div>
      </Card>
      {(dailyHadith||streak.days>0)&&<div class="today-aside">
        {dailyHadith&&<Card className="daily-reading"><p class="eyebrow">From the forty hadith</p><h2>{dailyHadith.en}</h2>{dailyHadith.body?.[0]?<p class="daily-text">{dailyHadith.body[0]}</p>:dailyHadith.note&&<p>{dailyHadith.note}</p>}<p class="small muted">{source?.title||dailyHadith.src} · {dailyHadith.reviewed?'Reviewed':'Not yet scholar-reviewed'}</p><div class="daily-links"><a href="#/lesson/nawawi40">Study the forty hadith</a><a href="#/sources">Sources</a></div></Card>}
        {streak.days>0&&<Card className="garden-panel"><GrowingRosette days={streak.days}/><div><h3>{streak.todayDone?'You learned today':'Every day is a new intention'}</h3><p>{streak.grace} of 2 grace days saved. {streak.atRisk?'There is room for a small step, after salah.':'Take a break when you need one.'}</p></div></Card>}
      </div>}
    </div>
    <a href="#/wisdom" class="wisdom-portal" aria-label="Enter the House of Wisdom">
      <span class="wisdom-arch"><Icon name="book" size={36}/><span class="arabic" lang="ar" dir="rtl">بيت الحكمة</span></span>
      <span class="wisdom-portal-copy"><strong>The House of Wisdom</strong><span>Faith, language, science, craft. A place for everything you long to understand.</span></span>
      <Icon name="arrow" size={24}/><Shamsa className="portal-shamsa" size={240}/>
    </a></>}
  </Screen>;
}
