"""Second test of person 139's clock. (a) every short flight of his runs, fitted by itself; (b) how long a foot is in the air in one walking step, which hardly any walker brings under 0.3 s.
  python3 swing139.py DATA fly clip... / swing clip..."""
import sys, numpy as np
from rebuild import body, smooth, runs
from pace139 import W
def low(P, s): return np.minimum(P[s + 'ToeBase'][:, 1], P[s + 'ToeBase_end'][:, 1])
for c in sys.argv[3:]:
    P, f, leg = body('%s/cmu/%s.bvh' % (sys.argv[1], c), .0254 / .45, 1)
    if sys.argv[2] == 'fly':
        com = sum(w * P[k] for k, w in W.items())[:, 1] / sum(W.values()); lo = np.minimum(low(P, 'Left'), low(P, 'Right')); out = []
        for a, b in runs(lo > np.percentile(lo, 10) + .035, 6):
            z = com[a:b + 1]
            if len(z) < 60: q = np.polyfit(np.arange(len(z)) / f, z, 2); out.append((-2 * q[0], len(z)))
        print(c, 'flights %d, fall as stamped: middle %.1f, quarter to quarter %.1f-%.1f; pictures in a flight %.0f' % (len(out), *np.percentile([o[0] for o in out], [50, 25, 75]), np.median([o[1] for o in out])) if out else 'no flight')
    else:
        S = []; v = np.linalg.norm(np.gradient(smooth(P['Hips'][:, [0, 2]], 61), axis=0), axis=1) * f
        for s in ('Left', 'Right'):
            t = P[s + 'ToeBase']; u = np.linalg.norm(np.gradient(smooth(t, 5), axis=0), axis=1) * f; pk = u.max(); m = u > max(.25, .12 * np.percentile(u, 95))
            for a, b in runs(m, 8):
                L = np.linalg.norm(t[b][[0, 2]] - t[a][[0, 2]])
                if L > .3 and a > 0 and b < len(t) - 1: S.append(((b - a) / f, L, v[(a + b) // 2]))
        S = np.array(S).reshape(-1, 3); print('%-7s steps %3d  foot in the air %.2f s (quarter to quarter %.2f-%.2f)  foot goes %.2f m  hips %.2f m/s' % (c, len(S), np.median(S[:, 0]), *np.percentile(S[:, 0], [25, 75]), np.median(S[:, 1]), np.median(S[:, 2])) if len(S) else c + ' none')
