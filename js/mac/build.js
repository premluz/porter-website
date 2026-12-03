import { appWindow } from './app.js';
import { browserWindow } from './browser.js';
import { ideWindow } from './ide.js';
import { terminalWindow } from './terminal.js';
import { CURSOR, notice, porter } from './porter.js';

// The agent that lives in each window: [window, mascot shape, mascot colour]. They peek from behind their windows.
const AGENTS = [['ide', 'square', 'coral'], ['app', 'capsule', 'blue'], ['browser', 'round', 'mist'], ['term', 'peak', 'graphite']];
const agent = ([from, shape, tone]) => `<span class="mascot hopper" data-shape="${shape}" data-tone="${tone}" data-from="${from}"></span>`;

// The scene's whole state lives in data attributes on the stage; the stylesheets draw every state from them.
export const START = { front: 'term', view: 'dock', tone: 'working', ask: 'off', notice: 'off', tip: 'off', cursor: 'off', jump: 'off', chat: 'live' };

/** Fills the stage with the Mac: four windows and the agents behind them, the notice, Porter and the pointer. */
export function buildMac(stage) {
  stage.innerHTML = [appWindow(), ideWindow(), browserWindow(), terminalWindow(), ...AGENTS.map(agent), notice(), porter(), CURSOR].join('');
  Object.assign(stage.dataset, START);
}
