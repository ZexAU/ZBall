// real-check.js: node tools/motion-oneshot/real-check.js [move ...] [--write] : the real player's numbers beside our man's, move by move (M188), and a mark a line, near or far.
//   real   the middle value of all the real one's steps, and his own spread: from the lowest to the highest of his clips' middle values, widened to the middle four fifths of all his steps.
//   ours   the middle value of our man's steps on the same paths at the same speeds. near: inside the real one's spread. far: outside it, with how many spreads away.
//   itself the judge on the real one: each clip marked against the spread of all of them ("on"), and, harder, against the spread of the other clips only ("alone").
// --write puts the numbers in real-marks.js, which the page shows. Nothing here is set by hand except the shoe's width (real-measure.js) and which lines a move has.
'use strict';
const fs = require('fs'), path = require('path'), M = require('./real-measure.js'), MOVES = require('./real-moves.js'), Steer = require('./steer.js'), Tracks = require('./real-tracks.js');
const RUN = ['lean', 'side', 'hip', 'bob', 'knee', 'heel', 'twist', 'arm', 'step', 'rate', 'wide', 'cross', 'across', 'down'], SLIDE = ['lean', 'side', 'hip', 'bob', 'knee', 'heel', 'twist', 'arm', 'step', 'rate', 'wide', 'crossT', 'down'], PIVOT = ['lean', 'side', 'hip', 'bob', 'knee', 'heel', 'twist', 'arm', 'down'];
const ONE = { cross: 1, across: 2, crossT: 1 };   // a share is one number a clip; the furthest is the furthest
const val = (k, v) => !v.length ? NaN : ONE[k] === 2 ? Math.max(...v) : ONE[k] ? M.mean(v) : M.q(v, 0.5);
const band = (k, clips) => { const c = clips.map(m => val(k, m[k])).filter(x => !isNaN(x)), all = clips.flatMap(m => m[k]); return !c.length ? null : ONE[k] ? [Math.min(...c), Math.max(...c)] : [Math.min(...c, M.q(all, 0.1)), Math.max(...c, M.q(all, 0.9))]; };
const inside = (v, b) => v >= b[0] - 1e-9 && v <= b[1] + 1e-9;
function move(m) {
  const src = m.like ? MOVES.find(x => x.id === m.like) : m, lines = m.pivot ? PIVOT : m.side ? SLIDE : RUN, real = [], ours = []; let off = 0;
  for (const [id, a, b] of src.clips) { const T = Tracks.clip(id), o = { side: m.side, win: [a || 0, b || T.length / 120] }; real.push(M.measure(T, o)); if (!m.like) { const r = Steer.follow(T, m); ours.push(M.measure(Steer.track(r, T.length), o)); off = Math.max(off, r.off); } }
  if (m.like) ours.push(M.measure(Steer.track(Steer.flip(), 720), {}));
  const rows = lines.map(k => { const b = band(k, real), v = val(k, real.flatMap(x => x[k]).length ? real.flatMap(x => x[k]) : []), u = val(k, ours.flatMap(x => x[k])), ub = band(k, ours); if (!b || isNaN(u)) return null; const few = !ONE[k] && real.flatMap(x => x[k]).length < 3; const w = Math.max(b[1] - b[0], 1e-9), far = few || inside(u, b) ? 0 : (u < b[0] ? u - b[0] : u - b[1]);
    const self = real.map(x => val(k, x[k])).filter(x => !isNaN(x)), alone = real.map((x, i) => { const o = band(k, real.filter((_, j) => j !== i)), y = val(k, x[k]); return isNaN(y) || !o ? null : inside(y, o); }).filter(x => x !== null);
    return { k, few, real: v, band: b, ours: u, oband: ub, far, spreads: far / w, self: [self.filter(x => inside(x, b)).length, self.length], alone: [alone.filter(Boolean).length, alone.length], n: [real.flatMap(x => x[k]).length, ours.flatMap(x => x[k]).length] }; }).filter(Boolean);
  return { id: m.id, label: m.label, note: m.note, speed: [M.mean(real.map(x => x.speed[0])), M.mean(ours.map(x => x.speed[0]))], off, rows };
}
module.exports = { move, MOVES, RUN, SLIDE };
if (require.main === module) {
  const av = process.argv.slice(2), write = av.includes('--write'), ids = av.filter(a => a[0] !== '-'), res = MOVES.filter(m => !ids.length || ids.includes(m.id)).map(move), f = (k, v) => v.toFixed(M.LINES[k][2]);
  for (const r of res) { console.log('\n' + r.label.toUpperCase() + '   real ' + r.speed[0].toFixed(1) + ' m/s, ours ' + r.speed[1].toFixed(1) + (r.note ? '' : ', never more than ' + (r.off * 100).toFixed(0) + ' cm off his path')); console.log('  ' + 'line'.padEnd(42) + 'real'.padStart(7) + '  his spread'.padEnd(18) + 'ours'.padStart(7) + '   mark' + '   itself: on, alone   steps real/ours'.padStart(44));
    for (const x of r.rows) { const L = M.LINES[x.k]; console.log('  ' + (L[0] + (L[1] ? ', ' + L[1] : '')).padEnd(42) + f(x.k, x.real).padStart(7) + ('  ' + f(x.k, x.band[0]) + ' to ' + f(x.k, x.band[1])).padEnd(18) + f(x.k, x.ours).padStart(7) + '   ' + (x.few ? 'too few steps' : x.far ? 'FAR ' + (x.far > 0 ? '+' : '') + f(x.k, x.far) : 'near').padEnd(14) + (x.self.join('/') + ', ' + x.alone.join('/')).padStart(20) + x.n.join('/').padStart(14)); } }
  const all = res.flatMap(r => r.rows).filter(x => !x.few); console.log('\nThe real one against himself: near on ' + all.reduce((a, x) => a + x.self[0], 0) + ' of ' + all.reduce((a, x) => a + x.self[1], 0) + '; against his other clips only ' + all.reduce((a, x) => a + x.alone[0], 0) + ' of ' + all.reduce((a, x) => a + x.alone[1], 0) + '.   Our man: near on ' + all.filter(x => !x.far).length + ' of ' + all.length + ' lines.');
  if (write) { const sh = v => Array.isArray(v) ? v.map(sh) : typeof v === 'number' ? +v.toFixed(3) : v; fs.writeFileSync(path.join(__dirname, 'real-marks.js'), '// real-marks.js: generated by real-check.js --write, do not edit.\n\'use strict\';\nconst REAL_MARKS = ' + JSON.stringify(Object.fromEntries(res.map(r => [r.id, { label: r.label, note: r.note, speed: sh(r.speed), off: sh(r.off), rows: r.rows.map(x => ({ k: x.k, few: x.few || undefined, real: sh(x.real), band: sh(x.band), ours: sh(x.ours), far: sh(x.far), spreads: sh(x.spreads) })) }]))).replace(/("\w+":\{"label)/g, '\n$1') + ';\n'); console.log('real-marks.js written'); }
}
