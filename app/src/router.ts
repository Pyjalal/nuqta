import { signal } from '@preact/signals';
import type { ComponentType } from 'preact';

export type Screen = ComponentType<any>;
/** A screen either comes with the app (`view`) or is fetched when it is first opened (`load`). */
export type RouteDef = { path: string; title: string; icon: string; nav?: 'tab' | 'more'; order?: number } & ({ view: Screen; load?: undefined } | { load: () => Promise<{ default: Screen }>; view?: Screen });
const modules = import.meta.glob<{ default: RouteDef }>('./features/*/route.tsx', { eager: true });
export const routes: RouteDef[] = Object.values(modules).map(m => m.default).sort((a, b) => (a.order ?? 100) - (b.order ?? 100));

const opened = new Map<RouteDef, Screen>();
/** The screen of a route, if its code is already here. */
export const screenOf = (route: RouteDef) => route.view ?? opened.get(route);
/** Fetches the code of a route's screen. */
export async function openScreen(route: RouteDef): Promise<void> { if (!screenOf(route)) opened.set(route, (await route.load!()).default); }

export type RouteState = { path: string; params: Record<string, string>; route: RouteDef | undefined };

const split = (path: string) => path.split('/').filter(Boolean);
/** The values of a pattern such as /lesson/:pack/:unit?, or undefined when the path does not fit it. */
function match(pattern: string, path: string): Record<string, string> | undefined {
  const parts = split(pattern), given = split(path), params: Record<string, string> = {};
  if (given.length > parts.length) return;
  for (const [i, part] of parts.entries()) {
    const value = given[i];
    if (!part.startsWith(':')) { if (part !== value) return; continue; }
    if (value === undefined) { if (part.endsWith('?')) continue; return; }
    const key = part.slice(1).replace('?', '');
    try { params[key] = decodeURIComponent(value); } catch { params[key] = value; }
  }
  return params;
}
function resolve(): RouteState {
  const path = location.hash.replace(/^#/, '').split('?')[0] || '/';
  for (const route of routes) { const params = match(route.path, path); if (params) return { path, params, route }; }
  return { path, params: {}, route: undefined };
}
const current = signal<RouteState>(resolve());
window.addEventListener('hashchange', () => { current.value = resolve(); window.scrollTo({ top: 0 }); });
export function navigate(path: string) {
  const target = path.startsWith('#') ? path.slice(1) : path;
  if (current.value.path === target) current.value = resolve(); else location.hash = target;
}
export function useRoute() { return current.value; }
