// make-man3.js: man3.js = Trial A2's man (../20-researcher/man2.js) with what is listed here, and pool3.js = his pool with a few pieces of players who dribble. With m.near unset and the old pool he is A2 in every joint (same3.js).
'use strict';
const fs = require('fs'), R = f => fs.readFileSync(__dirname + '/' + f, 'utf8'); let s = R('../20-researcher/man2.js');
const put = (a, b) => { if (s.split(a).length !== 2) throw Error('not once: ' + a.slice(0, 60)); s = s.replace(a, () => b); };
const ADD = R('../18-researcher/inject.js').match(/const ADD = `([\s\S]*?)`;/)[1];   // Man.ahead(m, t): what the piece he plays holds t seconds on, as in Ball trial C
put('  return { make, step, pure, S,', ADD + '  return { ahead, LEN: Object.fromEntries(DIR.map(([a, b], i) => [b, LEN[i]])), make, step, pure, S,');
// THE BALL HAS A SAY: m.near = { x, z, t, side, w }: the ball will be there in t seconds. A piece that has him beside it then costs nothing more; the farther off, the more. Never a ban
put('  const Q = new Float32Array(NF), BUSY', `  function nearCost(m) {
    const b = m.near; if (!b || !b.w) return null; const cs = Math.cos(m.yaw), sn = Math.sin(m.yaw), dx = b.x - m.x, dz = b.z - m.z, X = dx * cs - dz * sn, Z = dx * sn + dz * cs, t = clamp(b.t, 0.02, S.look[NL - 1]), L = S.look; let j = 0; while (j < NL - 1 && t > L[j]) j++; const l0 = j ? L[j - 1] : 0, u = clamp((t - l0) / (L[j] - l0), 0, 1);
    return g => { const e = g * NF + NP + j * 4, o = e - 4, x = (j ? F[o] * (1 - u) : 0) + F[e] * u, z = (j ? F[o + 1] * (1 - u) : 0) + F[e + 1] * u, a = (j ? Math.atan2(F[o + 2], F[o + 3]) * (1 - u) : 0) + Math.atan2(F[e + 2], F[e + 3]) * u, c = Math.cos(a), s = Math.sin(a), rx = X - x, rz = Z - z, out = (rx * c - rz * s) * b.side, fw = rx * s + rz * c, d1 = Math.max(0, Math.abs(out - 0.3) - 0.2), d2 = Math.max(0, Math.abs(fw - 0.2) - 0.3); return b.w * Math.min(1.2, d1 * d1 + d2 * d2); };
  }
  const Q = new Float32Array(NF), BUSY`);
put('let best = 1e9, bf = -1, bp = 0, br = 0;', 'let best = 1e9, bf = -1, bp = 0, br = 0; const BC = nearCost(m);');
put('if (!OK[g]) continue; const e = g * NF; let c = 0, d;', 'if (!OK[g]) continue; const e = g * NF, bc = BC ? BC(g) : 0; let c = bc, d;');
put('if (same) c = (LEFT[g]', 'if (same) c = bc + (LEFT[g]');
fs.writeFileSync(__dirname + '/man3.js', '// made by make-man3.js from ../20-researcher/man2.js: change it there\n' + s);
// the pool: A2's, and pieces of BallPlay-M and CMU 06 out of Ball trial D's pool (the same skeleton, the same way of storing)
const A = require('../20-researcher/pool-turns.js'), D = require('../19-researcher/pool.js'), want = /^(06_13|bp013-run2_3|bp013-run_3|bp013-pick2run_3|bp040-rturnover_30|bp012-pick2rrun_2|bp043-llegturn_35)$/, NK = A.keys.length; if (A.keys.join() !== D.keys.join()) throw Error('keys');
const buf = P => { const b = Buffer.from(P.d, 'base64'); return new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }, a = buf(A), d = buf(D), clips = A.clips.slice(), parts = [a]; let o = 0;
for (const c of D.clips) { const n = c.n * NK * 3; if (want.test(c.id)) { clips.push({ id: c.id, from: c.from, n: c.n, c: c.c }); parts.push(d.slice(o, o + n)); } o += n; }
const all = new Int16Array(parts.reduce((n, p) => n + p.length, 0)); o = 0; for (const p of parts) { all.set(p, o); o += p.length; }
fs.writeFileSync(__dirname + '/pool3.js', '/* Trial A2\'s pool (CMU, mocap.cs.cmu.edu; ACCAD, CC BY 3.0) and dribbles of CMU 06_13 and BallPlay-M (SkillMimic, Apache 2.0) */\nconst POOL_DATA=' + JSON.stringify({ keys: A.keys, clips, d: Buffer.from(all.buffer).toString('base64') }) + ';\nif(typeof module!=="undefined")module.exports=POOL_DATA;\n');
console.log(clips.length - A.clips.length, 'pieces added,', ((clips.reduce((n, c) => n + c.n, 0) - A.clips.reduce((n, c) => n + c.n, 0)) / 60).toFixed(1), 's');
