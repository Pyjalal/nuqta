import { useSurah } from '../../content/useSurah';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { surahList, audioUrl } from '../../content/quran';
import { engine } from '../../engine';
import { Screen, Icon } from '../../ui';
import { dayKey, readLocal, writeLocal } from "./state";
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

// #/quran?at=4:12 opens the reader at that ayah.
function linked(): [number, number] | null {
  const at = /[?&]at=(\d+):(\d+)/.exec(location.hash), n = Number(at?.[1]), ayah = Number(at?.[2]), surah = surahList().find(s => s.n === n);
  return surah && ayah >= 1 && ayah <= surah.ayahs ? [n, ayah] : null;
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
      else { const el = document.getElementById(`ayah-${target.current}`); el?.scrollIntoView({ block: el.offsetHeight > innerHeight * .7 ? 'start' : 'center' }); }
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
  const indexed = useMemo(() => list.map(s => fold(`${s.n} ${s.en} ${s.tr} ${s.ar} ${s.place}`)), [list]);
  const filtered = useMemo(() => {
    const needle = fold(query);
    if (/^\d+$/.test(needle)) return list.filter(s => s.n === Number(needle));
    return list.filter((_, i) => indexed[i].includes(needle));
  }, [list, indexed, query]);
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
        <div class="nq-surah-list">{filtered.map(s => <button class="nq-surah-row" key={s.n} onClick={() => open(s.n)}><span class="nq-star">{s.n}</span><span class="nq-surah-name"><strong>{s.tr}</strong><small>{s.en} · {s.place} · {s.ayahs} ayat</small></span><span class="nq-surah-ar" dir="rtl" lang="ar">{s.ar}</span></button>)}</div>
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
        <div class="nq-ayat">{surah?.ayahs.map((a, index) => {
          const saved = bookmarks.some(b => b.surah === selected && b.ayah === a.n);
          const read = reading.read.includes(a.g);
          return <article class={`nq-ayah ${playing === index ? 'is-playing' : ''}`} id={`ayah-${a.n}`} key={a.g}>
            {a.n === 1 && surah?.basmala && <p class="nq-basmala" dir="rtl" lang="ar" style={{ textAlign: 'center', fontSize: `${font}px`, margin: '0 0 .5em' }}>{surah.basmala}</p>}
            <p class="nq-arabic" dir="rtl" lang="ar" style={{ fontSize: `${font}px` }}>{a.ar} <span class="nq-ayah-medallion" aria-label={`Ayah ${a.n}`}>{a.n.toLocaleString('ar')}</span></p>
            {translation && <p class="nq-translation" lang="en">{a.en}</p>}
            <div class="nq-ayah-line"><span>{selected}:{a.n}</span>
              <button class={`nq-mark-read ${read ? 'is-read' : ''}`} onClick={() => markRead(a.g, a.n)}><Icon name="check" size={16} />{reading.daily[dayKey()]?.includes(a.g) ? 'Read today' : 'Mark as read'}</button>
              <button aria-label={playing === index ? `Pause ayah ${a.n}` : `Play ayah ${a.n}`} aria-pressed={playing === index} onClick={() => play(index)}><Icon name={playing === index ? 'pause' : 'play'} size={18} /></button>
              <button aria-label={`${saved ? 'Remove bookmark for' : 'Bookmark'} ayah ${a.n}`} aria-pressed={saved} onClick={() => bookmark(a.n)}><Icon name="star8" size={20} /></button></div>
          </article>;
        })}</div>
        {surah && selected < 114 && <button class="button button-primary" onClick={() => open(selected + 1)}>Next: {list.find(s => s.n === selected + 1)?.tr} <Icon name="arrow" size={18} /></button>}
        <p class="nq-source">Text is displayed as provided by the source. Your place is saved when you play or mark an ayah as read.</p>
      </div>}
      {notice && <div role="status" class="nq-quran-notice"><span>{notice}</span><button aria-label="Dismiss message" onClick={() => setNotice('')}>Dismiss</button></div>}
    </div>
  </Screen>;
}
