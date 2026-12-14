// bvh.js: reads a BVH motion-capture file and gives world joint positions per frame (forward kinematics). Pure Node, no deps.
// Used by tools/mocap/*.js (docs/mocap-pipeline.md). Units stay the file's own (normalise by body height afterwards).
'use strict';
const fs = require('fs');
function parse(file) {
  const tok = fs.readFileSync(file, 'utf8').split(/\s+/).filter(Boolean); let i = 0;
  const joints = [];
  function node(parent) {
    const name = tok[i++]; if (tok[i++] !== '{') throw new Error('bvh: expected {');
    const j = { name, parent, off: [0, 0, 0], chan: [], kids: [], idx: joints.length }; joints.push(j);
    for (;;) {
      const t = tok[i++];
      if (t === 'OFFSET') { j.off = [+tok[i], +tok[i + 1], +tok[i + 2]]; i += 3; }
      else if (t === 'CHANNELS') { const n = +tok[i++]; j.chan = tok.slice(i, i + n); i += n; }
      else if (t === 'JOINT') j.kids.push(node(j));
      else if (t === 'End') { i++; i++; j.kids.push({ name: j.name + '_end', end: true, off: [+tok[i + 1], +tok[i + 2], +tok[i + 3]], parent: j, kids: [], chan: [] }); i += 4; i++; }
      else if (t === '}') return j;
      else throw new Error('bvh: unexpected ' + t);
    }
  }
  if (tok[i++] !== 'HIERARCHY' || tok[i++] !== 'ROOT') throw new Error('bvh: no ROOT');
  const root = node(null);
  if (tok[i++] !== 'MOTION') throw new Error('bvh: no MOTION');
  i++; const frames = +tok[i++]; i += 2; const dt = +tok[i++];
  const nch = joints.reduce((a, j) => a + j.chan.length, 0), data = [];
  for (let f = 0; f < frames; f++) { const r = new Float64Array(nch); for (let c = 0; c < nch; c++) r[c] = +tok[i++]; data.push(r); }
  return { root, joints, frames, dt, data };
}
const mul = (a, b) => { const r = new Array(9); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) r[y * 3 + x] = a[y * 3] * b[x] + a[y * 3 + 1] * b[3 + x] + a[y * 3 + 2] * b[6 + x]; return r; };
const rot = (ax, d) => { const a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return ax === 'X' ? [1, 0, 0, 0, c, -s, 0, s, c] : ax === 'Y' ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1]; };
// world positions of every joint (and End Sites, named NAME_end) at frame f: { name: [x,y,z] }
function pose(b, f) {
  const row = b.data[f], out = {}; let c = 0;
  (function walk(j, pm, pp) {
    let R = pm, P = pp;
    if (!j.end) {
      let loc = [1, 0, 0, 0, 1, 0, 0, 0, 1], tr = [0, 0, 0];
      for (const ch of j.chan) { const v = row[c++]; if (ch.endsWith('position')) tr['XYZ'.indexOf(ch[0])] = v; else loc = mul(loc, rot(ch[0], v)); }
      const o = j.parent ? j.off : [0, 0, 0];
      P = [pp[0] + pm[0] * (o[0] + tr[0]) + pm[1] * (o[1] + tr[1]) + pm[2] * (o[2] + tr[2]), pp[1] + pm[3] * (o[0] + tr[0]) + pm[4] * (o[1] + tr[1]) + pm[5] * (o[2] + tr[2]), pp[2] + pm[6] * (o[0] + tr[0]) + pm[7] * (o[1] + tr[1]) + pm[8] * (o[2] + tr[2])];
      R = mul(pm, loc);
    } else P = [pp[0] + pm[0] * j.off[0] + pm[1] * j.off[1] + pm[2] * j.off[2], pp[1] + pm[3] * j.off[0] + pm[4] * j.off[1] + pm[5] * j.off[2], pp[2] + pm[6] * j.off[0] + pm[7] * j.off[1] + pm[8] * j.off[2]];
    out[j.name] = P;
    for (const k of j.kids) walk(k, R, P);
  })(b.root, [1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0]);
  return out;
}
module.exports = { parse, pose };
