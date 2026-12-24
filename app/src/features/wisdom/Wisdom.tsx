import { useState } from 'preact/hooks';
import { engine } from '../../engine';
import { routes } from '../../router';
import { Screen, Icon } from '../../ui';
import { Book } from './Book';
import './wisdom.css';

const star = '0,-48 13,-31 34,-34 31,-13 48,0 31,13 34,34 13,31 0,48 -13,31 -34,34 -31,13 -48,0 -31,-13 -34,-34 -13,-31';
const rooms = [
  { path: '/observatory', title: 'Observatory', ar: 'المرصد', desc: 'Tonight’s sky, an astrolabe and the moon',
    mark: 'M-22 0a22 22 0 1 0 44 0a22 22 0 1 0-44 0M-14-5a14 14 0 1 0 28 0a14 14 0 1 0-28 0M-20-10L20 10M-3-22h6v-5h-6z' },
  { path: '/studio', title: 'Girih Studio', ar: 'دار النقش', desc: 'Draw star patterns with compass and rule',
    mark: 'M0-24L-15 20M0-24L15 20M-22 12Q0 26 22 12M-7-4H7' },
  { path: '/optics', title: 'Light Bench', ar: 'دار الضوء', desc: 'Bend and split light with Ibn al-Haytham',
    mark: 'M-6 16L8-16L22 16ZM-26 4L1 0M15 0L26-6M15 0L27 0M15 0L26 6' },
  { path: '/circuit', title: 'Circuit Workshop', ar: 'دار الصنعة', desc: 'Build a circuit and follow the current',
    mark: 'M-22-14H-6M6-14H22V14H8M-8 14H-22V-14M-6-20V-8M6-17V-11M-8 14a8 8 0 1 0 16 0a8 8 0 1 0-16 0M-5 9L5 19M5 9L-5 19' },
  { path: '/faraid', title: 'Inheritance', ar: 'علم الفرائض', desc: 'The algebra of fair shares, step by step',
    mark: 'M-22 0a22 22 0 1 0 44 0a22 22 0 1 0-44 0M0 0V-22M0 0H22M0 0L-15 16' },
  { path: '/rihla', title: 'Rihla', ar: 'الرحلة', desc: 'Old roads and seas, and how travellers found their way',
    mark: 'M-22 14L-10-8L4 8L20-14M-22 18a3 3 0 1 0 0-.1M-10-12l4 4l-4 4l-4-4zM4 4l4 4l-4 4l-4-4zM20-24q7 6 7 14h-14q0-8 7-14z' },
  { path: '/words', title: 'Words of the Qur’an', ar: 'كلمات القرآن', desc: 'Three letters, and the family they grow',
    mark: 'M0 24V-4M0 8Q-14 6-18-8M0 2Q14 0 18-14M0-4Q-4-14 0-24M-22-12l4-6l4 6l-4 6zM14-18l4-6l4 6l-4 6z' },
];
type Shelf = 'deen' | 'golden' | 'skills';
const shelves: { id: Shelf; title: string; ar: string; note: string }[] = [
  { id: 'golden', title: 'The Golden Age', ar: 'العصر الذهبي', note: 'Subjects that scholars of the Islamic world shaped and passed on.' },
  { id: 'skills', title: 'Skills for today', ar: 'مهارات', note: 'Useful things to be good at.' },
  { id: 'deen', title: 'Deen', ar: 'الدين', note: 'Faith, language and daily practice.' },
];
const shelfOf = (pack: { id: string; domain: string; track?: string }): Shelf =>
  pack.domain === 'islam' ? 'deen' : pack.track === 'Skills' || pack.id === 'circuits' || pack.domain === 'general' ? 'skills' : 'golden';
const plain = (value: string) => value.normalize('NFKD').replace(/\p{M}+/gu, '').toLowerCase();

