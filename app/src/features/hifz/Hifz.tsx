import { useEffect, useRef, useState } from 'preact/hooks';
import { audioUrl, loadSurah, surahList } from '../../content/quran';
import { engine } from '../../engine';
import { hash } from '../../core';
import { Screen, Card, Button, Chip, Icon, ProgressRosette, Ar } from '../../ui';
import { Bloom, Mascot, Pattern } from '../../art';
import { DUE_BELOW, dayKey, loadCards, loadMeta, rate, saveMeta, shuffle, stats, type Cards } from './helpers';
import './hifz.css';

type Surah = Awaited<ReturnType<typeof loadSurah>>;
type Ayah = Surah['ayahs'][number];
type Step = { a: number; kind: 'new' | 'due' };
type Mode = 'home' | 'session' | 'learn' | 'recall' | 'order' | 'next';

function useRecitation() {
  const el = useRef<HTMLAudioElement | null>(null);
  const left = useRef(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => { el.current?.pause(); }, []);
  function play(g: number, times = 1) {
    el.current?.pause();
    const au = new Audio(audioUrl(g)); el.current = au; left.current = times;
    au.onended = () => { left.current--; if (left.current > 0) { au.currentTime = 0; void au.play().catch(() => setPlaying(false)); } else setPlaying(false); };
    au.onerror = () => setPlaying(false);
    setPlaying(true); void au.play().catch(() => setPlaying(false));
  }
  function stop() { el.current?.pause(); setPlaying(false); }
  return { play, stop, playing };
}

function AyahText({ a }: { a: Ayah }) {
  return <div class="hz-ayah"><Ar size={34}>{a.ar}</Ar><span class="hz-num">{a.n}</span></div>;
}

function Learn({ ayah, ayahs, onDone }: { ayah: Ayah; ayahs: Ayah[]; onDone: () => void }) {
  const rec = useRecitation();
  const [tr, setTr] = useState(false);
  useEffect(() => { setTr(false); rec.stop(); }, [ayah.n]);
  const prev = ayahs.find(x => x.n === ayah.n - 1);
  return <Card className="hz-card">
    <p class="hz-eyebrow">Learn · ayah {ayah.n}</p>
    {prev && <p class="hz-cue">Before it: <Ar size={22}>{prev.ar}</Ar></p>}
    <AyahText a={ayah} />
    {tr && <p class="hz-tr">{ayah.en}</p>}
    <div class="hz-row">
      <Button variant="ghost" onClick={() => rec.playing ? rec.stop() : rec.play(ayah.g)}><Icon name={rec.playing ? 'pause' : 'play'} size={18} /> {rec.playing ? 'Pause' : 'Listen'}</Button>
      <Button variant="ghost" onClick={() => rec.play(ayah.g, 3)}>Repeat 3 times</Button>
      <Button variant="ghost" onClick={() => setTr(!tr)}>{tr ? 'Hide' : 'Show'} translation</Button>
    </div>
    <p class="hz-hint">Read it, listen, say it with the reciter until it flows. Then continue.</p>
    <Button onClick={() => { rec.stop(); onDone(); }}>I can recite it</Button>
  </Card>;
}

