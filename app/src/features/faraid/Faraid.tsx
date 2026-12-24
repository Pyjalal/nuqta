import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Screen, Button, Icon, Tabs, Sheet, Ar, Verses } from '../../ui';
import { get, set } from '../../store';
import { solve, HEIR_INFO, SCHOLAR_WARNING, fracText, type Estate, type HeirId, type Result } from './solver';
import { CASES } from './cases';
import { Disc, Star, type Slice } from './Disc';
import { Family } from './Family';
import { cap, fmt, nameN, num, shortN, tidy, tones } from './shared';
import './faraid.css';

// The other two tabs come just after the estate is on screen, so the disc and the family are not kept waiting for them.
const loadTabs = () => Promise.all([import('./Working'), import('./Practice')]).then(([w, p]) => ({ ...w, ...p }));
let ready: Awaited<ReturnType<typeof loadTabs>> | undefined;

type Tab = 'compose' | 'working' | 'practice';
type Heirs = Partial<Record<HeirId, number>>;
type Saved = { deceased: 'male' | 'female'; currency: string; estate: Estate; heirs: Heirs };
/* A family worth looking at: five shares that differ, and a brother whom the father and sons exclude. */
const FIRST: Saved = { deceased: 'male', currency: '', estate: { gross: 120000, funeral: 0, debts: 0, bequest: 0 }, heirs: { wife: 1, son: 2, daughter: 1, father: 1, mother: 1, fullBrother: 1 } };
const KNOWN: [id: string, label: string][] = [
  ['minbariyyah', 'Al-Minbariyyah'], ['umariyyatayn-husband', 'First ‘Umariyyah'], 
  ['akdariyyah-hanafi', 'Al-Akdariyyah'], ['mushtaraka-one-brother', 'Al-Mushtaraka'],
  ['four-wives-daughter', 'Four wives'], ['husband-alone', 'Husband alone'],
];
const MONEY: [keyof Estate, string, string][] = [
  ['gross', 'Everything they owned', ''], ['funeral', 'Funeral costs', 'Paid first'],
  ['debts', 'Debts', 'Paid before anyone inherits'], ['bequest', 'Bequest', 'To someone who is not an heir, at most one third of what is left'],
];
const alike = (a: Heirs, b: Heirs) => { const k = Object.keys(a) as HeirId[]; return k.length === Object.keys(b).length && k.every(h => a[h] === b[h]); };

