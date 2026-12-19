import type { RouteDef } from '../../router';
export default { path: '/circuit', title: 'Circuit Workshop', icon: 'spark', nav: 'more', order: 1, load: () => import('./Circuit') } satisfies RouteDef;
