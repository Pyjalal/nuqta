import type { RouteDef } from '../../router';
export default { path: '/zakat', title: 'Zakat calculator', icon: 'scale', nav: 'more', order: 14, load: () => import('./Zakat') } satisfies RouteDef;
