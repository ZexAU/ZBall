// build-online.js: the whole game as one HTML file, for online play with a friend (docs/online.md).
//   npm run build:online            writes dist/zball.html
// The claude.ai play link runs in a frame that blocks WebRTC, so online play needs the page outside it. One file is
// the easiest way: send it to your friend, both of you double-click it, and it opens in the browser from disk. The
// libraries still come from the CDN (they allow any origin); the game's own CSS and src files are put inside.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'dist', 'zball.html');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const FILES = read('src/boot.js').match(/export const FILES = \[([\s\S]*?)\];/)[1].match(/'([^']+)'/g).map(s => s.slice(1, -1));
const src = {}; for (const f of FILES) src[f] = read('src/' + f + '.js');
const json = JSON.stringify(src).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');
const commit = (() => { try { return require('child_process').execSync('git rev-parse --short HEAD', { cwd: ROOT }).toString().trim(); } catch (e) { return '?'; } })();
// same start-up as src/boot.js, but each file runs from the text above instead of loading from src/
const boot = `<script type="application/json" id="zsrc">${json}</script>
<script type="module">
import * as THREE from 'three';
import RAPIER from 'rapier';
import GUI from 'lil-gui';
Object.assign(window, { THREE, RAPIER, GUI });
const log = window.__log.add, t0init = performance.now();
await RAPIER.init();
log('SYS', 'Physics engine ready in ' + Math.round(performance.now() - t0init) + ' ms (Rapier ' + (RAPIER.version ? RAPIER.version() : '?') + '). Single-file build of ${commit}');
const src = JSON.parse(document.getElementById('zsrc').textContent);
for (const name of ${JSON.stringify(FILES)}) {
  const s = document.createElement('script');
  s.textContent = src[name] + '\\n//# sourceURL=src/' + name + '.js';
  document.body.appendChild(s);
}
</script>`;
let html = read('index.html');
const css = '<link rel="stylesheet" href="css/style.css">', mod = '<script type="module" src="src/boot.js"></script>';
if (!html.includes(css) || !html.includes(mod)) throw new Error('index.html changed: update tools/build-online.js');
html = html.replace(css, () => '<style>\n' + read('css/style.css') + '\n</style>').replace(mod, () => boot);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, html);
console.log('Wrote ' + path.relative(ROOT, OUT) + ' (' + Math.round(html.length / 1024) + ' KB, ' + FILES.length + ' game files, commit ' + commit + ')');
