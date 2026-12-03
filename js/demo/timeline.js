/**
 * Timed waits for the demo's scripts that can all be dropped at once: after `cancel`, a script that is mid-wait simply
 * never continues, so a new chapter can start cleanly. With `still` (reduced motion) every wait is immediate and a
 * script runs straight to its last frame.
 */
export function createTimeline(still) {
  const timers = new Set();
  const cancel = () => { timers.forEach(clearTimeout); timers.clear(); };
  const wait = (ms) => new Promise((resolve) => {
    if (still) { resolve(); return; }
    const id = setTimeout(() => { timers.delete(id); resolve(); }, ms);
    timers.add(id);
  });
  return { wait, cancel };
}
