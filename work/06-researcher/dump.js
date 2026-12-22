// dump.js MOTION BVHDIR OUT id ... : the project's own retarget (tools/mocap/real.js at 3b89a2d) on each clip; joints to OUT/<id>.f32 (120 a second), corrections to OUT/<id>.json.
// The only change: real.js knows person 143 alone as recorded at 60; SIXTY below is this job's list, from fall.py. real.js itself is not edited, its line is swapped in memory.
'use strict';
const fs = require('fs'), path = require('path'), Module = require('module'); const [, , MOTION, BVH, OUT, ...ids] = process.argv;
const SIXTY = '/^(143|141|106|75|88)_/', f = path.join(path.resolve(MOTION), 'tools/mocap/real.js'), src = fs.readFileSync(f, 'utf8'), s2 = src.replace('SLOW = /^143_/', 'SLOW = ' + SIXTY); if (s2 === src) throw new Error('real.js changed');
const m = new Module(f, null); m.filename = f; m.paths = Module._nodeModulePaths(path.dirname(f)); m._compile(s2, f); const { retarget } = m.exports;
const KEEP = ['pelvis', 'spine', 'mid', 'neck', 'chest', 'head', 'nose'].concat(...['L', 'R'].map(s => ['sh', 'elbow', 'wrist', 'tip', 'hip', 'knee', 'ankle', 'heel', 'toe', 'tiptoe'].map(k => k + s)));
fs.mkdirSync(OUT, { recursive: true });
for (const id of ids) { try { const r = retarget(path.join(BVH, id.split('_')[0].padStart(3, '0'), id + '.bvh')), a = new Float32Array(r.frames.length * KEEP.length * 3); let k = 0; for (const J of r.frames) for (const j of KEEP) { a[k++] = J[j].x; a[k++] = J[j].y; a[k++] = J[j].z; }
  fs.writeFileSync(path.join(OUT, id + '.f32'), Buffer.from(a.buffer)); fs.writeFileSync(path.join(OUT, id + '.json'), JSON.stringify({ n: r.frames.length, keys: KEEP, fall: r.fall, fix: r.fix, fps: new RegExp(SIXTY.slice(1, -1)).test(id) ? 60 : 120 })); } catch (e) { console.log(id, e.message.slice(0, 90)); } }
