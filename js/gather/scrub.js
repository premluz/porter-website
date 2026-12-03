// One pinned scene, driven by the scroll, made of the hero's own pieces. The four windows part from the middle and
// keep drifting until they are off the screen; the agents that were peeking from behind them hop out into a row
// under the heading; when the heading changes, Porter's tab swells (a trigger, not a scrub: css/porter.css) and the
// agents hop into it. Positions are computed from the layout, so it holds at any size and reverses on the way up.
const PHASE = { travel: [0.02, 0.56], out: [0.04, 0.34], into: [0.62, 0.9] };
const AT = { gather: 0.02, titleA: 0.16, sceneB: 0.54, full: 0.9 };
const MOTION = { hops: 3, lift: 0.95, stagger: 0.035, perch: 0.2, squash: 0.2, shrink: 0.6 };
// The drift: mostly steady, with a quicker start so the middle clears; `margin` is how far past the edge it ends.
const DRIFT = { lead: 0.35, margin: 0.06, shrink: 0.88 };
const NARROW = 720;
const NOTCH = { wide: 0.1, narrow: 0.2 };
// Which way each window leaves, and where along its top edge its agent peeks.
const WINDOWS = { ide: { away: [-1, -1], peek: 0.3 }, app: { away: [1, -1], peek: 0.72 }, browser: { away: [-1, 1], peek: 0.3 }, term: { away: [1, 1], peek: 0.7 } };

const clamp = (value) => Math.min(1, Math.max(0, value));
const along = ([from, to], p) => clamp((p - from) / (to - from));
const middle = (box) => ({ x: box.left + box.width / 2, y: box.top + box.height / 2 });

/** Where a hopping body is at `t` (0 to 1) between two points: straight along, with an arc for every hop. */
function hop(from, to, t, lift) {
  if (t <= 0) return { ...from, air: 0 };
  if (t >= 1) return { ...to, air: 0 };
  const leg = (t * MOTION.hops) % 1, air = 4 * leg * (1 - leg);
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t - lift * air, air };
}

/** A window's drift at progress `p`: how far it has moved from its place in the hero, its size, and its agent's perch. */
function drift(win, frame, p) {
  const { away, peek } = WINDOWS[win.dataset.win], t = along(PHASE.travel, p), k = DRIFT.lead * (1 - (1 - t) ** 2) + (1 - DRIFT.lead) * t;
  const width = win.offsetWidth, height = win.offsetHeight, size = 1 + (DRIFT.shrink - 1) * k;
  const rest = { x: frame.stage.left + win.offsetLeft + width / 2, y: frame.stage.top + win.offsetTop + height / 2 }, centre = middle(frame.view);
  const end = { x: centre.x + away[0] * (frame.view.width * (0.5 + DRIFT.margin) + width / 2), y: centre.y + away[1] * (frame.view.height * (0.5 + DRIFT.margin) + height / 2) };
  const dx = (end.x - rest.x) * k, dy = (end.y - rest.y) * k;
  return { dx, dy, size, perch: { x: rest.x + dx + (peek - 0.5) * width * size, y: rest.y + dy - (height * size) / 2 } };
}

function placeHopper(hopper, i, count, points, frame, p) {
  const span = (track) => [track[0] + MOTION.stagger * i, track[1] - MOTION.stagger * (count - 1 - i)];
  const leaving = span(PHASE.out), out = along(leaving, p), into = along(span(PHASE.into), p), base = hopper.offsetWidth;
  const size = (1 + (points.slotSize / base - 1) * out) * (1 - MOTION.shrink * into), lift = base * size * MOTION.lift;
  // The agent rides its window until it leaves, and jumps from where the window was at that moment.
  const from = drift(points.window, frame, Math.min(p, leaving[0])).perch, perch = { x: from.x, y: from.y - base * MOTION.perch };
  const at = into > 0 ? hop(points.slot, points.home, into, lift) : hop(perch, points.slot, out, lift);
  const squash = at.air ? MOTION.squash * (0.5 - at.air) : 0;
  hopper.style.setProperty('--x', `${(at.x - frame.stage.left).toFixed(1)}px`);
  hopper.style.setProperty('--y', `${(at.y - frame.stage.top).toFixed(1)}px`);
  hopper.style.setProperty('--sx', (size * (1 + squash)).toFixed(3));
  hopper.style.setProperty('--sy', (size * (1 - squash)).toFixed(3));
  hopper.dataset.out = String(out > 0);
  hopper.dataset.gone = String(into >= 1);
}

function parts(hero) {
  const find = (selector) => {
    const element = hero.querySelector(selector);
    if (!element) throw new Error(`The hero has no "${selector}"`);
    return element;
  };
  const windows = Object.fromEntries([...hero.querySelectorAll('.win')].map((win) => [win.dataset.win, win]));
  return { stage: find('#stage'), view: find('.hero-view'), porter: find('.porter'), shell: find('.porter-shell'), face: find('.porter-face'), windows, hoppers: [...hero.querySelectorAll('.hopper')], slots: [...hero.querySelectorAll('.gather-slots li')] };
}

/** How large the tab swells, and where its face then is: worked out from the layout, as the swell is still in motion. */
function porterHome(scene, frame) {
  const big = (frame.view.width * (innerWidth <= NARROW ? NOTCH.narrow : NOTCH.wide)) / scene.shell.offsetWidth;
  const inset = scene.shell.offsetWidth - scene.face.offsetLeft - scene.face.offsetWidth / 2;
  return { big, home: { x: frame.stage.right - inset * big, y: frame.stage.top + scene.porter.offsetTop } };
}

function draw(hero, scene, p) {
  const frame = { stage: scene.stage.getBoundingClientRect(), view: scene.view.getBoundingClientRect() };
  Object.values(scene.windows).forEach((win) => {
    const now = drift(win, frame, p);
    win.style.setProperty('--tx', `${now.dx.toFixed(1)}px`);
    win.style.setProperty('--ty', `${now.dy.toFixed(1)}px`);
    win.style.setProperty('--ts', now.size.toFixed(4));
  });
  const { big, home } = porterHome(scene, frame);
  scene.shell.style.setProperty('--ps-big', big.toFixed(4));
  scene.hoppers.forEach((hopper, i) => {
    const slotBox = scene.slots[i].getBoundingClientRect();
    placeHopper(hopper, i, scene.hoppers.length, { window: scene.windows[hopper.dataset.from], slot: middle(slotBox), slotSize: slotBox.width, home }, frame, p);
  });
  hero.dataset.gather = String(p > AT.gather);
  hero.dataset.scene = p >= AT.sceneB ? 'b' : p >= AT.titleA ? 'a' : 'hero';
  hero.dataset.full = String(p >= AT.full);
}

/** Pins the hero and plays the scene with the scroll. `onGather` hears when the scene takes over from the demo. */
export function startGather(track, still, onGather) {
  const hero = track.querySelector('.hero'), run = track.querySelector('.hero-run');
  if (!hero || !run) throw new Error('The hero track is missing its hero or its run');
  const scene = parts(hero);
  if (!still) track.classList.add('is-scrub');
  let queued = false, gathering = false;
  const update = () => {
    queued = false;
    hero.style.setProperty('--hero-h', `${hero.offsetHeight}px`);
    const pinnedAt = hero.offsetHeight - innerHeight, travel = run.offsetHeight;
    const p = still || travel <= 0 ? 0 : clamp((-track.getBoundingClientRect().top - pinnedAt) / travel);
    draw(hero, scene, p);
    if (p > AT.gather !== gathering) { gathering = !gathering; onGather(gathering); }
  };
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  addEventListener('load', request);
  update();
}
