import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { petalRing, starPath } from './geometry';
import { BOWL, SHEEN } from './Mascot';
import { burst, type Burst } from './confetti';
import { calm } from '../ui/motion';
import './finale.css';

/** leap, write and spin close an ordinary lesson; the others mark something that happened in it. */
export type Act = 'leap' | 'write' | 'spin' | 'tiles' | 'lamp' | 'gate' | 'seal';
export type Beat = {
  act: Act; title: string; text?: string; mark?: string;
  stats?: { label: string; value: number; before?: string; after?: string }[];
  week?: number;
};
const UP = 'cubic-bezier(.15,.75,.4,1)', DOWN = 'cubic-bezier(.6,0,.85,.35)', SOFT = 'cubic-bezier(.2,.8,.25,1)', SPRING = 'cubic-bezier(.3,1.7,.45,1)';
const HANGING = new Set<Act>(['lamp', 'seal']);
const palettes = [
  ['#1FA7A0', '#C9A24B', '#1B6A9E', '#E8CC7A'], ['#0F8A68', '#E1AE35', '#1B6A9E', '#F6EFE0'],
  ['#2C77B4', '#C9A24B', '#0F8A8A', '#E8CC7A'], ['#B5573A', '#E1AE35', '#1FA7A0', '#F6EFE0'],
];

/** A shamsa, the little sun that opens an illuminated manuscript. Every seed composes another. */
function Shams({ seed }: { seed: number }) {
  const art = useMemo(() => {
    const s = Math.abs(Math.floor(seed)), n = [8, 10, 12, 16][s % 4], c = palettes[(s >> 2) % 4], turn = Math.PI / n;
    const leaf = (d: string) => d.split(/(?=M)/);
    return { n, c, rings: [
      { leaves: leaf(petalRing(108, n * 2, turn / 2)), fill: c[2], width: .7 },
      { leaves: leaf(petalRing(100, n)), fill: c[1], width: .7 },
      { leaves: leaf(petalRing(90, n, turn)), fill: c[0], width: .8 },
      { leaves: leaf(petalRing(78, n)), fill: c[3], width: .8 },
    ] };
  }, [seed]);
  return <svg class="fin-shams" viewBox="0 0 220 220" aria-hidden="true">
    {art.rings.map((ring, i) => <g class="f-ring" key={i} fill={ring.fill} stroke="#0A1C2E" stroke-width={ring.width}>{ring.leaves.map((d, j) => <path class="f-tile" key={j} d={d} />)}</g>)}
    <g class="f-disc">
      <circle cx="110" cy="110" r="61" fill="#C9A24B" /><circle cx="110" cy="110" r="58.5" fill="#FBF3DF" />
      <path d={starPath(110, 110, 56, art.n)} fill="none" stroke="#C9A24B" stroke-width=".7" opacity=".75" />
      <path d={starPath(110, 110, 42, art.n)} fill="none" stroke="#C9A24B" stroke-width=".5" opacity=".6" />
    </g>
  </svg>;
}

function Lamp() {
  return <g class="f-lamp">
    <path d="M172 60L200 2L228 60M200 2V44" fill="none" stroke="#C9A24B" stroke-width="1.6" />
    <path d={starPath(200, 6, 7)} fill="#E8CC7A" />
    <path class="f-glass" d="M170 58H230L216 90C243 97 250 122 236 140C227 151 216 154 213 156L222 170H178L187 156C184 154 173 151 164 140C150 122 157 97 184 90Z" fill="#17496F" stroke="#C9A24B" stroke-width="2.2" stroke-linejoin="round" />
    <path class="f-lit" d="M170 58H230L216 90C243 97 250 122 236 140C227 151 216 154 213 156L222 170H178L187 156C184 154 173 151 164 140C150 122 157 97 184 90Z" fill="url(#f-light)" stroke="#E8CC7A" stroke-width="2.2" stroke-linejoin="round" />
    <path d="M184 90H216M187 156H213M173 66H227" stroke="#C9A24B" stroke-width="2.4" />
    <path d={[176, 188, 200, 212, 224].map(x => starPath(x, 78 - Math.abs(x - 200) * .02, 3.4)).join('')} fill="#C9A24B" opacity=".9" />
    <path class="f-flame" d="M200 104L213 122L200 140L187 122Z" fill="#fff" stroke="#E1AE35" stroke-width="2.5" />
  </g>;
}

