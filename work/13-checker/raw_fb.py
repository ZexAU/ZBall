# Football set straight from the markers: hip markers for the path, ankle markers for the foot that is down. raw_fb.py -> all trials 3, 6-12
import glob, re, sys, numpy as np
from raw import lp, runs, ang
import ezc3d
R = {}
for f in sorted(glob.glob('/tmp/d/fb/x/*.c3d')):
    pp, t = re.search(r'(PP\d+)_c3d_trial(\d+)', f).groups(); t = int(t)
    if t not in (1, 2, 3, 6, 7, 8, 9, 10, 11, 12): continue
    c = ezc3d.c3d(f); r = float(c['parameters']['POINT']['RATE']['value'][0]); X = c['data']['points'][:3]/1000; res = c['data']['meta_points']['residuals'][0]
    ok = (res >= 0) & np.isfinite(X).all(0) & (abs(X).sum(0) > 1e-6); M = {}; gap = {}
    for i, n in enumerate(c['parameters']['POINT']['LABELS']['value'][:X.shape[1]]):
        n = n.split(':')[-1]
        if ok[i].sum() < 10: continue
        q = np.arange(X.shape[2]); M[n] = np.array([np.interp(q, q[ok[i]], X[a, i, ok[i]]) for a in range(3)]).T; gap[n] = 1-ok[i].mean()
    try: w = np.mean([M[n] for n in ('LASIS', 'RASIS', 'LPSIS', 'RPSIS')], 0)
    except KeyError as e: print(pp, t, 'no', e); continue
    v = np.gradient(lp(w, r, 8), 1/r, axis=0)[:, :2]; s = np.linalg.norm(v, axis=1); n = int(.5*r); best = None
    for S in 'LR':
        if S+'LM' not in M or S+'MM' not in M: continue
        an = lp((M[S+'LM']+M[S+'MM'])/2, r, 20); va = np.linalg.norm(np.gradient(an, 1/r, axis=0)[:, :2], axis=1)
        for i, j in runs((va < 1.2) & (an[:, 2] < np.percentile(an[:, 2], 5)+.08), int(.06*r)):
            if i < 3 or j > len(s)-4: continue
            d = np.linalg.norm(v[j]-v[i])
            if best is None or d > best[0]: best = (d, S, i, j)
    if not best: continue
    d, S, i, j = best; a = max(0, i-n)+int(np.argmax(s[max(0, i-n):i+1])); b = j+int(np.argmax(s[j:j+n+1]))
    row = [s[a], s[b], s[a:b+1].min(), abs(ang(v[a], v[b])), abs(ang(v[i], v[j])), d/((j-i)/r)/9.81, 100*w[a:b+1, 2].min()/np.percentile(w[:, 2], 90), s[0], abs(ang(v[2], v[-3])), len(s)/r, s[-3]]
    R.setdefault(t, []).append(row)
    print(f'{pp} {t:2d} {len(s)/r:.2f}s foot {S} {i/r:.2f}-{j/r:.2f} in %.1f out %.1f slow %.1f turn %.0f step %.0f push %.1fg waist low %.0f%% speed at start %.1f; first to last direction %.0f, length %.2f, speed at end %.1f' % tuple(row))
print('middle values by trial kind'); [print(t, len(R[t]), np.round(np.median(R[t], 0), 1), 'in least/most %.1f %.1f  start least/most %.1f %.1f' % (min(q[0] for q in R[t]), max(q[0] for q in R[t]), min(q[7] for q in R[t]), max(q[7] for q in R[t]))) for t in sorted(R)]
