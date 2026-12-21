export default { path: '/quran', title: "Qur’an", icon: 'book', nav: 'tab', order: 2, load: () => import('./Quran') } satisfies import('../../router').RouteDef;
