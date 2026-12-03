// Ported from PremLab's TextReveal (studio-ui, packages/premlab/src/text-stream/engine.ts): the whole heading is laid
// out from the first frame, so nothing reflows. Each text node shows as three runs: settled, the moving edge, and the
// laid-out but unpainted rest. Paced by elapsed time, so a long heading lands about as quickly as a short one.
// Slower than PremLab's defaults (a heading lands in about 1.3 s), and not at a steady pace: see `pace`.
const TIMING = { spreadMin: 700, spreadMax: 1100, maxStagger: 45, fade: 360 };
// How much the pace front-loads, so the last letters land softly: 1 is even, higher starts faster and ends slower.
const SETTLE = 1.3;
const DELAY = { load: 160, view: 80, scene: 60 };
const VISIBLE = 0.4;

let segmenter;

/** User-perceived characters, so an accented letter or an emoji is never split mid-animation. */
function graphemes(text) {
  if (segmenter === undefined) segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  return segmenter === null ? Array.from(text) : Array.from(segmenter.segment(text), (part) => part.segment);
}

// The spread between the first and last unit starting shrinks as the text grows, and is held at spreadMin.
function gap(count) {
  if (count <= 1) return 0;
  const spread = Math.max(TIMING.spreadMin, TIMING.spreadMax - ((count - 1) / 100) * (TIMING.spreadMax - TIMING.spreadMin));
  return Math.min(spread / (count - 1), TIMING.maxStagger);
}

/** Units fading at once: one unit's fade spans this many gaps. */
function edgeLength(count) {
  const g = gap(count);
  return g > 0 ? Math.max(1, Math.round(TIMING.fade / g)) : 1;
}

/** Time (0 to 1) to how far through the text the edge is: off quickly, a soft landing. */
function pace(t) {
  return 1 - (1 - t) ** SETTLE;
}

export function shownAt(elapsed, count) {
  const edge = edgeLength(count), duration = count > 0 ? (count - 1) * gap(count) + TIMING.fade : 0;
  if (count === 0 || elapsed >= duration) return count + edge;
  const paced = pace(Math.max(0, elapsed) / duration) * duration;
  return Math.min(count + edge, Math.floor(paced / (gap(count) || TIMING.fade)) + 1);
}

/** Swaps every text node in the heading for its three runs; markup around them (<br>, .soft) stays as it is. */
export function wrap(heading) {
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT), nodes = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) nodes.push(node);
  let start = 0;
  const runs = nodes.map((source) => {
    const units = graphemes(source.data), box = document.createElement('span');
    const run = { source, units, start, box, settled: document.createTextNode(''), edge: document.createElement('span'), pending: document.createElement('span') };
    start += units.length;
    run.edge.className = 'tr-edge';
    run.pending.className = 'tr-pending';
    box.append(run.settled, run.edge, run.pending);
    source.replaceWith(box);
    return run;
  });
  return { runs, count: start };
}

export function paint({ runs, count }, shown) {
  const end = Math.max(0, Math.min(count, shown)), begin = Math.max(0, Math.min(end, shown - edgeLength(count)));
  runs.forEach((run) => {
    const local = (at) => Math.max(0, Math.min(run.units.length, at - run.start));
    const a = local(begin), b = local(end);
    run.settled.data = run.units.slice(0, a).join('');
    run.edge.textContent = run.units.slice(a, b).join('');
    run.pending.textContent = run.units.slice(b).join('');
  });
}

/** One heading's reveal. Settled, it is its original text nodes again; `play` replays it from hidden. */
function revealer(heading) {
  let wrapped = null, frame = 0;
  const hide = () => {
    cancelAnimationFrame(frame);
    wrapped ??= wrap(heading);
    paint(wrapped, 0);
  };
  const play = (delay) => {
    hide();
    const target = wrapped, total = target.count + edgeLength(target.count);
    let begin = null;
    const step = (now) => {
      begin ??= now + delay;
      const shown = now < begin ? 0 : shownAt(now - begin, target.count);
      paint(target, shown);
      if (shown < total) { frame = requestAnimationFrame(step); return; }
      target.runs.forEach((run) => run.box.replaceWith(run.source));
      wrapped = null;
    };
    frame = requestAnimationFrame(step);
  };
  return { hide, play };
}

function watchView(headings) {
  const watcher = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    watcher.unobserve(entry.target);
    headings.get(entry.target).play(DELAY.view);
  }), { threshold: VISIBLE });
  headings.forEach((_, heading) => watcher.observe(heading));
}

/** Scene titles replay each time the scroll scene turns to them (the hero's data-scene, set by gather/scrub.js). */
function watchScene(heading, reveal) {
  const host = heading.closest('[data-scene]');
  if (!host) throw new Error(`A scene title has no [data-scene] host: "${heading.textContent}"`);
  let last = host.dataset.scene;
  new MutationObserver(() => {
    const now = host.dataset.scene;
    if (now === last) return;
    last = now;
    if (now === heading.dataset.revealScene) reveal.play(DELAY.scene);
  }).observe(host, { attributes: true, attributeFilter: ['data-scene'] });
}

/** Reveals every [data-text-reveal] heading: "load" at once, "view" when scrolled to, "scene" on its scroll scene. */
export function startTextReveal(root, still) {
  if (still) return;
  const inView = new Map();
  root.querySelectorAll('[data-text-reveal]').forEach((heading) => {
    const reveal = revealer(heading), when = heading.dataset.textReveal;
    if (when === 'load') reveal.play(DELAY.load);
    else if (when === 'view') { reveal.hide(); inView.set(heading, reveal); }
    else if (when === 'scene') watchScene(heading, reveal);
    else throw new Error(`Unknown data-text-reveal "${when}" on "${heading.textContent}"`);
  });
  watchView(inView);
}
