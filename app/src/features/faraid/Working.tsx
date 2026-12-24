import { useState } from 'preact/hooks';
import { Button } from '../../ui';
import { fracText, type Estate, type Frac, type HeirId, type Result } from './solver';
import { Star } from './Disc';
import { cap, fixedShares, fmt, joined, lcm, nameN, num, plus, shortN, tidy } from './shared';

type Seg = { heir: HeirId; before: number; after: number; parts: number; final: number };

export function Working({ res, estate, money, tone, who }: { res: Result; estate: Estate; money: (v: number) => string; tone: Partial<Record<HeirId, number>>; who: 'male' | 'female' }) {
  const [after, setAfter] = useState(false);
  if (!res.shares.length) return <p class="fa-alert">There is no listed heir to work through. Add a relative on the first tab.</p>;
  const fixed = fixedShares(res.steps);
  const base = res.awl?.[0] ?? [...fixed.values()].reduce((b, f) => lcm(b, f[1]), 1);
  const sum = [...fixed.values()].reduce<Frac>((s, f) => plus(s, f), [0, 1]);
  const used = num(sum) * base, room = Math.max(1, num(sum));
  const segs: Seg[] = res.shares.map(s => { const f = fixed.get(s.heir); return { heir: s.heir, before: f ? num(f) : 0, after: num(s.fraction), parts: f ? num(f) * base : 0, final: num(s.fraction) * res.base }; });
  const takers = res.shares.filter(s => !fixed.has(s.heir) || num(fixed.get(s.heir)!) < num(s.fraction) - 1e-9);
  const names = joined(takers.map(s => `the ${shortN(s.heir, s.count)}`));
  const left = Math.round(base - used);
  const counts = segs.filter(s => s.parts).map(s => s.parts).join(' + ');
  const change = res.awl ? `Raise the base to ${res.awl[1]}` : res.radd ? 'Return what is left' : takers.length ? 'Give out what is left' : '';
  const say = !after
    ? res.awl ? `Counted in parts of ${base}, the fixed shares need ${counts} = ${used} parts. The estate has only ${base}.`
      : !fixed.size ? 'Nobody here has a fixed share, so the whole estate waits for the residuaries.'
        : left ? `Counted in parts of ${base}, the fixed shares use ${segs.filter(s => s.parts).length > 1 ? `${counts} = ` : ''}${used}. ${left === 1 ? 'One part is' : `${left} parts are`} left.`
          : `Counted in parts of ${base}, the fixed shares use ${counts} = ${base}. Nothing is left over.`
    : res.awl ? `Cut the same estate into ${res.awl[1]} parts instead. Everyone keeps the same number of parts, and every part is a little smaller. This is ‘awl.`
      : res.radd ? `No residuary is present, so what was left returns to ${names} in proportion to the fixed shares. This is radd.${res.shares.some(s => s.heir === 'husband' || s.heir === 'wife') ? ' The spouse’s share does not grow.' : ''}`
        : `What is left goes to ${names}${res.base !== base ? `. The base becomes ${res.base} so that everyone holds whole parts` : ''}.`;
  let x = 0;
  const steps: { text: string; sub: string[] }[] = [];
  // The solver writes money as plain figures; group the thousands for reading.
  for (const s of res.steps.map(t => t.replace(/\b\d+\.\d\d\b/g, m => fmt(+m)))) if (s.startsWith('  ') && steps.length) steps[steps.length - 1].sub.push(s.trim()); else steps.push({ text: s, sub: [] });
  const paid: [string, number][] = [['Everything owned', estate.gross], ['Funeral', -estate.funeral], ['Debts', -estate.debts], ['Bequest', -res.bequestApplied]];

  return <div class="fa-working">
    <p class="fa-family-line">{who === 'male' ? 'A man' : 'A woman'} died, leaving {joined([...res.shares.map(s => nameN(s.heir, s.count)), ...res.blocked.map(b => nameN(b.heir, 1))].map(n => (/^\d/.test(n) ? n : `a ${n}`)))}.</p>
    <section class="fa-stage fa-parts" aria-label="The common base">
      <header><h2>{after ? `${res.base} parts` : base > 1 || fixed.size ? `${base} parts` : 'The whole estate'}</h2>{(res.awl || res.radd) && <span>{res.awl ? '‘Awl' : 'Radd'}</span>}</header>
      <div class="fa-track" role="img" aria-label={say}>
        <div class="fa-frame" style={{ width: `${100 / room}%` }}><span>the whole estate</span></div>
        {segs.map(s => { const w = (after ? s.after : s.before) / room, l = x; x += w; const k = Math.round(after ? s.final : s.parts); return <div key={s.heir} data-seg={s.heir} class={`fa-seg t${tone[s.heir]}`} style={{ left: `${l * 100}%`, width: `${w * 100}%`, '--cut': k > 0 && (after ? res.base : base) <= 60 ? `${100 / k}%` : '100%' }}>{w > .055 && <b>{k}</b>}</div>; })}
        {!after && num(sum) < 1 && <div class="fa-seg gap" style={{ left: `${x * 100}%`, width: `${(1 - x) * 100}%` }}>{1 - x > .055 && <b>{left}</b>}</div>}
        {after && res.remainder && <div class="fa-seg gap" style={{ left: `${x * 100}%`, width: `${(1 - x) * 100}%` }} />}
      </div>
      {res.awl && <p class={'fa-over' + (after ? ' gone' : '')} style={{ width: `${(1 - 1 / room) * 100}%` }}>{used - base} too many</p>}
      <p class="fa-say" role="status">{say}</p>
      {change && <Button variant="gold" onClick={() => setAfter(a => !a)}>{after ? 'Show it before' : change}</Button>}
    </section>
    <div class="fa-table"><table><thead><tr><th>Heir</th><th>Fixed share</th><th>Final share</th><th>Receives</th></tr></thead>
      <tbody>{res.shares.map((s, i) => { const f = fixed.get(s.heir); return <tr key={s.heir}><th scope="row"><Star tone={tone[s.heir]} />{shortN(s.heir, s.count)}</th>
        <td>{f ? <>{fracText(f)}<small>{segs[i].parts} of {base}</small></> : <small>what is left</small>}</td>
        <td>{fracText(s.fraction)}<small>{Math.round(segs[i].final)} of {res.base}</small></td><td>{money(s.amount)}</td></tr>; })}
        {res.remainder && <tr><th scope="row"><Star />no listed heir</th><td /><td>{fracText(res.remainder)}</td><td>{money(res.net * num(res.remainder))}</td></tr>}</tbody></table></div>
    {(estate.funeral > 0 || estate.debts > 0 || estate.bequest > 0) && <ol class="fa-flow">{paid.filter(([, v]) => v).map(([k, v]) => <li key={k}><span>{k}</span><b>{v < 0 ? '− ' : ''}{money(Math.abs(v))}</b></li>)}<li><span>For the heirs</span><b>{money(res.net)}</b></li></ol>}
    <h2>Every step</h2>
    <ol class="fa-steps">{steps.map((s, i) => <li key={i}><p>{tidy(s.text)}</p>{s.sub.length > 0 && <ul>{s.sub.map(t => <li key={t}>{cap(tidy(t))}</li>)}</ul>}</li>)}</ol>
    {res.blocked.length > 0 && <><h2>Who is left out</h2><ul class="fa-plain">{res.blocked.map(b => <li key={b.heir}><strong>{cap(nameN(b.heir, 1))}.</strong> {tidy(b.reason)}</li>)}</ul></>}
    <h2>Where the rules come from</h2>
    <ul class="fa-plain">{res.shares.map(s => <li key={s.heir}><strong>{cap(nameN(s.heir, s.count))}.</strong> {s.ref}</li>)}</ul>
    <h2>Before anyone acts on this</h2>
    <ul class="fa-plain">{res.warnings.map(w => <li key={w}>{tidy(w)}</li>)}</ul>
  </div>;
}
