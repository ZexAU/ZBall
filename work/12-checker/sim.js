// sim.js: node sim.js <motion-oneshot clone> <captures> <out folder>. The checker's own sticks, driven through the researcher's man (a black box: only the joints he puts out are kept),
// and the recordings put on the skeleton afresh from the captures, whole clips, not the researcher's cut tracks.
'use strict';
const fs = require('fs'), path = require('path'), [clone, caps, out] = process.argv.slice(2), R = f => path.resolve(__dirname, '../12-researcher', f);
const html = fs.readFileSync(R('trial-b.html'), 'utf8'), T = JSON.parse(fs.readFileSync(R('tracks.json'))), P = JSON.parse(fs.readFileSync(R('plan.json')));
// params.js and man.js are taken out of the page itself, so that what is measured is what is published
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]), vm = require('vm'), box = vm.createContext({ atob, console }); box.window = box; vm.runInContext(scripts[0], box); vm.runInContext(scripts[1], box);
const PARAMS = vm.runInContext('PARAMS', box), Man = box.Man, K = T.keys, mk = () => Man.make(T, P, PARAMS), DT = 1 / 120;
fs.mkdirSync(out, { recursive: true });
// a stick: list of [seconds, angle or null]; the stick goes over in a straight line in 0.1 s. Angles are the man's own at the first push: 0 ahead, 90 his left
function* stick(list, yaw0) { let v = [0, 0]; for (const [sec, a] of list) { const from = v, to = a === null ? [0, 0] : [Math.sin(yaw0() + a * Math.PI / 180), Math.cos(yaw0() + a * Math.PI / 180)]; for (let i = 0; i < Math.round(sec / DT); i++) { const u = Math.min(1, (i + 1) * DT / .1); v = [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u]; yield v; } v = to; } }
const cases = [], lead = [1, 1.13, 1.31, 1.47, 1.6, 1.83], alt = (p, n, s) => Array.from({ length: n }, (_, i) => [p, (i % 2 ? -90 : 90) * s]);
for (const w of lead) {
  for (let a = 0; a < 360; a += 45) cases.push(['start', 'start' + a, [[w, null], [2.5, a]]]);
  const jog = [[1, null], [w + .9, 0]]; // a second standing, then ahead till he jogs
  cases.push(['stop', 'stop', [...jog, [2, null]]]); cases.push(['WS', 'WS', [...jog, [2.6, 180]]]);
  for (const s of [1, -1]) { cases.push(['WD', s > 0 ? 'WA' : 'WD', [...jog, [2.6, 90 * s]]]);
    for (const p of [.3, .45, .6, .8, 1]) { const n = 4 + lead.indexOf(w) % 3; cases.push(['side-stand', 'side-stand-' + p, [[w, null], ...alt(p, n, s), [3, (n % 2 ? -90 : 90) * s]]]); cases.push(['side-jog', 'side-jog-' + p, [...jog, ...alt(p, n, s), [3, (n % 2 ? -90 : 90) * s]]]); }
    for (const g of [.1, .2, .3, .4, .5]) cases.push(['gap', 'gap-side-' + g, [...jog, [g, null], [2.2, 90 * s]]]); }
  for (const g of [.1, .2, .3, .4, .5]) cases.push(['gap', 'gap-back-' + g, [...jog, [g, null], [2.2, 180]]]);
}
const chunks = [], index = []; let at = 0;
for (const [group, name, list] of cases) {
  const man = mk(); let yaw = null, J = null; const lastNull = list[0][0]; let t = 0; const y0 = () => { if (yaw === null) { const L = J.hipL, Q = J.hipR; yaw = Math.atan2(-(L.z - Q.z), L.x - Q.x); } return yaw; };
  const seq = []; for (const s of stick(list, y0)) { J = man.step({ x: s[0], z: s[1] }); const f = new Float32Array(K.length * 3 + 2); K.forEach((k, i) => { f[i * 3] = J[k].x; f[i * 3 + 1] = J[k].y; f[i * 3 + 2] = J[k].z; }); f[K.length * 3] = s[0]; f[K.length * 3 + 1] = s[1]; seq.push(f); }
  const b = new Float32Array(seq.length * (K.length * 3 + 2)); seq.forEach((f, i) => b.set(f, i * f.length)); chunks.push(Buffer.from(b.buffer)); index.push({ group, name, at, n: seq.length, list, yaw }); at += seq.length;
}
fs.writeFileSync(out + '/ours.f32', Buffer.concat(chunks));
// the first thing that shows: the same man with and without the stick's last change; when does any joint, and when do the hips, differ
const twin = {}; for (const w of lead) for (const [n, pre, a] of [...[0, 45, 90, 135, 180, 225, 270, 315].map(a => ['start' + a, [[w, null]], a]), ['stop', [[1, null], [w + .9, 0]], null], ['WS', [[1, null], [w + .9, 0]], 180], ['WD', [[1, null], [w + .9, 0]], -90], ['WA', [[1, null], [w + .9, 0]], 90]]) {
  const go = l => { const man = mk(), o = []; let J = null, yaw = null; const y0 = () => { if (yaw === null) { const L = J.hipL, Q = J.hipR; yaw = Math.atan2(-(L.z - Q.z), L.x - Q.x); } return yaw; }; for (const s of stick(l, y0)) { J = man.step({ x: s[0], z: s[1] }); o.push(K.map(k => [J[k].x, J[k].y, J[k].z])); } return o; };
  const A = go([...pre, [1.5, a]]), B = go([...pre, [1.5, pre[pre.length - 1][1]]]), i0 = pre.reduce((s, x) => s + Math.round(x[0] / DT), 0), gapAt = (i, ks) => Math.max(...ks.map(k => Math.hypot(...[0, 1, 2].map(c => A[i][k][c] - B[i][k][c])))), when = (ks, lim) => { for (let i = i0; i < A.length; i++) if (gapAt(i, ks) > lim) return (i - i0 + 1) * DT; return Infinity; }, all = K.map((_, i) => i), hip = [K.indexOf('pelvis')], rest = all.filter(i => !/tip|wrist|toe|heel/.test(K[i]));
  (twin[n] = twin[n] || []).push([when(all, .01), when(all, .03), when(all, .1), when(rest, .05), when(hip, .05), when(hip, .1)]); }
