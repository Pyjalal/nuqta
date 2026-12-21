import { useEffect, useRef, useState } from 'preact/hooks';
import { surahList, loadSurah, audioUrl } from '../../content/quran';
import { engine } from '../../engine';
import { Screen, ProgressRosette, Icon } from '../../ui';
import { dayKey, readLocal, writeLocal } from './state';
import './quran.css';

type Surah = Awaited<ReturnType<typeof loadSurah>>;
type Position = { surah: number; ayah: number };
type Reading = { read: number[]; daily: Record<string, number[]>; credited: string[]; last?: Position };
const empty: Reading = { read: [], daily: {}, credited: [] };

export default function Quran() {
  const list = surahList();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [surah, setSurah] = useState<Surah | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reading, setReading] = useState(() => readLocal<Reading>('quran:reading', empty));
  const [bookmarks, setBookmarks] = useState<Position[]>(() => readLocal('quran:bookmarks', []));
  const [translation, setTranslation] = useState(() => readLocal('quran:translation', true));
  const [font, setFont] = useState(() => readLocal('quran:font', 34));
  const [continuous, setContinuous] = useState(false);
  const [playing, setPlaying] = useState<number | null>(null);
  const [notice, setNotice] = useState('');
  const audio = useRef<HTMLAudioElement>(null);
  const target = useRef<number | null>(null);
  const meta = list.find(s => s.n === selected);
  const total = list.reduce((sum, s) => sum + s.ayahs, 0);
  useEffect(() => {
    if (selected === null) return;
    let active = true;
    setLoading(true); setError(''); setSurah(null); setPlaying(null);
    loadSurah(selected).then(data => {
      if (active) { setSurah(data); setLoading(false); }
    }).catch(() => {
      if (active) { setLoading(false); setError('This surah could not be loaded. Connect once to download it, then return to read offline. Al-Fatihah and surahs 78–114 are bundled.'); }
    });
    return () => { active = false; audio.current?.pause(); };
  }, [selected]);
  useEffect(() => {
    if (surah && target.current !== null) {
      document.getElementById(`ayah-${target.current}`)?.scrollIntoView({ block: 'center' });
      target.current = null;
    }
  }, [surah]);
  useEffect(() => () => { audio.current?.pause(); }, []);
  function open(n: number, ayah = 1) { target.current = ayah; setSelected(n); }
  function remember(ayah: number) {
    if (selected === null) return;
    setReading(previous => {
      const next = { ...previous, last: { surah: selected, ayah } };
      writeLocal('quran:reading', next); return next;
    });
  }
  function markRead(g: number, ayah: number) {
    if (selected === null) return;
    const today = dayKey();
    const daily = [...new Set([...(reading.daily[today] || []), g])];
    const shouldCredit = daily.length >= 10 && !reading.credited.includes(today);
    const next: Reading = {
      read: [...new Set([...reading.read, g])], daily: { ...reading.daily, [today]: daily },
      credited: shouldCredit ? [...reading.credited, today] : reading.credited,
      last: { surah: selected, ayah: Math.min(ayah + 1, surah?.ayahs.length || ayah) },
    };
    writeLocal('quran:reading', next); setReading(next);
    if (shouldCredit) { engine.credit('quran', 10); setNotice('Ten ayat read today. Your private reading practice has been recorded.'); }
  }
  function bookmark(ayah: number) {
    if (selected === null) return;
    const exists = bookmarks.some(b => b.surah === selected && b.ayah === ayah);
    const next = exists ? bookmarks.filter(b => !(b.surah === selected && b.ayah === ayah)) : [...bookmarks, { surah: selected, ayah }];
    setBookmarks(next); writeLocal('quran:bookmarks', next);
  }
  function play(index: number) {
    const player = audio.current;
    if (!player || !surah) return;
    if (playing === index && !player.paused) { player.pause(); setPlaying(null); return; }
    player.src = audioUrl(surah.ayahs[index].g); setPlaying(index);
    remember(surah.ayahs[index].n);
    void player.play().catch(() => { setPlaying(null); setNotice('Audio is unavailable. Check your connection and tap play to try again.'); });
  }
  function ended() {
    if (continuous && playing !== null && surah && playing + 1 < surah.ayahs.length) {
      const next = playing + 1; setPlaying(null); play(next);
      document.getElementById(`ayah-${surah.ayahs[next].n}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    } else setPlaying(null);
  }
  const filtered = list.filter(s => `${s.n} ${s.en} ${s.tr} ${s.ar} ${s.place}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  return <Screen title={selected === null ? 'The Qur’an' : meta?.tr || 'The Qur’an'} seed={3100 + (selected || 0) + reading.read.length}>
    <div class="nq-quran">
      <audio ref={audio} onEnded={ended} onError={() => { setPlaying(null); setNotice('Recitation audio could not be loaded. Reading is still available.'); }} />
      {selected === null ? <>
        <section class="nq-reading-hero nq-frame">
          <div><span class="nq-eyebrow">A little, with constancy</span><h2>Return to the words<br />that guide your day.</h2><p>Your reading, bookmarks and progress stay private on this device.</p></div>
          <ProgressRosette value={total ? reading.read.length / total : 0} size={110} label="Khatm progress" />
          <div class="nq-hero-foot"><span>{reading.read.length.toLocaleString()} / {total.toLocaleString()} ayat read</span><span>{reading.daily[dayKey()]?.length || 0} today</span></div>
        </section>
        {!reading.last && list.length>0 && <button class="nq-resume" onClick={()=>open(1,1)}><Icon name="book"/><span><small>BEGIN READING</small><strong>{list[0].tr} · Ayah 1</strong></span><span aria-hidden="true">→</span></button>}
        {reading.last && <button class="nq-resume" onClick={() => open(reading.last!.surah, reading.last!.ayah)}><Icon name="book" /><span><small>CONTINUE READING</small><strong>{list.find(s => s.n === reading.last!.surah)?.tr} · Ayah {reading.last.ayah}</strong></span><span aria-hidden="true">→</span></button>}
        {bookmarks.length > 0 && <details class="nq-bookmarks"><summary>Saved places <span>{bookmarks.length}</span></summary><div>{bookmarks.map(b => <button key={`${b.surah}:${b.ayah}`} onClick={() => open(b.surah, b.ayah)}>{list.find(s => s.n === b.surah)?.tr} · {b.ayah}</button>)}</div></details>}
        <label class="nq-search"><Icon name="search" /><input type="search" placeholder="Find a surah by name or number" value={query} onInput={e => setQuery(e.currentTarget.value)} aria-label="Search surahs" /></label>
        <div class="nq-list-heading"><span>THE SURAHS</span><span>{filtered.length} chapters</span></div>
        <div class="nq-surah-list">{filtered.map(s => <button class="nq-surah-row" key={s.n} onClick={() => open(s.n)}><span class="nq-khatam-number"><span>{s.n}</span></span><span class="nq-surah-name"><strong>{s.tr}</strong><small>{s.en} · {s.place} · {s.ayahs} ayat</small></span><span class="nq-surah-ar" dir="rtl" lang="ar">{s.ar}</span></button>)}</div>
        {filtered.length === 0 && <p class="nq-empty">No matching surah. Try its number, English name or Arabic name.</p>}
        <p class="nq-source">Uthmani text: Tanzil via AlQuran Cloud. Translation: Mohammed Marmaduke Pickthall. Recitation: Mishary Rashid Alafasy.</p>
      </> : <>
        <button class="nq-back" onClick={() => { audio.current?.pause(); setSelected(null); setPlaying(null); }}><Icon name="back" /> All surahs</button>
    
        <header class="nq-surah-title nq-frame"><span class="nq-eyebrow">SURAH {meta?.n} · {meta?.place} · {meta?.ayahs} AYAT</span><h2 dir="rtl" lang="ar">{meta?.ar}</h2><p>{meta?.en}</p></header>
        <div class="nq-reader-tools">
          <label><input type="checkbox" checked={translation} onChange={e => { setTranslation(e.currentTarget.checked); writeLocal('quran:translation', e.currentTarget.checked); }} /> Pickthall translation</label>
          <label><input type="checkbox" checked={continuous} onChange={e => setContinuous(e.currentTarget.checked)} /> Continuous audio</label>
          <label class="nq-font-control">Arabic size <input type="range" min="26" max="56" step="2" value={font} onInput={e => { const n = Number(e.currentTarget.value); setFont(n); writeLocal('quran:font', n); }} /><output>{font}</output></label>
        </div>
        {loading && <p role="status" class="nq-empty">Opening the surah…</p>}
        {error && <div role="alert" class="nq-frame nq-message"><p>{error}</p><button onClick={() => { const n = selected; setSelected(null); setTimeout(() => setSelected(n), 0); }}>Try again</button></div>}
        <div class="nq-ayat">{surah?.ayahs.map((a, index) => {
          const saved = bookmarks.some(b => b.surah === selected && b.ayah === a.n);
          const read = reading.read.includes(a.g);
          return <article class={`nq-ayah ${playing === index ? 'is-playing' : ''}`} id={`ayah-${a.n}`} key={a.g}>
            {a.n === 1 && surah?.basmala && <p class="nq-basmala" dir="rtl" lang="ar" style={{ textAlign: 'center', fontSize: `${font}px`, margin: '0 0 .5em' }}>{surah.basmala}</p>}
            <div class="nq-ayah-line"><span>{selected}:{a.n}</span><div><button aria-label={playing === index ? `Pause ayah ${a.n}` : `Play ayah ${a.n}`} onClick={() => play(index)}><Icon name={playing === index ? 'pause' : 'play'} /></button><button aria-label={`${saved ? 'Remove bookmark for' : 'Bookmark'} ayah ${a.n}`} aria-pressed={saved} onClick={() => bookmark(a.n)}><Icon name="star8" />{saved && <span class="nq-saved-dot" />}</button></div></div>
            <p class="nq-arabic" dir="rtl" lang="ar" style={{ fontSize: `${font}px` }}>{a.ar} <span class="nq-ayah-medallion" aria-label={`Ayah ${a.n}`}><span>{a.n.toLocaleString('ar')}</span></span></p>
            {translation && <p class="nq-translation" lang="en">{a.en}</p>}
            <button class={`nq-mark-read ${read ? 'is-read' : ''}`} onClick={() => markRead(a.g, a.n)}><Icon name="check" size={16} />{reading.daily[dayKey()]?.includes(a.g) ? 'Read today' : 'Mark as read'}</button>
          </article>;
        })}</div>
        {surah && selected < 114 && <button class="nq-primary" onClick={() => open(selected + 1)}>Next surah · {list.find(s => s.n === selected + 1)?.tr} <span aria-hidden="true">→</span></button>}
        <p class="nq-source">Text is displayed as provided by the source. Your place is saved when you play or mark an ayah as read.</p>
      </>}
      {notice && <div role="status" class="nq-notice"><p>{notice}</p><button aria-label="Dismiss message" onClick={() => setNotice('')}>Dismiss</button></div>}
    </div>
  </Screen>;
}
