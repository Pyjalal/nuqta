export default { path: '/words', title: "Words of the Qur'an", icon: 'book', nav: 'more', order: 29, load: () => import('./Words') } satisfies import('../../router').RouteDef;
