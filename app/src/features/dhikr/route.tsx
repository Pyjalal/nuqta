export default { path: '/dhikr', title: 'Dhikr', icon: 'beads', nav: 'more', order: 13, load: () => import('./Dhikr') } satisfies import('../../router').RouteDef;
