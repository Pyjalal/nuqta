import type { RouteDef } from '../../router';
export default { path: '/profile', title: 'Your progress', icon: 'star8', nav: 'more', order: 2, load: () => import('./Profile') } satisfies RouteDef;
