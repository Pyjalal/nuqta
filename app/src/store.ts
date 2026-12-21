import { signal, type Signal } from '@preact/signals';
const PREFIX = 'nuqta:';
const signals = new Map<string, {state:Signal<unknown>; fallback:unknown}>();
// Use for read-only projections only. Compare the saved value on every call so
// imports, storage clears and changes from other tabs take effect immediately.
export function cachedReader<T>(key: string, fallback: T) {
  let previous: string | null = null;
  let snapshot = fallback;
  return (): T => {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (raw !== previous) {
        snapshot = raw === null ? fallback : JSON.parse(raw) as T;
        previous = raw;
      }
      return snapshot;
    } catch { return fallback; }
  };
}
export function get<T>(key: string, def: T): T {
  try { const raw = localStorage.getItem(PREFIX + key); return raw === null ? def : JSON.parse(raw) as T; } catch { return def; }
}
export function set<T>(key: string, val: T): void {
  localStorage.setItem(PREFIX + key, JSON.stringify(val));
  const state = signals.get(key)?.state; if (state) state.value = val;
}
export function useStore<T>(key: string, def: T): Signal<T> {
  if (!signals.has(key)) signals.set(key, {state:signal<unknown>(get(key, def)),fallback:def});
  return signals.get(key)!.state as Signal<T>;
}
window.addEventListener('storage', e => {
  if(e.storageArea && e.storageArea!==localStorage)return;
  for(const [key,{state,fallback}] of signals)
    if(e.key===null || e.key===PREFIX+key)state.value=get(key,fallback);
});
