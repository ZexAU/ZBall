// ms-bias.js: the Miller and Sanjurjo (2018) streak-selection bias, shown by simulation.
// A shooter with NO hot hand (every shot an independent coin of chance p) takes n shots. For each sequence we take the
// hit rate on shots right after k hits in a row and right after k misses in a row, then average over sequences, as
// Gilovich, Vallone and Tversky (1985) did. The average difference comes out below zero, though no hot hand exists.
// Usage: node ms-bias.js [n=100] [k=3] [p=0.5] [reps=200000] [seed=1]
'use strict';
const [n = 100, k = 3, p = 0.5, reps = 200000, seed = 1] = process.argv.slice(2).map(Number);
let s = seed >>> 0; const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };   // mulberry32
let sumH = 0, nH = 0, sumM = 0, nM = 0, sumD = 0, nD = 0, poolHit = 0, poolHitN = 0, poolMiss = 0, poolMissN = 0;
for (let r = 0; r < reps; r++) {
  const x = new Uint8Array(n); for (let i = 0; i < n; i++) x[i] = rnd() < p ? 1 : 0;
  let hh = 0, hn = 0, mh = 0, mn = 0;
  for (let i = k; i < n; i++) {
    let allH = true, allM = true; for (let j = 1; j <= k; j++) { if (!x[i - j]) allH = false; else allM = false; }
    if (allH) { hn++; hh += x[i]; } if (allM) { mn++; mh += x[i]; }
  }
  poolHit += hh; poolHitN += hn; poolMiss += mh; poolMissN += mn;
  if (hn) { sumH += hh / hn; nH++; } if (mn) { sumM += mh / mn; nM++; }
  if (hn && mn) { sumD += hh / hn - mh / mn; nD++; }
}
const pc = v => (100 * v).toFixed(2) + '%';
console.log(`No hot hand: n=${n} shots, chance p=${p}, streak k=${k}, ${reps} simulated shooters`);
console.log(`  average over shooters of the hit rate after ${k} hits:   ${pc(sumH / nH)}  (true chance ${pc(p)})`);
console.log(`  average over shooters of the hit rate after ${k} misses: ${pc(sumM / nM)}`);
console.log(`  average difference (after hits minus after misses):     ${(100 * sumD / nD).toFixed(2)} points  (shooters with both: ${nD})`);
console.log(`  pooled over all shooters' shots instead (no per-shooter average): after hits ${pc(poolHit / poolHitN)}, after misses ${pc(poolMiss / poolMissN)}`);
