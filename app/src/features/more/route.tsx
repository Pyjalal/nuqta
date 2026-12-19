import type { RouteDef } from '../../router';
export default {path:'/more',title:'More',icon:'more',nav:'tab',order:4,load:()=>import('./More')} satisfies RouteDef;
