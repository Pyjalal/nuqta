import type { RouteDef } from '../../router';

export default {
  path: '/gallery', title: 'Pattern atlas', icon: 'star8', nav: 'more', order: 16,
  load: () => import('./Gallery'),
} satisfies RouteDef;
