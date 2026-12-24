import { signal } from '@preact/signals';

export function afterPaint(run: () => void): void {
  let done = false;
  const once = () => { if (!done) { done = true; run(); } };
  requestAnimationFrame(() => setTimeout(once));
  setTimeout(once, 2000); // hidden windows draw no frames
}

/** True once the app has drawn its first frame. */
export const painted = signal(false);
export const watchFirstPaint = () => afterPaint(() => { painted.value = true; });

/** Runs work that the first screen does not need, once a frame has been drawn and the main thread is free. */
export const whenIdle = (run: () => void) => afterPaint(() => {
  if (window.requestIdleCallback) window.requestIdleCallback(run, { timeout: 5000 }); else setTimeout(run, 200);
});
