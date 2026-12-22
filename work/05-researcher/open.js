// open.js MOTION_DIR CMU_DATA_DIR OUT_DIR clip ... : puts CMU clips on the 1.90 m skeleton with the project's own tools (tools/mocap/real.js at 3b89a2d), and writes the joints and the footfalls.
// The tool only knows person 143 as recorded at 60 a second; here the list is longer (scan-fall.txt), and the floor of 128 is levelled as 127's is. Nothing else in the tool is changed (its text is altered in memory only).
'use strict';
const fs = require('fs'), path = require('path'), Module = require('module'); const [mo, cmu, out, ...ids] = process.argv.slice(2);
const file = path.resolve(mo, 'tools/mocap/real.js'); let src = fs.readFileSync(file, 'utf8');
const put = (a, b) => { if (!src.includes(a)) throw new Error('real.js is not as expected: ' + a); src = src.replace(a, b); };
put('const SLOW = /^143_/', 'const SLOW = /^(33|34|74|75|77|84|87|88|89|106|139|141|143)_|^(90|121)_(08|09|11)\\./'); put('const TILT = /^127_/', 'const TILT = /^12[78]_/');
const m = new Module(file); m.filename = file; m.paths = Module._nodeModulePaths(path.dirname(file)); m._compile(src, file); const { retarget } = m.exports, M = require(path.resolve(mo, 'tools/motion-oneshot/real-measure.js'));
const KEEP = ['pelvis', 'spine', 'mid', 'neck', 'chest', 'head', 'nose'].concat(...['L', 'R'].map(s => ['sh', 'elbow', 'wrist', 'tip', 'hip', 'knee', 'ankle', 'heel', 'toe', 'tiptoe'].map(k => k + s)));
fs.mkdirSync(out, { recursive: true });
for (const id of ids) { const r = retarget(path.join(cmu, String(+id.split('_')[0]).padStart(3, '0'), id + '.bvh')), T = r.frames, a = new Float32Array(T.length * KEEP.length * 3); let k = 0; for (const J of T) for (const j of KEEP) { a[k++] = J[j].x; a[k++] = J[j].y; a[k++] = J[j].z; }
  fs.writeFileSync(path.join(out, id + '.f32'), Buffer.from(a.buffer)); fs.writeFileSync(path.join(out, id + '.json'), JSON.stringify({ id, n: T.length, keys: KEEP, steps: M.steps(T).map(s => ({ s: s.s, i0: s.i0, i1: s.i1, open: s.open, cut: s.cut })), strict: M.steps(T, { slow: 0.6, near: 0.04 }).map(s => [s.s, s.i0, s.i1]), loose: M.steps(T, { slow: 1.8, near: 0.055 }).map(s => [s.s, s.i0, s.i1]), fall: r.fall, fix: r.fix })); }
