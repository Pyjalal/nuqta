import { render } from 'preact';
import { useState } from 'preact/hooks';
import '@fontsource/reem-kufi/400.css';
import '@fontsource/reem-kufi/500.css';
import '../../styles/tokens.css';
import '../../styles/base.css';
import { Pattern, Mascot, Bloom, GrowingRosette, SunArc, Construction } from '../index';
import type { MascotMood } from '../index';
import { prayerTimes } from '../../core';
import Gallery from '../../features/gallery/Gallery';

function Harness() {
  const [trigger, setTrigger] = useState(0);
  const times = prayerTimes(3.139, 101.6869, new Date(2026, 11, 19));
  const moods: MascotMood[] = ['idle', 'happy', 'thinking', 'encourage', 'risk', 'celebrate', 'rest'];
  return <main style={{ maxWidth: 1120, margin: 'auto', padding: 24 }}>
    <h1>Nuqta art verification</h1><Pattern seed={2654435761} height={180} animate/>
    <h2>Seven calligraphic moods</h2><div style={{ display: 'flex', flexWrap: 'wrap', gap: 28 }}>{moods.map(mood => <div key={mood}><Mascot mood={mood}/><p>{mood}</p></div>)}</div>
    <Mascot mood="encourage" say="A little knowledge, carried into each day."/>
    <h2>A growing garden</h2><div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>{[0, 1, 7, 30, 100].map(days => <div key={days}><GrowingRosette days={days}/><p>{days} days</p></div>)}</div>
    <h2>The rhythm of prayer</h2><div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 24 }}><SunArc times={times} now={times.dhuhr}/><SunArc times={times} now={times.isha}/></div>
    <h2>Compass and straightedge</h2><div style={{ maxWidth: 480 }}><Construction seed={2654435761}/></div>
    <button onClick={() => setTrigger(value => value + 1)}>Celebrate</button><Bloom trigger={trigger}/>
  </main>;
}
render(new URLSearchParams(location.search).has('gallery') ? <Gallery/> : <Harness/>, document.getElementById('app')!);
