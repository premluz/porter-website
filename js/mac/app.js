import { LIGHTS, icon } from './parts.js';

const CHATS = ['Trip ideas', 'Reading list', 'Gift for Ana', 'Lease questions', 'Recipe scaling', 'Talk outline'];
const OPEN_CHAT = 'Trip ideas';
const SOURCES = ['Rail passes compared', 'Lisbon in spring', 'Coast day trips'];

/** A desktop chat app: chats on the left, the conversation, and its side pane open on the right. */
export const appWindow = () => `
<div class="win win-app" data-win="app">
  <div class="win-bar app-bar">${LIGHTS}${icon('layout-sidebar-left')}<span class="app-title">${OPEN_CHAT}</span>${icon('layout-sidebar-right')}</div>
  <div class="deskapp">
    <div class="app-list"><p class="app-new">${icon('add')}New chat</p>${CHATS.map((chat) => `<p${chat === OPEN_CHAT ? ' class="is-open"' : ''}>${chat}</p>`).join('')}</div>
    <div class="deskapp-chat">
      <p class="chat-user">Somewhere warm in March, four days, by train?</p>
      <p class="app-reply">Three routes fit. The sources are in the side pane.</p>
      <p class="status"><i class="dot"></i>Idle</p>
      <p class="composer">Reply…</p>
    </div>
    <div class="app-pane"><p class="app-pane-head">Sources${icon('close')}</p>${SOURCES.map((source) => `<p class="app-card">${icon('globe')}${source}</p>`).join('')}</div>
  </div>
</div>`;
