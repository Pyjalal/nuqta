export default { path: '/reminders', title: 'Reminders', icon: 'calendar', nav: 'more', order: 20, load: () => import('./Reminders') } satisfies import('../../router').RouteDef;