export default function Faraid() {
  const [tab, setTab] = useState<Tab>('compose');
  const [saved, keep] = useState<Saved>(() => { const s = get<Saved>('faraid:saved', FIRST); return s?.heirs && s.estate ? s : FIRST; });
  const [touched, setTouched] = useState<HeirId>();
  const [purse, setPurse] = useState(false);
  const [width, setWidth] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = root.current!, measure = () => setWidth(el.clientWidth);
    const watch = new ResizeObserver(measure);
    watch.observe(el); measure();
    return () => watch.disconnect();
  }, []);
  const [tabs, setTabs] = useState(ready), [failed, setFailed] = useState(false);
  useEffect(() => {
    if (tabs) return;
    let on = true;
    const load = () => { setFailed(false); loadTabs().then(t => { ready = t; if (on) setTabs(t); }, () => { if (on) setFailed(true); }); };
    const wait = tab === 'compose' ? window.setTimeout(load, 900) : void load();
    return () => { on = false; clearTimeout(wait); };
  }, [tab, tabs]);
  const save = (next: Partial<Saved>) => keep(s => { const v = { ...s, ...next }; try { set('faraid:saved', v); } catch { /* still works without storage */ } return v; });
  const { deceased, currency, estate, heirs } = saved;
  const money = (v: number) => fmt(v) + (currency ? ` ${currency}` : '');
  let res: Result | undefined;
  try { res = solve(estate, heirs, deceased); } catch { res = undefined; }
  const tone = tones(res?.shares.map(s => s.heir) ?? []);

  const step = (h: HeirId, d: number) => {
    const n = Math.max(0, Math.min(HEIR_INFO[h].max, (heirs[h] ?? 0) + d)), next = { ...heirs, [h]: n };
    if (!n) delete next[h];
    setTouched(h); save({ heirs: next });
  };
  const die = (who: Saved['deceased']) => {
    if (who === deceased) return;
    const { husband, wife, ...rest } = heirs;
    setTouched(undefined);
    save({ deceased: who, heirs: husband || wife ? { ...rest, [who === 'male' ? 'wife' : 'husband']: 1 } : rest });
  };
  const load = (id: string) => {
    const c = CASES.find(x => x.id === id);
    if (c) { setTouched(undefined); save({ deceased: c.deceased, heirs: { ...c.heirs } }); }
  };
  const current = CASES.find(c => c.deceased === deceased && alike(c.heirs, heirs));
  const known = current && KNOWN.some(([id]) => id === current.id);

  const slices: Slice[] = (res?.shares ?? []).map(s => ({ key: s.heir, f: num(s.fraction), tone: tone[s.heir], name: shortN(s.heir, s.count), value: fracText(s.fraction) }));
  if (res?.remainder) slices.push({ key: 'rest', f: num(res.remainder), name: 'no listed heir', value: fracText(res.remainder) });
  const spoken = `The estate as a disc. ${slices.map(s => `${s.name}, ${s.value}`).join('; ')}.${res?.blocked.length ? ` Receiving nothing: ${res.blocked.map(b => shortN(b.heir, heirs[b.heir] ?? 1)).join(', ')}.` : ''}`;
  const share = touched && res?.shares.find(s => s.heir === touched), barred = touched && res?.blocked.find(b => b.heir === touched);
  const brief = share ? `${cap(shortN(share.heir, share.count))}: ${fracText(share.fraction)} of the estate`
    : barred ? `${cap(shortN(barred.heir, heirs[barred.heir] ?? 1))}: nothing, because of ${tidy(barred.by)}`
      : touched ? `${cap(shortN(touched, 1))} removed` : current ? tidy(current.title) : 'Tap a relative to add or remove them';
  const why = share ? share.basis : barred ? barred.reason : touched ? '' : current ? current.source : '';

  const wide = width >= 860;
  const disc = (w: number, h: number, r: number, names: boolean) => <Disc slices={slices} base={res?.base ?? 1} w={w} h={h} r={r} names={names} heading={fmt(res?.net ?? 0)}
    caption={names ? currency || (res && res.base > 1 ? `${res.base} parts` : undefined) : undefined} label={spoken} />;
  const who = <div class="fa-who" role="group" aria-label="Who has died?" {...(wide ? {} : { 'data-core': true })}>
    {(['male', 'female'] as const).map(g => <button key={g} aria-pressed={deceased === g} onClick={() => die(g)}>{g === 'male' ? 'A man died' : 'A woman died'}</button>)}
  </div>;
  const purseButton = <button class="fa-purse" onClick={() => setPurse(true)}><small>Dividing</small><strong>{money(res?.net ?? 0)}</strong><span>Change the money</span></button>;
  const clear = <button class="fa-clear" disabled={!Object.keys(heirs).length} onClick={() => { setTouched(undefined); save({ heirs: {} }); }}>Clear the family</button>;
  const note = <div class="fa-note" role="status"><strong>{brief}</strong>{wide && why && <p>{tidy(why)}</p>}</div>;
  const caution = <p class="fa-caution"><Icon name="scale" size={18} /><span>A learning aid, not a ruling. A qualified scholar must confirm any real estate.</span></p>;
  const small = Math.min(width >= 640 ? 268 : 204, Math.round(width * .5));

  return <Screen title="Inheritance" seed={77014}><div class="faraid" ref={root}>
    <Tabs items={[{ value: 'compose' as Tab, label: 'The estate' }, { value: 'working' as Tab, label: 'The working' }, { value: 'practice' as Tab, label: 'Practice' }]} value={tab} onChange={setTab} />
    {tab !== 'compose' && caution}
    {tab === 'compose' && width > 0 && <>
      <div class="fa-cases" role="group" aria-label="Classical cases">
        <button aria-pressed={deceased === FIRST.deceased && alike(heirs, FIRST.heirs)} onClick={() => { setTouched(undefined); save({ deceased: FIRST.deceased, heirs: { ...FIRST.heirs } }); }}>A family</button>
        {KNOWN.map(([id, label]) => <button key={id} aria-pressed={current?.id === id} onClick={() => load(id)}>{label}</button>)}
        <label class={current && !known ? 'on' : ''}><span>More cases</span><select aria-label={`All ${CASES.length} worked cases`} value={current && !known ? current.id : ''} onChange={e => load(e.currentTarget.value)}>
          <option value="" disabled>More cases</option>{CASES.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select></label>
      </div>
      {wide ? <div class="fa-stage">
        <Family wide heirs={heirs} deceased={deceased} res={res} tone={tone} onStep={step}>
          <div class="fa-corner tl">{who}</div>
          <div class="fa-corner tr">{purseButton}</div>
          <div class="fa-core" data-core>{disc(432, 380, 141, true)}</div>
          <div class="fa-corner bl">{note}</div>
          <div class="fa-corner br">{caution}{clear}</div>
        </Family>
      </div> : <div class="fa-stage split">
        <div class="fa-pin">
          <div class="fa-pin-body">{disc(small, small, small / 2 - 16, false)}
            <ul class="fa-key">
              {slices.map(s => <li key={s.key}><Star tone={s.tone} /><span>{s.name}</span><b>{s.value}</b></li>)}
              {res && res.blocked.slice(0, slices.length > 5 ? 1 : 2).map(b => <li key={b.heir} class="no"><Star /><span>{shortN(b.heir, heirs[b.heir] ?? 1)}</span><b>0</b></li>)}
              {res && res.blocked.length > (slices.length > 5 ? 1 : 2) && <li class="no more">and {res.blocked.length - (slices.length > 5 ? 1 : 2)} more blocked</li>}
            </ul>
          </div>
          {note}{caution}
        </div>
        <div class="fa-chart">
          <Family wide={false} heirs={heirs} deceased={deceased} res={res} tone={tone} onStep={step}>{who}</Family>
          <div class="fa-chart-foot">{purseButton}{clear}</div>
        </div>
      </div>}
      {!res && <p class="fa-alert" role="alert">These relatives cannot be divided as entered. Remove one and the shares will return.</p>}
      {res && <Shares res={res} money={money} tone={tone} heirs={heirs} />}
      <Button onClick={() => { setTab('working'); root.current?.scrollIntoView({ block: 'start' }); }}>See the working</Button>
    </>}
    {tab !== 'compose' && !tabs && failed && <p class="fa-alert" role="alert">This page could not be loaded. Check your connection, then open it again.</p>}
    {tab === 'working' && tabs && res && <tabs.Working key={JSON.stringify([heirs, deceased])} res={res} estate={estate} money={money} tone={tone} who={deceased} />}
    {tab === 'practice' && tabs && <tabs.Practice wide={width >= 760} width={width} />}
    <Sheet open={purse} onClose={() => setPurse(false)}>
      <h2>The money</h2>
      <p class="muted">Taken out in this order, before the heirs divide the rest. It stays on this device.</p>
      <div class="fa-money">
        {MONEY.map(([k, label, hint]) => <label class="field" key={k}><span>{label}{hint && <small>{hint}</small>}</span>
          <input type="number" min="0" step="any" inputMode="decimal" placeholder="0" value={estate[k] || ''} onInput={e => save({ estate: { ...estate, [k]: Math.min(1e12, Math.max(0, +e.currentTarget.value || 0)) } })} /></label>)}
        <label class="field"><span>Currency<small>Any label you like, or none</small></span><input type="text" maxLength={8} value={currency} onInput={e => save({ currency: e.currentTarget.value.slice(0, 8) })} /></label>
      </div>
      {res && <p class="fa-money-net" role="status">{res.bequestApplied > 0 && <>Bequest that stands: <strong>{money(res.bequestApplied)}</strong>. </>}For the heirs: <strong>{money(res.net)}</strong></p>}
    </Sheet>
  </div></Screen>;
}

