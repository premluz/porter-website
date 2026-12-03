// The cast, drawn as SVG into every .mascot element: a soft body in one of six shapes and two capsule eyes that follow
// the pointer. Colour comes from CSS (data-tone); blinking is a CSS animation with a random start per mascot.
const BOX = 100;
const EYE = { width: 7.5, height: 17, gap: 11 };
const GAZE = { reach: 3, blinkSpread: 5 };

/** A closed path through the points with each corner rounded by `radius`. */
function rounded(points, radius) {
  const toward = ([ax, ay], [bx, by]) => {
    const length = Math.hypot(bx - ax, by - ay);
    return [ax + ((bx - ax) / length) * radius, ay + ((by - ay) / length) * radius];
  };
  const corners = points.map((point, i) => {
    const before = points[(i - 1 + points.length) % points.length], after = points[(i + 1) % points.length];
    const [inX, inY] = toward(point, before), [outX, outY] = toward(point, after);
    return `${i ? 'L' : 'M'}${inX} ${inY} Q${point[0]} ${point[1]} ${outX} ${outY}`;
  });
  return `${corners.join(' ')} Z`;
}

const SHAPES = {
  round: { path: 'M4 50 A46 43 0 1 0 96 50 A46 43 0 1 0 4 50 Z', eyes: [50, 40] },
  square: { path: rounded([[10, 10], [90, 10], [90, 90], [10, 90]], 26), eyes: [50, 42] },
  peak: { path: rounded([[50, 6], [95, 90], [5, 90]], 17), eyes: [50, 62] },
  capsule: { path: rounded([[25, 4], [75, 4], [75, 96], [25, 96]], 24.9), eyes: [50, 36] },
  hexagon: { path: rounded([[28, 9], [72, 9], [97, 50], [72, 91], [28, 91], [3, 50]], 10), eyes: [50, 42] },
  pentagon: { path: rounded([[50, 5], [96, 40], [80, 93], [20, 93], [4, 40]], 13), eyes: [50, 46] },
};

function markup({ path, eyes: [x, y] }) {
  const eye = (side) => `<rect x="${x + side * EYE.gap - EYE.width / 2}" y="${y - EYE.height / 2}" width="${EYE.width}" height="${EYE.height}" rx="${EYE.width / 2}"/>`;
  return `<svg viewBox="0 0 ${BOX} ${BOX}" aria-hidden="true"><path class="m-body" d="${path}"/><path class="m-shine" d="${path}"/>`
    + `<path class="m-shade" d="${path}"/><g class="m-eyes">${eye(-1)}${eye(1)}</g></svg>`;
}

function mount(element) {
  const shape = SHAPES[element.dataset.shape];
  if (!shape) throw new Error(`Unknown mascot shape "${element.dataset.shape}"`);
  element.innerHTML = markup(shape);
  element.style.setProperty('--blink-delay', `${(-Math.random() * GAZE.blinkSpread).toFixed(2)}s`);
}

function aim(element, pointer) {
  const box = element.getBoundingClientRect(), radius = box.width / 2 || 1;
  const dx = (pointer.x - box.left - radius) / (radius * GAZE.reach), dy = (pointer.y - box.top - radius) / (radius * GAZE.reach);
  const distance = Math.hypot(dx, dy), reach = distance < 1e-3 ? 0 : distance / (distance + 1) / distance;
  element.style.setProperty('--gx', (dx * reach).toFixed(3));
  element.style.setProperty('--gy', (dy * reach).toFixed(3));
}

/** Draws every mascot under `root` and, unless motion is reduced, keeps the visible ones looking at the pointer. */
export function startMascots(root, still) {
  const mascots = [...root.querySelectorAll('.mascot')];
  mascots.forEach(mount);
  if (still) return;
  const visible = new Set();
  const watcher = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) visible.add(entry.target); else visible.delete(entry.target);
  }));
  mascots.forEach((mascot) => watcher.observe(mascot));
  const pointer = { x: 0, y: 0 };
  let queued = false;
  addEventListener('pointermove', (event) => {
    pointer.x = event.clientX; pointer.y = event.clientY;
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; visible.forEach((mascot) => aim(mascot, pointer)); });
  }, { passive: true });
}
