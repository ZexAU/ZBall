// g1table.js <dir with seed folders 1..4 and the all folder>: G1's numbers per seed and totalled, from analyse.js's base-summary.json
const fs=require('fs'),path=require('path'),D=process.argv[2];
const B=['0-2 ft','2-4 ft','4-6 ft','6+ ft'],p=(a,b)=>b?(100*a/b).toFixed(0)+'%':'-';
console.log('| Seed | Score | Trips (a team) | Steals per 100 trips | Turnovers (per 100 trips) | Shots | '+B.map(b=>'Defender '+b+': shots, made').join(' | ')+' | Passes per trip | Touches per trip |');
console.log('|---|---|---|---|---|---|'+B.map(()=>'---|').join('')+'---|---|');
for(const s of [...(process.env.SEEDS||'1 2 3 4').split(' '),'all']){const R=JSON.parse(fs.readFileSync(path.join(D,s,'data','base-summary.json')));
 const cells=B.map(b=>{const o=R.bands[b];return o?`${o.n}, ${p(o.m,o.n)}`:'0'});
 console.log(`| ${s==='all'?'**All**':s} | ${R.scores.join(', ')} | ${(R.poss/R.games/2).toFixed(1)} | ${R.d.stlPer100.toFixed(1)} | ${R.tov} (${R.d.tovPer100.toFixed(1)}) | ${R.fga} (${p(R.fgm,R.fga)} in) | ${cells.join(' | ')} | ${R.d.passesPerPoss.toFixed(2)} | ${R.d.touchesPerPoss.toFixed(2)} |`)}
