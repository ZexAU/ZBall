// Draw 5 of D1's sources at random. Sources numbered 1..N in order of first appearance in D1-levels.md (sources.txt).
// mulberry32 seeded with 20261221 (today's date); Fisher-Yates shuffle; take the first five.
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'sources.txt'), 'utf8').trim().split(/\r?\n/);
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const r = mulberry32(20261221), idx = src.map((_, i) => i);
for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
console.log('N =', src.length);
for (const i of idx.slice(0, 5)) console.log('#' + (i + 1) + ': ' + src[i]);
