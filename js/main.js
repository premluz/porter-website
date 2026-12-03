import { startClock } from './clock.js';
import { startDemo } from './demo/director.js';
import { startStreams } from './demo/streams.js';
import { startDome } from './dome.js';
import { startGather } from './gather/scrub.js';
import { buildMac } from './mac/build.js';
import { startMascots } from './mascot.js';
import { startTextReveal } from './text-reveal.js';

const VISIBLE = { demo: 0.3, reveal: 0.15 };

function need(selector) {
  const element = document.querySelector(selector);
  if (!element) throw new Error(`The page has no "${selector}"`);
  return element;
}

function startReveal(elements) {
  const watcher = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-in');
    watcher.unobserve(entry.target);
  }), { threshold: VISIBLE.reveal });
  elements.forEach((element) => watcher.observe(element));
}

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

const stage = need('#stage');
buildMac(stage);
startMascots(document, still);
startClock(need('.menu-clock'));
startStreams(stage, still);

// The demo plays only while the stage is on screen and the scroll scene has not taken the desktop over.
const demo = startDemo(stage, [...document.querySelectorAll('.chapter')], still);
let gathering = false, onScreen = false;
const direct = () => { if (gathering) demo.rest(); else if (onScreen) demo.play(); else demo.pause(); };
new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; direct(); }, { threshold: VISIBLE.demo }).observe(stage);

startGather(need('.hero-track'), still, (on) => { gathering = on; direct(); });
startDome(need('.dome'), still);
startReveal([...document.querySelectorAll('.reveal')]);
startTextReveal(document, still);
