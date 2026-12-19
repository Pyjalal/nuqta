import type { RouteDef } from '../../router';
export default {path:'/settings',title:'Settings',icon:'gear',nav:'more',order:99,load:()=>import('./Settings')} satisfies RouteDef;