function Seal({ mark = '' }: { mark?: string }) {
  return <g transform="translate(36 46.6) scale(.82)"><g class="f-seal">
    <path d={starPath(200, 92, 82)} fill="#C9A24B" /><path d={starPath(200, 92, 77)} fill="#12365B" />
    <path d={starPath(200, 92, 67)} fill="none" stroke="#E8CC7A" stroke-width="1.4" />
    <circle cx="200" cy="92" r="42" fill="#FBF3DF" stroke="#C9A24B" stroke-width="3" />
    {mark ? <text x="200" y="94" text-anchor="middle" dominant-baseline="central" fill="#12365B" font-size={mark.length > 2 ? 34 : 46} font-family="'Reem Kufi',sans-serif">{mark}</text>
      : <path d={starPath(200, 92, 26)} fill="#1B6A9E" stroke="#C9A24B" stroke-width="2" />}
  </g></g>;
}

const ARCH = 'M96 312V152C96 96 146 62 200 22C254 62 304 96 304 152V312Z';
function Gate() {
  const lattice = [0, 1, 2, 3, 4, 5, 6].flatMap(r => [0, 1].map(k => starPath(122 + k * 52, 60 + r * 42, 21))).join('');
  const door = <><path d="M96 14H200V312H96Z" fill="#0F5F63" /><path d={lattice} fill="#137B7C" stroke="#E8CC7A" stroke-width="1.2" /><path d="M199 14V312" stroke="#E8CC7A" stroke-width="2" /></>;
  return <><clipPath id="f-arch"><path d={ARCH} /></clipPath>
    <path d={ARCH} fill="none" stroke="#1B6A9E" stroke-width="30" stroke-linejoin="round" />
    <path d={ARCH} fill="none" stroke="#C9A24B" stroke-width="34" stroke-linejoin="round" opacity=".35" stroke-dasharray="2 9" />
    <g clip-path="url(#f-arch)"><path d={ARCH} fill="url(#f-dawn)" /><g class="f-beams">{Array.from({ length: 16 }, (_, i) => <path key={i} d="M200 170L188 -120H212Z" transform={`rotate(${i * 22.5} 200 170)`} fill="#fff" opacity=".28" />)}</g>
      <g class="f-door f-door-a">{door}</g><g transform="translate(400 0) scale(-1 1)"><g class="f-door f-door-b">{door}</g></g></g>
    <path d={ARCH} fill="none" stroke="#E8CC7A" stroke-width="3" stroke-linejoin="round" />
    <path d="M72 313H328" stroke="#C9A24B" stroke-width="4" /></>;
}

