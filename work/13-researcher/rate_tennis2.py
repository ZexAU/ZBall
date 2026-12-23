"""Second check of the tennis rate: the authors' own table gives each player's sideways weight shift every 5 ms (one trial = 240+ numbers). Stretch each file's own curve by a trial rate and see which rate fits best."""
import sys, csv, re, numpy as np, ezc3d
R = {}
for i, r in enumerate(csv.reader(open(sys.argv[2]))):
    if i == 0: H = r; a = H.index('side_tendency_minus_200'); print(len(H) - a, 'numbers a trial', H[a:a + 2], H[-1]); continue
    try: R[r[0], int(r[1])] = np.array([float(x) for x in r[a:]])
    except ValueError: pass
F = [l.split()[0] for l in open(sys.argv[3])][::12]; rates = np.arange(100, 321, 10); S = []
for f in F:
    v = f.split('/')[0]; k = (v, int(re.search(r'_(\d+)\.c3d', f)[1]))
    if k not in R: continue
    P = ezc3d.c3d(sys.argv[1] + '/' + f.replace('~', ' '))['data']['points'][:3].transpose(2, 1, 0); s = R[k]; o = []
    com = P[:, [0, 1, 2, 3, 13, 17, 14, 18]].mean(1); feet = (P[:, 15] + P[:, 19]) / 2; T = [com[:, 0], (com - feet)[:, 0], com[:, 1], (com - feet)[:, 1]]
    for q in T:
        b = []
        for rt in rates:
            n = int(len(s) * .005 * rt); y = np.interp(np.arange(n) / rt / .005, np.arange(len(s)), s); y = y - y.mean(); ny = np.linalg.norm(y); m = len(q) - n
            if m < 1 or ny < 1e-6: b.append(0); continue
            w = np.lib.stride_tricks.sliding_window_view(q, n)[::3]; w = w - w.mean(1, keepdims=True); b.append(float(np.abs(w @ y / (np.linalg.norm(w, axis=1) + 1e-9) / ny).max()))
        o.append(b)
    S.append(o)
S = np.array(S); print(len(S), 'trials')
for i, nme in enumerate(('x', 'x - feet', 'y', 'y - feet')): b = S[:, i]; g = b.max(1) > .98; print(nme, 'median fit by rate', dict(zip(rates.tolist(), np.median(b, 0).round(3))), 'best rate of the %d trials that fit > .98:' % g.sum(), np.percentile(rates[b[g].argmax(1)], [25, 50, 75]) if g.any() else '')
