// The frame of Today, written into app.html at build time (vite.config.ts): navigation and title show, and links work, before the script arrives.
// The app then takes over these same elements.
import { Fragment, type ComponentChildren, type ComponentClass, type FunctionComponent, type VNode } from 'preact';
import { AppNav } from './AppNav';
import { Icon } from './ui/Icon';

const escape = (text: string) => text.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const css = (style: Record<string, string | number>) => Object.entries(style).map(([k, v]) => k.replace(/[A-Z]/g, c => '-' + c.toLowerCase()) + ':' + v + (typeof v === 'number' ? 'px' : '')).join(';');
function html(node: ComponentChildren): string {
  if (node == null || typeof node === 'boolean') return '';
  if (Array.isArray(node)) return node.map(html).join('');
  if (typeof node !== 'object') return escape(String(node));
  const { type, props } = node as VNode<any>;
  if (type === Fragment) return html(props.children);
  if (typeof type === 'function') return html(type.prototype?.render ? new (type as ComponentClass<any>)(props).render(props) : (type as FunctionComponent<any>)(props));
  const attributes = Object.entries(props).map(([name, value]) => name === 'children' || value == null || value === false ? '' : ` ${name}="${escape(name === 'style' ? css(value as Record<string, string>) : String(value))}"`);
  return `<${type}${attributes.join('')}>${html(props.children)}</${type}>`;
}
export default html(<div class="app-layout">
  <AppNav path="/" wide/>
  <main id="main" class="app-main" tabindex={-1}><section class="screen"><header class="screen-header">
    <div class="header-pattern"/>
    <div class="screen-heading">
      <h1>Assalamu alaikum</h1>
      <div class="header-action"><a class="icon-button" href="#/settings" aria-label="Settings"><Icon name="gear" size={20}/></a></div>
      <span class="header-ar" lang="ar" dir="rtl" aria-hidden="true">السلام عليكم</span>
    </div>
  </header></section></main>
</div>);