function perform(root: HTMLElement, act: Act, fire: (x: number, y: number, n: number, power?: number, rain?: boolean) => void) {
  const seen = new WeakSet<Element>(), timers: number[] = [];
  const go = (sel: string, frames: Keyframe[], at: number, duration: number, stagger = 0) => root.querySelectorAll<SVGElement>(sel).forEach((el, i) => {
    el.animate(frames, { delay: at + i * stagger, duration, easing: 'linear', fill: seen.has(el) ? 'forwards' : 'both' }); seen.add(el);
  });
  const at = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));
  const appear = (when: number) => { go('.f-ring', [{ transform: 'scale(0) rotate(-70deg)', opacity: 0, easing: SPRING }, { transform: 'none', opacity: 1 }], when + 90, 780, 90); go('.f-disc', [{ transform: 'scale(0)', easing: SPRING }, { transform: 'none' }], when, 620); };
  const land = (when: number, deep = .72) => go('.f-bowl', [{ transform: 'none' }, { transform: `scale(${2 - deep},${deep})`, offset: .18, easing: UP }, { transform: 'scale(.93,1.1)', offset: .46 }, { transform: 'scale(1.04,.96)', offset: .72 }, { transform: 'none' }], when, 620);
  const settle = (when: number, from: number) => go('.f-dot', [
    { transform: `translateY(${from}px)`, easing: DOWN }, { transform: 'translateY(16px)', offset: .42, easing: UP }, { transform: 'translateY(-15px)', offset: .64, easing: DOWN }, { transform: 'translateY(5px)', offset: .84, easing: UP }, { transform: 'none' }], when, 900);
  const turn = (when: number, deg: number, dur: number) => go('.f-spin', [{ transform: `rotate(${deg}deg)`, easing: SOFT }, { transform: 'none' }], when, dur);
  const drop = (when: number) => { go('.f-body', [{ transform: 'translateY(-190px) scale(.86,1.2)', easing: DOWN }, { transform: 'none' }], when, 420); go('.f-shade', [{ transform: 'scaleX(.2)', opacity: 0 }, { transform: 'none', opacity: 1 }], when, 420); land(when + 420, .66); };
  // The dot dives into the bowl, is thrown high, and opens at the top of its flight.
  const throwDot = (when: number, high: number) => {
    go('.f-dot', [{ transform: 'translateY(-230px)', easing: DOWN }, { transform: 'translateY(42px)', offset: .32, easing: 'ease-out' }, { transform: 'translateY(50px)', offset: .42, easing: UP }, { transform: `translateY(${high}px)` }], when, 1150);
    land(when + 370, .62); go('.f-spin', [{ transform: 'scale(1.25) rotate(-720deg)', easing: 'ease-out' }, { transform: 'none' }], when + 480, 1700);
  };
  const cheer = (when: number, times = 2) => {
    for (let i = 0; i < times; i++) {
      go('.f-body', [{ transform: 'none', easing: 'ease-out' }, { transform: 'scale(1.1,.84)', offset: .16, easing: UP }, { transform: `translateY(-34px) rotate(${i % 2 ? 11 : -11}deg) scale(.95,1.08)`, offset: .5, easing: DOWN }, { transform: 'scale(1.09,.88)', offset: .82, easing: 'ease-out' }, { transform: 'none' }], when + i * 640, 640);
      go('.f-dot', [{ transform: 'none', easing: UP }, { transform: 'translateY(8px)', offset: .16, easing: UP }, { transform: 'translateY(-34px)', offset: .56, easing: DOWN }, { transform: 'translateY(6px)', offset: .88 }, { transform: 'none' }], when + i * 640, 640);
    }
  };

  if (act === 'leap') { drop(120); throwDot(640, -74); appear(1640); at(1720, () => fire(.5, .36, 90, 1.1)); settle(1840, -74); land(2200, .82); cheer(2850); at(3150, () => { fire(.16, .62, 34); fire(.84, .62, 34); }); }
  if (act === 'write') {
    // A reed pen follows the letter from right to left, and the ink stays behind it.
    const guide = root.querySelector<SVGPathElement>('.f-guide')!, length = guide.getTotalLength(), steps = 26;
    const points = Array.from({ length: steps + 1 }, (_, i) => { const p = guide.getPointAtLength(length * i / steps); return { transform: `translate(${(p.x - 60).toFixed(1)}px,${(p.y - 26).toFixed(1)}px)` }; });
    go('.f-guide', [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 260, 1250); go('.f-ink', [{ opacity: 0 }, { opacity: 1 }], 255, 10);
    go('.f-dot', points, 260, 1250); go('.f-spin', [{ transform: 'scale(.3)' }, { transform: 'scale(.72) rotate(0)', offset: .16 }, { transform: 'scale(.72) rotate(-360deg)' }], 200, 1310);
    go('.f-dot', [{ ...points[steps], easing: UP }, { transform: 'translate(-8px,-96px)', offset: .5, easing: DOWN }, { transform: 'translateY(12px)', offset: .82, easing: UP }, { transform: 'none' }], 1540, 980);
    go('.f-spin', [{ transform: 'scale(.72) rotate(-360deg)', easing: 'ease-out' }, { transform: 'none' }], 1540, 900);
    appear(1960); at(2000, () => fire(.5, .36, 90, 1.1)); land(2300, .76); go('.f-shade', [{ opacity: 0 }, { opacity: 1 }], 900, 700); cheer(2980); at(3280, () => { fire(.16, .62, 34); fire(.84, .62, 34); });
  }
  if (act === 'spin') {
    drop(120); appear(520); settle(420, -210);
    go('.f-turn', [0, 1, 2, 3, 4, 5, 6].map(i => ({ transform: `scaleX(${i % 2 ? -1 : 1})`, easing: 'ease-in-out' })), 1250, 1500);
    go('.f-body', [{ transform: 'none', easing: UP }, { transform: 'translateY(-46px)', offset: .5, easing: DOWN }, { transform: 'none' }], 1250, 1500);
    go('.f-orbit', [{ transform: 'rotate(0deg) scale(0)', opacity: 0, easing: 'ease-in' }, { transform: 'rotate(200deg) scale(1)', opacity: 1, offset: .3 }, { transform: 'rotate(760deg) scale(1)', opacity: 1, offset: .82, easing: 'ease-in' }, { transform: 'rotate(1080deg) scale(0)', opacity: 0 }], 1100, 1800);
    turn(1100, -1080, 1800); at(2750, () => { fire(.5, .36, 100, 1.15); }); land(2740, .68); cheer(3420, 1); at(3650, () => { fire(.16, .62, 30); fire(.84, .62, 30); });
  }
  if (act === 'tiles') {
    drop(120); settle(420, -210);
    const tiles = [...root.querySelectorAll<SVGElement>('.f-tile')];
    tiles.forEach((tile, i) => {
      const angle = i * 2.399, far = 190 + (i * 37) % 120;
      tile.animate([{ transform: `translate(${Math.cos(angle) * far}px,${Math.sin(angle) * far}px) rotate(${(i % 2 ? 1 : -1) * 300}deg) scale(1.5)`, opacity: 0, easing: SOFT }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], { delay: 700 + i * (1500 / tiles.length), duration: 820, fill: 'both' });
    });
    go('.f-disc', [{ transform: 'scale(0)', easing: SPRING }, { transform: 'none' }], 2250, 620); go('.f-ring', [{ transform: 'none', easing: UP }, { transform: 'scale(1.09)', offset: .4 }, { transform: 'none' }], 3000, 620, 50);
    at(3000, () => { fire(.5, .36, 150, 1.35); fire(.1, .7, 40); fire(.9, .7, 40); }); cheer(3000, 3); at(4300, () => fire(.5, 0, 70, .6, true));
  }
  if (act === 'lamp' || act === 'seal') drop(120);
  if (act === 'lamp') {
    go('.f-lamp', [{ transform: 'translateY(-190px)', easing: SOFT }, { transform: 'none' }], 60, 640); go('.f-dot', [{ transform: 'translateY(-250px)', easing: DOWN }, { transform: 'translateY(14px)', offset: .62, easing: UP }, { transform: 'none' }], 480, 560);
    land(1240, .6); go('.f-dot', [{ transform: 'none', easing: 'ease-out' }, { transform: 'translateY(30px)', offset: .24, easing: UP }, { transform: 'translateY(-121px)', offset: .8, easing: 'ease-out' }, { transform: 'translateY(-121px) scale(0)' }], 1140, 760); go('.f-spin', [{ transform: 'rotate(-540deg)' }, { transform: 'none' }], 1300, 560);
    go('.f-flame', [{ transform: 'scale(0)', easing: SPRING }, { transform: 'none' }], 1780, 520); go('.f-lit', [{ opacity: 0 }, { opacity: 1 }], 1780, 420); appear(1800); at(1800, () => fire(.5, .3, 80, 1));
    go('.f-lamp', [{ transform: 'none' }, { transform: 'rotate(8deg)', offset: .16 }, { transform: 'rotate(-6deg)', offset: .4 }, { transform: 'rotate(3deg)', offset: .66 }, { transform: 'none' }], 1760, 1700);
    settle(2250, -121); cheer(3150);
    go('.fin-week>.is-new', [{ transform: 'scale(.2) rotate(-90deg)', opacity: .2, easing: SPRING }, { transform: 'none', opacity: 1 }], 2350, 620);
  }
  if (act === 'seal') {
    go('.f-dot', [{ transform: 'translateY(-250px)', easing: DOWN }, { transform: 'translateY(14px)', offset: .62, easing: UP }, { transform: 'none' }], 480, 560);
    land(1240, .6); go('.f-dot', [{ transform: 'none', easing: 'ease-out' }, { transform: 'translateY(30px)', offset: .24, easing: UP }, { transform: 'translateY(-121px)' }], 1140, 640);
    go('.f-seal', [{ transform: 'scale(0)', opacity: 0, easing: UP }, { transform: 'scale(1.35) scaleX(-1)', opacity: 1, offset: .4 }, { transform: 'scale(1.25) scaleX(1)', offset: .62, easing: DOWN }, { transform: 'scale(.92)', offset: .82, easing: 'ease-out' }, { transform: 'none' }], 1700, 1050);
    appear(2380); at(2540, () => fire(.5, .3, 120, 1.2)); settle(1780, -121); cheer(2850);
  }
  if (act === 'gate') {
    go('.f-door', [{ transform: 'none' }, { transform: 'scaleX(1.02)', offset: .08, easing: 'cubic-bezier(.5,0,.2,1)' }, { transform: 'scaleX(.14)' }], 700, 1300); go('.f-beams', [{ opacity: 0, transform: 'rotate(-40deg)' }, { opacity: 1, transform: 'none' }], 800, 1600);
    // Three hops from the threshold into the light.
    const hop = (x: number, y: number, squash = 1) => ({ transform: `translate(${x}px,${y}px) scale(${2 - squash},${squash})` });
    go('.f-body', [{ ...hop(-150, 0), opacity: 0, easing: UP }, { ...hop(-122, -34, 1.08), opacity: 1, offset: .16, easing: DOWN }, { ...hop(-95, 0, .82), offset: .32, easing: UP }, { ...hop(-68, -40, 1.08), offset: .48, easing: DOWN }, { ...hop(-42, 0, .82), offset: .64, easing: UP }, { ...hop(-20, -52, 1.1), offset: .82, easing: DOWN }, { ...hop(0, 0) }], 1250, 1700); land(2950, .7);
    go('.f-dot', [{ transform: 'none' }, { transform: 'translateY(-16px)', offset: .16 }, { transform: 'translateY(8px)', offset: .33 }, { transform: 'translateY(-18px)', offset: .49 }, { transform: 'translateY(8px)', offset: .65 }, { transform: 'translateY(-26px)', offset: .84, easing: DOWN }, { transform: 'none' }], 1250, 1760);
    at(1500, () => fire(.5, .4, 70, 1)); at(2980, () => { fire(.2, .6, 50); fire(.8, .6, 50); }); cheer(3500);
  }
  return () => timers.forEach(clearTimeout);
}

