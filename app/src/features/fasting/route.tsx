export default { path: '/fasting', title: 'Fasting', icon: 'crescent', nav: 'more', order: 15, load: () => import('./Fasting') } satisfies import('../../router').RouteDef;
