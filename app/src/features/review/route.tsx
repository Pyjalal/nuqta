export default { path: '/review', title: 'Review', icon: 'spark', nav: 'more', order: 1, load: () => import('./Review') } satisfies import('../../router').RouteDef;