export default function Wisdom() {
  const { ready, error } = engine.useStatus();
  const [query, setQuery] = useState('');
  const packs = ready ? engine.packs().filter(pack => pack.domain !== 'user') : [];
  const open = rooms.filter(room => routes.some(route => route.path === room.path));
  const needle = plain(query.trim());
  const found = packs.filter(pack => !needle || plain(`${pack.title} ${pack.titleAr ?? ''} ${pack.desc} ${pack.units.map(unit => unit.title).join(' ')}`).includes(needle));
  return <Screen title="House of Wisdom" seed={94124 + engine.xp()}><div class="wisdom">
    <section class="wisdom-map" aria-label="Working rooms">
      <svg class="wisdom-stars" viewBox="0 0 1000 580" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><pattern id="wisdom-tile" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M0 0 120 120M120 0 0 120M60 0 120 60 60 120 0 60z"/><polygon points={star} transform="translate(60 60)"/></pattern></defs><rect width="1000" height="580" fill="url(#wisdom-tile)"/></svg>
      <h2>Workshops</h2>
      <div class="wisdom-atlas">
        <svg class="wisdom-threads" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true"><circle cx="500" cy="350" r="225"/>{open.map((room, i) => {
          const angle = (-90 + i * 360 / open.length) * Math.PI / 180;
          return <path key={room.path} d={`M500 350L${500 + 370 * Math.cos(angle)} ${350 + 252 * Math.sin(angle)}`}/>;
        })}</svg>
        <div class="wisdom-heart" aria-hidden="true"><svg viewBox="-55 -55 110 110"><polygon points={star}/><polygon points={star} transform="scale(.76) rotate(22.5)"/><circle r="27"/></svg><span lang="ar" dir="rtl">علم</span></div>
        {open.map((room, i) => {
          const angle = (-90 + i * 360 / open.length) * Math.PI / 180;
          return <a class="wisdom-atlas-node" key={room.path} href={'#' + room.path} style={`--atlas-x:${50 + 37 * Math.cos(angle)}%;--atlas-y:${50 + 36 * Math.sin(angle)}%`}>
            <span class="wisdom-node-seal"><svg viewBox="-55 -55 110 110" aria-hidden="true"><polygon points={star}/><polygon points={star} transform="scale(.86)"/><path class="wisdom-mark" d={room.mark}/></svg></span>
            <span class="wisdom-node-copy"><h3>{room.title}</h3><p>{room.desc}</p><small lang="ar" dir="rtl">{room.ar}</small></span>
          </a>;
        })}
      </div>
      {error && <p role="alert">{error}</p>}
    </section>
    <section class="wisdom-library" aria-label="Library">
      <div class="wisdom-library-head"><div><h2>The library</h2><p>{ready ? `${packs.length} subjects, ${packs.reduce((sum, pack) => sum + pack.units.length, 0)} chapters` : 'Opening the library…'}</p></div>
        <label class="wisdom-search"><Icon name="search" size={20}/><input type="search" value={query} placeholder="Find a subject" aria-label="Find a subject" onInput={event => setQuery(event.currentTarget.value)}/></label></div>
      {shelves.map(shelf => {
        const books = found.filter(pack => shelfOf(pack) === shelf.id);
        if (!books.length) return null;
        return <section class="wisdom-shelf" key={shelf.id}>
          <header><h3>{shelf.title}</h3><p>{shelf.note}</p><span lang="ar" dir="rtl">{shelf.ar}</span></header>
          <div class="wisdom-books">{books.map(pack => {
            const { mastered, seen, total } = engine.progress(pack.id);
            return <a key={pack.id} class="wisdom-book" href={`#/learn?domain=${encodeURIComponent(pack.domain)}&pack=${encodeURIComponent(pack.id)}`}>
              <Book id={pack.id} ar={pack.titleAr} done={total ? mastered / total : 0} tone={packs.indexOf(pack) * 3}/>
              <strong>{pack.title.split(':')[0]}</strong>
              <small>{seen ? `${mastered} of ${total} known` : `${pack.units.length} chapters`}</small>
            </a>;
          })}</div>
        </section>;
      })}
      {ready && !found.length && <p class="wisdom-none" role="status">Nothing on the shelves matches “{query}”. You can bring your own notes below.</p>}
    </section>
    <a class="wisdom-create" href="#/create"><div class="wisdom-create-mark" aria-hidden="true"><Icon name="path" size={36}/></div><div><h2>Teach me anything</h2><p>Languages, engineering, a chapter from your textbook. Bring your notes and make a deck in moments.</p></div><Icon name="arrow" size={24}/></a>
    <footer class="wisdom-foot"><p>Inspired by the scholarly cultures of the Islamic Golden Age: reading widely, reasoning carefully, and putting knowledge to work.</p><a href="https://mathshistory.st-andrews.ac.uk/HistTopics/Arabic_mathematics/" target="_blank" rel="noreferrer">Read the historical background</a></footer>
  </div></Screen>;
}
