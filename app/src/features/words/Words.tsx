import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Screen, Icon, cx } from '../../ui';
import { engine } from '../../engine';
import { surahList } from '../../content/quran';
import { useSurah } from '../../content/useSurah';
import { isWord, skeleton } from './match';
import { count, learnedSet, loadCourse, loadCoverage, pct, type Course, type Coverage, type Entry, type Place } from './data';
import { Rosette } from './Rosette';
import { RootVine } from './RootVine';
import { Sunburst } from './Sunburst';
import './words.css';

type Tab = 'sets' | 'roots' | 'follow';
const tabs: { id: Tab; label: string }[] = [{ id: 'sets', label: 'Word sets' }, { id: 'roots', label: 'Roots' }, { id: 'follow', label: 'What you can follow' }];
const names = surahList();
/** The word that stands in the middle of each set's rosette. */
const FACE = 'p-ealaaa-p p-iil2aa-resexp p-iidhaa-t w-man-relcond r-3ms-free w-haadhaa-dem-ms n-all2ah n-kariym-s n-kitaab-s n-rasuwl-s n-muwsaaa-s n-hudana-s v-haamana-perf-3ms v-zzalama-perf-3mp v-qaala-perf-3ms v-kaana-perf-3ms n-eamal-s n-eilom-s n-nuwr-s t-yawom-s n-nafos-s n-jan2at-s n-aajor-s n-qawom-s n-bayot-s n-qalob-p n-hhamod-s n-salaam-s n-aamor-s n-xayor-s'.split(' ');
const lesson = (s: number) => `#/lesson/quranwords/u${s + 1}`;

/** An ayah, word by word. The text is never changed, only wrapped, and the spaces between words stay as they are. */
function Ayah({ text, mark }: { text: string; mark: (word: number) => string }) {
  let w = 0;
  return <p class="words-ayah arabic" dir="rtl" lang="ar">{text.split(/(\s+)/).map((t, k) => {
    if (!isWord(t)) return t;
    const kind = mark(++w);
    return kind ? <mark key={k} class={kind}>{t}</mark> : t;
  })}</p>;
}

function Example({ place: [s, a, word] }: { place: Place }) {
  const { surah, error } = useSurah(s, 'This surah is not saved on this device yet. Connect once to read it.');
  const ayah = surah?.ayahs.find(x => x.n === a);
  return (
    <figure class="words-example">
      {ayah ? <><Ayah text={ayah.ar} mark={w => (w === word ? 'this' : '')} /><p class="words-translation">{ayah.en}</p></>
        : <p class="words-translation" role={error ? 'alert' : 'status'}>{error || 'Opening the ayah...'}</p>}
      <figcaption><a href={`#/quran/${s}?ayah=${a}`}>{names[s - 1].en} {s}:{a}</a></figcaption>
    </figure>
  );
}

function WordRow({ e, learned, open, toggle, family }: { e: Entry; learned: boolean; open: boolean; toggle: () => void; family?: () => void }) {
  return (
    <li class={cx('words-row', open && 'open')}>
      <button class="words-row-head" aria-expanded={open} onClick={toggle}>
        <span class="words-ar arabic" dir="rtl" lang="ar">{e.ar}</span>
        <span class="words-meaning"><strong>{e.g}</strong><small>{e.kind}. {count(e.n)} times.{learned && ' Learned.'}</small></span>
      </button>
      {open && <div class="words-more">
        {e.note && <p class="words-note">{e.note}</p>}
        {e.ex.map(x => <Example key={x.join(':')} place={x} />)}
        {e.forms.length > 0 && <div class="words-forms"><span>Also seen as</span><p class="arabic" dir="rtl" lang="ar">{e.forms.map(f => <span key={f}>{f}</span>)}</p></div>}
        {e.root && (family ? <button class="words-link" onClick={family}>Root <span class="arabic" lang="ar" dir="rtl">{e.root}</span> and its family</button>
          : <p class="words-note">Root <span class="arabic" lang="ar" dir="rtl">{e.root}</span></p>)}
      </div>}
    </li>
  );
}