function Figure({ act }: { act: Act }) {
  return <g transform={HANGING.has(act) ? 'translate(122 246) scale(1.3)' : act === 'gate' ? 'translate(128 170) scale(1.2)' : 'translate(92 88) scale(1.8)'}>
    <ellipse class="f-shade" cx="60" cy="102" rx="36" ry="3.4" fill="#06121E" opacity=".34" />
    <g class="f-body"><g class="f-sway"><g class="f-turn"><g class="f-bowl" mask={act === 'write' ? 'url(#f-pen)' : undefined}>
      <path d={BOWL} fill="#1B5C97" stroke="#C9A24B" stroke-width="1.6" stroke-linejoin="round" /><path d={SHEEN} fill="none" stroke="#E8CC7A" stroke-width="2.2" />
    </g></g>
      {act === 'spin' && <g class="f-orbit">{[0, 120, 240].map(a => <path key={a} d="M60 -30L68 -20L60 -10L52 -20Z" transform={`rotate(${a} 60 26)`} fill="#E1AE35" stroke="#8a6518" stroke-width=".8" />)}</g>}
      <g class="f-dot"><g class="f-bob"><g class="f-spin"><path d="M60 11L75 26L60 41L45 26Z" fill="#D9A62E" stroke="#8a6518" stroke-width="1" /><path d="M60 16L69 26H51Z" fill="#FFF3C0" opacity=".9" /></g></g></g>
    </g></g>
  </g>;
}

