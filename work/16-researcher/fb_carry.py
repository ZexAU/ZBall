#!/usr/bin/env python3
"""fb_carry.py ZIP : half turns of the football set (trials 7, 8, 9: low, medium, high; 11 players): how far the hips go on, from the hip and ankle markers alone, in the player's own metres.
A: from the landing of the foot he turns on to the furthest point. B: from the leaving of the floor by that foot's step before (0% of the move). Also the foot's time down and the time from landing to the furthest point. One process a file."""
import sys, io, re, os, zipfile, tempfile, numpy as np, multiprocessing as mp; from scipy.signal import butter, filtfilt
def lp(x, r, f): b, a = butter(2, f / (r / 2)); return filtfilt(b, a, x, axis=0)
def one(a):
    z, n = a; import ezc3d; pp, t = re.search(r'(PP\d+).*?trial(\d+)', n).groups()
    with tempfile.NamedTemporaryFile(suffix='.c3d') as h: h.write(zipfile.ZipFile(z).read(n)); h.flush(); c = ezc3d.c3d(h.name)
    r = float(c['header']['points']['frame_rate']); X = c['data']['points'][:3] / 1000; N = [l.split(':')[-1].strip() for l in c['parameters']['POINT']['LABELS']['value']]; M = {}
    for i, l in enumerate(N[:X.shape[1]]):
        ok = np.isfinite(X[:, i]).all(0) & (np.abs(X[:, i]).sum(0) > 1e-6); q = np.arange(X.shape[2])
        if ok.sum() > 10: M[l] = np.array([np.interp(q, q[ok], X[k, i, ok]) for k in range(3)]).T
    try: w = np.mean([M[k] for k in ('LASIS', 'RASIS', 'LPSIS', 'RPSIS')], 0); A = {S: lp((M[S + 'LM'] + M[S + 'MM']) / 2, r, 20) for S in 'LR'}
    except KeyError as e: return (pp, t, 'missing %s' % e)
    p = lp(w, r, 6)[:, :2]; v = np.gradient(p, 1 / r, axis=0); s = np.linalg.norm(v, axis=1); h = int(np.argmax(s[:len(s) // 2 + 1] * 0 + s[:len(s) // 2 + 1])); u = v[h] / s[h]; al = v @ u; b = np.flatnonzero((al[:-1] > 0) & (al[1:] <= 0)); b = b[b > h]
    if not len(b): return (pp, t, 'does not turn back')
    halt = b[0]; C = []
    for S in 'LR':
        va = np.linalg.norm(np.gradient(A[S], 1 / r, axis=0)[:, :2], axis=1); d = (va < 1.2) & (A[S][:, 2] < np.percentile(A[S][:, 2], 5) + .09); i = 0
        while i < len(d):
            if d[i]:
                j = i
                while j < len(d) and d[j]: j += 1
                if j - i > .06 * r: C.append((S, i, j))
                i = j
            i += 1
    on = [q for q in C if q[1] <= halt + .02 * r and q[2] > halt]
    if not on: return (pp, t, 'no foot down at the halt')
    f = max(on, key=lambda q: (A[q[0]][halt][:2] @ u)); pr = [q for q in C if q[0] == f[0] and q[2] <= f[1]]; x = p @ u; k = int(.4 * r); hh = np.percentile(w[:, 2], 90); m = max(0, f[1] - k); out = al[halt:min(len(al), halt + int(.8 * r))].min()
    return (pp, t, s[h], s[m:f[1] + 1].max(), al[f[1]], x[halt] - x[f[1]], (x[halt] - x[pr[-1][2]]) if pr else np.nan, (halt - f[1]) / r, (f[2] - f[1]) / r, (f[1] - pr[-1][2]) / r if pr else np.nan, -out, w[max(0, halt - int(.3 * r)):halt + int(.3 * r), 2].min() / hh * 100, x[halt] - x[h], (halt - h) / r)
if __name__ == '__main__':
    z = sys.argv[1]; L = [n for n in zipfile.ZipFile(z).namelist() if re.search(r'PP\d+.*trial(7|8|9)\.c3d$', n)]
    with mp.Pool(3) as P: R = P.map(one, [(z, n) for n in L])
    print('player trial  top in   in the last 0.4 s   at landing   landing to furthest m   0%% to furthest m   landing to halt s   foot down s   swing s   out m/s   hips lowest %%   from top speed to furthest m, s'.replace('%%', '%')); G = [r for r in R if len(r) > 3]
    for r in sorted(R, key=lambda r: (int(r[1]), r[0])): print(r[0], r[1], ' '.join('%7.2f' % q for q in r[2:]) if len(r) > 3 else r[2])
    g = np.array([[float(q) for q in r[2:]] for r in G]); 
    for c, n in ((3, 'landing to furthest'), (4, '0% to furthest'), (10, 'top speed to furthest')):
        for lo, hi in ((2, 3), (3, 3.75), (3.75, 4.5), (4.5, 7)): q = g[(g[:, 0] >= lo) & (g[:, 0] < hi)][:, c]; q = q[np.isfinite(q)]; len(q) and print('%s, in at %.2f to %.2f m/s: n %d middle %.2f least %.2f most %.2f' % (n, lo, hi, len(q), np.median(q), q.min(), q.max()))
        ok = np.isfinite(g[:, c]); k = np.polyfit(g[ok, 0], g[ok, c], 1); print('   line: %.3f x speed %+.3f, spread about it %.2f; at 3, 4.5: %.2f %.2f' % (*k, np.std(g[ok, c] - np.polyval(k, g[ok, 0])), *np.polyval(k, [3, 4.5])))
