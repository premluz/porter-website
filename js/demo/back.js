import { hoverFace, hoverRow } from './hover.js';

// "One click back", paced like a hand on a trackpad and following the app's own film: reach the tab, scan the faces
// with the label gliding along, pull the capsule open into the pane, run down the rows and back, click the waiting
// one, answer in the agent's own window. Porter only points the way; the answer is the user's.
const PACE = { reach: 650, pop: 240, hopFace: 135, dwell: 290, rise: 560, settle: 300, pull: 180, opened: 320, down: 720, up: 560, look: 200, front: 620, toYes: 480, answered: 380 };
const FACES = 6;
const ENTER = { x: 0.62, y: 1.08 };
const PULL = { x: -0.045, y: 0.006 };

/** Runs the pointer across `count` neighbours in `ms`, calling `over` as it passes each. */
async function sweep(move, steps, ms, over, wait) {
  const landing = move();
  for (const step of steps) {
    await wait(ms / (steps.length + 1));
    over(step);
  }
  await landing;
}

async function scan({ stage, set, wait, cursor }) {
  cursor.start(ENTER.x, ENTER.y);
  cursor.show();
  await cursor.to('porter', PACE.reach);
  set({ view: 'peek' });
  await wait(PACE.pop);
  for (let face = 2; face < FACES; face += 1) {
    await cursor.to(`face-${face}`, PACE.hopFace);
    hoverFace(stage, face);
    await wait(PACE.dwell);
  }
  await sweep(() => cursor.to('face-0', PACE.rise), [4, 3, 2, 1, 0], PACE.rise, (face) => hoverFace(stage, face), wait);
  await wait(PACE.settle);
}

/** The capsule opens into the pane when it is pulled, not clicked. */
async function open({ stage, set, wait, cursor }) {
  cursor.press();
  const pull = cursor.by(PULL.x, PULL.y, PACE.pull);
  hoverFace(stage, null);
  set({ view: 'pane' });
  await pull;
  cursor.release();
  await wait(PACE.opened);
}

async function browse({ stage, wait, cursor }) {
  const rows = [...Array(FACES).keys()], over = (row) => hoverRow(stage, row);
  await sweep(() => cursor.to(`row-${FACES - 1}`, PACE.down), rows, PACE.down, over, wait);
  await wait(PACE.dwell);
  await sweep(() => cursor.to('row-0', PACE.up), rows.reverse().slice(1), PACE.up, over, wait);
  await wait(PACE.look);
}

async function answer({ stage, set, wait, cursor }) {
  await cursor.click();
  hoverRow(stage, null);
  set({ view: 'dock', front: 'ide', notice: 'off' });
  await wait(PACE.front);
  await cursor.to('yes', PACE.toYes);
  await wait(PACE.look);
  await cursor.click();
  set({ ask: 'off' });
  await wait(PACE.answered);
  set({ tone: 'working' });
}

export async function back(act) {
  await scan(act);
  await open(act);
  await browse(act);
  await answer(act);
}
