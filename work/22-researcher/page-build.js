// page-build.js one two three : makes page/ (index.html, pool.js, man.js) from topic 15's page; the three words are the kinds behind A, B and C, in the order drawn
'use strict';
const fs = require('fs'), path = require('path'), { sources, OPT } = require('./hooks.js'), kinds = process.argv.slice(2), D = path.join(__dirname, 'page'); if (kinds.length !== 3) throw new Error('three kinds'); fs.mkdirSync(D, { recursive: true });
let h = fs.readFileSync(path.join(__dirname, '../15-researcher/page.template.html'), 'utf8'); const put = (a, b) => { const n = h.split(a).length - 1; if (n !== 1) throw new Error(n + ' times: ' + a); h = h.replace(a, () => b); };
const cut = (re, b) => { if (!re.test(h)) throw new Error('not found: ' + re); h = h.replace(re, () => b); };
put('<title>Out of the 180</title>', '<title>The 180</title>'); put('<h1>Out of the 180</h1>', '<h1>The 180</h1>'); put('aria-label="Way out"', 'aria-label="Man"');
cut(/<meta name="claude:search" content="[^"]*">/, '<meta name="claude:search" content="The 180: a stick skeleton on a basketball court, steered with W A S D, arrow keys, a gamepad or a thumb. Three buttons, A, B and C, change the man.">');
cut(/<p id="say">.*?<\/p>/, '<p id="say">Motion: CMU Graphics Lab Motion Capture Database; ACCAD, The Ohio State University (CC BY 3.0), changed.</p>');
put('#say{position:fixed;left:18px;right:18px;top:70px;margin:0;font-size:15px;line-height:1.4;font-weight:500;max-width:32em;', '#say{position:fixed;left:12px;right:12px;bottom:6px;margin:0 auto;font-size:13px;line-height:1.3;font-weight:500;');
put('padding:10px 12px;border-radius:8px}.touch{display:none}', 'padding:4px 10px;border-radius:6px}'); put('#low{display:block}.touch{display:inline}.keys{display:none}', '#say{left:164px}'); put('#low{position:fixed;right:24px;bottom:56px;display:none}', '');
cut(/<button id="low">Crouch<\/button>/, ''); cut(/\n\{const b=\$\('low'\);[^\n]*?\}choose\('A'\);/, "\nchoose('A');"); put(",crouch:low||on('ShiftLeft','ShiftRight')||padLow()", '');
put('const mk=w=>Man.make({way:w,yaw:0})', `const Man=ManOf(POOL_DATA,${OPT}),KIND={A:'${kinds[0]}',B:'${kinds[1]}',C:'${kinds[2]}'};const mk=w=>Man.make({kind:KIND[w],yaw:0})`);
put('let way="A";const Man', 'const Man'); put('const mk=w', "let way='A';const mk=w");
put('/*SCRIPTS*/', '<script src="pool.js"></script>\n<script src="man.js"></script>');
const s = sources(); fs.writeFileSync(D + '/index.html', h); fs.writeFileSync(D + '/pool.js', s.pool); fs.writeFileSync(D + '/man.js', s.man);
