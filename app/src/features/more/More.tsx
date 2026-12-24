import { Screen, Icon } from '../../ui';
import { Shamsa } from '../../art';
import { routes } from '../../router';
import './more.css';

const groups: { title: string; rooms: Record<string, string> }[] = [
  { title: 'Worship', rooms: {
    '/qibla': 'Face the Ka‘bah from where you are',
    '/mosques': 'Find a mosque close by',
    '/dhikr': 'A quiet counter for remembrance',
    '/calendar': 'Hijri months and their days',
    '/fasting': 'Keep track of days owed and fasted',
    '/zakat': 'Work out what is due, Hanafi method',
    '/faraid': 'Divide an estate, share by share',
  } },
  { title: 'Study', rooms: {
    '/review': 'Bring back what is about to fade',
    '/words': 'The words the Qur’an uses most',
    '/hifz': 'Memorise an ayah at a time',
    '/tajweed': 'Record, listen back, compare pacing',
    '/seerah': 'The life of the Prophet ﷺ, place by place',
    '/rihla': 'Travel the roads of the scholars',
    '/create': 'Turn your own notes into a course',
  } },
  { title: 'Workshops', rooms: {
    '/studio': 'Construct geometric patterns by hand',
    '/optics': 'Bend and bounce light on a bench',
    '/circuit': 'Wire a circuit and test it',
    '/observatory': 'Read the sky as the astronomers did',
    '/gallery': 'Collect patterns and set your backdrop',
  } },
  { title: 'Look something up', rooms: {
    '/ask': 'Search the lessons and the Qur’an',
    '/sources': 'Every book and reference, by course',
  } },
  { title: 'Yours', rooms: {
    '/profile': 'What you have learned so far',
    '/reminders': 'Gentle nudges, never during salah',
    '/settings': 'Theme, location, goal and backups',
  } },
];

export default function More() {
  const rooms = routes.filter(r => r.nav === 'more' && r.path !== '/wisdom');
  const known = new Set(groups.flatMap(g => Object.keys(g.rooms)));
  const others = rooms.filter(r => !known.has(r.path));
  const row = (path: string, note = '') => {
    const room = rooms.find(r => r.path === path);
    return room && <a key={path} href={'#' + path} class="more-room">
      <span class="more-icon"><Icon name={room.icon} size={22} /></span>
      <span><strong>{room.title}</strong>{note && <span>{note}</span>}</span>
    </a>;
  };
  return <Screen title="More of Nuqta" seed={82541}>
    <a href="#/wisdom" class="more-wisdom">
      <Shamsa size={96} />
      <span><h2>House of Wisdom</h2><p>Faith, language, science and craft. Every course, shelf by shelf.</p></span>
    </a>
    <div class="more-groups">
      {groups.map(g => <section key={g.title}>
        <h2 class="section-title">{g.title}</h2>
        <div class="more-rooms">{Object.entries(g.rooms).map(([path, note]) => row(path, note))}</div>
      </section>)}
      {others.length > 0 && <section><h2 class="section-title">New rooms</h2><div class="more-rooms">{others.map(r => row(r.path))}</div></section>}
    </div>
    <p class="small muted more-private">Your worship and learning stay on this device. No account, no rankings.</p>
  </Screen>;
}
