import type { RouteDef } from '../../router';
export default { path: '/qibla', title: 'Qibla', icon: 'compass', nav: 'more', order: 10, load: () => import('./Qibla') } satisfies RouteDef;
