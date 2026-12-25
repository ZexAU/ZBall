// make-man37.js : the text of a man who wears sprint-legs.js. text(way, GAME) -> the whole man for a page or for node. way 0: B of Trial A7, nothing changed. The man himself is taken out of git (3ff27cb); every place touched is listed here
const fs = require('fs'), { execFileSync } = require('child_process'), COMMIT = '3ff27cb', DIR = 'tools/motion-oneshot/man-a/';
const once = (s, a, b) => { const i = s.indexOf(a); if (i < 0 || s.indexOf(a, i + 1) >= 0) throw Error('not once: ' + a.slice(0, 80)); return s.slice(0, i) + b + s.slice(i + a.length); };
function dress(s, way) {
  // 1. in the air the leg asks sprint-legs.js
  s = once(s, "    const A = end(0), Z = end(1), u = cl((q - fl) / h, 0, 1), c = [0, 0, 0], wa", `    if (WAY) { const pit = g => Math.atan2(g.tip[1] * TIPL - g.heel[1] * HEELL, g.tip[2] * TIPL - g.heel[2] * HEELL), wr = a => Math.atan2(Math.sin(a), Math.cos(a)), u = cl((q - fl) / h, 0, 1);
      let th0 = 0; const edge = i => { const s = i ? 0 : fl, sg = i ? 1 : -1, sq = i ? 0 : Math.min(fl, f), gs = hang(sq), [w, z] = P(i); const A = reach(gs, s, w, PAD, z); if (!i) th0 = A[0]; return [pit(gs) - A[2], (i ? cl(wr(pit(hang(sq + d)) - pit(gs)) / d, -12, 12) : -LEGS.flick) * h]; }, from = edge(0), to = edge(1);
      const c = u => ({ way: WAY, u, v, e, n: 2 * Math.floor(R[Q.ph] + (side > 0 ? 0 : 0.5)) + (side > 0 ? 0 : 1), own: x => hang(fl + x * h * 0.99999) }), in0 = LEGS.enter(c(0), th0), c1 = u => c(in0 + (1 - in0) * u);
      // where the ball of the foot goes: as the curves have it, bent at both ends to the place it stood on and is to stand on, at the speed of the floor
      const at = u => { const q = fl + u * h * 0.99999, g = hang(q), L = LEGS.air(c1(u)), so = LEGS.sole(u, x => c1(x), from, to), ex = -wr(so - pit(g)), H = o.hip(q, side), fo = back(g.foot, -ex), a = bone(L.th, g.sx), s = bone(L.th - L.kn, g.sl); return { g, ex, H, fo, t: [0, 1, 2].map(i => H[i] + a[i] * thigh + s[i] * shin + fo[i] * FL) }; };
      const M = at(u), t = M.t.slice(), gap = 0.01; for (const i of [0, 1]) { const W = i ? LEGS.ON : LEGS.OFF, s = (i ? 1 - u : u) / W; if (s >= 1) continue; const a = at(i).t, b = at(i ? 1 - gap : gap).t, [w, z] = P(i), w0 = [w, PAD, z], sl = [0, 0, -v * T * h * LEGS.GRIP]; for (let j = 0; j < 3; j++) { const own = (b[j] - a[j]) / gap * (i ? -1 : 1); t[j] += LEGS.fade(w0[j] - a[j], (i ? -1 : 1) * (sl[j] - own), W, s); } }
      t[1] = Math.max(t[1], PAD); let Z = t[2] - M.fo[2] * FL - M.H[2], Y = t[1] - M.fo[1] * FL - M.H[1], D0 = Math.hypot(Z, Y), most = (thigh + shin) * 0.995; if (D0 > most) { const k = most / D0; t[2] -= Z * (1 - k); t[1] = Math.max(PAD, t[1] - Y * (1 - k)); Z *= k; Y *= k; D0 = most; }
      th = Math.atan2(Z, -Y) + Math.acos(cl((thigh * thigh + D0 * D0 - shin * shin) / (2 * thigh * D0), -1, 1)); return { toe: t, st: false, t: bone(th, M.g.sx), foot: back(M.g.foot, -M.ex), heel: back(M.g.heel, -M.ex), tip: back(M.g.tip, -M.ex) }; }
    const A = end(0), Z = end(1), u = cl((q - fl) / h, 0, 1), c = [0, 0, 0], wa`);
  s = once(s, "const Stride = (C, LEN, thigh, shin) => {", `const WAY = ${way};\nconst Stride = (C, LEN, thigh, shin) => {\n  const HEELL = LEN.heelL, TIPL = LEN.tiptoeL;`);
  // 2. quicker steps at the same speed, and the foot put down nearer to him
  s = once(s, "r[q.ts] = mixN(N.time(vn) / 2, X9.step, w) * slow;", "r[q.ts] = mixN(N.time(vn) / 2 / LEGS.steps(vn), X9.step, w) * slow;");
  s = once(s, "r[q.front] = mixN(sp * 0.43 + 0.32 * b,", "r[q.front] = mixN(sp * 0.37 + 0.35 * b,");
  return s;
}
function text(way, GAME) {
  const T = GAME + '/tools/motion-oneshot/', { bare, page } = require(T + 'trial/men.js'), m = page(T + 'man-a/trial-a7.json').men[1], get = f => execFileSync('git', ['show', COMMIT + ':' + DIR + f], { cwd: GAME, maxBuffer: 1 << 28, encoding: 'utf8' });
  const parts = m.files.map(f => { let s = get(f); if (f === 'man.js' && way) s = fs.readFileSync(__dirname + '/sprint-legs.js', 'utf8') + dress(s, way); return bare(s); });
  return `(() => {\n${parts.join('\n')}\nreturn ${m.man};\n})()`;
}
module.exports = { text, dress, COMMIT };
