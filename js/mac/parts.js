// Pieces every window on the stage shares, and the demo's invented dataset (no real people, companies or chats).
export const LIGHTS = '<span class="lights"><i></i><i></i><i></i></span>';

/** One of VS Code's codicons (assets/vendor/codicons), by name. */
export const icon = (name) => `<i class="codicon codicon-${name}"></i>`;

export const mascot = (shape, tone, target) => `<span class="mascot" data-shape="${shape}" data-tone="${tone}"${target ? ` data-target="${target}"` : ''}></span>`;

/** A row's second line: project tag (coding agents only), app, status. */
export const meta = ({ tag, app, status }) => `<span class="meta">${tag ? `<em class="tag">${tag}</em>` : ''}${app} · ${status}</span>`;

export const TASK = { title: 'Migrate settings to the new schema', tag: 'atlas', app: 'VS Code', status: 'Needs you' };

export const ROWS = [
  { group: 'Needs you', ...TASK, shape: 'hexagon', tone: 'amber' },
  { group: 'Pinned', title: 'Architecture notes', tag: 'atlas', app: 'VS Code', status: 'Idle', shape: 'round', tone: 'quiet' },
  { group: 'Today', title: 'Fix the flaky resume test', tag: 'harbor', app: 'Terminal', status: 'Working', shape: 'pentagon', tone: 'green' },
  { group: 'Today', title: 'Trip budget, three options', app: 'Chrome', status: 'Working', shape: 'pentagon', tone: 'green' },
  { group: 'Today', title: 'Trip ideas', app: 'Desktop app', status: 'Idle', shape: 'round', tone: 'quiet' },
  { group: 'Today', title: 'Weekend bread schedule', app: 'Safari', status: 'Unknown', shape: 'round', tone: 'unknown' },
];