function SetView({ course, learned, s, first, go, back, family, families }: { course: Course; learned: Set<number>; s: number; first: number; go: (s: number) => void; back: () => void; family: (root: string) => void; families: Set<string> }) {
  const set = course.sets[s], [word, setWord] = useState(first), have = set.entries.filter(e => learned.has(e.i)).length;
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => { head.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { if (first !== set.entries[0].i) document.querySelector('.words-row.open')?.scrollIntoView({ block: 'center' }); }, []);
  return (
    <section class="words-detail">
      <header class="words-night words-head">
        <button class="words-back" onClick={back}><Icon name="back" size={18} />All 30 sets</button>
        <div>
          <p class="words-kicker">Set {s + 1}</p>
          <h2 ref={head} tabIndex={-1}>{set.t}</h2>
          <p>{set.d} These ten fill {pct(set.n, course.total)}% of the Qur'an's words.</p>
          <a class="button button-gold" href={lesson(s)}>{have === 10 ? 'Review these ten' : 'Practise these ten'}</a>
        </div>
        <Rosette done={set.entries.map(e => learned.has(e.i))} word={course.entries.find(e => e.id === FACE[s])!.ar} />
      </header>
      <ul class="words-list">
        {set.entries.map(e => <WordRow key={e.i} e={e} learned={learned.has(e.i)} open={word === e.i} toggle={() => setWord(word === e.i ? -1 : e.i)} family={families.has(e.root) ? () => family(e.root) : undefined} />)}
      </ul>
      <nav class="words-pager" aria-label="Other sets">
        {s > 0 && <button class="button button-ghost" onClick={() => go(s - 1)}>Set {s}: {course.sets[s - 1].t}</button>}
        {s < 29 && <button class="button button-ghost" onClick={() => go(s + 1)}>Set {s + 2}: {course.sets[s + 1].t}</button>}
      </nav>
    </section>
  );
}

function SetMap({ course, learned, next, open }: { course: Course; learned: Set<number>; next: number; open: (s: number, word?: number) => void }) {
  const set = course.sets[next], word = set.entries.find(e => !learned.has(e.i)) ?? set.entries[0];
  return <>
    <section class="words-night words-next">
      <svg class="words-halo" viewBox="-100 -100 200 200" aria-hidden="true">
        {[0, 22.5, 45, 67.5].map(d => <rect key={d} x="-66" y="-66" width="132" height="132" transform={`rotate(${d})`} />)}
        <circle r="60" />
      </svg>
      <div class="words-now" style={{ '--fit': Math.min(1, 5 / skeleton(word.ar).length) }}>
        <span class="arabic" dir="rtl" lang="ar">{word.ar}</span>
        <strong>{word.g}</strong>
      </div>
      <div class="words-start">
        <p class="words-kicker">{learned.size === 300 ? 'All 300 learned' : `Next, set ${next + 1}`}</p>
        <h2>{set.t}</h2>
        <p>300 words make up {pct(course.covered, course.total, 0)}% of the running words of the Qur'an. These ten alone make up {pct(set.n, course.total)}%.</p>
        <a class="button button-gold" href={lesson(next)}>{learned.size === 300 ? 'Review' : set.entries.some(e => learned.has(e.i)) ? 'Carry on' : 'Start these ten'}</a>
        <ul aria-label="The other words of this set">
          {set.entries.filter(e => e !== word).map(e => <li key={e.i}><button onClick={() => open(next, e.i)} aria-label={`${e.g}. Open this word`}><span class="arabic" dir="rtl" lang="ar">{e.ar}</span></button></li>)}
        </ul>
      </div>
    </section>
    <section class="words-night words-map" aria-label="Map of the 30 sets">
      {course.parts.map((title, p) => <section key={p}>
        <h3>{title}</h3>
        <ol>
          {course.sets.map((x, s) => x.part === p && <li key={s}>
            <button class={cx(s === next && 'next')} onClick={() => open(s)} aria-label={`Set ${s + 1}, ${x.t}. ${x.entries.filter(e => learned.has(e.i)).length} of 10 learned${s === next ? '. Next' : ''}`}>
              <Rosette done={x.entries.map(e => learned.has(e.i))} word={course.entries.find(e => e.id === FACE[s])!.ar} />
              <span>{x.t}</span>
            </button>
          </li>)}
        </ol>
      </section>)}
      <p>Each rosette is a set. Each petal is one word, and it turns gold when you know the word well.</p>
    </section>
  </>;
}

const letters = (root: string) => root.replace(/ /g, '');
const familiesOf = (course: Course) => {
  const m = new Map<string, Entry[]>(), sum = (l: Entry[]) => l.reduce((a, e) => a + e.n, 0);
  course.entries.forEach(e => { if (e.root) (m.get(e.root) ?? m.set(e.root, []).get(e.root)!).push(e); });
  return [...m].filter(([, l]) => l.length >= 2).sort((a, b) => sum(b[1]) - sum(a[1]));
};

