// a-patch.js : Trial A's man (work/11-researcher/man.js and pool.js, both unchanged on disk) with the set move put in.   sources() -> the pool with the 180 and one crouch picture added, and man.js with the hooks and a-set.js inside.
// In node: require('./a-patch.js').Man.   In the page: a-page-build.js writes the same two texts into it.
'use strict';
const fs = require('fs'), path = require('path'), A = path.join(__dirname, '../11-researcher/'), SETD = require('./set-data.js');
const CUT = { set_m1: { src: 'm1', a: 100, b: 340, from: 148, land: 185, stop: 217, to: 248, join: 282 }, crouch: { src: 'crouch', a: 0, b: 5 } };
function sources() {
  const P = require(A + 'pool.js'), K = P.keys, clips = P.clips.slice(), parts = [Buffer.from(P.d, 'base64')], marks = {};
  for (const id in CUT) { const q = CUT[id], c = SETD[q.src], s = new Int16Array(Buffer.from(c.d, 'base64').buffer.slice(0)), raw = Buffer.from(c.d, 'base64'), v = new Int16Array(raw.buffer, raw.byteOffset, raw.length / 2), nk = c.keys.length, out = []; let bits = '';
    const x0 = v[(q.a * nk + c.keys.indexOf('pelvis')) * 3], z0 = v[(q.a * nk + c.keys.indexOf('pelvis')) * 3 + 2];
    for (let i = q.a; i < Math.min(q.b, c.n); i += id === 'crouch' ? 1 : 2) { for (const k of K) { const o = (i * nk + c.keys.indexOf(k)) * 3; out.push(v[o] - x0, v[o + 1], v[o + 2] - z0); } bits += id === 'crouch' ? '3' : (c.steps.some(t => t.s === 'L' && i >= t.i0 && i < t.i1) ? 1 : 0) + (c.steps.some(t => t.s === 'R' && i >= t.i0 && i < t.i1) ? 2 : 0); }
    clips.push({ id, from: q.a / 120, n: bits.length, tag: 'set', c: bits }); parts.push(Buffer.from(Int16Array.from(out).buffer)); marks[id] = Object.fromEntries(['from', 'land', 'stop', 'to', 'join'].filter(k => q[k]).map(k => [k, (q[k] - q.a) / 2])); }
  const pool = 'const POOL_DATA = ' + JSON.stringify({ keys: K, clips, d: Buffer.concat(parts).toString('base64') }) + ';';
  let s = fs.readFileSync(A + 'man.js', 'utf8'); const put = (a, b) => { if (s.split(a).length !== 2) throw new Error('hook not found once: ' + a); s = s.replace(a, () => b); };
  put("const node = typeof module !== 'undefined', P = node ? require('./pool.js') : POOL_DATA", "const node = false, P = POOL_DATA");
  put("OK[f] = LEFT[f] > 0.2 && i > 0 ? 1 : 0;", "OK[f] = LEFT[f] > 0.2 && i > 0 && P.clips[CLIP[f] >> 1].tag !== 'set' ? 1 : 0;");   // the search never finds the set move by itself
  put("function step(m, stick, dt) {", "function stepA(m, stick, dt) {");
  put("if (end || (now &&", "if (!m.lock) if (end || (now &&");
  put("let turned = 0; if (l > 0.12) {", "let turned = 0; if (l > 0.12 && !m.still) {");
  put("for (let k = 0; k < NV; k++) { const [x, v] = spring(", "if (m.fd) fadeOff(m, f1, dt); else for (let k = 0; k < NV; k++) { const [x, v] = spring(");
  put("px = o.x, pz = o.z, pyy = o.y;", "px = o.x, pz = o.z, pyy = o.y; if (m.plan || m.fd) { const own = ownFoot(m, o, s, rx, ry, rz, dt, J); if (own) return own; }");
  put("  return { make, step, pure,", "  /*SET*/\n  return { make, step, pure, SET,");
  put("/*SET*/", 'const MARKS = ' + JSON.stringify(marks) + ';\n' + fs.readFileSync(path.join(__dirname, 'a-set.js'), 'utf8'));
  s = s.replace(/if \(typeof module !== 'undefined'\) module\.exports = Man;\s*$/, '');
  return { pool, man: s };
}
module.exports = { sources }; let made = null; Object.defineProperty(module.exports, 'Man', { get() { if (!made) { const q = sources(); made = new Function(q.pool + '\n' + q.man + '\nreturn Man;')(); } return made; } });
