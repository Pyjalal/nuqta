import { get, set } from '../../store';
export function readLocal<T>(key: string, fallback: T): T { return get(key, fallback); }
export function writeLocal<T>(key: string, value: T): void {
  try { set(key, value); } catch { /* Reading remains available when browser storage is disabled. */ }
}
export function dayKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
