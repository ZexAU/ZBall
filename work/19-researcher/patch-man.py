# patch-man.py : man.js of this trial = Trial A's man.js (work/11-researcher) with the changes below and ball.js in it. Every change is one replacement, so that what differs from Trial A can be read here.
import re
s = open('../11-researcher/man.js').read(); ball = open('ball.js').read()
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
r("// man.js: a man steered by a stick out of the pool of recordings (pool.js). Works in the page and in node.", "// man.js: made by patch-man.py from Trial A's man.js and ball.js. A man steered by a stick out of the pool of recordings, with a ball.")
r("  const S = {   // every setting in one place", "  const S = {   // every setting in one place\n    wBall: 4, wBallV: 0.05, wWhen: 12, wLate: 3, wSide: 4, wPalm: 8, wNone: 8, wWant: 3, wKeep: 3, wMeet: 30, kick: 6, steer: 60, wTall: 40, wFaced: 3, balls: 1,   // the ball in the search: where it is (m²), how it goes, when it next leaves or meets a hand (s², at most wLate), a piece with the ball at the other hand, how alike the hands are (Trial A: wHand 0.5), a piece without a ball, a piece that does not bring it into the hand he wants, a piece that changes hands unasked")
# what each clip carries
r("ready: c.tag === 'ready', p102: c.id.startsWith('102') }", "ready: c.tag === 'ready', p102: /^(102|06|bp)/.test(c.id), is102: c.id.startsWith('102'), inA: c.a, ev: (c.ev || []).map(e => mir ? [e[0], 1 - e[1], e[2], e[3], 1 - e[4]] : e), off3: c.off, ball: !!c.ev }")
r("return v < 2.6 && !c.p102 ? 1 : 0; });   // walks", "return v < 2.6 && !c.is102 ? 1 : 0; });   // walks")
r("const RUNS = /^(16_(35|36|45|46)|09_|143_01|127_0[78]|102_10)/, RUN = clips.map(c => RUNS.test(c.id) ? 1 : 0)", "const RUNS = /^(16_(35|36|45|46)|09_|143_01|127_0[78]|102_10)/, RUN = clips.map(c => RUNS.test(c.id) ? 1 : 0), RUNB = clips.map(c => RUNS.test(c.id) || /^(102_(02|05|06|07|31)|bp013-run_)/.test(c.id) ? 1 : 0)")
r("  /* THE MAN */\n", ball + "\n  /* THE MAN */\n")
# he starts with a dribble on the spot
r("const c = clips.find(c => c.ready), m = Object.assign({ x: 0, z: 0, yaw: 0 }, o);", "const plain = o.plain || !S.balls, c = plain ? clips.find(c => c.ready) : clips.find(c => c.id === '06_13'), i0 = plain ? 20 : Math.round((c.ev[1][3] || 1) * FPS) + 6, m = Object.assign({ x: 0, z: 0, yaw: 0 }, o, { plain });")
r("{ c, i: 20, t: 0,", "{ c, i: i0, t: 0,"); r("mapToe(m, m.c.f0 + 20, s)", "mapToe(m, m.c.f0 + i0, s)")
r("down: true, free: 0 }); }); return m;", "down: true, free: 0 }); }); if (!plain) startBall(m); return m;")
# the search
r("  function search(m, st, go) {", "  function search(m, st, dry) {   // dry: what Trial A would take from here (its own pool, no ball); nothing is changed\n    const asA = m.plain || dry, HOME = asA ? HOME_A : HOME_D, RUN = asA ? RUN_A : RUNB, BC = asA ? null : ballCost(m, Math.hypot(st.x, st.z) < 0.1);")
r("if (!OK[g]) continue; const e = g * NF; let c = 0, d;", "if (!OK[g] || (asA && !clips[CLIP[g]].inA)) continue; const e = g * NF, bc = BC ? BC(g) : 0; let c = bc, d;")
r("if (!clips[CLIP[g]].p102) c += stand && SLOW[g] ? 0.6 : own;", "if (!HOME[CLIP[g]]) c += stand && SLOW[g] ? 0.6 : own;")
r("c += busy * ((clips[CLIP[g]].p102 ? 0 : S.wBusy)", "c += busy * ((HOME[CLIP[g]] ? 0 : S.wBusy)")
r("if (same) c = (LEFT[g]", "if (same) c = bc + (LEFT[g]")
r("(stand && SLOW[g] && !clips[CLIP[g]].p102 ? 1.2 : 0)", "(stand && SLOW[g] && !HOME[CLIP[g]] ? 1.2 : 0)")
r("(busy ? busy * ((clips[CLIP[g]].p102 ? 0 : S.wBusy)", "(busy ? busy * ((HOME[CLIP[g]] ? 0 : S.wBusy)")
assert s.count('S.wHand') >= 2; i = s.index('  function search('); s = s[:i] + s[i:].replace('S.wHand', 'wPalm'); r('const asA = m.plain || dry,', 'const asA = m.plain || dry, wPalm = asA ? S.wHand : S.wPalm,')
r("    m.info.cost = best;", "    if (dry) return bf;\n    m.info.cost = best;")
r("  const Q = new Float32Array(NF);\n", "  const Q = new Float32Array(NF), HOME_A = clips.map(c => c.is102 ? 1 : 0), HOME_D = clips.map(c => c.p102 ? 1 : 0), RUN_A = RUN;\n")
r("const end = m.i >= m.c.n - 1 - 0.07 * FPS, rest = l < 0.12", "const end = m.i >= m.c.n - 1 - 0.07 * FPS, rest = m.plain && l < 0.12")
r("{ search(m, st); m.searched = 0; }", "{ if (m.watch) m.watch(m, search(m, st, true), 0); search(m, st); m.searched = 0; if (m.watch) m.watch(m, m.c.f0 + m.i, 1); }")
r("    return m.J = draw(m, f1, dt);", "    m.J = draw(m, f1, dt); if (!m.plain) stepBall(m, m.J, dt); return m.J;")
r("return { make, step, pure, S, clips, N, bytes, keys: K, seconds: N1 / FPS };", "return { make, step, pure, change: m => { if (m.ball) { m.ball.want = 1 - (m.ball.press ? m.ball.want : m.ball.h); m.ball.press = m.ball.want !== m.ball.h; } }, S, clips, N, bytes, keys: K, seconds: N1 / FPS, at: { V, NV, NF, F, BST, BWHEN, BPOS, CLIP, DOWN, OK, palmAt, ROOT } };")
open('man.js', 'w').write(s)
