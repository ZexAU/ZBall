// hooks.js : Trial A2's man (../20-researcher/man2.js and pool-turns.js, both unchanged on disk) with set22.js put inside.   sources() -> { pool, man } as two texts;   make(O) -> the man.
// What is added to the pool: "set_m1", topic 15's cleaned copy of ACCAD Male1 C17 (its right foot turned back, set-data.js). A2 alone never sees it; the other two see it in the place of M1_C17.
'use strict';
const fs = require('fs'), path = require('path'), R = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
function sources() {
  const P = require('../20-researcher/pool-turns.js'), K = P.keys, c = require('../15-researcher/set-data.js').m1, raw = Buffer.from(c.d, 'base64'), v = new Int16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), nk = c.keys.length, out = [], a = 40, b = Math.min(c.n, 392); let bits = '';
  const x0 = v[(a * nk + c.keys.indexOf('pelvis')) * 3], z0 = v[(a * nk + c.keys.indexOf('pelvis')) * 3 + 2];
  for (let i = a; i < b; i += 2) { for (const k of K) { const o = (i * nk + c.keys.indexOf(k)) * 3; out.push(v[o] - x0, v[o + 1], v[o + 2] - z0); } bits += (c.steps.some(t => t.s === 'L' && i >= t.i0 && i < t.i1) ? 1 : 0) + (c.steps.some(t => t.s === 'R' && i >= t.i0 && i < t.i1) ? 2 : 0); }
  const pool = 'const POOL_DATA = ' + JSON.stringify({ keys: K, clips: [...P.clips, { id: 'M1_C17x', from: a / 120, n: bits.length, c: bits }], d: Buffer.concat([Buffer.from(P.d, 'base64'), Buffer.from(Int16Array.from(out).buffer)]).toString('base64') }) + ';';
  let s = R('../20-researcher/man2.js'); const put = (a, b) => { if (s.split(a).length !== 2) throw new Error('hook not found once: ' + a); s = s.replace(a, () => b); };
  put("const node = typeof module !== 'undefined'", "const node = false");
  put("function step(m, stick, dt) {", "function stepA(m, stick, dt) {");
  put("if (!OK[g]) continue; const e = g * NF; let c = 0, d;", "if (!OK[g]) continue; const e = g * NF; let c = 0, d; { const x = like(m, g); if (x === null) continue; c = x; }");
  put("if (same) c = (LEFT[g]", "if (same) c = likeSame(m, g) + (LEFT[g]");
  put("if (end || (now &&", "if (!m.lock) if (end || m.must || (now &&");
  put("{ search(m, st); m.searched = 0; }", "{ m.must = false; search(m, st); m.searched = 0; }");
  put("let turned = 0; if (l > 0.12) {", "let turned = 0; if (l > 0.12 && !m.still) {");
  put("for (const o of m.foot) if (o.down) { ox += o.ox;", "for (const o of m.foot) if (o.down && !o.keep) { ox += o.ox;");
  put("let left = 0; for (let k = 0; k < NV; k++) { const [x, v] = spring(", "let left = 0; if (m.mix) mixOff(m, f1, dt); else for (let k = 0; k < NV; k++) { const [x, v] = spring(");
  put("m.foot.forEach((o, s) => { const w = mapToe(m, g, s); o.ox =", "if (m.kind !== 'A2') { m.mix = null; armChange(m, g, f, a0); } m.foot.forEach((o, s) => { const w = mapToe(m, g, s); o.ox =");
  put("for (let d = 0; d < ND; d++) left +=", "if (m.kind !== 'A2' && !m.mix) armOff(m, f1, dt); for (let d = 0; d < ND; d++) left +=");
  put("o.vx = clamp((o.wx || 0) - fx, -6, 6); o.vz = clamp((o.wz || 0) - fz, -6, 6);", "{ const L = m.kind === 'A2' ? 6 : SET.footV; o.vx = clamp((o.wx || 0) - fx, -L, L); o.vz = clamp((o.wz || 0) - fz, -L, L); }");
  put("let py = X[0];", "let py = X[0] - (m.lowBy || 0);");
  put("if (o.down && !rec) {", "if (o.keep) keepFoot(m, o, s, dt, rec, far); if (o.down && o.keep) { /* he stands on it */ } else if (o.down && !rec) {");
  put("    // a leg is as long as it is: the hips come down to it", "    heelUp(m, foot, hd, py);\n    // a leg is as long as it is: the hips come down to it");
  put("  return { make, step, pure,", "  /*SET*/\n  return { make: makeB, step, pure, SET, PLANTS, slideAt, share, headOf,");
  put("/*SET*/", R('set22.js'));
  s = s.replace(/if \(typeof module !== 'undefined'\) module\.exports = ManOf;\s*$/, '');
  return { pool, man: s };
}
const OPT = "{ own: /^(102_|[MF]\\d_)/ }";
module.exports = { sources, OPT }; let made = null; Object.defineProperty(module.exports, 'Man', { get() { if (!made) { const q = sources(); made = new Function(q.pool + '\n' + q.man + '\nreturn ManOf(POOL_DATA, ' + OPT + ');')(); } return made; } });
