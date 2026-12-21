export default { path: '/ask', title: 'Ask the sources', icon: 'search', nav: 'more', order: 30, load: () => import('./Ask') } satisfies import('../../router').RouteDef;
