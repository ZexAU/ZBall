"""The game's plant law on the recorded feet: started at 0 % (as the researcher did) and started when the push foot lands (when the game's own foot is on the floor)."""
import numpy as np, rebuild as R
from breakit_f import bodyshift
def law(v0, n, fs, k, dur=.45, acc=38., top=4.5, go=True):
    v = []; q = v0
    for i in range(n):
        u = i / fs / dur
        if u < 1: q = v0 * (1 - 1.1 * u * u * (3 - 2 * u))
        elif go: q = max(-top * k, q - acc * k / fs)
        v.append(q)
    return np.array(v)
for n, k in (('M2', 1.10), ('M1', 1.12)):
    C = R.Clip(n); al = C.J['pel'] @ C.way; va = np.gradient(R.B.low(al, C.fs), 1 / C.fs); i1 = np.searchsorted(C.t, C.t1)
    for nm, t in (('plant from 0 %', C.t0), ('plant from the landing', C.tl)):
        for go in (True, False):
            i0 = np.searchsorted(C.t, t); v = law(va[i0], i1 - i0 + 1, C.fs, k, go=go); d = np.zeros(len(al)); d[i0:i1+1] = al[i0] + np.r_[0, np.cumsum(v[:-1]) / C.fs] - al[i0:i1+1]; d[i1:] = d[i1]
            K = bodyshift(C, C.way * 1, np.ones(len(al))); 
            for q in C.J:
                if q in ('x', 'y') or q[1:] in R.FOOT: K[q] = C.J[q]
                else: K[q] = C.J[q] + (.5 if q[1:] == 'kne' else 1) * d[:, None] * C.way
            cut = [int(np.searchsorted(C.pct, p)) for p in (40, 53, 67, 78, 90, 100)]
            print(n, nm, 'in at %.2f m/s,' % va[i0], 'then runs off' if go else 'then waits   ', 'body off by cm at 40 53 67 78 90 100 %:', ' '.join('%4.0f' % (d[min(c, i1)] * 100) for c in cut), '|', C.show('', K).split('load')[0])
    # rate: same path, played k times as fast
    c = C.base['c']; a = np.gradient(np.gradient(c, 1/C.fs, axis=0), 1/C.fs, axis=0); o = []
    for r in (.6, .8, .9, 1, 1.1, 1.2, 1.3):
        A = a * r * r; z = (c - (c[:, 2:] - C.floor) * A / np.maximum(R.G + A[:, 2:], 3)) @ C.way; lo = np.full(len(c), np.inf); hi = -lo
        for s in 'LR':
            for p in ('hee', 'toe', 'mt5'): x = C.J[s+p] @ C.way; lo = np.where(C.dn[s], np.minimum(lo, x), lo); hi = np.where(C.dn[s], np.maximum(hi, x), hi)
        e = np.maximum(0, np.maximum(lo - .02 - z, z - hi - .02))[C.on][4:-2]; h = np.hypot(A[:, 0], A[:, 1])[C.on].mean() / R.G; o.append('x%.1f: %.1f cm, %.2f g' % (r, e[np.isfinite(e)].mean() * 100, h))
    print(n, 'rate |', ' | '.join(o))
