"""rawslide.py NPZ clip:from:to[:foot] ... : how far a planted foot travels in the recording itself, before any retargeting, in his own size (cm).
The toe joint is down while it is under its own low level + 2.5 cm and slower than 1.0 m/s. first number = from landing to lift, second = furthest from the landing place, third = furthest in the middle 60 % of the time. 60 pictures a second for the people of fall.py."""
import sys, numpy as np
from scan import sm, runs
SIX = ('143','141','106','75','88')
A = []
for spec in sys.argv[2:]:
    i, a, b, *F = spec.split(':'); z = np.load(f'{sys.argv[1]}/{i}.npz'); fps = 60 if i.split('_')[0] in SIX else 120; n = len(z['Hips']); a, b = int(float(a)*fps), min(n, int(float(b)*fps)); O = []; T = []
    for s in F or ('Left','Right'):
        p = z[s+'ToeBase']; lo = np.percentile(p[:,1], 5); v = np.r_[0, np.linalg.norm(np.diff(sm(p[:, [0,2]], 5), axis=0), axis=1)*fps]; d = (p[:,1] < lo+.025) & (v < 1.0)
        for x, y in runs(~d, 1):
            if 0 < x and y < n and y-x < fps*.05: d[x:y] = True
        for x, y in runs(d[a:b], int(fps*.1)):
            c = p[a+x:a+y][:, [0,2]]*100; k = len(c)//5; e = c[k:len(c)-k]; O.append((np.linalg.norm(c[-1]-c[0]), np.linalg.norm(c-c[0], axis=1).max(), np.linalg.norm(e-e[0], axis=1).max())); T.append((s[0], (a+x)/fps, len(c)/fps))
    o = np.array(O).reshape(-1, 3); A.append(o)
    if len(o): print(f'{i} {a/fps:.2f}-{b/fps:.2f}: {len(o)} plants; end to end middle {np.median(o[:,0]):.1f} most {o[:,0].max():.1f}; furthest middle {np.median(o[:,1]):.1f} most {o[:,1].max():.1f}; inner middle {np.median(o[:,2]):.1f} most {o[:,2].max():.1f} |', ' '.join(f'{t[0]}{t[1]:.2f}+{t[2]:.2f}:{x[0]:.0f}/{x[1]:.0f}/{x[2]:.0f}' for t, x in zip(T, O)))
