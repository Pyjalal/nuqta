import type { RouteDef } from '../../router';
export default { path: '/prayer', title: 'Prayer', icon: 'mihrab', nav: 'tab', order: 3, load: () => import('./Prayer') } satisfies RouteDef;
