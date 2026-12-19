import { signal } from '@preact/signals';
import type { ComponentType } from 'preact';
export type RouteDef = {path:string;title:string;icon:string;nav?:'tab'|'more';order?:number;load:()=>Promise<{default:ComponentType<any>}>};
const modules=import.meta.glob<{default:RouteDef}>('./features/*/route.tsx',{eager:true});
export const routes:RouteDef[]=Object.values(modules).map(m=>m.default).sort((a,b)=>(a.order??100)-(b.order??100));
export type RouteState={path:string;params:Record<string,string>;route:RouteDef|undefined};
function resolve():RouteState {const path=location.hash.replace(/^#/,'').split('?')[0]||'/';for(const route of routes){const keys:string[]=[];const parts=route.path.split('/').map(part=>{if(!part.startsWith(':'))return part;const opt=part.endsWith('?');keys.push(part.slice(1).replace('?',''));return opt?'(?:([^/]+))?':'([^/]+)';});const rx=parts.join('/').replace(/\/\(\?:\(\[\^\/\]\+\)\)\?/g,'(?:/([^/]+))?');const match=path.match(new RegExp('^'+rx+'/?$'));if(match){const params:Record<string,string>={};keys.forEach((key,i)=>{try{if(match[i+1]===undefined)return;params[key]=decodeURIComponent(match[i+1]);}catch{params[key]=match[i+1];}});return {path,params,route};}}return {path,params:{},route:undefined};}
const current=signal<RouteState>(resolve());
window.addEventListener('hashchange',()=>{current.value=resolve();window.scrollTo({top:0});});
export function navigate(path:string){const target=path.startsWith('#')?path.slice(1):path;if(current.value.path===target)current.value=resolve();else location.hash=target;}
export function useRoute(){return current.value;}
