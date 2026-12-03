import { createCursor } from './cursor.js';
import { hoverFace, hoverRow } from './hover.js';
import { DWELL, ORDER, SCRIPTS } from './scripts.js';
import { createTimeline } from './timeline.js';

// The calm desktop the demo returns to when something else (the scroll scene) takes the stage over.
const CALM = { front: 'term', view: 'dock', tone: 'working', ask: 'off', notice: 'off', jump: 'off', cursor: 'off' };

/**
 * Plays the chapters in order on the stage, each for its dwell, and lets the chapter buttons open one directly.
 * Returns `play`, `pause` and `rest` so the page can stop the demo while it is off screen or the scroll scene runs.
 */
export function startDemo(stage, buttons, still) {
  const { wait, cancel } = createTimeline(still);
  const cursor = createCursor(stage, wait);
  const set = (patch) => Object.assign(stage.dataset, patch);
  let index = 0, playing = false;

  const mark = (step) => buttons.forEach((button) => {
    button.style.setProperty('--dur', `${DWELL[button.dataset.step]}ms`);
    button.setAttribute('aria-pressed', 'false');
    // Reading the layout between the two states restarts the progress rule when a chapter is reopened.
    void button.offsetWidth;
    button.setAttribute('aria-pressed', String(button.dataset.step === step));
  });

  const show = async (step) => {
    cancel();
    index = ORDER.indexOf(step);
    if (index < 0) throw new Error(`Unknown chapter "${step}"`);
    mark(step);
    const started = performance.now();
    await SCRIPTS[step]({ stage, set, wait, cursor });
    if (still) return;
    await wait(Math.max(0, DWELL[step] - (performance.now() - started)));
    show(ORDER[(index + 1) % ORDER.length]);
  };

  buttons.forEach((button) => button.addEventListener('click', () => { playing = true; show(button.dataset.step); }));
  return {
    play() { if (!playing) { playing = true; show(ORDER[index]); } },
    pause() { playing = false; cancel(); },
    rest() {
      playing = false;
      cancel();
      cursor.release();
      hoverFace(stage, null);
      hoverRow(stage, null);
      set(CALM);
    },
  };
}
