import type { RouteDef } from '../../router';
export default { path: '/mosques', title: 'Nearby mosques', icon: 'minaret', nav: 'more', order: 11, load: () => import('./Mosques') } satisfies RouteDef;