function Recall({ ayah, ayahs, basmala, onRate }: { ayah: Ayah; ayahs: Ayah[]; basmala?: string; onRate: (r: 1 | 2 | 3 | 4) => void }) {
  const rec = useRecitation();
  const [shown, setShown] = useState(false);
  useEffect(() => { setShown(false); rec.stop(); }, [ayah.n]);
  const prev = ayahs.find(x => x.n === ayah.n - 1);
  return <Card className="hz-card">
    <p class="hz-eyebrow">Recall · ayah {ayah.n}</p>
    <div class="hz-cue">{prev ? <><span>Previous ayah</span><Ar size={24}>{prev.ar}</Ar></> : basmala && ayah.n === 1 ? <><span>Begin</span><Ar size={24}>{basmala}</Ar></> : <span>This is the first ayah of the surah.</span>}</div>
    {shown ? <AyahText a={ayah} /> : <div class="hz-veil" role="img" aria-label={`Ayah ${ayah.n}, veiled`}><span class="hz-num">{ayah.n}</span></div>}
    {!shown ? <>
      <p class="hz-hint">Recite ayah {ayah.n} aloud from memory, then reveal to check.</p>
      <Button onClick={() => setShown(true)}>Reveal</Button>
    </> : <>
      <div class="hz-row"><Button variant="ghost" onClick={() => rec.playing ? rec.stop() : rec.play(ayah.g)}><Icon name={rec.playing ? 'pause' : 'play'} size={18} /> Listen</Button></div>
      <p class="hz-tr">{ayah.en}</p>
      <p class="hz-hint">How was it, honestly?</p>
      <div class="hz-rate">
        <Button variant="ghost" onClick={() => onRate(1)}>Again</Button>
        <Button variant="ghost" onClick={() => onRate(2)}>Hard</Button>
        <Button variant="gold" onClick={() => onRate(3)}>Good</Button>
        <Button variant="ghost" onClick={() => onRate(4)}>Easy</Button>
      </div>
    </>}
  </Card>;
}

function Order({ ayahs, onExit }: { ayahs: Ayah[]; onExit: () => void }) {
  const make = () => {
    const size = Math.min(5, ayahs.length);
    const start = Math.floor(Math.random() * (ayahs.length - size + 1));
    const win = ayahs.slice(start, start + size);
    return { win, tiles: shuffle(win.map(a => a.n)) };
  };
  const [round, setRound] = useState(make);
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const byN = (n: number) => round.win.find(a => a.n === n)!;
  const sorted = round.win.map(a => a.n);
  const ok = checked && picked.every((n, i) => n === sorted[i]);
  function again() { setRound(make()); setPicked([]); setChecked(false); }
  if (ayahs.length < 2) return <Card className="hz-card"><p>This surah has a single ayah, so there is nothing to order.</p><Button onClick={onExit}>Back</Button></Card>;
  return <Card className="hz-card">
    <p class="hz-eyebrow">Order · ayat {sorted[0]} to {sorted[sorted.length - 1]}</p>
    <p class="hz-hint">Tap the ayat in the order they come in the surah.</p>
    <ol class="hz-slots">
      {sorted.map((_, i) => { const n = picked[i]; const right = checked && n === sorted[i];
        return <li key={i} class={checked && n != null ? (right ? 'ok' : 'bad') : ''}>
          {n != null ? <button disabled={checked} onClick={() => setPicked(picked.filter((_, j) => j !== i))}><Ar size={22}>{byN(n).ar}</Ar></button> : <span class="hz-empty">{i + 1}</span>}
        </li>; })}
    </ol>
    <div class="hz-tiles">
      {round.tiles.filter(n => !picked.includes(n)).map(n => <button key={n} disabled={checked} class="hz-tile" onClick={() => setPicked([...picked, n])}><Ar size={22}>{byN(n).ar}</Ar></button>)}
    </div>
    {!checked ? <Button disabled={picked.length !== sorted.length} onClick={() => setChecked(true)}>Check order</Button> : <>
      <p class="hz-result">{ok ? 'Correct order. Barakallahu fik.' : 'Not quite: the right ones are marked in green. The correct order is shown below.'}</p>
      {!ok && <ol class="hz-key">{round.win.map(a => <li key={a.n}><span class="hz-num">{a.n}</span><Ar size={20}>{a.ar}</Ar></li>)}</ol>}
      <Button onClick={again}>Another round</Button>
    </>}
    <Button variant="ghost" onClick={onExit}>Done</Button>
  </Card>;
}

