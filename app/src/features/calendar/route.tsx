import type { RouteDef } from '../../router';
export default { path: '/calendar', title: 'Hijri calendar', icon: 'calendar', nav: 'more', order: 12, load: () => import('./Calendar') } satisfies RouteDef;
