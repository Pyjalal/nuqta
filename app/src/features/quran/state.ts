import { get, set } from '../../store';
export {get as readLocal};
export function writeLocal<T>(key: string, value: T): void {
  try { set(key, value); } catch { /* Reading remains available when browser storage is disabled. */ }
}
export { dateKey as dayKey } from '../../engine/pure';
