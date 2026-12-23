// page-build.js : node page-build.js -> set-moves.html, the page CJ tries: Trial A's man with the 180 put in (a-patch.js, a-set.js).
'use strict';
const fs = require('fs'), path = require('path'), q = require('./a-patch.js').sources(), bare = s => s.replace(/<\/script/g, '<\\/script').replace(/^\s*\/\/.*$/gm, '');
const out = fs.readFileSync(path.join(__dirname, 'page.template.html'), 'utf8').replace('/*SCRIPTS*/', () => '<script>\n' + q.pool + '\n</script>\n<script>\n' + bare(q.man) + '\n</script>'); fs.writeFileSync(path.join(__dirname, 'set-moves.html'), out); console.log(out.length);
