import type { RouteDef } from '../../router';
export default {path:'/onboarding',title:'Begin',icon:'spark',load:()=>import('./Onboarding')} satisfies RouteDef;
