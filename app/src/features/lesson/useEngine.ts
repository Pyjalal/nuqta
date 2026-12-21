import { engine } from '../../engine';

// App mounts feature screens only after the library promise settles.
export function useEngine() {
  const ready = engine.loaded;
  return { ready, revision:engine.changed.value, error:ready ? '' : 'Your learning library could not be opened. Please reload to try again.' };
}
