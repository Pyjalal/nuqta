import { options } from 'preact';

// Preact leaves numbers in `style` as they are, and the browser then ignores the rule. Here a plain number means pixels, as the types suggest.
const UNITLESS = /^(-|opacity|zIndex|order|flex(Grow|Shrink)?$|line|columnCount|font[WS].*t$|scale|aspect|animationIter|grid(Row|Column|Area)|fill|stroke|stop|tab|zoom)/;
const before = options.vnode;
options.vnode = node => {
  const style = typeof node.type === 'string' && (node.props as any).style;
  if (style && typeof style === 'object') {
    let copy: Record<string, unknown> | undefined;
    for (const key in style) if (typeof style[key] === 'number' && !UNITLESS.test(key)) (copy ??= { ...style })[key] = style[key] + 'px';
    if (copy) (node.props as any).style = copy;
  }
  before?.(node);
};
