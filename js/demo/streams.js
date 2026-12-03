// The work that goes on in the windows whatever the chapter: the chat answers word by word, and the terminal agent
// keeps running the test suite. Runs are numbered, so the log moves forward and never repeats itself.
const PACE = { word: 70, line: 1300, keep: 12 };

const REPLY = 'Here are three ways to do it. Alfama on foot keeps you near €1,180. Splitting the week with Sintra comes to about €1,340. Adding two nights on the coast in Cascais lands at €1,470.';

const LOG = [
  (run) => `<p><span class="term-dim">●</span> Run ${run}: test/resume.test.ts</p>`,
  () => '<p><span class="term-dim">●</span> Upload interrupted after a 503, resuming</p>',
  (run) => `<p><span class="term-ok">✓</span> Run ${run}: 12 of 12 passed</p>`,
];

function need(stage, name) {
  const element = stage.querySelector(`[data-stream="${name}"]`);
  if (!element) throw new Error(`The stage has no "${name}" stream`);
  return element;
}

function streamChat(stage, still) {
  const text = need(stage, 'chat'), words = REPLY.split(' ');
  const finish = () => { text.textContent = REPLY; stage.dataset.chat = 'done'; };
  if (still) { finish(); return; }
  let count = 0;
  const timer = setInterval(() => {
    count += 1;
    text.textContent = words.slice(0, count).join(' ');
    if (count >= words.length) { clearInterval(timer); finish(); }
  }, PACE.word);
}

function streamTerminal(stage, still) {
  const log = need(stage, 'term');
  let step = 0;
  const push = () => {
    log.insertAdjacentHTML('beforeend', LOG[step % LOG.length](Math.floor(step / LOG.length) + 1));
    step += 1;
    while (log.children.length > PACE.keep) log.firstElementChild.remove();
  };
  for (let i = 0; i < PACE.keep - 2; i += 1) push();
  if (!still) setInterval(push, PACE.line);
}

export function startStreams(stage, still) {
  streamChat(stage, still);
  streamTerminal(stage, still);
}
