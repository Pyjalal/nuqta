import type { RouteDef } from '../../router';
export default { path: '/wisdom', title: 'House of Wisdom', icon: 'star8', nav: 'more', order: 0, load: () => import('./Wisdom') } satisfies RouteDef;
