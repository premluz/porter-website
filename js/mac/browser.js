import { LIGHTS, icon } from './parts.js';

/** A browser with a chat that is still answering. */
export const browserWindow = () => `
<div class="win win-browser" data-win="browser">
  <div class="win-bar">${LIGHTS}<span class="tab is-active">Trip budget, three options${icon('close')}</span><span class="tab">Docs</span>${icon('add')}</div>
  <div class="toolbar">${icon('arrow-left')}${icon('arrow-right')}${icon('refresh')}<span class="url">${icon('lock')}chat.example.com</span>${icon('ellipsis')}</div>
  <div class="chat">
    <p class="chat-user">A week in Lisbon for two, under €1,500. Three options?</p>
    <p class="chat-text" data-stream="chat"></p>
    <p class="status st-live"><i class="spin"></i>Working…</p>
    <p class="status st-done"><i class="dot dot-unread"></i>New response</p>
    <p class="composer">Reply…</p>
  </div>
</div>`;
