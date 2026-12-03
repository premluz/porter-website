import { ROWS, meta } from '../mac/parts.js';

// What the pointer leaves behind it in Porter, as in the app: the face under it swells, one label glides from face
// to face without ever leaving, and one highlight glides from row to row in the open pane.
const JUMP_MS = 925;

function need(stage, selector) {
  const element = stage.querySelector(selector);
  if (!element) throw new Error(`The stage has no "${selector}"`);
  return element;
}

/** Points the capsule's label at face `index`, or lets it go with `null`. */
export function hoverFace(stage, index) {
  const tip = need(stage, '.porter-tip');
  stage.querySelectorAll('.porter-capsule .mascot').forEach((face, i) => face.classList.toggle('is-on', i === index));
  stage.dataset.tip = index === null ? 'off' : 'on';
  if (index === null) return;
  tip.innerHTML = `<b>${ROWS[index].title}</b>${meta(ROWS[index])}`;
  tip.style.setProperty('--row', String(index));
}

/** Slides the pane's one highlight under row `index`, or fades it with `null`. */
export function hoverRow(stage, index) {
  const highlight = need(stage, '.pane-hover');
  highlight.dataset.on = String(index !== null);
  if (index === null) return;
  const row = need(stage, `[data-target="row-${index}"]`);
  highlight.style.setProperty('--top', `${row.offsetTop}px`);
  highlight.style.setProperty('--height', `${row.offsetHeight}px`);
}

/** The face jumps like a Dock icon asking for a look: three bounces, each lower and quicker. */
export async function jump(stage, wait) {
  stage.dataset.jump = 'off';
  // Reading the layout between the two states restarts the jump.
  void stage.offsetWidth;
  stage.dataset.jump = 'on';
  await wait(JUMP_MS);
  stage.dataset.jump = 'off';
}
