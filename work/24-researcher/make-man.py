# make-man.py GAME: writes the two files the copy of the game needs from topic 20's: src/manpool.js (pool-turns.js, word for word) and src/man.js (man2.js with the changes listed here, each must match once)
import sys,re,pathlib
g=pathlib.Path(sys.argv[1])/'src'; w=pathlib.Path(__file__).resolve().parent.parent/'20-researcher'
pool=(w/'pool-turns.js').read_text(); pool=re.sub(r"if\s*\(typeof module.*","",pool)
(g/'manpool.js').write_text("// manpool.js: the recordings the man is picked from (work/20-researcher/pool-turns.js on the branch lab). Movement recorded by CMU (mocap.cs.cmu.edu) and by the\n// Open Motion Project, ACCAD, The Ohio State University (CC BY 3.0), put on another body and cut.\n"+pool)
s=(w/'man2.js').read_text()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
rep("const node = typeof module !== 'undefined', T0 = Date.now()","const node = false, T0 = 0")          # the game's own page and the headless game read it alike
rep("loadMs: Date.now() - T0","loadMs: 0")
rep("if (typeof module !== 'undefined') module.exports = ManOf;","")
# 1. the step stops before he is drawn, so the body can be stopped by a wall or another man first; finish() draws him where he really got to
rep("return m.J = draw(m, f1, dt);\n  }","m.f1 = f1; m.dt = dt; return m.wait ? null : m.J = draw(m, f1, dt);\n  }\n  const finish = m => m.J = draw(m, m.f1, m.dt);")
s=s.replace("return m.wait ? null : m.J = draw(m, f1, dt);","return m.wait ? null : (m.J = draw(m, f1, dt));")
# 2. his own top speed (the build's), instead of one for everybody
rep("const tx = st.x * S.jog, tz = st.z * S.jog","const jog = m.jog || S.jog, tx = st.x * jog, tz = st.z * jog")
# 3. put into the run of play: he stands somewhere, faces some way and moves at some speed; the moment in the pool that fits that and where the stick wants him
rep("  const spring = (x, v, half, dt)","""  function place(m, o, st) {
    Object.assign(m, { x: o.x, z: o.z, yaw: o.yaw, vx: o.vx, vz: o.vz, dx: 0, dz: 0, since: 0, searched: 0, dropped: 0, py: 0 });
    const cs = Math.cos(m.yaw), sn = Math.sin(m.yaw), loc = (x, z) => [x * cs - z * sn, x * sn + z * cs], v = loc(o.vx, o.vz), w = wish(m, st).map(p => loc(p[0], p[1])), still = Math.hypot(o.vx, o.vz) < 0.4 && Math.hypot(st.x, st.z) < 0.1; let best = 1e9, bg = -1;
    for (let g = 0; g < N; g++) { if (!OK[g] || LEFT[g] < 0.3) continue; const e = g * NF, a = F[e + 12] - v[0], b = F[e + 13] - v[1]; let c = 6 * (a * a + b * b) + (still && !clips[CLIP[g]].ready ? 3 : 0) + (clips[CLIP[g]].p102 ? 0 : 0.3); if (c > best) continue;
      for (let j = 0; j < NL; j++) { const x = F[e + NP + j * 4] - w[j][0], z = F[e + NP + j * 4 + 1] - w[j][1]; c += S.wGo * S.wLook[j] * (x * x + z * z); } if (c < best) { best = c; bg = g; } }
    const c = clips[CLIP[bg]]; m.c = c; m.i = bg - c.f0; m.off.fill(0); m.ov.fill(0); const e = bg * NF; m.bx = o.vx - (F[e + 12] * cs + F[e + 13] * sn); m.bz = o.vz - (-F[e + 12] * sn + F[e + 13] * cs);
    m.foot.forEach((f, s) => { const t = mapToe(m, bg, s); Object.assign(f, { x: t[0], y: t[1], z: t[2], ox: 0, oy: 0, oz: 0, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, up: 0, own: false, down: !!(DOWN[bg] >> s & 1), free: 0, pole: null }); });
    m.placed = best; return m;
  }
  const spring = (x, v, half, dt)""")
rep("return { make, step, pure,","return { make, step, finish, place, pure,")
rep("m.log.push({ t: m.t,","if (m.log.length > 400) m.log.splice(0, 200); m.log.push({ t: m.t,")
(g/'man.js').write_text(s)
print('man.js',len(s),'manpool.js',len(pool))
