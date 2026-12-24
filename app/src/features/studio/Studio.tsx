import { useEffect, useState } from 'preact/hooks';
import type { FunctionComponent } from 'preact';
import { Screen, Ar, Icon } from '../../ui';
import { get, set } from '../../store';
import { lessons } from './geometry';
import { Glaze, GlazeLight, SCHEMES } from './Glaze';
import Lesson from './Lesson';
import './studio.css';

export default function Studio() {
  const [mode, setMode] = useState<'lessons' | 'free'>('lessons');
  const [completed, complete] = useState<string[]>(() => {
    const saved = get<unknown>('studio:completed', []);
    return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string' && lessons.some(l => l.id === id)) : [];
  });
  const [selected, select] = useState(() => Math.max(0, lessons.findIndex(l => !completed.includes(l.id))));
  const [message, setMessage] = useState('');
  const [Free, setFree] = useState<FunctionComponent | null>(null);
  useEffect(() => {
    if (mode !== 'free' || Free) return;
    import('./FreeStudio').then(m => setFree(() => m.default)).catch(() => setMessage('The free studio could not load. Check your connection and try again.'));
  }, [mode]);
  function finish() {
    const next = [...new Set([...completed, lessons[selected].id])];
    complete(next);
    try { set('studio:completed', next); }
    catch { setMessage('Your construction is complete, but this browser could not save your lesson progress.'); }
  }
  return <Screen title="Girih Studio" back="/more" seed={81010 + completed.length * 7 + selected}>
    <div class="girih">
      <div class="girih-intro">
        <div>
          <h2>A circle becomes a pattern.</h2>
          <p>Build each star the way craftsmen did, one arc and one line at a time. Then draw your own.</p>
        </div>
        <Ar size={32}>دار النقش</Ar>
      </div>
      <nav class="girih-mode" aria-label="Studio workspace">
        <button aria-pressed={mode === 'lessons'} onClick={() => setMode('lessons')}><Icon name="compass" size={20} /><span>Lessons</span><small>{completed.length} of {lessons.length} built</small></button>
        <button aria-pressed={mode === 'free'} onClick={() => setMode('free')}><Icon name="star8" size={20} /><span>Free studio</span><small>Draw and keep</small></button>
      </nav>
      {mode === 'lessons' ? <>
        <nav class="girih-lessons" aria-label="Choose a construction">
          {lessons.map((l, i) => <button key={l.id} class="girih-lesson-choice" aria-label={`${l.title}${completed.includes(l.id) ? ', built' : ''}`} aria-pressed={selected === i} onClick={() => select(i)}>
            <svg viewBox="-106 -106 212 212" aria-hidden="true" style={{ background: SCHEMES[l.id].ground }}><defs><GlazeLight id={`girih-t${i}`} /></defs><Glaze lesson={l} light={`girih-t${i}`} cord={3.4} /></svg>
            <span><strong>{l.title}</strong><small>{completed.includes(l.id) ? 'Built' : l.subtitle}</small></span>
            {completed.includes(l.id) && <i><Icon name="check" size={14} /></i>}
          </button>)}
        </nav>
        <Lesson key={lessons[selected].id} lesson={lessons[selected]} onComplete={finish} />
      </> : Free ? <Free /> : <p class="girih-note" role="status">Laying out the compass and the tiles.</p>}
      {message && <p class="girih-status" role="status">{message}</p>}
      <footer class="girih-footer"><Icon name="hex" size={18} /><p>No measuring is needed: every point here comes from equal distances, shared centres and lines that meet.</p></footer>
    </div>
  </Screen>;
}
