export default { path: '/observatory', title: 'The Observatory', icon: 'compass', nav: 'more', order: 15, load: () => import('./Observatory') } satisfies import('../../router').RouteDef;
