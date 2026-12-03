import { LIGHTS, TASK, icon } from './parts.js';

// [depth, kind, name]: kind is "dir" for a folder, otherwise the file-type badge (ts, json, md).
const FILES = [[0, 'dir', 'src'], [1, 'ts', 'settings.ts'], [1, 'ts', 'schema.ts'], [1, 'ts', 'migrate.ts'], [1, 'ts', 'sync.ts'], [0, 'dir', 'test'], [1, 'ts', 'settings.test.ts'], [0, 'json', 'package.json'], [0, 'json', 'tsconfig.json'], [0, 'md', 'README.md']];
const OPEN_FILE = 'settings.ts';

const CODE = [
  '<b class="c">import</b> { <b class="v">defaults</b> } <b class="c">from</b> <b class="s">\'./schema\'</b>',
  '<b class="c">import type</b> { <b class="t">Settings</b> } <b class="c">from</b> <b class="s">\'./types\'</b>',
  '',
  '<b class="k">export const</b> <b class="v">settings</b> = {',
  '  <b class="v">version</b>: <b class="n">3</b>,',
  '  <b class="v">theme</b>: <b class="s">\'system\'</b>,',
  '  <b class="v">sync</b>: { <b class="v">interval</b>: <b class="n">30</b> },',
  '}',
  '',
  '<b class="k">export function</b> <b class="f">migrate</b>(<b class="v">old</b>: <b class="t">Settings</b>) {',
  '  <b class="c">return</b> { ...<b class="v">defaults</b>, ...<b class="v">old</b>, <b class="v">version</b>: <b class="n">3</b> }',
  '}',
];

const ACTIVITY = ['files', 'search', 'source-control', 'debug-alt', 'extensions'];
const STEPS = ['Read schema.ts', 'Found 14 settings files', 'Planned the migration'];

const file = ([depth, kind, name]) => {
  const mark = kind === 'dir' ? icon('chevron-down') : `<i class="fi fi-${kind}"></i>`;
  return `<p class="file d${depth}${name === OPEN_FILE ? ' is-open' : ''}">${mark}${name}</p>`;
};

const titleBar = () => `
<div class="win-bar ide-bar">${LIGHTS}
  <span class="ide-nav">${icon('arrow-left')}${icon('arrow-right')}</span>
  <span class="ide-search">${icon('search')}atlas</span>
  <span class="ide-layout">${icon('layout-sidebar-left')}${icon('layout-panel')}${icon('layout-sidebar-right-off')}</span>
</div>`;

const sidebar = () => `
<div class="ide-activity">${ACTIVITY.map((name, i) => `<span${i ? '' : ' class="is-on"'}>${icon(name)}</span>`).join('')}<span class="ide-activity-end">${icon('account')}</span><span>${icon('settings-gear')}</span></div>
<div class="ide-files"><p class="ide-head">Explorer${icon('ellipsis')}</p><p class="ide-root">${icon('chevron-down')}atlas</p>${FILES.map(file).join('')}</div>`;

const editor = () => `
<div class="ide-editor">
  <div class="ide-tabs"><span class="is-active"><i class="fi fi-ts"></i>settings.ts${icon('close')}</span><span><i class="fi fi-ts"></i>schema.ts</span></div>
  <p class="ide-crumbs">src${icon('chevron-right')}<i class="fi fi-ts"></i>settings.ts${icon('chevron-right')}settings</p>
  <ol class="code">${CODE.map((line) => `<li>${line}</li>`).join('')}</ol>
</div>`;

const agentPanel = () => `
<div class="ide-agent">
  <p class="agent-head">${icon('comment-discussion')}Agent<span>${icon('add')}${icon('ellipsis')}</span></p>
  <p class="agent-task">${TASK.title}</p>
  <ul class="agent-steps">${STEPS.map((step) => `<li>${icon('check')}${step}</li>`).join('')}</ul>
  <p class="status st-work"><i class="spin"></i>Working…</p>
  <p class="status st-needs"><i class="dot dot-amber"></i>Waiting for your answer</p>
  <div class="ask"><p class="ask-q" data-ask-q></p><p class="ask-actions"><span>No</span><span class="ask-yes" data-target="yes">Yes</span></p></div>
  <p class="composer agent-composer">Ask the agent…<span>${icon('mention')}${icon('send')}</span></p>
</div>`;

const statusBar = () => `
<div class="ide-status">
  <span class="ide-remote">${icon('remote')}</span><span>${icon('git-branch')}main</span><span>${icon('sync')}</span><span>${icon('error')}0 ${icon('warning')}0</span>
  <span class="ide-status-end">Ln 5, Col 14</span><span>Spaces: 2</span><span>UTF-8</span><span>TypeScript</span><span>${icon('bell')}</span>
</div>`;

/** A code editor on the atlas project, with a coding agent in its side panel. */
export const ideWindow = () => `
<div class="win win-ide" data-win="ide">${titleBar()}<div class="ide">${sidebar()}${editor()}${agentPanel()}</div>${statusBar()}</div>`;
