#!/usr/bin/env python3
"""python3 patch.py GAME : topic 30's patch into a throwaway copy of main (81b8db1), then topic 31's own places and duel3.js."""
import sys, pathlib, subprocess
G = pathlib.Path(sys.argv[1]); HERE = pathlib.Path(__file__).resolve().parent
subprocess.run([sys.executable, str(HERE.parent / '30-researcher/patch.py'), str(G)], check=True)
def sub(f, *pairs):
    p = G / 'src' / f; s = p.read_text()
    for a, b in pairs:
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    p.write_text(s)
(G / 'src/newman/duel3.js').write_text((HERE / 'duel3.js').read_text())
sub('boot.js', ("'newman/duelcam'];", "'newman/duelcam', 'newman/duel3'];"))
sub('newman/duel.js',
  ("  const s0 = d - gd, low =", "  gd -= duelNearer(); const s0 = d - gd, low ="),
  ("function duelStand(h, vc, t) {", "function duelStand(h, vc, t) { return duelHold(duelStand0(h, vc, t), h); }\nfunction duelStand0(h, vc, t) {"),
  ("  if (!DUEL.on) return; const S = DUEL, s = S.s; S.t += dt;", "  if (!DUEL.on) return; duel3Step(dt); const S = DUEL, s = S.s; S.t += dt;"),
  ("function duelBall() {\n", "function duelBall() {\n  duelReach(1 / P.hz);\n"),
  ("h = { L: h && h.L, R: { ...a.b, w: GM.armUp } }; } }", "h = { L: h && h.L, R: { ...a.b, w: GM.armUp } }; } const rc = duelReachDrawn(c, feet); if (rc) h = rc; }"))
sub('bot.js',
("{ const q = duelStand(lead, toRim, t); g = q; if (!stops) { const a = (1 - q.k) *", "{ const c = duelBelief(), r = this.react * toRim * (c - 1), q = duelStand({ x: lead.x + hx / hd * r * (toRim > 0), z: lead.z + hz / hd * r * (toRim > 0) }, toRim > 0 ? toRim * c : toRim, t); g = q; if (!stops) { const a = (1 - q.k * (toRim > 0 ? c : 1)) *"),
  ("post = box ? null : postSpot(lead), seal", "post = box || duelOn() && DUEL.chest ? null : postSpot(lead), seal"))
sub('defender.js',
  ("  if (duelOn() && DUEL.stand) return duelStand({", "  if (duelOn() && closing > 0) closing *= duelBelief();   // topic 31\n  if (duelOn() && DUEL.stand) return duelStand({"),
  ("else if (sq && d > P.defOpenDist && angDeg(a) > 60) {", "else if (duelOn() && duelSquare(t, seen)) def.stance = 'square';   // topic 31\n    else if (sq && d > P.defOpenDist && angDeg(a) > 60) {"),
  ("    if (sw) sw = defStayAssist(own, t, seen);", "    if (sw) sw = defStayAssist(own, t, seen); if (sw && duelOn()) sw = duelBend(sw, t, seen);"),
  ("def.vy = L.vy; def.riseG = L.g; def.vx = dx / d * P.defLunge; def.vz = dz / d * P.defLunge;", "def.vy = L.vy; def.riseG = L.g; if (duelOn() && duelChase(true)) duelFly(gvx, gvz); else { def.vx = dx / d * P.defLunge; def.vz = dz / d * P.defLunge; }"),
  ("    if (Math.hypot(nx, nz) < DEF_GAP) { def.vx = 0; def.vz = 0; }", "    if (duelOn() && DUEL.ch) { const l = Math.hypot(nx, nz) || 1, on = (def.vx - pl.vx) * nx / l + (def.vz - pl.vz) * nz / l; if (l < DEF_GAP && on < 0) { def.vx -= on * nx / l; def.vz -= on * nz / l; } }   // topic 31: he keeps his run, his man's body stops it\n    else if (Math.hypot(nx, nz) < DEF_GAP) { def.vx = 0; def.vz = 0; }"),
  ("  def.blockStep = b.step;\n", "  if (duelOn() && duelChase(false)) b.step = -1;   // topic 31: his reaching hand decides (duelReach)\n  def.blockStep = b.step;\n"))
sub('contact.js',
  ("    c.gave += c.v * dt;", "    if (duelOn()) duelNoShove(A, B, c); c.gave += c.v * dt;"),
  ("const wa = contact.wish[A.who] || { x: A.vx, z: A.vz }, wb", "const wa = duelOn() ? duelPush(A, contact.wish[A.who] || { x: A.vx, z: A.vz }, c) : contact.wish[A.who] || { x: A.vx, z: A.vz }, wb"),
  ("  return near && Math.hypot(H.x - p.x, H.z - p.z) < P.postRange ? 'you' : null;", "  return near && (duelOn() && DUEL.chest || Math.hypot(H.x - p.x, H.z - p.z) < P.postRange) ? 'you' : null;"))
print('31 in')
