import type { RouteDef } from '../../router';
export default { path: '/create', title: 'Teach me anything', icon: 'path', nav: 'more', order: 3, load: () => import('./Create') } satisfies RouteDef;
