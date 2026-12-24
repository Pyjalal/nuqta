import { useSurah } from '../../content/useSurah';
import { memo } from '../../memo';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { surahList, audioUrl, type Ayah, type Surah, type SurahInfo } from '../../content/quran';
import { engine } from '../../engine';
import { Screen, Icon, useAfterPaint } from '../../ui';
import { dayKey, readLocal, writeLocal } from './state';
import './quran.css';

type Position = { surah: number; ayah: number };
type Reading = { read: number[]; daily: Record<string, number[]>; credited: string[]; last?: Position };
const empty: Reading = { read: [], daily: {}, credited: [] };

// Folding is for matching only: displayed chapter text stays untouched.
const fold = (value: string) => value
  .normalize('NFKD')
  .replace(/ٱ/g, 'ا')
  .replace(/\p{M}+/gu, '')
  .replace(/[\u0640\u061c]/g, '')
  .replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660))
  .replace(/[\u06f0-\u06f9]/g, d => String(d.charCodeAt(0) - 0x06f0))
  .toLowerCase()
  .trim()
  .replace(/\s+/g, ' ');

let names: string[] | undefined; // Every surah's folded names, made for the first search.

// #/quran?at=4:12 opens the reader at that ayah.
function linked(): [number, number] | null {
  const at = /[?&]at=(\d+):(\d+)/.exec(location.hash), n = Number(at?.[1]), ayah = Number(at?.[2]), surah = surahList().find(s => s.n === n);
  return surah && ayah >= 1 && ayah <= surah.ayahs ? [n, ayah] : null;
}

// Rows away from the view only have an estimated height. Those around the ayah get their real one
// after the first jump and push it along, so aim again until it stays put.
function bringToView(row: HTMLElement | null) {
  if (!row) return;
  row.style.contentVisibility = 'visible';
  let frames = 0, still = 0, top = NaN;
  const aim = () => {
    if (!row.isConnected) return;
    still = Math.abs(row.getBoundingClientRect().top - top) < 1 ? still + 1 : 0;
    if (!still) row.scrollIntoView({ block: row.offsetHeight > innerHeight * .7 ? 'start' : 'center' });
    top = row.getBoundingClientRect().top;
    if (still < 3 && ++frames < 20) requestAnimationFrame(aim);
  };
  aim();
}

type Actions = { current: { open: (surah: number) => void; markRead: (g: number, ayah: number) => void; play: (index: number) => void; bookmark: (ayah: number) => void } };

const SurahRow = memo(function SurahRow({ s, act }: { s: SurahInfo; act: Actions }) {
  return <button class="nq-surah-row" onClick={() => act.current.open(s.n)}><span class="nq-star">{s.n}</span><span class="nq-surah-name"><strong>{s.tr}</strong><small>{s.en} · {s.place} · {s.ayahs} ayat</small></span><span class="nq-surah-ar" dir="rtl" lang="ar">{s.ar}</span></button>;
});
function SurahList({ surahs, act }: { surahs: SurahInfo[]; act: Actions }) {
  const painted = useAfterPaint();
  return <div class="nq-surah-list">{(painted ? surahs : surahs.slice(0, 16)).map(s => <SurahRow key={s.n} s={s} act={act} />)}</div>;
}

