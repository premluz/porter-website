import { ROWS, TASK, mascot, meta } from './parts.js';

const row = (item, i) => `<div class="pane-row" data-target="row-${i}">${mascot(item.shape, item.tone)}<div><b>${item.title}</b>${meta(item)}</div></div>`;

/** The pane's rows under their section headings, in the order the data gives them. */
function sections() {
  let group = '';
  return ROWS.map((item, i) => {
    const heading = item.group === group ? '' : `<p class="pane-group">${item.group}</p>`;
    group = item.group;
    return heading + row(item, i);
  }).join('');
}

/** Porter: the docked face, the capsule of faces it becomes on hover (with one label), and the open pane. */
export const porter = () => `
<div class="porter">
  <div class="porter-shell"><div class="porter-clip">
    <span class="mascot porter-face" data-shape="round" data-target="porter"></span>
    <div class="porter-capsule">${ROWS.map((item, i) => mascot(item.shape, item.tone, `face-${i}`)).join('')}</div>
    <div class="porter-pane"><i class="pane-hover"></i><p class="pane-search">Search conversations</p>${sections()}</div>
  </div></div>
  <div class="porter-tip"><b>${TASK.title}</b>${meta(TASK)}</div>
</div>`;

/** The Mac notice Porter posts when an agent is waiting; the app titles it with the project name. */
export const notice = () => `
<div class="notice">
  <span class="notice-icon">${mascot('round', 'lavender')}</span>
  <div><b>${TASK.tag} needs you</b><span>${TASK.title}</span></div>
  <time>now</time>
</div>`;

export const CURSOR = '<svg class="cursor" viewBox="0 0 15 21" aria-hidden="true"><path d="M1 1v16.6l3.9-3.8 2.7 6.2 2.5-1.1-2.7-6.1h5.7z"/></svg>';
