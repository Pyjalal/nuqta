import { useEffect, useState } from 'preact/hooks';
import { engine } from '../../engine';

export function useEngine() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const revision = engine.changed.value;
  useEffect(() => { let active = true; engine.ready().then(() => { if (active) setReady(true); }).catch(() => { if (active) setError('Your learning library could not be opened. Please reload to try again.'); }); return () => { active = false; }; }, []);
  return { ready, error, revision };
}
