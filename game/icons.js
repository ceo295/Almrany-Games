(function (root) {
  'use strict';
  const icons = {
    logo: '<path d="M12 2v13M10 4L3 14h7Zm4 2v8h6ZM2 17l3 3h13l4-3H2Z" fill="currentColor" stroke-width="1.2"/><path d="M4 23q2-2 4 0q2-2 4 0q2-2 4 0q2-2 4 0"/>',
    cash: '<ellipse cx="9" cy="6" rx="6" ry="3"/><path d="M3 6v8c0 2 3 3 6 3m6-11v3M3 10c1 2 4 3 7 3"/><circle cx="16" cy="15" r="6"/><path d="M16 13v4"/>',
    time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/>',
    box: '<path d="M3 7l9-5 9 5v10l-9 5-9-5V7Zm0 0 9 5 9-5m-9 5v10M7.5 4.5l9 5v4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    up: '<path d="m5 12 7-7 7 7M5 19l7-7 7 7"/>',
    more: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    book: '<path d="M12 6C8 3 5 4 2 4v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3 0-6-1-10 2Zm0 0v14"/>',
    help: '<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17h.01"/>',
    globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.5" ry="9.5"/><path d="M3 12h18"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    pin: '<path d="M12 21C10 19 4 13 4 9a8 8 0 1 1 16 0c0 4-6 10-8 12Z"/><circle cx="12" cy="9" r="3"/>',
    anchor: '<circle cx="12" cy="5" r="3"/><path d="M12 8v13M8 11h8M2 15c.4 4 7 6 10 6s9.6-2 10-6M2 18v-3l3 1m17 2v-3l-3 1"/>',
    ship: '<path d="M12 3v3M5 12V6h14v6M2 14l10-4 10 4-3 5m-14 0-3-5m10-4v8M2 21q2.5-3 5 0 2.5-3 5 0 2.5-3 5 0 2.5-3 5 0"/>',
    route: '<circle cx="5" cy="6" r="3"/><circle cx="19" cy="18" r="3"/><path d="M8 6h10a3 3 0 0 1 0 6H6a3 3 0 0 0 0 6h10"/>',
    arrow: '<path d="M4 12h16M14 6l6 6-6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    fuel: '<path d="M3 21V4h11v17M2 21h14M4 11h9M14 14h2q2 0 2 2v1a2 2 0 0 0 4 0V8l-4-4m1 2v4h3"/>',
    fair: '<circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    rain: '<path d="M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11 1 4 4 0 0 1 1 8M9 13 6 19m8-6-4 8m7-4-2 4"/>',
    wind: '<path d="M2 8h13a3 3 0 1 0-3-3M3 12h16a2 2 0 1 0-2-2M4 16h9a3 3 0 1 1-3 3"/>',
    goal: '<path d="M5 22V3q3-2 8 0t8 0v10q-3 2-8 0t-8 0"/>',
    task: '<path d="M7 4H4v17h16V4h-3M8 2h8v5H8ZM8 14l3 3 6-6"/>',
    light: '<path d="M8 17v-2a7 7 0 1 1 8 0v2H8Zm2 4h4M12 17v-5"/>',
    reset: '<path d="M4 11a8 8 0 1 1 2 7M4 4v7h7"/>',
    bell: '<path d="M7 9a5 5 0 1 1 10 0q0 5 4 8H3q4-3 4-8M10 20q2 3 4 0M12 2v2"/>',
    mute: '<path d="M3 3l18 18M17 12V9a5 5 0 0 0-8-4M7 9q0 5-4 8h13m-6 3q2 3 4 0"/>',
    tick: '<path d="m4 12 5 5L20 6"/>',
    star: '<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="currentColor" stroke-width="1.2"/>',
  };
  const goods = [
    '<path fill="#c98847" d="M14 4h12l-3 6c3 3 11 13 9 21-2 6-22 6-24 0-2-8 6-18 9-21Z"/><path fill="#f7d992" d="M17 12c-8 11-10 22 2 22 7-1 10-8 2-21Z" stroke="none"/><path d="M14 10h12" stroke-width="3"/><ellipse cx="20" cy="24" rx="5" ry="7" transform="rotate(36 20 24)" fill="#77432c"/><path d="M24 19c-7 0-1 8-8 10" stroke="#f9ca80"/>',
    '<path d="M4 24 21 12l14 9v9l-17 7L4 30Z" fill="#3b789d"/><path d="m4 24 16 6 15-9M9 28l12 5 10-5" stroke="#aae2f4"/><path d="m5 14 18-9 13 7v8L18 28 5 21Z" fill="#c45849"/><path d="m5 14 13 6 18-8-13-7Z" fill="#f79770"/><path d="M10 17l10 6 11-5m-16-8 12 6v7" stroke="#ffe6a4" stroke-width="2.5"/>',
    '<path d="M8 20h24q-1 15-12 15T8 20Z" fill="#a95429"/><path d="M6 20Q10 17 17 8q3-5 6 0l11 12Z" fill="#f79419"/><path d="m9 19 9-10 3 3 3-1 8 9" stroke="none" fill="#ffca37"/><path d="M7 20h26v4H7Z" fill="#f7b457"/><path d="M12 27q7 5 16 0" stroke="#ffce78"/>',
    '<rect x="6" y="8" width="17" height="27" rx="3" fill="#5d829d"/><circle cx="11" cy="13" r="2" fill="#aceaf4"/><rect x="15" y="4" width="18" height="30" rx="3" fill="#254768"/><rect x="17.5" y="7" width="13" height="23" rx="1" fill="#52c4dc" stroke="none"/><path d="M18 24V7h12Z" fill="#c4faf8" stroke="none"/><path d="M22 8h4" stroke-width="2"/>',
  ];
  root.Marks = {
    icon: (key, cls = '') => `<svg aria-hidden="true" class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`,
    cargo: i => `<svg aria-hidden="true" class="cargo" viewBox="0 0 40 40" stroke="#463b35" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">${goods[i]}</svg>`,
  };
})(globalThis);
