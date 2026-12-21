export default { path: '/circuit', title: 'Circuit Workshop', icon: 'spark', nav: 'more', order: 1, load: () => import('./Circuit') } satisfies import('../../router').RouteDef;
