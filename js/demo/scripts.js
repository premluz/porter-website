import { back } from './back.js';
import { hoverFace, hoverRow, jump } from './hover.js';

// The demo's three chapters. Each begins by putting the scene in the state it needs, so any chapter can be opened
// directly, then plays its beats. Porter only ever points the way: the pointer (the user) answers the question.
export const ORDER = ['work', 'needs', 'back'];
export const DWELL = { work: 3200, needs: 3800, back: 9400 };
const BEAT = { settle: 420, asks: 700, notice: 300, answered: 500 };

// What the agent asks, a new question each time round, so the story moves on instead of replaying.
const ASKS = ['Rewrite 14 settings files?', 'Run the migration on staging?', 'Delete the old schema file?'];
let asked = 0;

function ask(stage) {
  const question = stage.querySelector('[data-ask-q]');
  if (!question) throw new Error('The stage has no question slot');
  question.textContent = ASKS[asked % ASKS.length];
}

function calm(stage, set, patch) {
  hoverFace(stage, null);
  hoverRow(stage, null);
  set({ front: 'term', view: 'dock', tone: 'working', ask: 'off', notice: 'off', jump: 'off', ...patch });
}

export const SCRIPTS = {
  /** Agents busy in their windows; Porter is green at the edge. */
  async work({ stage, set, wait, cursor }) {
    if (stage.dataset.front === 'ide') {
      await cursor.to('term');
      await cursor.click();
      set({ front: 'term' });
      await wait(BEAT.settle);
    }
    cursor.hide();
    calm(stage, set, {});
  },

  /** The editor's agent asks, behind the terminal. Porter turns amber and jumps, then posts a notice. */
  async needs({ stage, set, wait, cursor }) {
    cursor.hide();
    calm(stage, set, {});
    await wait(BEAT.asks);
    ask(stage);
    set({ ask: 'on' });
    await wait(BEAT.asks);
    set({ tone: 'needs' });
    await jump(stage, wait);
    await wait(BEAT.notice);
    set({ notice: 'on' });
  },

  /** Scan the faces, pull the pane open, click the waiting row: the right window comes forward, and the user answers. */
  async back(act) {
    ask(act.stage);
    calm(act.stage, act.set, { tone: 'needs', ask: 'on', notice: 'on' });
    await back(act);
    asked += 1;
    await act.wait(BEAT.answered);
  },
};
