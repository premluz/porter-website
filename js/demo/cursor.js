const TIMING = { move: 620, press: 110 };

/**
 * The demo's pointer. It travels to named targets ([data-target]) measured on the stage, never to fixed coordinates,
 * each move with its own duration: long reaches are slower, hops between neighbours are quick, as a hand moves.
 */
export function createCursor(stage, wait) {
  const arrow = stage.querySelector('.cursor');
  if (!arrow) throw new Error('The stage has no cursor');
  let at = { x: 0, y: 0 };
  const put = (point, ms) => {
    at = point;
    arrow.style.setProperty('--cm', `${ms}ms`);
    arrow.style.setProperty('--cx', `${point.x}px`);
    arrow.style.setProperty('--cy', `${point.y}px`);
  };
  const centre = (name) => {
    const target = stage.querySelector(`[data-target="${name}"]`);
    if (!target) throw new Error(`The stage has no cursor target "${name}"`);
    const from = stage.getBoundingClientRect(), box = target.getBoundingClientRect();
    return { x: box.left + box.width / 2 - from.left, y: box.top + box.height / 2 - from.top };
  };
  return {
    show() { stage.dataset.cursor = 'on'; },
    hide() { stage.dataset.cursor = 'off'; },
    /** Places the pointer at once, as shares of the stage (it may be off it), with no travel. */
    start(x, y) { put({ x: stage.offsetWidth * x, y: stage.offsetHeight * y }, 0); void arrow.offsetWidth; },
    /** Starts a move and returns when it lands; not awaiting it lets the script act while the pointer travels. */
    to(name, ms = TIMING.move) { put(centre(name), ms); return wait(ms); },
    /** Moves by a share of the stage's width and height from where the pointer is. */
    by(dx, dy, ms) { put({ x: at.x + stage.offsetWidth * dx, y: at.y + stage.offsetHeight * dy }, ms); return wait(ms); },
    press() { arrow.classList.add('is-down'); },
    release() { arrow.classList.remove('is-down'); },
    async click() {
      arrow.classList.add('is-down');
      await wait(TIMING.press);
      arrow.classList.remove('is-down');
    },
  };
}
