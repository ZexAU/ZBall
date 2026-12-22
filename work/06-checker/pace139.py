"""Is person 139 (= 77) recorded at 120? His fast clips: the feet in the air, and the most his body's middle accelerates downwards (never more than 9.8, and about 9.8 in every flight of a run).
If the stamp were double the truth, the same numbers would read up to 39.   python3 pace139.py DATA clip ..."""
import sys, numpy as np
from rebuild import body, smooth, runs
W = {'Hips': .15, 'Spine1': .3, 'Neck': .05, 'Head': .08, 'LeftUpLeg': .05, 'RightUpLeg': .05, 'LeftLeg': .12, 'RightLeg': .12, 'LeftFoot': .03, 'RightFoot': .03, 'LeftForeArm': .03, 'RightForeArm': .03, 'LeftHand': .02, 'RightHand': .02}
for c in sys.argv[2:] if __name__ == "__main__" else []:
    P, f, leg = body('%s/cmu/%s.bvh' % (sys.argv[1], c), .0254 / .45, 1); com = sum(w * P[k] for k, w in W.items()) / sum(W.values())
    k = 6; y = smooth(com[:, 1:2], 5)[:, 0]; acc = np.full(len(y), np.nan)
    for i in range(k, len(y) - k): acc[i] = 2 * np.polyfit(np.arange(-k, k + 1) / f, y[i - k:i + k + 1], 2)[0]
    v = np.linalg.norm(np.gradient(smooth(com[:, [0, 2]], 61), axis=0), axis=1) * f; m = v > .6 * v.max(); lo = np.minimum(*[np.minimum(P[s + 'ToeBase'][:, 1], P[s + 'ToeBase_end'][:, 1]) for s in ('Left', 'Right')]); up = lo > np.percentile(lo, 10) + .03
    # steps: times the two ankles pass each other along the way he goes
    d = np.gradient(smooth(com[:, [0, 2]], 61), axis=0); d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9; x = ((P['LeftFoot'] - P['RightFoot'])[:, [0, 2]] * d).sum(1); s = [i for i in range(1, len(x)) if x[i - 1] * x[i] < 0 and m[i]]; T = np.diff(s) / f; T = T[(T > .12) & (T < 1.2)]
    print('%s %.1f s  most %.2f m/s own size  steps %.2f a second (n %d)  step length %.2f m  both feet up %.0f%% of the fast part  downward acceleration, 5 %% deepest in the fast part: %.1f' % (c, len(y) / f, v.max(), 1 / np.median(T) if len(T) else 0, len(T), np.median(v[s]) * np.median(T) if len(T) else 0, 100 * up[m].mean(), -np.nanpercentile(acc[m], 5)))
