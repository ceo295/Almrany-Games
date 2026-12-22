// Render the repository cover from the same original vector art as the game.
'use strict';
const { writeFileSync } = require('node:fs');
const { resolve } = require('node:path');
const chart = require('../game/chart');
const labels = ['Aden', 'Mocha', 'Dubai', 'Muscat', 'Salalah'];
const map = chart.scenery(160)
  .replaceAll('<use href=', '<use xlink:href=');
const pins = chart.ports.map(({x, y}, n) => `
  <g transform="translate(${x} ${y + 42})">
    <rect x="-57" y="-12" width="114" height="38" rx="8" fill="${n === 2 ? '#ffcb67' : '#0b2433'}"/>
    <text fill="${n === 2 ? '#112837' : '#f4ebd2'}" font-size="21" text-anchor="middle" y="14">${labels[n]}</text>
  </g>`).join('');
const routes = labels.slice(1).map((_, n) => `
  <path d="${chart.course(0,n+1)}" fill="none" stroke="${n === 1 ? '#ffce69' : '#baf0ed'}"
    stroke-width="${n === 1 ? 5 : 2.5}" stroke-dasharray="6 10" stroke-linecap="round"/>`).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
  viewBox="0 0 1400 560" width="1400" height="560" font-family="Arial,sans-serif" font-weight="bold">
  <title>Marafi | مرافئ — Almrany Games</title>
  <path fill="#0b2434" d="M0 0H1400V560H0Z"/>
  <g transform="translate(500 0)">${map}${routes}${pins}${chart.ship().replace('<g class="bob">','<g transform="translate(343 335)">')}</g>
  <path fill="#0b2434" d="M0 0H500V560H0Z"/>
  <g transform="translate(51 86)">
    <text fill="#ffc257" font-size="20" letter-spacing="5">ALMRANY GAMES</text>
    <text y="127" fill="#f9f5e9" font-family="Georgia,serif" font-size="100">Marafi</text>
    <path d="M0 166H390" stroke="#336279" stroke-width="2"/>
    <text y="240" fill="#79dfc0" font-size="39">Five ports.</text>
    <text y="295" fill="#79dfc0" font-size="39">One trading season.</text>
    <text y="377" fill="#ecf7ed" font-size="23">Arabic  /  English   ·   Offline</text>
  </g>
</svg>\n`;
writeFileSync(resolve(__dirname, '../docs/marafi.svg'), svg);
