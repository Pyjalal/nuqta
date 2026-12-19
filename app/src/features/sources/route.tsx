import type { RouteDef } from '../../router';
export default { path: '/sources', title: 'Sources', icon: 'book', nav: 'more', order: 31, load: () => import('./Sources') } satisfies RouteDef;
