import type { RouteDef } from '../../router';
export default { path: '/tajweed', title: 'Recitation coach', icon: 'mic', nav: 'more', order: 6, load: () => import('./Tajweed') } satisfies RouteDef;
