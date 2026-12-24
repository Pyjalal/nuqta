import { UpdateNotice } from './UpdateNotice';
import './styles/illumination.css';
import { Component, type ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useState } from 'preact/hooks';
import { signal } from '@preact/signals';
import { useRoute, navigate, openScreen, screenOf } from './router';
import { engine } from './engine';
import { get, set, useStore } from './store';
import { watchFirstPaint, whenIdle } from './idle';
import { AppNav } from './AppNav';
import { LiveBackground } from './art';
import { ToastHost, Button } from './ui';
import { startPrefetch } from './ui/prefetch';

const reload = () => location.reload();
function Problem({ title, text, action, onClick }: { title: string; text: string; action: string; onClick: () => void }) {
  return <div class="route-error"><h1>{title}</h1><p>{text}</p><Button onClick={onClick}>{action}</Button></div>;
}
class RouteBoundary extends Component<{ children: ComponentChildren }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() { return { error: true }; }
  render() {
    return this.state.error ? <Problem title="A moment to begin again" text="This screen could not open. Your saved learning is still on this device." action="Try again" onClick={reload}/> : this.props.children;
  }
}

function Outlet({ ready }: { ready: boolean }) {
  const { route, params, path } = useRoute();
  const [failed, setFailed] = useState(false), [, redraw] = useState({});
  const View = route && screenOf(route);
  useLayoutEffect(() => {
    if (!route || View) return;
    let active = true;
    setFailed(false);
    openScreen(route).then(() => { if (active) redraw({}); }, () => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [route]);
  if (!route) return <Problem title="A path yet to be found" text="This address does not match a Nuqta screen." action="Return to Today" onClick={() => navigate('/')}/>;
  if (View && ready) return <RouteBoundary key={path}><View params={params} {...params}/></RouteBoundary>;
  if (failed && !View) return <Problem title="This page is not available offline yet" text="Reconnect once to save this part of Nuqta on your device." action="Try again" onClick={reload}/>;
  return <div class="loading-pattern" role="status"><img alt="" width="72" height="72" src="./icons/icon.svg"/><p>Opening your next page…</p></div>;
}

const wideQuery = matchMedia('(min-width:900px)'), wide = signal(wideQuery.matches);
wideQuery.addEventListener('change', () => { wide.value = wideQuery.matches; });

const starting = engine.ready().catch(() => {});
export default function App() {
  const { path } = useRoute();
  const theme = useStore('theme', 'light').value, themeSeed = useStore('themeSeed', 0).value;
  const [ready, setReady] = useState(engine.routeReady), [settled, setSettled] = useState(false);
  const tick = engine.changed.value;
  // A link into a room or lesson opens it at once. Setup waits for the first visit to Today.
  const setup = path === '/' && !get('onboarded', false);
  useLayoutEffect(() => { starting.then(() => setReady(true)); }, []);
  useLayoutEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { if (setup) navigate('/onboarding'); }, [setup]);
  useEffect(() => { if (ready) try { set('streak', engine.streak().days); } catch {} }, [ready, tick]);
  useEffect(() => { watchFirstPaint(); startPrefetch(); whenIdle(() => setSettled(true)); }, []);
  useEffect(() => {
    if (!ready || !settled) return;
    let stop: (() => void) | undefined, gone = false;
    import('./features/reminders/scheduler').then(m => { if (!gone) stop = m.initReminders(); }).catch(() => {});
    return () => { gone = true; stop?.(); };
  }, [ready, settled]);
  return <div class="app-layout" data-bare={path === '/onboarding' || undefined}>
    {settled && <LiveBackground seed={themeSeed} theme={theme} route={path}/>}
    <a href="#main" class="skip-link" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
    <AppNav path={path} wide={wide.value}/>
    <main id="main" class="app-main" tabIndex={-1}><UpdateNotice home={path === '/'}/><Outlet ready={ready && !setup}/></main>
    <ToastHost/>
  </div>;
}
