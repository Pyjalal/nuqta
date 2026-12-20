import { engine } from '../../engine';
import { useEngine } from '../lesson/useEngine';
import { Screen, Icon } from '../../ui';
import './wisdom.css';

const star = '0,-48 13,-31 34,-34 31,-13 48,0 31,13 34,34 13,31 0,48 -13,31 -34,34 -31,13 -48,0 -31,-13 -34,-34 -13,-31';
const atlasNotes: Record<string,string> = {
  algebra: 'Balance equations with al-Khwarizmi',
  astronomy: 'Measure the Earth with al-Biruni',
  medicine: 'Read the clinical notes of al-Razi',
  optics: 'Explore light with Ibn al-Haytham',
};
export default function Wisdom() {
  const { ready, error } = useEngine();
  const packs = ready ? engine.packs() : [];
  const science = packs.filter(p => p.domain === 'science');
  const deen = packs.filter(p => p.domain === 'islam');
  const subjects = [
    {id:'deen', title:'Deen', desc:'Faith, language and daily practice', detail:`${deen.length} paths in the library`, icon:'book', href:'#/learn?domain=islam'},
    ...science.filter(p => p.id !== 'circuits').map(p => ({id:p.id,title:p.title.split(':')[0],desc:atlasNotes[p.id] || p.desc,detail:p.units.length+(p.units.length===1?' unit':' units'),icon:p.icon,href:`#/learn?domain=science&pack=${encodeURIComponent(p.id)}`})),
    {id:'workshop',title:'Circuits',desc:'Build a circuit. Follow the current.',detail:'Enter the live workshop',icon:'spark',href:'#/circuit'},
  ];
  return <Screen title="House of Wisdom" seed={94124 + engine.xp()}><div class="wisdom">
    <section class="wisdom-map" aria-label="Subject atlas">
      <svg class="wisdom-stars" viewBox="0 0 1000 580" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><pattern id="wisdom-tile" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M0 0 120 120M120 0 0 120M60 0 120 60 60 120 0 60Z"/><polygon points={star} transform="translate(60 60)"/></pattern></defs><rect width="1000" height="580" fill="url(#wisdom-tile)"/><g class="wisdom-orbits" transform="translate(500 290)"><circle r="108"/><circle r="188"/><circle r="268"/>{[0,45,90,135].map(a => <g transform={`rotate(${a})`} key={a}><rect x="-190" y="-190" width="380" height="380"/><path d="M-400 0H400"/></g>)}<polygon points={star} transform="scale(2.2)"/></g></svg>
      <div class="wisdom-map-heading"><span class="wisdom-kicker">The subject atlas</span><span class="wisdom-ar" lang="ar" dir="rtl">بيت الحكمة</span></div>
      <div class="wisdom-atlas">
        <svg class="wisdom-threads" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true"><circle cx="500" cy="350" r="225"/>{subjects.map((subject,i) => {const angle=(-90+i*360/subjects.length)*Math.PI/180;return <path key={subject.id} d={`M500 350 L${500+350*Math.cos(angle)} ${350+238*Math.sin(angle)}`}/>;})}</svg>
        <div class="wisdom-heart" aria-hidden="true"><svg viewBox="-55 -55 110 110"><polygon points={star}/><polygon points={star} transform="scale(.76) rotate(22.5)"/><circle r="24"/></svg><span lang="ar" dir="rtl">علم</span><small>KNOWLEDGE</small></div>
        {subjects.map((subject,i) => { const angle=(-90+i*360/subjects.length)*Math.PI/180;return <a class="wisdom-atlas-node" key={subject.id} href={subject.href} style={`--atlas-x:${50+35*Math.cos(angle)}%;--atlas-y:${50+34*Math.sin(angle)}%`}><span class="wisdom-node-seal"><svg viewBox="-55 -55 110 110" aria-hidden="true"><polygon points={star}/><polygon points={star} transform="scale(.82)"/></svg><Icon name={subject.icon} size={23}/></span><h3>{subject.title}</h3><p>{subject.desc}</p><small>{subject.detail}</small></a>;})}
      </div>
      {!ready && <p role="status">Opening the library…</p>}{error && <p role="alert">{error}</p>}
    </section>
    <a class="wisdom-create" href="#/create"><div class="wisdom-create-mark" aria-hidden="true"><Icon name="path" size={42}/></div><div><span class="wisdom-kicker">Your curiosity belongs here</span><h2>Teach me anything</h2><p>Languages, engineering, a chapter from your textbook. Bring your notes and make a deck in moments.</p><span class="wisdom-create-cta">Make a learning path <span aria-hidden="true">↗</span></span></div></a>
    <footer class="wisdom-foot"><span class="wisdom-kicker">An old spirit. A new beginning.</span><p>Inspired by the scholarly cultures of the Islamic Golden Age: reading widely, reasoning carefully, and putting knowledge to work.</p><a href="https://mathshistory.st-andrews.ac.uk/HistTopics/Arabic_mathematics/" target="_blank" rel="noreferrer">Read the historical background</a></footer>
  </div></Screen>;
}
