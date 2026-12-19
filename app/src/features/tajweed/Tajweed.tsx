import { useEffect, useRef, useState } from 'preact/hooks';
import { audioUrl, loadSurah, surahList } from '../../content/quran';
import { engine } from '../../engine';
import { Screen, Icon } from '../../ui';
import { dayKey, readLocal, writeLocal } from '../quran/state';
import { comparePacing, decodeAudio, type Analysis } from './analysis';
import '../quran/quran.css';
import './tajweed.css';

type Ayah = Awaited<ReturnType<typeof loadSurah>>['ayahs'][number];
function Waveform({ analysis, label, tone }: { analysis: Analysis; label: string; tone: string }) {
  const width = 680, height = 100, samples = 170;
  const bars = Array.from({ length: samples }, (_, i) => {
    const start = Math.floor(i / samples * analysis.envelope.length), end = Math.max(start + 1, Math.floor((i + 1) / samples * analysis.envelope.length));
    let max = 0; for (let j = start; j < end; j++) max = Math.max(max, analysis.envelope[j] || 0);
    return max;
  });
  return <div class="nq-wave"><div class="nq-wave-title"><strong>{label}</strong><span>{analysis.duration.toFixed(1)} s · {analysis.pauses.length} pauses</span></div>
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${label}: ${analysis.duration.toFixed(1)} seconds with ${analysis.pauses.length} pauses`}>
      <line x1="0" x2={width} y1="50" y2="50" stroke="var(--line)" />
      {bars.map((v, i) => <line key={i} x1={i * 4 + 2} x2={i * 4 + 2} y1={50 - Math.max(1,v * 40)} y2={50 + Math.max(1,v * 40)} stroke={tone} stroke-width="2" stroke-linecap="round" />)}
      {analysis.pauses.map((p, i) => <g key={i}><rect x={p.start / analysis.duration * width} y="4" width={(p.end - p.start) / analysis.duration * width} height="92" fill="var(--gold)" opacity=".18" /><line x1={(p.start + p.end) / 2 / analysis.duration * width} x2={(p.start + p.end) / 2 / analysis.duration * width} y1="4" y2="96" stroke="var(--gold)" stroke-dasharray="3 4" /></g>)}
    </svg><div class="nq-wave-axis"><span>0 s</span><span>Gold bands mark pauses longer than 250 ms</span><span>{analysis.duration.toFixed(1)} s</span></div>
  </div>;
}
export default function Tajweed() {
  const choices = surahList().filter(s => s.n === 1 || s.n >= 93);
  const [surahN, setSurahN] = useState(112);
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [basmala, setBasmala] = useState<string | undefined>();
  const [ayahN, setAyahN] = useState(1);
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState('');
  const [referenceWarning, setReferenceWarning] = useState('');
  const [userAnalysis, setUserAnalysis] = useState<Analysis>();
  const [referenceAnalysis, setReferenceAnalysis] = useState<Analysis>();
  const [recordingUrl, setRecordingUrl] = useState('');
  const [days, setDays] = useState<string[]>(() => readLocal('tajweed:days', []));
  const recorder = useRef<MediaRecorder | undefined>(undefined);
  const stream = useRef<MediaStream | undefined>(undefined);
  const objectUrl = useRef('');
  const alive = useRef(true);
  const referenceAudio = useRef<HTMLAudioElement>(null);
  const ayah = ayahs.find(a => a.n === ayahN);
  useEffect(() => {
    let active = true; setAyahs([]); setBasmala(undefined); setAyahN(1); setError('');
    loadSurah(surahN).then(s => { if (active) setAyahs(s.ayahs); setBasmala(s.basmala); }).catch(() => { if (active) setError('The bundled passage could not be opened. Please reload and try again.'); });
    return () => { active = false; };
  }, [surahN]);
  useEffect(() => { setUserAnalysis(undefined); setReferenceAnalysis(undefined); setReferenceWarning(''); setRecordingUrl(''); referenceAudio.current?.pause(); }, [surahN, ayahN]);
  useEffect(() => {
    if (!recording) return;
    const started = Date.now(); setSeconds(0);
    const timer = window.setInterval(() => { const elapsed = Math.floor((Date.now() - started) / 1000); setSeconds(elapsed); if (elapsed >= 90 && recorder.current?.state === 'recording') recorder.current.stop(); }, 250);
    return () => clearInterval(timer);
  }, [recording]);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; if (recorder.current?.state === 'recording') recorder.current.stop(); stream.current?.getTracks().forEach(t => t.stop()); if (objectUrl.current) URL.revokeObjectURL(objectUrl.current); referenceAudio.current?.pause(); };
  }, []);
  async function analyse(blob: Blob, globalAyah: number) {
    if (!alive.current) return;
    setRecording(false); setBusy(true);
    try {
      const own = await decodeAudio(blob);
      let reference: Analysis | undefined;
      try {
        const response = await fetch(audioUrl(globalAyah), { mode: 'cors', signal: AbortSignal.timeout(12000) });
        if (!response.ok) throw new Error('Reference unavailable');
        reference = await decodeAudio(await response.blob());
      } catch { if (alive.current) setReferenceWarning('The reference audio could not be analysed because of connection or cross-origin restrictions. Your recording is analysed on its own; you can still listen and compare by ear.'); }
      if (!alive.current) return;
      setUserAnalysis(own); setReferenceAnalysis(reference);
      const today = dayKey();
      if (!days.includes(today)) { const next = [...days, today]; writeLocal('tajweed:days', next); setDays(next); engine.credit('tajweed', 15); }
    } catch (reason) { if (alive.current) setError(reason instanceof Error ? reason.message : 'The recording could not be analysed. Try again.'); }
    finally { if (alive.current) setBusy(false); }
  }
  async function start() {
    if (!ayah) return;
    setError(''); setReferenceWarning(''); setUserAnalysis(undefined); setReferenceAnalysis(undefined); setBusy(true);
    referenceAudio.current?.pause();
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') { setError('Microphone recording is unavailable. Open Nuqta over HTTPS in a browser that supports MediaRecorder. You can still listen to the reference.'); setBusy(false); return; }
    try {
      const mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: false });
      if (!alive.current) { mic.getTracks().forEach(t => t.stop()); return; }
      stream.current = mic;
      const type = ['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(t => MediaRecorder.isTypeSupported(t));
      const rec = new MediaRecorder(mic, type ? { mimeType: type } : undefined); recorder.current = rec;
      const chunks: BlobPart[] = [], globalAyah = ayah.g;
      rec.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      rec.onstop = () => {
        mic.getTracks().forEach(t => t.stop());
        if (!alive.current) return;
        const blob = new Blob(chunks, { type: rec.mimeType });
        if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
        objectUrl.current = URL.createObjectURL(blob); setRecordingUrl(objectUrl.current);
        void analyse(blob, globalAyah);
      };
      rec.onerror = () => { mic.getTracks().forEach(t => t.stop()); if (alive.current) { setError('The microphone stopped unexpectedly. Check its connection and record again.'); setRecording(false); setBusy(false); } };
      rec.start(); setRecording(true); setBusy(false);
    } catch (reason) {
      stream.current?.getTracks().forEach(t => t.stop());
      if (alive.current) { setBusy(false); setError(reason instanceof DOMException && reason.name === 'NotAllowedError' ? 'Microphone access was declined. Allow microphone access in your browser’s site settings, then try again. Your recordings stay on this device.' : 'The microphone could not be opened. Check that it is connected and not being used by another app.'); }
    }
  }
  const week = Array.from({length:7}, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return { key: dayKey(d), label: d.toLocaleDateString(undefined, {weekday:'short'}), date: d.toLocaleDateString() }; });
  let streak = 0; const cursor = new Date(); if (!days.includes(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (days.includes(dayKey(cursor))) { streak++; cursor.setDate(cursor.getDate() - 1); }
  return <Screen title="Recitation coach" seed={8100 + surahN + days.length}>
    <div class="nq-coach">
      <header class="nq-coach-intro"><span class="nq-eyebrow">LISTEN · RECITE · REFLECT</span><h2>Find a steadier pace.</h2><p>Listen carefully, then recite in your own voice. Compare the shape of your pauses, one ayah at a time.</p></header>
      <aside class="nq-scope"><Icon name="book" /><p>This tool measures <strong>pacing and pauses only</strong>, not pronunciation or tajweed correctness. Learn tajweed proper with a qualified teacher. Pause positions are approximate; they do not determine valid places to stop.</p></aside>
      <div class="nq-coach-layout"><section class="nq-frame nq-coach-passage">
        <span class="nq-eyebrow">01 · CHOOSE A PASSAGE</span>
        <div class="nq-passage-select"><label>Surah<select disabled={recording || busy} value={surahN} onChange={e => setSurahN(Number(e.currentTarget.value))}>{choices.map(s => <option value={s.n} key={s.n}>{s.n}. {s.tr}</option>)}</select></label><label>Ayah<select disabled={recording || busy || !ayahs.length} value={ayahN} onChange={e => setAyahN(Number(e.currentTarget.value))}>{ayahs.map(a => <option value={a.n} key={a.n}>{a.n}</option>)}</select></label></div>
        {ayah ? <>{ayah.n === 1 && basmala && <p class="nq-arabic nq-basmala" dir="rtl" lang="ar" style={{ textAlign: 'center' }}>{basmala}</p>}<p class="nq-arabic" dir="rtl" lang="ar">{ayah.ar}</p><p class="nq-translation">{ayah.en}</p><label class="nq-eyebrow" for="nq-reference-audio">MISHARY RASHID ALAFASY · REFERENCE</label><audio id="nq-reference-audio" ref={referenceAudio} key={ayah.g} controls preload="none" src={audioUrl(ayah.g)} onError={() => setReferenceWarning('Reference playback is unavailable. Check your connection; recording and self-review remain available.')} /></> : <p class="nq-empty" role="status">Opening the passage…</p>}
      </section>
      <section class="nq-frame nq-record-panel"><span class="nq-eyebrow">02 · YOUR RECITATION</span><div class={`nq-record-emblem ${recording ? 'is-recording' : ''}`}><Icon name="mic" size={36} /></div><h3>{recording ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2,'0')}` : busy ? 'Listening to the shape…' : 'Make room for a quiet moment.'}</h3><p>{recording ? 'Recite the selected ayah. Tap stop when you finish. Recording stops automatically after 90 seconds.' : 'Use a quiet space. Keep a comfortable distance from the microphone. Audio is processed locally and never uploaded.'}</p>
        <button class="nq-primary" disabled={busy || !ayah} onClick={() => recording ? recorder.current?.stop() : void start()}><Icon name={recording ? 'pause' : 'mic'} />{recording ? 'Stop & compare' : busy ? 'Analysing…' : userAnalysis ? 'Record again' : 'Begin recording'}</button>
        {recordingUrl && <><span class="nq-eyebrow nq-your-recording-label">YOUR RECORDING</span><audio controls src={recordingUrl} /></>}
      </section></div>
      {error && <p class="nq-coach-error" role="alert">{error}</p>}
      {referenceWarning && <p class="nq-coach-warning" role="status">{referenceWarning}</p>}
      {userAnalysis && <section class="nq-frame nq-analysis"><div class="nq-analysis-heading"><div><span class="nq-eyebrow">03 · NOTICE THE RHYTHM</span><h3>Your pacing, reflected.</h3></div><Icon name="path" size={28} /></div>
        {referenceAnalysis && <Waveform analysis={referenceAnalysis} label="Reference reciter" tone="var(--lapis)" />}<Waveform analysis={userAnalysis} label="Your recitation" tone="var(--turq)" />
        <p class="nq-wave-note">Each waveform is scaled to its own duration. Pause positions are compared as a fraction of the passage.</p>
        <ul class="nq-feedback">{comparePacing(userAnalysis, referenceAnalysis).map(line => <li key={line}>{line}</li>)}</ul>
        <p class="nq-source">Timing can vary naturally between reciters. These observations are for self-review, never a religious ruling or a pronunciation grade.</p>
      </section>}
      <section class="nq-practice-days"><div><span class="nq-eyebrow">A GENTLE PRACTICE</span><h3>{streak} {streak === 1 ? 'day' : 'days'} of returning</h3><p>One completed practice earns 15 points each day.</p></div><div class="nq-day-dots">{week.map(d => <div key={d.key} title={`${d.date}: ${days.includes(d.key) ? 'practised' : 'no practice recorded'}`}><span class={days.includes(d.key) ? 'done' : ''}>{days.includes(d.key) ? <Icon name="check" size={15} /> : <span class="nq-day-center" />}</span><small>{d.label}</small></div>)}</div></section>
    </div>
  </Screen>;
}
