"""scan_fall.py NPZ_DIR : how fast each person falls while both feet are off the floor, read at 120 pictures a second (about 9.8 if true, about 39 if he was recorded at 60)."""
import sys, glob, os, numpy as np, collections
W = dict(zip([0, 1, 3, 4, 5, 6, 7, 8, 9, 14, 15, 16, 17], [.15, .35, .08, .05, .05, .12, .12, .03, .03, .025, .025, .015, .015])); I = list(W); w = np.array(list(W.values())); w /= w.sum()
R = collections.defaultdict(list); C = collections.defaultdict(list)
for f in sorted(glob.glob(sys.argv[1] + '/*.npz')):
    P = np.load(f)['P'].astype(float); n = len(P)
    if n < 30: continue
    toe = P[:, [10, 11, 8, 9], 1]; fl = np.percentile(toe[:, :2], 5); fa = np.percentile(toe[:, 2:], 5); up = (toe[:, 0] > fl + .035) & (toe[:, 1] > fl + .035) & (toe[:, 2] > fa + .035) & (toe[:, 3] > fa + .035)
    y = (P[:, I, 1] * w).sum(1); i = 0
    while i < n:
        if up[i]:
            j = i
            while j < n and up[j]: j += 1
            if i > 0 and j < n and 8 <= j - i <= 90:
                t = np.arange(i + 1, j - 1) / 120.; q = np.polyfit(t - t.mean(), y[i + 1:j - 1], 2); r = y[i + 1:j - 1] - np.polyval(q, t - t.mean())
                if r.std() < .004: R[os.path.basename(f).split('_')[0]].append(-2 * q[0]); C[os.path.basename(f)[:-4]].append(-2 * q[0])
            i = j
        i += 1
for s, v in R.items():
    if len(v) >= 2: print(s, len(v), 'middle %.1f' % np.median(v), 'quarter to three quarters %.1f %.1f' % tuple(np.percentile(v, [25, 75])), '<-- looks like 60' if np.median(v) > 22 else '')
print('\nclips whose highest falls are over 25 (recorded at 60, or a swing or a push):')
for s, v in C.items():
    b = [x for x in v if x > 25]
    if b: print(s, ' '.join('%.0f' % x for x in v))