type AyahProps = { a: Ayah; index: number; surah: number; basmala?: string; translation: boolean; playing: boolean; saved: boolean; read: boolean; today: boolean; act: Actions };
const AyahRow = memo(function AyahRow({ a, index, surah, basmala, translation, playing, saved, read, today, act }: AyahProps) {
  return <article class={`nq-ayah ${playing ? 'is-playing' : ''}`} id={`ayah-${a.n}`}>
    {basmala && <p class="nq-basmala" dir="rtl" lang="ar">{basmala}</p>}
    <p class="nq-arabic" dir="rtl" lang="ar">{a.ar} <span class="nq-ayah-medallion" aria-label={`Ayah ${a.n}`}>{a.n.toLocaleString('ar')}</span></p>
    {translation && <p class="nq-translation" lang="en">{a.en}</p>}
    <div class="nq-ayah-line"><span>{surah}:{a.n}</span>
      <button class={`nq-mark-read ${read ? 'is-read' : ''}`} onClick={() => act.current.markRead(a.g, a.n)}><Icon name="check" size={16} />{today ? 'Read today' : 'Mark as read'}</button>
      <button aria-label={`${playing ? 'Pause' : 'Play'} ayah ${a.n}`} aria-pressed={playing} onClick={() => act.current.play(index)}><Icon name={playing ? 'pause' : 'play'} size={18} /></button>
      <button aria-label={`${saved ? 'Remove bookmark for' : 'Bookmark'} ayah ${a.n}`} aria-pressed={saved} onClick={() => act.current.bookmark(a.n)}><Icon name="star8" size={20} /></button></div>
  </article>;
});
/** The ayat of one surah. Those up to the opened ayah come first, the rest right after the first paint. */
function Ayat({ surah, upTo, translation, font, playing, bookmarks, reading, act }: { surah: Surah; upTo: number; translation: boolean; font: number; playing: number | null; bookmarks: Position[]; reading: Reading; act: Actions }) {
  const painted = useAfterPaint();
  const read = useMemo(() => new Set(reading.read), [reading]), today = new Set(reading.daily[dayKey()]);
  const saved = new Set(bookmarks.filter(b => b.surah === surah.n).map(b => b.ayah));
  return <div class="nq-ayat" style={{ '--ayah-size': `${font}px` }}>{(painted ? surah.ayahs : surah.ayahs.slice(0, upTo + 6)).map((a, index) =>
    <AyahRow key={a.g} a={a} index={index} surah={surah.n} basmala={a.n === 1 ? surah.basmala : undefined} translation={translation} playing={playing === index} saved={saved.has(a.n)} read={read.has(a.g)} today={today.has(a.g)} act={act} />)}</div>;
}

