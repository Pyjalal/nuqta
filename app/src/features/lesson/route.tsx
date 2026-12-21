export default { path: '/lesson/:packId/:unitId?', title: 'Lesson', icon: 'book', load: () => import('./Player') } satisfies import('../../router').RouteDef;