function Next({ ayahs, onExit }: { ayahs: Ayah[]; onExit: () => void }) {
  const make = () => {
    const i = Math.floor(Math.random() * (ayahs.length - 1));
    const right = ayahs[i + 1];
    const others = shuffle(ayahs.filter(a => a.n !== right.n && a.n !== ayahs[i].n), false);
    const pool = others.length >= 2 ? others : ayahs.filter(a => a.n !== right.n);
    return { cue: ayahs[i], right, choices: shuffle([right, ...pool.slice(0, 2)], false) };
  };
  const [q, setQ] = useState(() => ayahs.length >= 3 ? make() : null);
  const [pick, setPick] = useState<number | null>(null);
  if (!q) return <Card className="hz-card"><p>This surah is too short for this exercise.</p><Button onClick={onExit}>Back</Button></Card>;
  return <Card className="hz-card">
    <p class="hz-eyebrow">What comes next</p>
    <AyahText a={q.cue} />
    <p class="hz-hint">Which ayah follows this one?</p>
    <div class="hz-choices">
      {q.choices.map(c => <button key={c.n} disabled={pick !== null} class={'hz-choice' + (pick !== null ? (c.n === q.right.n ? ' ok' : c.n === pick ? ' bad' : '') : '')} onClick={() => setPick(c.n)}><Ar size={22}>{c.ar}</Ar>{pick !== null && <span class="hz-num">{c.n}</span>}</button>)}
    </div>
    {pick !== null && <><p class="hz-result">{pick === q.right.n ? 'Correct.' : `It is ayah ${q.right.n}.`}</p><Button onClick={() => { setQ(make()); setPick(null); }}>Next question</Button></>}
    <Button variant="ghost" onClick={onExit}>Done</Button>
  </Card>;
}

