// The dome between night and dawn. Scrolling drives one number, --p, from 0 (the dome's top edge reaches the bottom
// of the viewport) to 1 (it has travelled past the top); css/dawn.css shapes the gradient from it.
const TRAVEL = 0.6;
const STILL_AT = 0.5;

export function startDome(dome, still) {
  if (still) { dome.style.setProperty('--p', String(STILL_AT)); return; }
  let queued = false;
  const update = () => {
    queued = false;
    const box = dome.getBoundingClientRect();
    const progress = (innerHeight - box.top) / (innerHeight + box.height * TRAVEL);
    dome.style.setProperty('--p', Math.min(1, Math.max(0, progress)).toFixed(3));
  };
  const request = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  update();
}
