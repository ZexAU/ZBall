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
print('30 in')
