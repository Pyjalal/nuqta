export default { path: '/calendar', title: 'Hijri calendar', icon: 'calendar', nav: 'more', order: 12, load: () => import('./Calendar') } satisfies import('../../router').RouteDef;
