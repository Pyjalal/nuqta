import { type ComponentChildren, type JSX } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { signal } from '@preact/signals';
import { hash } from '../core';
import { Pattern } from '../art';
import { Icon } from './Icon';
import { useStore } from '../store';
import { useRoute } from '../router';
export { prefetch } from './prefetch';
export { Icon } from './Icon';
export type { IconName } from './Icon';
export { useAfterPaint, useMedia } from './hooks';
export const cx = (...items: (string|false|null|undefined)[]) => items.filter(Boolean).join(' ');
type Children = { children?: ComponentChildren; className?: string };
// The screen's name in Arabic, shown beside the English title.
const arabicTitles:Record<string,string>={'/':'السلام عليكم','/learn':'تعلّم','/quran':'القرآن الكريم','/prayer':'الصلاة','/qibla':'القبلة','/mosques':'المساجد','/calendar':'التقويم الهجري','/dhikr':'الذكر','/zakat':'الزكاة','/fasting':'الصيام','/hifz':'الحفظ','/tajweed':'التجويد','/seerah':'السيرة النبوية','/review':'المراجعة','/wisdom':'بيت الحكمة','/ask':'اسأل','/sources':'المصادر','/settings':'الإعدادات','/reminders':'التذكير','/gallery':'الزخرفة','/words':'كلمات القرآن','/optics':'المناظر','/faraid':'الفرائض','/rihla':'الرحلة','/observatory':'المرصد'};
export function Screen({title,back,seed,children,action}: Children & {title:string;back?:boolean|string|(()=>void);seed?:number;action?:ComponentChildren}) {
  const themeSeed=useStore('themeSeed',0).value;
  const arabic=arabicTitles['/'+(useRoute().path.split('/')[1]||'')];
  return <section class="screen">
    <header class="screen-header">
      <div class="header-pattern"><Pattern seed={themeSeed || (seed ?? hash(title+new Date().toDateString()))} gold={!themeSeed}/></div>
      <div class="screen-heading">
        {back && <button class="icon-button" aria-label="Go back" onClick={()=> typeof back==='function'?back():typeof back==='string'?location.hash=back:history.back()}><Icon name="back"/></button>}
        <h1>{title}</h1>
        {action && <div class="header-action">{action}</div>}
        {arabic && <span class="header-ar" lang="ar" dir="rtl" aria-hidden="true">{arabic}</span>}
      </div>
    </header>
    <div class="screen-content">{children}</div>
  </section>;
}
export function Button({variant='primary',className,children,...props}: Children & Omit<JSX.IntrinsicElements['button'],'className'> & {variant?:'primary'|'ghost'|'gold'}) { return <button {...props} class={cx('button',`button-${variant}`,className)}>{children}</button>; }
export function Card({children,onClick,frame=true,className}:Children & {onClick?:()=>void;frame?:boolean}) { return onClick?<button class={cx('card','card-button',frame&&'framed',className)} onClick={onClick}>{children}</button>:<div class={cx('card',frame&&'framed',className)}>{children}</div>; }
export function ProgressRosette({value,size=100,label,caption}: {value:number;size?:number;label?:string;caption?:string}) { const v=Math.max(0,Math.min(1,value));return <div class="progress-rosette" role="progressbar" aria-valuenow={Math.round(v*100)} aria-valuemin={0} aria-valuemax={100} aria-label={label||'Progress'} style={{width:size,height:size}}><svg viewBox="0 0 100 100" aria-hidden="true">{Array.from({length:12},(_,i)=><path key={i} d="M50 7Q68 22 50 36Q32 22 50 7Z" transform={`rotate(${i*30} 50 50)`} fill={i<Math.round(v*12)?'var(--gold)':'var(--line)'} stroke="var(--surface)" stroke-width="2"/>)}<circle cx="50" cy="50" r="20" fill="var(--surface)"/></svg><span aria-hidden="true" style={{fontSize:Math.min(18, size * .19)}}>{caption ?? (label && label.length <= 8 ? label : `${Math.round(v*100)}%`)}</span></div>; }
export function Sheet({open,onClose,children}:Children & {open:boolean;onClose:()=>void}) { const ref=useRef<HTMLDialogElement>(null);useEffect(()=>{if(open&&!ref.current?.open)ref.current?.showModal();else if(!open&&ref.current?.open)ref.current?.close();},[open]);return <dialog ref={ref} class="sheet" onCancel={onClose} onClick={e=>{if(e.target===e.currentTarget)onClose();}}><div class="sheet-body"><button class="sheet-close button button-ghost" onClick={onClose}>Close</button>{children}</div></dialog>; }
const messages=signal<{id:number;text:string}[]>([]);let toastId=0;
export function toast(text:string) {const id=++toastId;messages.value=[...messages.value,{id,text}];setTimeout(()=>messages.value=messages.value.filter(m=>m.id!==id),4500);}
export function ToastHost(){return <div class="toast-host" role="status" aria-live="polite">{messages.value.map(m=><div class="toast" key={m.id}><Icon name="check" size={18}/>{m.text}</div>)}</div>;}
export function Chip({children,active,onClick,className}:Children & {active?:boolean;onClick?:()=>void}) {return onClick?<button class={cx('chip',active&&'active',className)} onClick={onClick} aria-pressed={active}>{children}</button>:<span class={cx('chip',active&&'active',className)}>{children}</span>;}
export function Tabs<T extends string>({tabs,items,value,onChange,children}: {tabs?:readonly (T|{value:T;label:string})[];items?:readonly (T|{value:T;label:string})[];value?:T;onChange?:(v:T)=>void;children?:ComponentChildren}) {return <div class="tabs" role="tablist">{(tabs||items||[]).map(t=>{const v=typeof t==='string'?t:t.value;return <button role="tab" aria-selected={v===value} class={cx('tab',v===value&&'active')} onClick={()=>onChange?.(v)}>{typeof t==='string'?t:t.label}</button>;})}{children}</div>;}
export function Empty({title,hint}:{title:string;hint:string}){return <div class="empty"><Icon name="star8" size={44}/><h2>{title}</h2><p>{hint}</p></div>;}
export function Ar({children,size=28}:Children & {size?:number|string}){return <span class="arabic" dir="rtl" lang="ar" style={{fontSize:size}}>{children}</span>;}
/** Text whose “Qur’an 4:12” references open the reader at that ayah. */
export function Verses({text}:{text:string}){return <>{text.split(/(Qur[’']an \d+:\d+)/).map((part,i)=>i%2?<a class="verse-link" href={'#/quran?at='+part.slice(7)}>{part}</a>:part)}</>;}
