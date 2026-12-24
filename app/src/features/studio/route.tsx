export default { path: '/studio', title: 'Girih Studio', icon: 'compass', nav: 'more', order: 3, load: () => import('./Studio') } satisfies import('../../router').RouteDef;
