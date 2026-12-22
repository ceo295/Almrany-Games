// Deterministic offline export. No package installation or network is needed.
'use strict';
const { readFileSync, writeFileSync, mkdirSync } = require('node:fs');
const { resolve } = require('node:path');
const { Script } = require('node:vm');
const base = resolve(__dirname, '..');
const read = file => readFileSync(resolve(base, file), 'utf8');
const output = resolve(base, 'dist');
const license = read('LICENSE');
const html = read('index.html')
  .replace('<head>', () => '<head>\n<!--\n' + license + '-->')
  .replace(/<link rel="stylesheet" href="(game\/[a-z]+\.css)">/g,
    (_, file) => '<style>\n' + read(file) + '</style>')
  .replace(/<script defer src="(game\/[a-z]+\.js)"><\/script>/g, (_, file) => {
    const source = read(file);
    new Script(source, { filename: file });
    if (/<\/script/i.test(source)) throw Error('Unsafe script boundary in ' + file);
    // Register in source order so the DOM is ready, just like deferred scripts.
    return '<script>document.addEventListener("DOMContentLoaded", function () {\n' + source + '\n});</script>';
  });
if (/\b(src|href)="(game\/|https?:)/i.test(html)) throw Error('Unexpected external resource');
mkdirSync(output, { recursive: true });
writeFileSync(resolve(output, 'Marafi.html'), html);
console.log('Built dist/Marafi.html');
