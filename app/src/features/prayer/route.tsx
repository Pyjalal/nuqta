export default { path: '/prayer', title: 'Prayer', icon: 'mihrab', nav: 'tab', order: 3, load: () => import('./Prayer') } satisfies import('../../router').RouteDef;