function Count({ to, wait }: { to: number; wait: number }) {
  const [n, setN] = useState(() => calm() ? to : 0);
  useEffect(() => {
    if (calm()) { setN(to); return; }
    let frame = 0; const begin = performance.now() + wait;
    const tick = (now: number) => { const t = Math.max(0, Math.min(1, (now - begin) / 800)); setN(Math.round(to * (1 - (1 - t) ** 3))); if (t < 1) frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame);
  }, [to, wait]);
  return <>{n}</>;
}

/** Full-screen moments played by Nuqta, one after another. Continue always works, even mid-flight. */
export function Finale({ beats, seed, done, onDone }: { beats: Beat[]; seed: number; done: string; onDone: () => void }) {
  const [index, setIndex] = useState(0), [again, setAgain] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null), canvas = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement>(null), title = useRef<HTMLHeadingElement>(null);
  const sky = useRef<Burst>(undefined);
  const beat = beats[Math.min(index, beats.length - 1)];
  useLayoutEffect(() => { (window as { nuqtaShell?: { celebrate?: () => void } }).nuqtaShell?.celebrate?.(); dialog.current?.showModal(); if (canvas.current && !calm()) sky.current = burst(canvas.current); return () => sky.current?.stop(); }, []);
  useLayoutEffect(() => {
    title.current?.focus({ preventScroll: true });
    if (calm() || !stage.current) return;
    if (typeof navigator.vibrate === 'function') navigator.vibrate([0, 500, 18, 480, 14, 60, 26]);
    return perform(dialog.current!, beat.act, (x, y, n, power, rain) => sky.current?.fire(x, y, n, power, rain));
  }, [index, again]);
  const next = () => { sky.current?.clear(); if (index + 1 < beats.length) setIndex(index + 1); else onDone(); };
  const hanging = HANGING.has(beat.act);
  return <dialog ref={dialog} class="nq-finish fin" aria-labelledby="fin-title" onCancel={e => { e.preventDefault(); next(); }}>
    <canvas ref={canvas} aria-hidden="true" />
    <div class="fin-page" key={`${index}:${again}`}>
      <div ref={stage} class={`fin-stage fin-${beat.act}${hanging ? ' is-hanging' : ''}`}>
        {beat.act !== 'gate' && <Shams seed={seed + index * 7} />}
        <svg class="fin-figure" viewBox={`0 0 400 ${hanging ? 390 : 330}`} aria-hidden="true">
          <defs>
            <radialGradient id="f-light" cx=".5" cy=".55" r=".6"><stop stop-color="#FFFBE6" /><stop offset=".5" stop-color="#FFD96B" /><stop offset="1" stop-color="#E09A25" /></radialGradient>
            <radialGradient id="f-dawn" cx=".5" cy=".55" r=".7"><stop stop-color="#FFFDF2" /><stop offset=".55" stop-color="#FBE3A0" /><stop offset="1" stop-color="#E1AE35" /></radialGradient>
            {beat.act === 'write' && <mask id="f-pen" maskUnits="userSpaceOnUse" x="-10" y="0" width="140" height="120"><path class="f-guide" d="M96 26C90 34 93 44 95 54C97 78 70 90 50 83C30 78 20 66 24 32" pathLength="1" stroke-dasharray="1.02" fill="none" stroke="#fff" stroke-width="46" /></mask>}
          </defs>
          {beat.act === 'gate' && <Gate />}{beat.act === 'lamp' && <Lamp />}{beat.act === 'seal' && <Seal mark={beat.mark} />}
          <Figure act={beat.act} />
        </svg>
        <button type="button" class="fin-again nqm-activate" aria-label="Celebrate again with Nuqta" onClick={() => { sky.current?.clear(); setAgain(a => a + 1); }} />
      </div>
      <div class="fin-words">
        <h2 id="fin-title" ref={title} tabIndex={-1}>{beat.title}</h2>
        {beat.text && <p>{beat.text}</p>}
        {beat.week !== undefined && <div class="fin-week" role="img" aria-label={`Day ${beat.week} of 7 this week`}>{Array.from({ length: 7 }, (_, i) => <svg key={i} viewBox="0 0 40 40" class={i < beat.week! ? i === beat.week! - 1 ? 'is-lit is-new' : 'is-lit' : ''}><path d={starPath(20, 20, 18)} /><path class="fin-week-dot" d="M20 11L29 20L20 29L11 20Z" /></svg>)}</div>}
        {beat.stats && <dl class="fin-stats">{beat.stats.map((s, i) => <div key={s.label} style={{ '--i': i }}><dt>{s.label}</dt><dd>{s.before}<Count to={s.value} wait={500 + i * 160} />{s.after}</dd></div>)}</dl>}
      </div>
      <button type="button" class="button button-gold fin-next" onClick={next}>{index + 1 < beats.length ? 'Continue' : done}</button>
    </div>
  </dialog>;
}

