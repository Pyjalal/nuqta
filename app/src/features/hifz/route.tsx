import type { RouteDef } from '../../router';
export default { path: '/hifz', title: 'Memorise', icon: 'book', nav: 'more', order: 5, load: () => import('./Hifz') } satisfies RouteDef;
