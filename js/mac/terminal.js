import { LIGHTS, icon } from './parts.js';

const TABS = ['…harbor — -zsh', '…atlas — -zsh', '…◂ claude'];
const ACTIVE_TAB = 2;

/** A Mac terminal, tabbed, with a coding agent working through a flaky test. Lines stream in from js/demo/streams.js. */
export const terminalWindow = () => `
<div class="win win-term" data-win="term">
  <div class="win-bar term-bar" data-target="term">${LIGHTS}<span class="term-title">${icon('folder')}harbor — ✳ Claude Code — node ◂ claude — 80×24</span></div>
  <div class="term-tabs">${TABS.map((tab, i) => `<span${i === ACTIVE_TAB ? ' class="is-active"' : ''}>${tab}</span>`).join('')}<i>${icon('add')}</i></div>
  <div class="term">
    <p>you@MacBook-Pro harbor % claude</p>
    <p class="term-hello"><b class="term-mark">✳</b><span><b>Claude Code</b><span class="term-dim">~/harbor</span></span></p>
    <p><span class="term-dim">❯</span> fix the flaky resume test</p>
    <div class="term-log" data-stream="term"></div>
    <p class="term-live"><i class="spin"></i>Working… <span class="term-dim">(esc to interrupt)</span></p>
    <p class="term-input"><span class="term-dim">❯</span> <i class="term-caret"></i></p>
    <p class="term-mode">▸▸ auto mode on <span class="term-dim">(shift+tab to cycle)</span></p>
  </div>
</div>`;
