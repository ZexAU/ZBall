# leave-one-out.py JDIR : the hidden-ball test, with the numbers of infer.K taken only from the OTHER clips. (The weights in infer.P were set by hand on all clips and are not left out.)
import sys, io, contextlib, numpy as np
sys.argv = [sys.argv[0], sys.argv[1]]
with contextlib.redirect_stdout(io.StringIO()): import calib
import infer
from calib import Ds, truth
def fit(ids):
    R = []
    for id in ids:
        D = Ds[id]; S = infer.strokes(D)
        for r, f, m, a, b in truth(D):
            c = [s for s in S if s['h'] == a]
            if not c: continue
            s = min(c, key=lambda s: abs(s['k'] - r)); e, w = min(r + 2, f - 3), 2
            R.append([(r - s['k']) / 120, D['H'][a][r][1] - D['ball'][r][1], -(D['ball'][e + w][1] - D['ball'][e - w][1]) * 30 / s['v'], D['H'][b][m][1] - D['ball'][m][1] if m else np.nan])
    return np.nanmedian(np.array(R), 0)
found = miss = extra = wrong = 0; er = []; ks = []
for id, D in Ds.items():
    k = fit([i for i in Ds if i != id]); ks.append(k); infer.K.update(LATE=k[0], DROP=k[1], V1=k[2], MEET=k[3]); infer.solve.__defaults__ = (infer.P, infer.K)
    q, _ = infer.show(D); used = set()
    for r, f, m, a, b in truth(D):
        c = [(abs(s['f']['floor'] - f) / 120, i) for i, s in enumerate(q) if i not in used]; d, i = min(c) if c else (9, 0)
        if d > .2: miss += 1; continue
        used.add(i); s = q[i]; wrong += s['h'] != a; found += 1; mm = s['f']['meet'].get(b) if b else None; er.append([(s['f']['rel'] - r) / 120, (s['f']['floor'] - f) / 120, (mm - m) / 120 if mm and m else np.nan])
    extra += len([1 for i, s in enumerate(q) if i not in used and s['f']['meet'] and s['f']['floor'] < D['n'] - 6])
er = np.abs(np.array(er)); print('numbers over the turns, least and most: late, drop, speed, meet', np.min(ks, 0).round(3), np.max(ks, 0).round(3)); print('found', found, 'missed', miss, 'made up', extra, 'wrong hand', wrong)
for i, n in enumerate(['leaves', 'floor', 'met']): print(n, 'off by s: middle %.3f, 90%% within %.3f, most %.3f' % (np.nanmedian(er[:, i]), np.nanpercentile(er[:, i], 90), np.nanmax(er[:, i])))
