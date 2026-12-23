// page-jogger-build.js : node page-jogger-build.js -> page-jogger.html, the same three ways on the jogger of real-man.js (not published). The game's own files (motion-oneshot at 2e70826) go in unchanged, but only the recordings the real player uses; then set-data.js and set-man.js.
'use strict';
const fs = require('fs'), path = require('path'), G = (process.env.GAME || '/home/user/oneshot') + '/tools/motion-oneshot/', USED = ['16_35', '16_36', '09_01', '16_45', '16_46', '104_06', '104_08', '143_42', '127_20', '127_18', '16_08'], here = f => path.join(__dirname, f);
const D = require(G + 'real-data.js'), data = 'const REAL_DATA = ' + JSON.stringify({ keys: D.keys, clips: Object.fromEntries(USED.map(k => [k, D.clips[k]])) }) + ';';
const read = f => f === 'real-data.js' ? data : fs.readFileSync(G + f, 'utf8'), parts = ['motion.js', 'body.js', 'real-measure.js', 'real-data.js', 'real-tracks.js', 'real-cuts.js', 'real-man.js'].map(read).concat(['set-data.js', 'set-man.js'].map(f => fs.readFileSync(here(f), 'utf8')));
const out = fs.readFileSync(here('page-jogger.template.html'), 'utf8').replace('/*SCRIPTS*/', () => parts.map(p => '<script>\n' + p.replace(/<\/script/g, '<\\/script') + '\n</script>').join('\n'));
fs.writeFileSync(here('page-jogger.html'), out); console.log(out.length);
