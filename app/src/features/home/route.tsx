import type { RouteDef } from '../../router';
export default {path:'/',title:'Today',icon:'star8',nav:'tab',order:0,load:()=>import('./Home')} satisfies RouteDef;
