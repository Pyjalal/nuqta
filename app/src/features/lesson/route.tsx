import type { RouteDef } from '../../router';
export default { path: '/lesson/:packId/:unitId?', title: 'Lesson', icon: 'book', load: () => import('./Player') } satisfies RouteDef;
