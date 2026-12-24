import { Component, createElement, type ComponentType, type FunctionComponent } from 'preact';

/** Draws a view again only when one of its props changes. */
export function memo<P extends object>(View: FunctionComponent<P>): ComponentType<P> {
  return class extends Component<P> {
    shouldComponentUpdate(next: any) {
      const now: any = this.props, keys = Object.keys(next);
      return keys.length !== Object.keys(now).length || keys.some(key => next[key] !== now[key]);
    }
    render() { return createElement(View, this.props as any); }
  };
}
