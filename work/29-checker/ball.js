// The ball at full speed and in the start, from its places alone. node ball.js
// Free flight = no push but gravity: its speed along the floor stays the same between two pictures and its fall is -g. Any other change away from floor and hand is "helped".
const { film, F } = require('./men.js'), r = (v, n = 2) => v.toFixed(n), med = a => [...a].sort((p, q) => p - q)[a.length >> 1];
const sub = (a, b) => a.map((v, i) => v - b[i]), len = a => Math.hypot(...a);
function look(l, f, from) {
  const o = { lands: [], tops: [], letgo: [], meet: [], hold: [], under: 0, inHand: 0, far: 0, help: 0, helpMax: 0, air: 0, face: 9, faceAt: 0, lowest: 9, bounce: [], arcs: [], keep: [] }; let hs = null, top = 0;
  for (let i = from + 2; i < f.length - 1; i++) { const a = f[i - 1].b, b = f[i].b, c = f[i + 1].b, j = f[i].j, hip = f[i].x, inH = f[i].state === 'hand';
    const v0 = sub(b, a).map(q => q * F), v1 = sub(c, b).map(q => q * F), d = sub(v1, v0).map(q => q * F);
    const hd = Math.min(...['L', 'R'].map(s => { const w = j['wrist' + s], t = j['tip' + s], m = w.map((q, k) => (q + t[k]) / 2); return len(sub(b, m)); }));
    const face = len(sub(b, j.head)) - f[i].headR - 0.12; if (face < o.face) { o.face = face; o.faceAt = (i - from) / F; } o.lowest = Math.min(o.lowest, b[1]);
    if (inH) { o.inHand++; o.far = Math.max(o.far, hd); const s = ['L', 'R'].sort((p, q) => len(sub(b, j['tip' + p])) - len(sub(b, j['tip' + q])))[0], y = (j['wrist' + s][1] + j['tip' + s][1]) / 2; if (y < b[1] - 0.05) o.under++; }
    if (inH && !hs) { hs = i; o.meet.push(b[1]); }
    if (!inH && hs) { o.hold.push((i - hs) / F); o.letgo.push([b[0] - hip, v1[0], (i - from) / F]); hs = null; }
    if (f[i - 1].state === 'air' && f[i].state === 'air' && f[i + 1].state === 'air') { const floor = v0[1] < 0 && v1[1] > 0;
      if (floor) { o.lands.push([b[0] - hip, b[2] - f[i].z]); o.bounce.push(i / F); o.keep.push(v1[0] / v0[0]); }
      else if (b[1] > 0.2) { o.air++; const e = Math.hypot(d[0], d[1] + 9.81, d[2]); if (e > 1) { o.help++; o.helpMax = Math.max(o.helpMax, e); } } }
    if (v0[1] > 0 && v1[1] <= 0) o.tops.push(b[1]);
  } return o;
}
const show = (n, o) => console.log(`${n}: floor hits ${o.lands.length}, one each ${o.bounce.length > 1 ? r((o.bounce.at(-1) - o.bounce[0]) / (o.bounce.length - 1)) : '-'} s; lands ahead ${o.lands.length ? r(med(o.lands.map(q => q[0]))) : '-'} (${o.lands.map(q => r(q[0], 1)).join(' ')}), beside ${o.lands.length ? r(med(o.lands.map(q => Math.abs(q[1])))) : '-'}; let go ahead ${o.letgo.length ? r(med(o.letgo.map(q => q[0]))) + ' at ' + r(med(o.letgo.map(q => q[1])), 1) + ' m/s' : '-'}; hand on it ${o.hold.length ? r(med(o.hold)) : '-'} s; met at ${o.meet.length ? r(med(o.meet)) : '-'}; highest ${o.tops.length ? r(Math.max(...o.tops)) : '-'}; keeps ${o.keep.length ? r(med(o.keep)) : '-'} at the floor; hand under it ${o.under} of ${o.inHand} pictures, farthest from palm ${r(o.far)}; helped ${o.help} of ${o.air} pictures (most ${r(o.helpMax, 0)} m/s2); nearest to the face ${r(o.face)} m at ${r(o.faceAt)} s`);
for (const l of ['H', 'P', 'T']) for (const hand of [1, -1]) {
  const f = film(l, i => i < 60 ? { x: 0, z: 0 } : { x: 1, z: 0, fast: true }, 60 + 12 * F, { ball: true, hand });
  show(`${l} hand ${hand} start, first 2 s`, look(l, f.slice(0, 60 + 2 * F), 60)); show(`${l} hand ${hand} 3 to 12 s`, look(l, f, 60 + 3 * F));
}
