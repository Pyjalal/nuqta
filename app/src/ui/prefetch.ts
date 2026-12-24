import { openScreen, routes } from '../router';

// A screen's code is fetched when a finger or pointer reaches its link, before the tap completes.
const room = (path: string) => path.split('?')[0].split('/')[1] || '';
/** Fetches the code behind an address such as `/lesson` or `#/learn?pack=wudu`. */
export const prefetch = (path: string) => { const route = routes.find(route => room(route.path) === room(path)); if (route) openScreen(route).catch(() => {}); };
const reach = (event: Event) => {
  const href = (event.target as Element).closest?.('a[href^="#/"]')?.getAttribute('href');
  if (href) prefetch(href);
};
/** Called once by the app. This folder must not act by itself: the build drops what no screen uses from it. */
export function startPrefetch() {
  for (const type of ['pointerdown', 'pointerover', 'focusin']) document.addEventListener(type, reach, { passive: true });
  // The main tabs follow once the app has settled, unless the learner is saving data.
  const link = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (link?.saveData || link?.effectiveType?.includes('2g')) return;
  const tabs = routes.filter(route => route.nav === 'tab');
  const next = () => {
    const tab = tabs.shift();
    if (tab) openScreen(tab).catch(() => {}).then(() => (window.requestIdleCallback ?? setTimeout)(next));
  };
  setTimeout(next, 4000);
}