export default function Hifz() {
  const list = surahList().filter(s => s.n === 1 || s.n >= 78);
  const [meta, setMeta] = useState(loadMeta);
  const [cards, setCards] = useState<Cards>(loadCards);
  const [surah, setSurah] = useState<Surah | null>(null);
  const [err, setErr] = useState('');
  const [mode, setMode] = useState<Mode>('home');
  const [queue, setQueue] = useState<Step[]>([]);
  const [idx, setIdx] = useState(0);
  const [bloom, setBloom] = useState(0);
  const [finished, setFinished] = useState(false);
  const n = meta.surah;
  const info = list.find(s => s.n === n) ?? list[0];

  useEffect(() => {
    let live = true; setSurah(null); setErr('');
    loadSurah(n).then(s => { if (live) setSurah(s); }).catch(() => { if (live) setErr('This surah could not be loaded. Check your connection and try again.'); });
    return () => { live = false; };
  }, [n]);

  const ayahs = surah?.ayahs ?? [];
  const st = stats(cards, n, info.ayahs);
  const byN = (a: number) => ayahs.find(x => x.n === a);

  function start(m: Mode) {
    const steps: Step[] = [];
    if (m === 'session' || m === 'recall') st.due.forEach(a => steps.push({ a, kind: 'due' }));
    if (m === 'session' || m === 'learn') st.fresh.forEach(a => steps.push({ a, kind: 'new' }));
    if ((m === 'session' || m === 'learn' || m === 'recall') && !steps.length) { setMode('home'); setFinished(false); setQueue([]); setNote(m); return; }
    setQueue(steps); setIdx(0); setFinished(false); setMode(m); setNote('');
  }
  const [note, setNote] = useState('');

  function advance(next: Cards) {
    setCards(next);
    if (idx + 1 >= queue.length) {
      setFinished(true);
      const day = dayKey();
      if (meta.credited !== day) { engine.credit('quran', 10); const m = { ...meta, credited: day }; setMeta(m); saveMeta(m); }
      setBloom(b => b + 1);
    } else setIdx(idx + 1);
  }
  function setSurahN(v: number) { const m = { ...meta, surah: v }; setMeta(m); saveMeta(m); }

  const step = queue[idx];
  const ay = step && byN(step.a);
  const body = () => {
    if (err) return <Card className="hz-card"><p>{err}</p></Card>;
    if (!surah) return <Card className="hz-card"><p class="hz-hint">Opening the surah...</p></Card>;
    if (mode === 'order') return <Order ayahs={ayahs} onExit={() => setMode('home')} />;
    if (mode === 'next') return <Next ayahs={ayahs} onExit={() => setMode('home')} />;
    if (mode !== 'home') {
      if (finished) return <Card className="hz-card hz-done"><Mascot mood="celebrate" size={96} say="Alhamdulillah. Come back when the next ayat are due." /><h2>Session complete</h2><p class="hz-hint">{queue.length} ayat reviewed. Memorisation is private to this device.</p><Button onClick={() => { setMode('home'); setFinished(false); }}>Finish</Button></Card>;
      if (!step || !ay) return null;
      return <><p class="hz-progress">{idx + 1} of {queue.length}</p>
        {step.kind === 'new'
          ? <Learn ayah={ay} ayahs={ayahs} onDone={() => advance(rate(cards, n, ay.n, 3))} />
          : <Recall ayah={ay} ayahs={ayahs} basmala={surah.basmala} onRate={r => advance(rate(cards, n, ay.n, r))} />}
        <Button variant="ghost" onClick={() => setMode('home')}>Leave session</Button></>;
    }
    const pct = info.ayahs ? st.learned / info.ayahs : 0;
    return <>
      {surah.basmala && <p class="hz-basmala"><Ar size={26}>{surah.basmala}</Ar></p>}
      <Card className="hz-card">
        <div class="hz-top"><ProgressRosette value={pct} size={96} label={`${st.learned}/${info.ayahs}`} />
          <div><h2>{info.en}</h2><p class="hz-hint">{info.ayahs} ayat · {st.learned} memorised</p></div></div>
        <div class="hz-buckets">
          <div><strong>{st.fresh.length}</strong><b>Sabaq</b><span>New today, continuing where you stopped.</span></div>
          <div><strong>{st.sabqi}</strong><b>Sabqi</b><span>Recent: still settling, under 7 days.</span></div>
          <div><strong>{st.manzil}</strong><b>Manzil</b><span>Established: held for 7 days or more.</span></div>
        </div>
        <p class="hz-hint">{st.due.length} due now (recall below {Math.round(DUE_BELOW * 100)}%).</p>
        {note && <p class="hz-result">{note === 'recall' ? 'Nothing is due yet.' : note === 'learn' ? 'No new ayat left in this surah.' : 'Nothing to do today in this surah.'}</p>}
        <Button onClick={() => start('session')}>Start today's session</Button>
        <div class="hz-modes">
          <Button variant="ghost" onClick={() => start('learn')}>Learn</Button>
          <Button variant="ghost" onClick={() => start('recall')}>Recall</Button>
          <Button variant="ghost" onClick={() => setMode('order')}>Order</Button>
          <Button variant="ghost" onClick={() => setMode('next')}>What comes next</Button>
        </div>
      </Card></>;
  };

  return <Screen title="Memorise" back seed={hash('hifz:' + n)}>
    <div class="hz">
      <Bloom trigger={bloom} />
      <div class="hz-surahs" role="group" aria-label="Choose a surah">
        {list.map(s => <Chip key={s.n} active={s.n === n} onClick={() => { setSurahN(s.n); setMode('home'); setFinished(false); setNote(''); }}>{s.n}. {s.en}</Chip>)}
      </div>
      {body()}
      <div class="hz-note"><Icon name="mihrab" size={18} /><p>This trains recall and order only. Correct recitation (tajweed) must be learned from a qualified teacher.</p></div>
      <div class="hz-pat" aria-hidden="true"><Pattern seed={hash('hifz:' + n)} height={90} opacity={0.5} /></div>
    </div>
  </Screen>;
}
