import type { RouteDef } from '../../router';
export default { path: '/ask', title: 'Ask the sources', icon: 'search', nav: 'more', order: 30, load: () => import('./Ask') } satisfies RouteDef;
