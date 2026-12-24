import { Shamsa } from './art';
import { Icon } from './ui/Icon';
import { routes, type RouteDef } from './router';

const tabs = routes.filter(r => r.nav === 'tab');
const shortcuts = ['/wisdom', '/review', '/hifz', '/words', '/ask', '/profile', '/settings'].flatMap(p => routes.find(r => r.path === p) ?? []);

/** `wide` adds the brand and the shortcuts, which narrow screens do not show. */
export function AppNav({ path, wide }: { path: string; wide: boolean }) {
  const link = (route: RouteDef) => {
    const inside = path === route.path || (route.path === '/more' && routes.some(r => r.path === path && r.nav === 'more'));
    return <a key={route.path} href={'#' + route.path} class={'nav-link ' + (inside ? 'active' : '')} aria-current={path === route.path ? 'page' : undefined}>
      <Icon name={route.icon}/><span>{route.title}</span>
    </a>;
  };
  return <nav class="app-nav" aria-label="Main navigation">
    {wide && <a class="brand" href="#/"><span class="brand-seal"><Shamsa size={56}/></span>nuqta<span class="arabic" style={{ fontSize: 20 }}>نقطة</span></a>}
    {tabs.map(link)}
    {wide && <div class="rail-more">{shortcuts.map(link)}</div>}
  </nav>;
}