export default function Quran() {
  const list = useMemo(surahList, []);
  const [start] = useState(linked);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<number | null>(start?.[0] ?? null);
  const {surah,loading,error}=useSurah(selected,'This surah could not be loaded. Connect once to download it, then return to read offline. Al-Fatihah and surahs 78–114 are bundled.');
  const [reading, setReading] = useState(() => readLocal<Reading>('quran:reading', empty));
  const [bookmarks, setBookmarks] = useState<Position[]>(() => readLocal('quran:bookmarks', []));
  const [translation, setTranslation] = useState(() => readLocal('quran:translation', true));
  const [font, setFont] = useState(() => readLocal('quran:font', 34));
  const [continuous, setContinuous] = useState(false);
  const [playing, setPlaying] = useState<number | null>(null);
  const [notice, setNotice] = useState('');
  const audio = useRef<HTMLAudioElement>(null);
  const target = useRef<number | null>(start?.[1] ?? null);
  const meta = list.find(s => s.n === selected);
  const total = list.reduce((sum, s) => sum + s.ayahs, 0);
  useEffect(() => {
    setPlaying(null);
    return () => audio.current?.pause();
  }, [selected]);
  useEffect(() => {
    if (surah && target.current !== null) {
      if (target.current === 1) window.scrollTo(0, 0);
      else bringToView(document.getElementById(`ayah-${target.current}`));
      target.current = null;
    }
  }, [surah]);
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
  const act = useRef({ open, markRead, play, bookmark });
  act.current = { open, markRead, play, bookmark };
  const filtered = useMemo(() => {
    const needle = fold(query);
    if (!needle) return list;
    if (/^\d+$/.test(needle)) return list.filter(s => s.n === Number(needle));
    names ??= list.map(s => fold(`${s.n} ${s.en} ${s.tr} ${s.ar} ${s.place}`));
    return list.filter((_, i) => names![i].includes(needle));
  }, [list, query]);
  const place = list.find(s => s.n === reading.last?.surah) || list[0];
  return <Screen title={selected === null ? 'The Qur’an' : meta?.tr || 'The Qur’an'} seed={3100 + (selected || 0) + reading.read.length}>
    <div class="nq-quran">
      <audio ref={audio} onEnded={ended} onError={() => { setPlaying(null); setNotice('Recitation audio could not be loaded. Reading is still available.'); }} />
      {selected === null ? <>
        {place && <section class="nq-place">
          <div><p>{reading.last ? 'Continue reading' : 'Begin reading'}</p><h2>{place.tr}, ayah {reading.last?.ayah || 1}</h2><button class="button button-gold" onClick={() => open(place.n, reading.last?.ayah || 1)}><Icon name="book" size={20} />Open the surah</button></div>
          <span class="nq-place-ar" dir="rtl" lang="ar" aria-hidden="true">{place.ar}</span>
          <div class="nq-place-meter" style={{ '--read': `${total ? reading.read.length / total * 100 : 0}%` }}><i /><span>{reading.read.length.toLocaleString()} of {total.toLocaleString()} ayat read</span><span>{reading.daily[dayKey()]?.length || 0} today</span></div>
        </section>}
        {bookmarks.length > 0 && <details class="nq-bookmarks"><summary>Saved places <span>{bookmarks.length}</span></summary><div>{bookmarks.map(b => <button class="chip" key={`${b.surah}:${b.ayah}`} onClick={() => open(b.surah, b.ayah)}>{list.find(s => s.n === b.surah)?.tr} · {b.ayah}</button>)}</div></details>}
        <label class="nq-search"><Icon name="search" /><input type="search" placeholder="Find a surah by name or number" value={query} onInput={e => setQuery(e.currentTarget.value)} aria-label="Search surahs" /></label>
        <div class="nq-list-heading"><h2>Surahs</h2><span role="status" aria-live="polite" aria-atomic="true">{filtered.length} {filtered.length === 1 ? 'surah' : 'surahs'}</span></div>
        <SurahList surahs={filtered} act={act} />
        {filtered.length === 0 && <p class="nq-empty">No matching surah. Try its number, English name or Arabic name.</p>}
        <p class="nq-source">Uthmani text: Tanzil via AlQuran Cloud. Translation: Mohammed Marmaduke Pickthall. Recitation: Mishary Rashid Alafasy.</p>
      </> : <div class="nq-reader">
        <button class="nq-back" onClick={() => { audio.current?.pause(); setSelected(null); setPlaying(null); }}><Icon name="back" /> All surahs</button>
    
        <header class="nq-surah-title card framed"><h2 dir="rtl" lang="ar">{meta?.ar}</h2><p>{meta?.en} · {meta?.place} · {meta?.ayahs} ayat</p></header>
        <div class="nq-reader-tools">
          <label><input type="checkbox" checked={translation} onChange={e => { setTranslation(e.currentTarget.checked); writeLocal('quran:translation', e.currentTarget.checked); }} /> Pickthall translation</label>
          <label><input type="checkbox" checked={continuous} onChange={e => setContinuous(e.currentTarget.checked)} /> Play on to the next ayah</label>
          <label class="nq-font-control">Arabic size <input type="range" min="26" max="56" step="2" value={font} onInput={e => { const n = Number(e.currentTarget.value); setFont(n); writeLocal('quran:font', n); }} /></label>
        </div>
        {loading && <p role="status" class="nq-empty">Opening the surah…</p>}
        {error && <div role="alert" class="card"><p>{error}</p><button class="button button-ghost" onClick={() => { const n = selected; setSelected(null); setTimeout(() => setSelected(n), 0); }}>Try again</button></div>}
        {surah && <Ayat key={surah.n} surah={surah} upTo={target.current ?? 1} translation={translation} font={font} playing={playing} bookmarks={bookmarks} reading={reading} act={act} />}
        {surah && selected < 114 && <button class="button button-primary" onClick={() => open(selected + 1)}>Next: {list.find(s => s.n === selected + 1)?.tr} <Icon name="arrow" size={18} /></button>}
        <p class="nq-source">Text is displayed as provided by the source. Your place is saved when you play or mark an ayah as read.</p>
      </div>}
      {notice && <div role="status" class="nq-quran-notice"><span>{notice}</span><button aria-label="Dismiss message" onClick={() => setNotice('')}>Dismiss</button></div>}
    </div>
  </Screen>;
}
