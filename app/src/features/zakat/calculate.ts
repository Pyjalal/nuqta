export type ZakatInput = { cash: number; gold: number; silver: number; goods: number; receivables: number; debts: number; goldPrice: number; silverPrice: number; basis: 'silver' | 'gold'; lunarYear: boolean; currency: string };
export const initialZakat: ZakatInput = { cash: 0, gold: 0, silver: 0, goods: 0, receivables: 0, debts: 0, goldPrice: 0, silverPrice: 0, basis: 'silver', lunarYear: false, currency: 'MYR' };
export function calculateZakat(input: ZakatInput) {
  const valid = (value: number) => Number.isFinite(value) && value >= 0;
  const fields = [input.cash, input.gold, input.silver, input.goods, input.receivables, input.debts, input.goldPrice, input.silverPrice];
  const missing: string[] = [];
  if (fields.some(value => !valid(value))) missing.push('Valid non-negative amounts');
  if ((input.gold > 0 || input.basis === 'gold') && input.goldPrice <= 0) missing.push('Gold price per gram');
  if ((input.silver > 0 || input.basis === 'silver') && input.silverPrice <= 0) missing.push('Silver price per gram');
  const gross = input.cash + input.gold * input.goldPrice + input.silver * input.silverPrice + input.goods + input.receivables;
  const net = Math.max(0, gross - input.debts);
  const nisab = input.basis === 'silver' ? 612.36 * input.silverPrice : 87.48 * input.goldPrice;
  const ready = missing.length === 0;
  const reachesNisab = ready && net >= nisab && nisab > 0;
  const estimate = reachesNisab ? net * .025 : 0;
  return { gross, net, nisab, ready, missing, reachesNisab, estimate, due: reachesNisab && input.lunarYear };
}
