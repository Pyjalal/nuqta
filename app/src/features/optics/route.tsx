export default { path: '/optics', title: "Ibn al-Haytham’s Bench", icon: 'spark', nav: 'more', order: 2, load: () => import('./Optics') } satisfies import('../../router').RouteDef;