function Shares({ res, money, tone, heirs }: { res: Result; money: (v: number) => string; tone: Partial<Record<HeirId, number>>; heirs: Heirs }) {
  return <>
    {res.shares.length > 0 && <section class="fa-shares"><h2>Who receives what</h2>
      <ul>{res.shares.map(s => <li key={s.heir}><Star tone={tone[s.heir]} />
        <div><h3>{cap(nameN(s.heir, s.count))}<Ar size={19}>{HEIR_INFO[s.heir].ar}</Ar></h3>
          <p class="fa-sum"><b>{fracText(s.fraction)}</b><span>{money(s.amount)}</span></p>
          {s.count > 1 && <p class="fa-each">{fracText(s.each)} each, {money(s.amount / s.count)}</p>}
          <p>{tidy(s.basis)}</p><small><Verses text={s.ref}/></small></div>
      </li>)}</ul></section>}
    {res.remainder && <section class="fa-rest"><Star /><p><strong>{fracText(res.remainder)} of the estate, {money(res.net * num(res.remainder))}, has no heir on this list.</strong> The notes below say where it goes.</p></section>}
    {res.blocked.length > 0 && <section class="fa-blocked"><h2>Outside the estate</h2>
      <ul>{res.blocked.map(b => <li key={b.heir}><Star /><div><h3>{cap(nameN(b.heir, heirs[b.heir] ?? 1))}</h3><p>{tidy(b.reason)}</p></div></li>)}</ul></section>}
    <section class="fa-ask"><h2>Before anyone acts on this</h2>
      <ul>{[SCHOLAR_WARNING, ...res.warnings.filter(w => w !== SCHOLAR_WARNING)].map(w => <li key={w}>{tidy(w)}</li>)}</ul></section>
  </>;
}