/** Nuqta crosses the page in three hops when answers come one after another. */
export function Streamer({ count }: { count: number }) {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  useLayoutEffect(() => {
    const el = root.current; if (!el) return;
    const timer = window.setTimeout(() => setGone(true), calm() ? 2200 : 2300);
    if (!calm()) {
      const w = innerWidth, hops = w > 900 ? 5 : 3, frames: Keyframe[] = [];
      for (let i = 0; i <= hops * 2; i++) { const x = -110 + (w + 220) * i / (hops * 2), up = i % 2; frames.push({ transform: `translate(${x}px,${up ? -96 : 0}px) rotate(${up ? 8 : -6}deg) scale(${up ? '.95,1.1' : '1.14,.8'})`, easing: up ? DOWN : UP }); }
      el.querySelector('.str-nuqta')!.animate(frames, { duration: 1900, fill: 'both' });
      el.querySelectorAll('.str-star').forEach((star, i, all) => star.animate([{ transform: 'scale(0) rotate(-90deg)', opacity: 1, easing: SPRING }, { transform: 'none', opacity: 1, offset: .35 }, { transform: 'translateY(22px) scale(.6) rotate(60deg)', opacity: 0 }], { delay: 180 + 1650 * i / all.length, duration: 800, fill: 'both' }));
      el.querySelector('.str-words')!.animate([{ transform: 'scale(.3)', opacity: 0, easing: SPRING }, { transform: 'none', opacity: 1, offset: .2 }, { transform: 'none', opacity: 1, offset: .82 }, { transform: 'translateY(-14px)', opacity: 0 }], { duration: 2200, fill: 'both' });
    }
    return () => clearTimeout(timer);
  }, []);
  if (gone) return null;
  return <div ref={root} class="str" role="status">
    {Array.from({ length: 11 }, (_, i) => <svg key={i} class="str-star" viewBox="0 0 24 24" style={{ left: `${4 + i * 9}%`, bottom: `${6 + (i % 3) * 22}px` }} aria-hidden="true"><path d={starPath(12, 12, 11)} fill={['#E1AE35', '#1FA7A0', '#C96B4B'][i % 3]} /></svg>)}
    <strong class="str-words">{count} in a row</strong>
    <svg class="str-nuqta" viewBox="0 0 120 120" width="104" height="104" aria-hidden="true"><path d={BOWL} fill="#1B5C97" stroke="#C9A24B" stroke-width="2" /><path d={SHEEN} fill="none" stroke="#E8CC7A" stroke-width="2.4" /><path d="M60 11L75 26L60 41L45 26Z" fill="#D9A62E" stroke="#8a6518" /><path d="M60 16L69 26H51Z" fill="#FFF3C0" /></svg>
  </div>;
}
