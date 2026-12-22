'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const art = require('../game/chart');
const E = require('../game/engine');
const read = name => fs.readFileSync(path.resolve(__dirname, '..', name), 'utf8');
const context = { window: {} };
vm.runInNewContext(read('game/text.js'), context);
const labels = context.window.MarafiText;

test('both locales cover every label, port and good', () => {
  for (const [key, texts] of Object.entries(labels)) {
    assert.equal(texts.length, 2, key);
    assert(texts.flat().every(text => typeof text === 'string' && text.trim()), key);
  }
  for (const language of [0, 1]) {
    assert.equal(labels.ports[language].length, E.PORTS.length);
    assert.equal(labels.goods[language].length, E.GOODS.length);
  }
  for (const [, label] of read('game/app.js').matchAll(/\bt\('([\w]+)'\)/g)) {
    assert(Object.hasOwn(labels, label), label);
  }
});

test('every distinct port pair has a finite path in both directions', () => {
  assert.equal(art.ports.length, E.PORTS.length);
  for (const [a, from] of art.ports.entries()) {
    for (const [b, to] of art.ports.entries()) {
      if (a === b) continue;
      const route = art.course(a, b);
      assert(route.startsWith('M' + from.dock.join(' ') + 'Q'));
      assert(route.endsWith(' ' + to.dock.join(' ')));
      assert.doesNotMatch(route, /undefined|NaN/);
    }
  }
});

test('the open source entry point only references local assets', () => {
  const html = read('index.html');
  const files = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]);
  assert.equal(files.length, 6);
  for (const file of files) {
    assert.match(file, /^game\/[a-z]+\.(css|js)$/);
    assert(read(file).length > 0);
  }
});
