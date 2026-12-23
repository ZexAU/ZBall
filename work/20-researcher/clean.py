#!/usr/bin/env python3
"""clean.py C3DROOT MANDIR JSONL... : looks for slipped or lost markers in ACCAD's clips, times in seconds of the clip as to_bvh.py made it (its 'from' is where that begins in the file).
gap: a leg or hip marker missing longer than 0.1 s (to_bvh drew a straight line there). jump: a hip, knee, ankle or toe of our man changes its speed by over 12 m/s within one 1/120 s. short: our leg misses the recorded ankle by over 5 cm.
Prints for each clip the bad stretches and writes clean.json: {bvh name: [[a, b, why], ...]}"""
import sys, os, json, numpy as np; REP = '--repaired' in sys.argv; sys.argv = [a for a in sys.argv if a != '--repaired']; sys.path.insert(0, '/home/user/lab/work/13-researcher'); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '13-researcher')); import to_bvh
if REP: sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import repair
root, man = sys.argv[1:3]; out = {}; LEG = [s + m for s in 'LR' for m in ('FWT', 'BWT', 'KNE', 'ANK', 'TOE', 'HEE')]
runs = lambda m: [(a, b) for a, b in zip(*[np.flatnonzero(np.diff(np.r_[0, m.astype(int), 0]) == s) for s in (1, -1)])]
for jl in sys.argv[3:]:
    for l in open(jl):
        i = json.loads(l)
        if 'bvh' not in i: print('ERROR', i); continue
        n = os.path.basename(i['bvh'])[:-4]; f = os.path.join(root, i['src']); M, rate = to_bvh.load(f); a0 = int(round(i['from'] * rate)); N = int(i['sec'] * 120); bad = []
        for m in LEG:
            if m not in M: bad.append([0, N / 120, 'no ' + m]); continue
            miss = ~np.isfinite(M[m]).all(1)
            for a, b in runs(miss):
                a -= a0; b -= a0
                if b - a > 0.1 * rate and b > 0 and a < N * rate / 120: bad.append([max(0, a / rate), b / rate, 'gap ' + m])
        p = os.path.join(man, n + '.json')
        d = json.load(open(p)); P = np.array(d['P']).reshape(len(d['P']), -1, 3); K = d['keys']
        for k in ('hip', 'knee', 'ankle', 'toe'):
            for s in 'LR':
                x = P[:, K.index(k + s)]; ac = np.linalg.norm(x[2:] - 2 * x[1:-1] + x[:-2], axis=1) * 120
                for a, b in runs(ac > 12): bad.append([(a + 1) / 120, (b + 1) / 120, 'jump %s%s %.0f' % (k, s, ac[a:b].max())])
        out[n] = [[round(a, 2), round(b, 2), w] for a, b, w in sorted(bad)]; print(n.ljust(44), '%.2f s' % (len(P) / 120), 'cut most %.1f cm' % (d['fix']['legCut'] * 100), '; '.join('%.2f-%.2f %s' % tuple(x) for x in out[n]))
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'clean.json'), 'w'), indent=0)
