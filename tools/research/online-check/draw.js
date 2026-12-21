// draw.js: picks 5 of N1's 30 sources (numbered in order of first mention in N1-online.md) with a seeded generator.
// node draw.js [seed]   (default seed 20261221, today's date)
const seed = +(process.argv[2] || 20261221);
let s = seed >>> 0; const rnd = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const N = 30, picked = [];
while (picked.length < 5) { const k = 1 + Math.floor(rnd() * N); if (!picked.includes(k)) picked.push(k); }
console.log('seed', seed, 'picked', picked.join(', '));
