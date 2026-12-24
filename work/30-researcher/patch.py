#!/usr/bin/env python3
"""python3 patch.py GAME : topic 26's patch into a fresh checkout of main (81b8db1), then topic 30's own places and duel.js, duelcam.js."""
import sys, pathlib, subprocess
G = pathlib.Path(sys.argv[1]); HERE = pathlib.Path(__file__).resolve().parent
subprocess.run(['git', '-C', str(G), 'checkout', '-q', '--', 'src'], check=True)   # begin from main as it is: GAME is a throwaway copy
subprocess.run([sys.executable, str(HERE.parent / '26-researcher/patch.py'), str(G)], check=True)
def sub(f, *pairs):
    p = G / 'src' / f; s = p.read_text()
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (f, s.count(a), a[:80]); s = s.replace(a, b)
    p.write_text(s)
d = (HERE / 'duel.js').read_text(); assert d.count('const duelOn = () => DUEL.on, duelMan') == 1
(G / 'src/newman/duel.js').write_text(d.replace('const duelOn = () => DUEL.on, duelMan', 'duelOn = () => DUEL.on; const duelMan')); (G / 'src/newman/duelcam.js').write_text((HERE / 'duelcam.js').read_text())
sub('boot.js', ("'newman/duel'];", "'newman/duel', 'newman/duelcam'];"))
sub('camera.js', ("function updateCamera(dt, playerPos, ballPos) {\n", "function updateCamera(dt, playerPos, ballPos) {\n  if (duelOn() && DUEL.cam) return duelCam(dt, playerPos, ballPos);   // topic 30\n"))
sub('bugroots.js', ("['NM', 'let'],", "['NM', 'let'], ['DUEL', 'const'], ['GM', 'let'], ['BONE', 'let'],"))
sub('buglog.js', ("  d.words = bug.words.slice();\n", "  if (duelOn() && typeof duelLog === 'function') d.duel = duelLog();   // topic 30\n  d.words = bug.words.slice();\n"))
sub('bot.js', ("      if (!stops) u = { x: seen.vx - turn * (seen.vx - toRim * hx / hd), z: seen.vz - turn * (seen.vz - toRim * hz / hd) };\n", "      if (!stops) u = { x: seen.vx - turn * (seen.vx - toRim * hx / hd), z: seen.vz - turn * (seen.vz - toRim * hz / hd) };\n      if (duelOn() && DUEL.stand) { const q = duelStand(lead, toRim, t); g = q; if (!stops) { const a = (1 - q.k) * toRim / hd; u.x -= a * hx; u.z -= a * hz; } }   // topic 30\n"))
sub('defender.js', ("  const gd = Math.min(P.defGuard + P.defSag * Math.max(0, closing) / 4,", "  if (duelOn() && DUEL.stand) return duelStand({ x: h.x + dx / d * closing * P.defReaction, z: h.z + dz / d * closing * P.defReaction }, closing);   // topic 30\n  const gd = Math.min(P.defGuard + P.defSag * Math.max(0, closing) / 4,"))
p = G / 'src/newman/ball.js'; b = p.read_text()   # topic 30: b.sh, how far out and ahead of his usual place the ball goes, away from a near man (duel.js duelShield)
for a, n in (('mixN(S.out[0], S.out[1], k)', 2), ('mixN(S.ahead[0], S.ahead[1], k)', 2)):
    assert b.count(a) == n, (a, b.count(a)); b = b.replace(a, '(' + a + (' + (b.sh ? b.sh.out : 0))' if 'out' in a else ' + (b.sh ? b.sh.ahead : 0))'))
p.write_text(b)
print('30 in')
