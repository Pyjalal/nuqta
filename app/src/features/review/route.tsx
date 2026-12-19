import type { RouteDef } from '../../router';
export default { path: '/review', title: 'Review', icon: 'spark', nav: 'more', order: 1, load: () => import('./Review') } satisfies RouteDef;
