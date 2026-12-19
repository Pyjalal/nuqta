/** Conductance-matrix solver. Node 0 = ground; node 1 = ideal voltage source. */
export type Branch = { a: number; b: number; r: number; emf?: number };
export type Mode = 'led' | 'divider' | 'series' | 'parallel' | 'rc';
export type Settings = { mode: Mode; supply: number; r1: number; r2: number; capacitance: number; closed: boolean };
export function nodal(source: number, branches: Branch[], injection = 0): number[] {
  const a = [[0, 0, injection], [0, 0, 0]];
  for (const branch of branches) {
    const g = 1 / branch.r;
    for (const [n, other, sign] of [[branch.a, branch.b, 1], [branch.b, branch.a, -1]]) {
      if (n < 2) continue;
      const row = a[n - 2]; row[n - 2] += g;
      if (other >= 2) row[other - 2] -= g;
      else row[2] += g * (other === 1 ? source : 0);
      row[2] += sign * g * (branch.emf ?? 0);
    }
  }
  for (let i = 0; i < 2; i++) if (!a[i][i]) a[i][i] = 1;
  for (let i = 0; i < 2; i++) {
    const pivot = a[i][i];
    if (Math.abs(pivot) < 1e-16) throw new Error('Circuit has no reference potential.');
    for (let j = i; j < 3; j++) a[i][j] /= pivot;
    for (let k = 0; k < 2; k++) if (k !== i) { const f = a[k][i]; for (let j = i; j < 3; j++) a[k][j] -= f * a[i][j]; }
  }
  return [0, source, a[0][2], a[1][2]];
}
export function solve(s: Settings, capacitorVoltage = 0) {
  const source = s.closed ? s.supply : 0;
  let branches: Branch[] = [{ a: 1, b: 2, r: s.r1 }];
  if (s.mode === 'series') branches = [{ a: 1, b: 3, r: s.r1 }, { a: 3, b: 2, r: s.r2 }];
  if (s.mode === 'parallel') branches.push({ a: 1, b: 2, r: s.r2 });
  if (s.mode === 'divider') branches.push({ a: 2, b: 0, r: s.r2 });
  const led = ['led', 'series', 'parallel'].includes(s.mode);
  let volts = nodal(source, branches);
  // Piecewise-linear red LED: 2 V threshold plus 10 ohm dynamic resistance.
  if (led) { branches.push({ a: 2, b: 0, r: volts[2] > 2 ? 10 : Infinity, emf: 2 }); volts = nodal(source, branches); }
  const ledCurrent = led ? Math.max(0, (volts[2] - 2) / 10) : 0;
  if (s.mode === 'rc') volts[2] = capacitorVoltage;
  const currents = branches.map(b => (volts[b.a] - volts[b.b] - (b.emf ?? 0)) / b.r);
  const supplyCurrent = branches.reduce((sum, b, i) => sum + (b.a === 1 ? currents[i] : b.b === 1 ? -currents[i] : 0), 0);
  const rth = nodal(0, [{ a: 1, b: 2, r: s.r1 }], 1)[2];
  return { volts, branches, currents, supplyCurrent, ledCurrent, brightness: Math.min(1, ledCurrent / .02), unsafe: ledCurrent > .02, power: currents[0] ** 2 * s.r1, tau: rth * s.capacitance };
}
/** Exact first-order solution for this one-capacitor network. */
export function charge(previous: number, target: number, dt: number, tau: number) {
  return target + (previous - target) * Math.exp(-Math.max(0, dt) / tau);
}
