#!/usr/bin/env python3
"""seconds.py NAME man/*.json : seconds of use in a source. A quick change = a step whose body's middle turns by 45 degrees or more, or stops from 2.5 m/s to under 1, or starts from under 0.5 to over 2 m/s,
with at least 1.5 m/s of change while that foot is down. Its stretch runs from the fastest moment before to the fastest after; stretches that overlap are counted once.
slide = how far the ball of the foot moves over the floor in the middle 60 % of each time down longer than 0.12 s, cm on the 1.90 m man, after real.js (middle, and the worst tenth)."""
import sys, os, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from measure import load, analyse
T = {'turn at speed (45+ deg, 2+ m/s in)': 0, 'stop': 0, 'start': 0}; C = dict.fromkeys(T, 0); tot = use = 0; sl = []; clips = 0
for f in sys.argv[2:]:
    d = load(f); o, sp, v, c = analyse(d); tot += len(sp) / 120; m = np.zeros(len(sp) + 1, bool); J = d['J']
    for r in o:
        a, b = int(r['t0'] * 120), int(r['t1'] * 120)
        if b - a > 14: q = J['toe' + r['s']][a + (b - a) // 5:b - (b - a) // 5][:, [0, 2]]; sl.append(np.linalg.norm(q - np.median(q, 0), axis=1).max() * 100)
        if r['dv'] < 1.5: continue
        k = 'turn at speed (45+ deg, 2+ m/s in)' if abs(r['turn']) >= 45 and r['vin'] >= 2 and r['vout'] >= 1.5 else 'stop' if r['vin'] >= 2.5 and r['vmin'] < 1 else 'start' if r['vmin'] < .5 and r['vout'] >= 2 else None
        if k: s = slice(int(r['tin'] * 120), int(r['tout'] * 120)); new = (~m[s]).mean() if s.stop > s.start else 0; m[s] = True; C[k] += new > .5
    use += m.sum() / 120; clips += m.any()
print('%-26s clips %3d, %6.1f s in all | with a quick change: %3d clips, %5.1f s | turns %d, stops %d, starts %d | slide %.1f cm, worst tenth over %.1f' % (sys.argv[1], len(sys.argv) - 2, tot, clips, use, *C.values(), np.median(sl), np.percentile(sl, 90)))