function Roots({ families, learned, pick, setPick, open }: { families: [string, Entry[]][]; learned: Set<number>; pick: string; setPick: (r: string) => void; open: (e: Entry) => void }) {
  const [root, forms] = families.find(([r]) => r === pick) ?? families.find(([, l]) => l.length > 3 && l.length < 7) ?? families[0];
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = strip.current, on = el?.querySelector<HTMLElement>('[aria-pressed=true]'); if (el && on) el.scrollLeft += on.getBoundingClientRect().left - el.getBoundingClientRect().left - el.clientWidth / 2 + on.offsetWidth / 2; }, [root]);
  return (
    <section class="words-roots">
      <div class="words-pick">
        <h2>Words that grow from one root</h2>
        <p>Most Arabic words grow from three letters. Know the root, and its other words feel familiar.</p>
        <div class="words-chips" ref={strip} role="group" aria-label="Roots">
          {families.map(([r, l]) => <button key={r} aria-pressed={r === root} onClick={() => setPick(r)} aria-label={`Root ${r}, ${l.length} words`}><span class="arabic" dir="rtl" lang="ar">{letters(r)}</span><small>{l.length}</small></button>)}
        </div>
      </div>
      <div class="words-night words-scroll">
        <RootVine root={root} forms={forms} learned={learned} open={open} />
        <p>{forms.length} words of this course, {count(forms.reduce((a, e) => a + e.n, 0))} places in the Qur'an. A root can have more words than these.</p>
      </div>
    </section>
  );
}

function Reader({ n, course, cover, learned }: { n: number; course: Course; cover: Coverage; learned: Set<number> }) {
  const { surah, error } = useSurah(n, 'This surah could not be opened. Try again when you are online.'), cards = cover.read[n];
  const [more, setMore] = useState(false);
  if (!surah) return <p class="words-translation" role={error ? 'alert' : 'status'}>{error || 'Opening the surah...'}</p>;
  const shown = more ? surah.ayahs : surah.ayahs.slice(0, 7);
  return (
    <div class="words-reader">
      <p class="words-key"><mark class="known">You know this word</mark><mark class="course">In this course</mark></p>
      {shown.map(a => <div key={a.n}>
        <Ayah text={a.ar} mark={w => { const c = cards[a.n - 1]?.[w - 1]; return !c ? '' : learned.has(c - 1) ? 'known' : 'course'; }} />
        <p class="words-translation"><small>{a.n}</small> {a.en}</p>
      </div>)}
      {surah.ayahs.length > shown.length && <button class="button button-ghost" onClick={() => setMore(true)}>Show all {surah.ayahs.length} ayahs</button>}
    </div>
  );
}

function Follow({ course, learned, next }: { course: Course; learned: Set<number>; next: number }) {
  const [cover, setCover] = useState<Coverage>(), [err, setErr] = useState(''), [n, setN] = useState(1);
  useEffect(() => { loadCoverage().then(setCover, e => setErr(e.message)); }, []);
  const [have, all] = useMemo(() => {
    const mine = new Array(114).fill(0), whole = new Array(114).fill(0);
    if (cover) cover.counts.forEach((row, i) => row.forEach((c, k) => { whole[k] += c; if (learned.has(i)) mine[k] += c; }));
    return [mine, whole];
  }, [cover, [...learned].join()]);
  if (err) return <p role="alert" class="words-note">{err}</p>;
  if (!cover) return <p class="words-note" role="status">Counting the words...</p>;
  const mine = have.reduce((a, b) => a + b, 0), set = course.sets[next], gain = set.entries.reduce((a, e) => a + (learned.has(e.i) ? 0 : e.n), 0), k = n - 1, total = cover.totals[k];
  const bar = (i: number) => <span class="words-bar" aria-hidden="true"><i class="could" style={{ width: `${all[i] / cover.totals[i] * 100}%` }} /><i style={{ width: `${have[i] / cover.totals[i] * 100}%` }} /></span>;
  return (
    <section class="words-follow">
      <div class="words-night words-sky">
        <div class="words-sun">
          <Sunburst cover={cover} have={have} all={all} picked={k} pick={i => setN(i + 1)} label={`You know ${pct(mine, course.total)} percent of the running words of the Qur'an. All 300 words would reach ${pct(course.covered, course.total)} percent.`} />
          <p aria-hidden="true"><strong>{pct(mine, course.total, mine && mine / course.total < .1 ? 1 : 0)}<small>%</small></strong><span>words you know</span></p>
        </div>
        <div class="words-sky-say">
          <h2>{learned.size === 0 ? 'The sun is waiting' : `${learned.size} word${learned.size === 1 ? '' : 's'} opened this much`}</h2>
          <p>Each ray is a surah. Bright gold is the share whose words you know. Soft gold is what all 300 words would reach, {pct(course.covered, course.total, 0)}% of the Qur'an.</p>
          {gain > 0 && <><p><b>{set.t}</b>, your next set, adds {pct(gain, course.total)}%.</p><a class="button button-gold" href={lesson(next)}>Learn the next ten</a></>}
        </div>
      </div>
      <div class="words-surah">
        <div class="words-choose">
          <button class="icon-button" aria-label="Previous surah" disabled={n === 1} onClick={() => setN(n - 1)}><Icon name="back" /></button>
          <label><span>Surah</span><select value={n} onChange={e => setN(+e.currentTarget.value)}>{names.map(s => <option key={s.n} value={s.n}>{s.n}. {s.en}</option>)}</select></label>
          <button class="icon-button flip" aria-label="Next surah" disabled={n === 114} onClick={() => setN(n + 1)}><Icon name="back" /></button>
        </div>
        <p class="words-tally">You know <b>{count(have[k])}</b> of its {count(total)} words, {pct(have[k], total, 0)}%. The whole course reaches {pct(all[k], total, 0)}%.</p>
        {bar(k)}
        {cover.read[n] ? <Reader key={n} n={n} course={course} cover={cover} learned={learned} /> : <a class="button button-ghost" href={`#/quran/${n}`}>Read {names[k].en}</a>}
      </div>
      <details class="words-fold"><summary>All 114 surahs</summary>
        <ol class="words-surahs">{names.map((s, i) => <li key={s.n}><button onClick={() => { setN(s.n); document.querySelector('.words-surah')?.scrollIntoView({ block: 'start' }); }}><span>{s.n}. {s.en}</span>{bar(i)}<b>{pct(have[i], cover.totals[i], 0)}%</b></button></li>)}</ol>
      </details>
      <details class="words-fold"><summary>How this is counted</summary>
        <p>The Tanzil Uthmani text has {count(course.total)} running words. Each one was given to at most one card by its grammar in the Quranic Arabic Corpus: its dictionary word, part of speech, tense, voice, person and number. Nothing is matched by spelling, so "from" and "who" never count as one word.</p>
        <p>A word counts as yours when practice shows you remember it for two days or more. A small word joined in front, such as "wa" or "al", or a pronoun joined behind, does not stop it counting.</p>
        <p>This measures words, not understanding. To follow an ayah you also need its grammar, and a teacher.</p>
      </details>
    </section>
  );
}

