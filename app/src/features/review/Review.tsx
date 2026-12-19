import { useState } from 'preact/hooks';
import { engine } from '../../engine';
import { Screen, Card, Button, Icon, Empty } from '../../ui';
import { Mascot } from '../../art';
import { navigate } from '../../router';
import { useEngine } from '../lesson/useEngine';
import Player from '../lesson/Player';
import '../learn/learning.css';

export default function Review() {
  const { ready, error } = useEngine();
  const [started, setStarted] = useState(false);
  const [packId, setPackId] = useState<string>();
  if (started) return <Player review packId={packId} />;
  const due = ready ? engine.dueCount() : 0;
  return <Screen title="Make knowledge last" seed={engine.xp() + 521}><div class="nq-review-home"><span class="nq-eyebrow">A quiet return</span><h2>Remember a little.<br />Keep it for longer.</h2><Mascot mood={due ? 'encourage' : 'rest'} size={140} /><p>Short reviews bring what you have learned back into focus.</p>{!ready ? <p role="status">{error || 'Gathering your review queue…'}</p> : due ? <><Card><div class="nq-due-number">{due}</div><h3>items ready to revisit</h3><p>Across your learning paths. A session takes about three minutes.</p><Button variant="primary" onClick={() => { setPackId(undefined); setStarted(true); }}>Begin review <Icon name="play" size={18} /></Button></Card><div class="nq-review-packs">{engine.packs().filter(p => engine.dueCount(p.id) > 0).map(p => <button class="nq-review-pack" onClick={() => { setPackId(p.id); setStarted(true); }} key={p.id}><Icon name="book" /><strong>{p.title}</strong><span>{engine.dueCount(p.id)} due</span><Icon name="play" size={16} /></button>)}</div></> : <><Empty title="All caught up" hint="Your next reviews will appear here when it is time. You can keep exploring your learning path." /><Button variant="primary" onClick={() => navigate('/learn')}>Return to your path</Button></>}</div></Screen>;
}
