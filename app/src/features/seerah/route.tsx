import type { RouteDef } from '../../router';
export default { path: '/seerah', title: 'Seerah quest', icon: 'map', nav: 'more', order: 7, load: () => import('./Seerah') } satisfies RouteDef;