export default function Words() {
  const [course, setCourse] = useState<Course>(), [error, setError] = useState('');
  const [tab, setTab] = useState<Tab>('sets'), [root, setRoot] = useState('');
  const [view, setView] = useState<{ s: number; word: number } | null>(null);
  engine.changed.value;
  useEffect(() => { loadCourse().then(setCourse, e => setError(e.message)); }, []);
  const families = useMemo(() => (course ? familiesOf(course) : []), [course]);
  const learned = course ? learnedSet(course) : new Set<number>();
  const next = Math.max(0, course?.sets.findIndex(s => s.entries.some(e => !learned.has(e.i))) ?? 0);
  const top = () => window.scrollTo({ top: 0 });
  const open = (s: number, word = course!.sets[s].entries[0].i) => { setTab('sets'); setView({ s, word }); top(); };
  const choose = (t: Tab) => { setTab(t); setView(null); };
  const onKey = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const t = tabs[(tabs.findIndex(x => x.id === tab) + d + tabs.length) % tabs.length].id;
    choose(t); document.getElementById(`words-tab-${t}`)?.focus();
  };
  return (
    <Screen title="Words of the Qur'an" back="/more" seed={29029}>
      <div class="words">
        <div class="tabs words-tabs" role="tablist" aria-label="Views" onKeyDown={onKey}>
          {tabs.map(t => <button key={t.id} id={`words-tab-${t.id}`} class={cx('tab', tab === t.id && 'active')} role="tab" aria-selected={tab === t.id} aria-controls="words-panel" tabIndex={tab === t.id ? 0 : -1} onClick={() => choose(t.id)}>{t.label}</button>)}
        </div>
        <div id="words-panel" class="words-panel" role="tabpanel" aria-labelledby={`words-tab-${tab}`}>
          {error ? <p role="alert" class="words-note">{error}</p> : !course ? <p class="words-note" role="status">Opening the word list...</p> :
            tab === 'roots' ? <Roots families={families} learned={learned} pick={root} setPick={setRoot} open={e => open(e.set, e.i)} /> :
            tab === 'follow' ? <Follow course={course} learned={learned} next={next} /> :
            view ? <SetView key={`${view.s}.${view.word}`} course={course} learned={learned} s={view.s} first={view.word} go={open} back={() => { setView(null); top(); }} families={new Set(families.map(f => f[0]))} family={r => { setRoot(r); setView(null); setTab('roots'); top(); }} /> :
            <SetMap course={course} learned={learned} next={next} open={open} />}
        </div>
        <p class="words-sources">Not yet reviewed by a teacher. The meanings are Nuqta's own short plain English, not a translation. Qur'an text from the <a href="https://tanzil.net" target="_blank" rel="noopener">Tanzil Project</a>. Grammar and roots from the <a href="http://corpus.quran.com" target="_blank" rel="noopener">Quranic Arabic Corpus</a>, version 0.4, copyright 2011 Kais Dukes, GNU General Public License.</p>
      </div>
    </Screen>
  );
}
