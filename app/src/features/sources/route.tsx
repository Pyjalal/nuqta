export default { path: '/sources', title: 'Sources', icon: 'book', nav: 'more', order: 31, load: () => import('./Sources') } satisfies import('../../router').RouteDef;
