import { signal, type Signal } from '@preact/signals';
const PREFIX = 'nuqta:';
const signals = new Map<string, Signal<unknown>>();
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
  const state = signals.get(key); if (state) state.value = val;
}
export function useStore<T>(key: string, def: T): Signal<T> {
  if (!signals.has(key)) signals.set(key, signal<unknown>(get(key, def)));
  return signals.get(key) as Signal<T>;
}
window.addEventListener('storage', e => {
  if (e.key?.startsWith(PREFIX)) { const state = signals.get(e.key.slice(PREFIX.length)); if (state && e.newValue) { try { state.value = JSON.parse(e.newValue); } catch { /* Ignore malformed cross-tab data. */ } } }
});
