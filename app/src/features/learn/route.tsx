export default { path: '/learn', title: 'Learn', icon: 'path', nav: 'tab', order: 1, load: () => import('./Learn') } satisfies import('../../router').RouteDef;
