"""steps.py DATA LAB: how many feet land while he brakes. Landing: a toe or ankle comes within 3 cm of its floor place and stays 0.08 s. Counted over two stretches ending at the slowest picture: the last 0.8 s, and from the last moment he still had 80% of his way-in speed."""
import sys, os, glob, base64, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import stick as K
DATA, LAB = sys.argv[1:3]; LEG = .946865
def lands(S, k):
    r = S['rate']; L = []
    for s in 'LR':
        t = S['toe'][s][:, 1] * k; a = S['ank'][s][:, 1] * k; on = (t < np.percentile(t, 5) + .03) | (a < np.percentile(a, 5) + .025); q = int(.08 * r)
        L += [i for i in range(q, len(on) - q) if on[i:i + q].all() and not on[i - q // 2:i].any()]
    return np.array(sorted(L))
def one(S, k, T, sp):
    L = lands(S, k); r = S['rate']; o = []
    for t in T:
        m = t['m']; w = sp[max(0, m - int(.8 * r)):m + 1]; h = np.flatnonzero(w >= .8 * w.max())[-1]; b = m - (len(w) - 1 - h); o.append((((L > m - .8 * r) & (L <= m)).sum(), ((L > b) & (L <= m)).sum(), (m - b) / r))
    return o
def show(n, o): o = np.array(o); print(n, 'turns', len(o), '| landings in the last 0.8 s: 0/1/2/3+', [int((o[:, 0] == i).sum()) for i in (0, 1, 2)] + [int((o[:, 0] > 2).sum())], '| from 80% speed: 0/1/2/3+', [int((o[:, 1] == i).sum()) for i in (0, 1, 2)] + [int((o[:, 1] > 2).sum())], '| that braking lasts', round(float(np.median(o[:, 2])), 2), 's')
A = []
for f in sorted(glob.glob(DATA + '/D54_*.bvh')):
    S = K.bvh(f); k = LEG / S['leg']; T, sp, y, g = K.turns(S, k); A += one(S, k, T, sp)
show('D54', A)
P = K.pool(LAB + '/work/20-researcher/pool-turns.js'); d = np.frombuffer(base64.b64decode(P['d']), '<i2').reshape(-1, len(P['keys']), 3) / 1000.; ix = {k: i for i, k in enumerate(P['keys'])}; o = 0; by = {}
for c in P['clips']:
    x = d[o:o + c['n']]; o += c['n']
    if c['n'] < 45: continue
    S = dict(hip=x[:, ix['pelvis']], toe={s: x[:, ix['toe' + s]] for s in 'LR'}, ank={s: x[:, ix['ankle' + s]] for s in 'LR'}, leg=LEG, rate=60., floor=.0285); T, sp, y, g = K.turns(S, 1.); w = c['id'].split('_')[0]
    if T: by.setdefault('ACCAD' if w in ('M1', 'M2', 'F1') else w, []).extend(one(S, 1., T, sp))
for w in ('ACCAD', '102'): show(w, by[w])
