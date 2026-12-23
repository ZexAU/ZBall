# real.py BALLPLAY-M-DIR: the checker's own reading of the real player's dribbles, with the same tests as cases.js (torch-free reader of the .pt files, nothing in them is run)
import sys, glob, zipfile, pickle, numpy as np
D = sys.argv[1]
def load(f):
    z = zipfile.ZipFile(f); root = [n for n in z.namelist() if n.endswith('data.pkl')][0]; base = root[:-8]
    class U(pickle.Unpickler):
        def find_class(s, m, n):
            if n == '_rebuild_tensor_v2': return lambda st, off, size, stride, *a: np.lib.stride_tricks.as_strided(st[off:], size, [q * st.itemsize for q in stride]).copy()
            if n.endswith('Storage'): return {'FloatStorage': '<f4', 'DoubleStorage': '<f8'}[n]
            if n == 'OrderedDict': return dict
            raise ValueError(m + '.' + n)
        def persistent_load(s, p): return np.frombuffer(z.read(base + 'data/' + p[2]), p[1])
    return U(z.open(root)).load()
if __name__ == '__main__':
    for f in sorted(glob.glob(D + '/*/*.pt')):
        a = load(f); a = a['hoi_data'] if isinstance(a, dict) else a
        if '/pick_40/' in f or '/rebound/' in f or '/catch/' in f: continue
        b = a[:, 324:327]; low = (b[1:-1, 2] < b[:-2, 2]) & (b[1:-1, 2] <= b[2:, 2]) & (b[1:-1, 2] < 0.3); print(f.split('BallPlay-M/')[-1], a.shape, 'ball height', b[:, 2].min().round(2), b[:, 2].max().round(2), 'floor touches', low.sum())
    import re
    from scipy.signal import savgol_filter as sg
    names = re.findall(r'<body name="(\w+)"', open(sys.argv[2]).read()); ix = {n: i for i, n in enumerate(names)}; print(len(names), 'bodies')
    # frames a second: from a shot in the air, where the ball must fall at 9.81
    a = load(glob.glob(D + '/shot_style1/*.pt')[0]); z = a[:, 326]; k = int(z.argmax()); w = np.arange(max(0, k - 6), min(len(z), k + 7)); c = np.polyfit(w, z[w], 2)[0]; fps = float(np.sqrt(9.81 / (-2 * c))); print('frames a second by the fall of a shot: %.1f' % fps); fps = min((30, 60, 120), key=lambda q: abs(q - fps))
    P = []; pull = n = under = undn = hn = 0; du = 0; gaps = []; pulls = {}
    for f in sorted(glob.glob(D + '/*/*.pt')):
        if any(q in f for q in ('/pick_40/', '/rebound/', '/catch/', 'pass/', 'shot_style')): continue
        a = load(f); b = a[:, 324:327].astype(float); B = a[:, 165:324].reshape(-1, 53, 3).astype(float); T = len(b); z = b[:, 2]
        fl = [i for i in range(1, T - 1) if z[i] <= z[i - 1] and z[i] < z[i + 1] and z[i] < 0.3]
        for s, e in zip(fl, fl[1:]):
            if e - s > 1.5 * fps or z[s:e].max() > 1.6: continue
            best = None
            for h in 'LR':
                pm = (B[:, ix[h + '_Wrist']] + B[:, ix[h + '_Middle3']]) / 2; d = np.linalg.norm(b - pm, axis=1)
                near = [i for i in range(s, e) if d[i] < 0.20]
                if near and (best is None or len(near) > len(best[1])): best = (h, near, pm, d)
            if not best: continue
            h, near, pm, d = best; t0, t1 = near[0], near[-1]
            y = z[s:e + 1]; p = -9; lo = 9; bad = False
            for q in y:
                if lo > 8: p = max(p, q)
                if p - q > 0.05 and p > 0.3: lo = min(lo, q)
                if lo < 9 and q - lo > 0.05: bad = True
            du += bad; seg = b[s + 1:e]; win = 7 if fps == 60 else 5
            if len(seg) < win: continue
            A = sg(seg, win, 2, deriv=2, delta=1 / fps, axis=0); V = sg(seg, win, 2, deriv=1, delta=1 / fps, axis=0); A[:, 2] += 9.81; r = seg - pm[s + 1:e]; m0 = max(t0 - s - 1 + win // 2, 0); m1 = t1 - s - 1 - win // 2 + 1; pl = tot = 0
            for i in range(m0, m1):
                F = np.linalg.norm(A[i]); hn += 1; tot += 1
                if r[i][2] > 0.03: under += 1; undn += V[i][2] < 0.1
                if F > 4 and A[i] @ r[i] < 0: pull += 1; pl += 1
            root = np.linalg.norm(B[e, 0, :2] - B[s, 0, :2]) / ((e - s) / fps); P.append(((t1 - t0 + 1) / fps, seg[:, 2].max(), np.linalg.norm(b[t1, :2] - b[t0, :2]), root))
            gaps += list(d[t0:t1 + 1] - 0.12); print(f.split('/')[-2], h, 'hand on it %.2f s, highest %.2f m, taken along %.2f m, his speed %.1f, pull %d of %d%s' % (*P[-1], pl, tot, ' DOWN AND UP' if bad else ''))
    P = np.array(P); print(len(P), 'touches; pull %.0f%% of %d moments; hand under the middle %.0f%%, and the ball not rising %.0f%%; down and up in one touch %d' % (100 * pull / hn, hn, 100 * under / hn, 100 * undn / hn, du))
    for j, n_ in enumerate(('hand on it s', 'highest m', 'taken along m', 'his speed')): print(n_, np.percentile(P[:, j], [10, 50, 90, 100]).round(2)); 
    M = P[P[:, 3] > 1.5]; print('moving over 1.5 m/s:', len(M), 'hand on it', np.percentile(M[:, 0], [10, 50, 90]).round(2), 'taken along', np.percentile(M[:, 2], [10, 50, 90, 100]).round(2)); print('palm off the ball cm', (100 * np.percentile(np.abs(gaps), [50, 95, 99])).round(1))
