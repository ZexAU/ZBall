// film-jobs.js REPORT.json MAN PARTS OUTPREFIX : the worst case of each measure that is a fault in this man, as jobs for film.js (split over PARTS files)
'use strict';
const fs = require('fs'), G = require('./guard.js'), [, , f, man, parts, out] = process.argv, o = JSON.parse(fs.readFileSync(f)), w = {}; for (const x of G.faults(o)) if (!w[x.k] || x.worst.x > w[x.k].worst.x) w[x.k] = x; const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
const J = Object.values(w).filter(x => !only || only.test(x.k)).map(x => ({ man, k: x.k, v: x.worst.v, lim: x.worst.lim, t: x.worst.t, script: x.worst.script, wild: x.worst.wild, g: x.g, can: o.can, name: man + '-' + x.k.replace(/[^A-Za-z0-9]+/g, '-').replace(/-$/, '') }));
if (!only) for (const g in o.G) if (o.G[g].lost) { const l = o.G[g].lost[0]; J.push({ man, k: 'BALL lost', val: 'he has lost it, and does not get it back', v: 0, lim: 0, t: l.t, pre: 2.6, post: .5, wide: 1.6, script: l.script, wild: l.wild, g, can: o.can, name: man + '-BALL-lost' }); break; }
for (let i = 0; i < +parts; i++) fs.writeFileSync(out + i + '.json', JSON.stringify(J.filter((_, j) => j % +parts === i))); console.log(J.length);
