import type { RouteDef } from '../../router';
export default { path: '/create', title: 'Make your own path', icon: 'path', nav: 'more', order: 3, load: () => import('./Create') } satisfies RouteDef;