const mid = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)]; let tx = 'first change that shows, s after the stick, against the same man without it; middle (most) of six lead-ins\n' + 'case        any joint 1 cm   any joint 3 cm   any joint 10 cm  a big joint 5 cm hips 5 cm        hips 10 cm\n'; for (const n in twin) tx += n.padEnd(12) + twin[n][0].map((_, j) => { const c = twin[n].map(r => r[j]); return (mid(c).toFixed(2) + ' (' + Math.max(...c).toFixed(2) + ')').padEnd(17); }).join('') + '\n';
fs.writeFileSync(path.join(__dirname, 'first.txt'), tx); console.log(tx);
const { retarget } = require(path.resolve(clone, 'tools/mocap/real.js')), real = [], rc = []; let ra = 0;
for (const id of [...new Set(T.tracks.map(t => t.id.slice(0, 6).replace(/[a-z]$/, '')))]) { const F = retarget(path.join(caps, id + '.bvh'), { H: 1.9 }).frames, b = new Float32Array(F.length * K.length * 3); F.forEach((J, i) => K.forEach((k, j) => { const p = J[k]; b.set([p.x, p.y, p.z], (i * K.length + j) * 3); })); rc.push(Buffer.from(b.buffer)); real.push({ id, at: ra, n: F.length }); ra += F.length; }
fs.writeFileSync(out + '/real.f32', Buffer.concat(rc)); fs.writeFileSync(out + '/index.json', JSON.stringify({ keys: K, cases: index, real }));
console.log(cases.length, 'cases', at, 'pictures; real', ra, 'pictures of', real.length, 'clips');
