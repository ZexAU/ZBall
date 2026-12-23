"""stick.py: the checker's own reader and measures for topic 21, written before opening the researcher's scripts.
Reads RoboMoCap's Body0.bvh (own forward kinematics), or a clip out of a pool .js file. Everything is given in metres on our man (leg hip to ankle LEG) and at 120 (BVH) or 60 (pool) pictures a second."""
import numpy as np, json, re
LEG = None
def bvh(path, rate=120.0):
    names, par, off, ch, st = [], [], [], [], []; L = open(path).read().split('\n'); i = 0; end = False
    while not L[i].startswith('MOTION'):
        w = L[i].split(); i += 1
        if not w: continue
        if w[0] in ('ROOT', 'JOINT'): names.append(w[1]); par.append(st[-1] if st else -1); off.append(None); ch.append([]); cur = len(names) - 1
        elif w[0] == 'End': end = True
        elif w[0] == '{': st.append(-9 if end else cur); 
        elif w[0] == '}': st.pop(); end = False
        elif w[0] == 'OFFSET' and not end: off[cur] = np.array(list(map(float, w[1:4])))
        elif w[0] == 'CHANNELS': ch[cur] = w[2:]
    n = int(L[i + 1].split()[1]); D = np.array([list(map(float, r.split())) for r in L[i + 3:i + 3 + n] if r.strip()]); n = len(D)
    P, R, c = {}, {}, 0
    for j, nm in enumerate(names):
        r = np.tile(np.eye(3), (n, 1, 1)); t = np.zeros((n, 3)) + (0 if any('position' in x for x in ch[j]) else off[j])
        for x in ch[j]:
            v = D[:, c]; c += 1
            if x.endswith('position'): t[:, 'XYZ'.index(x[0])] = v; continue
            a = np.radians(v); co, s = np.cos(a), np.sin(a); m = np.tile(np.eye(3), (n, 1, 1)); p, q = {'X': (1, 2), 'Y': (2, 0), 'Z': (0, 1)}[x[0]]
            m[:, p, p] = co; m[:, q, q] = co; m[:, p, q] = -s; m[:, q, p] = s; r = r @ m
        if par[j] < 0: P[nm], R[nm] = t, r
        else: pp = names[par[j]]; P[nm] = P[pp] + np.einsum('nij,nj->ni', R[pp], t); R[nm] = R[pp] @ r
    o = dict(zip(names, off)); leg = np.linalg.norm(o['LeftLeg']) + np.linalg.norm(o['LeftFoot'])
    hip = (P['LeftUpLeg'] + P['RightUpLeg']) / 2
    return dict(P={k: v / 100 for k, v in P.items()}, hip=hip / 100, toe={'L': P['LeftToeBase'] / 100, 'R': P['RightToeBase'] / 100}, ank={'L': P['LeftFoot'] / 100, 'R': P['RightFoot'] / 100}, leg=leg / 100, rate=rate)
def smooth(x, rate, sig=0.05):
    k = int(4 * sig * rate); g = np.exp(-0.5 * (np.arange(-k, k + 1) / (sig * rate)) ** 2); g /= g.sum()
    return np.stack([np.convolve(np.pad(x[:, j], k, 'edge'), g, 'valid') for j in range(x.shape[1])], 1)
def lost(S):
    """pictures where the skeleton is lost: hips below 45% of the leg or hips faster than 9.6 m/s, widened by half a second"""
    h = S['hip'][:, 1] - np.percentile(np.minimum(S['toe']['L'][:, 1], S['toe']['R'][:, 1]), 5); d = np.r_[0, np.linalg.norm(np.diff(S['hip'], axis=0), axis=1)]
    b = (h < 0.45 * S['leg']) | (d * S['rate'] > 9.6); w = int(0.5 * S['rate']); return np.convolve(b, np.ones(2 * w + 1))[w:w + len(b)] > 0
def turns(S, k, lowest=1.0, ang=60):
    """a turn: the way of the hips 0.35 s after a moment is ANG or more off the way 0.35 s before it. In/out: top speed in the 0.8 s before/after the slowest picture. Both at least LOWEST m/s."""
    r = S['rate']; H = smooth(S['hip'], r) * k; v = np.gradient(H[:, [0, 2]], axis=0) * r; sp = np.linalg.norm(v, axis=1); bad = lost(S); q = int(.35 * r); W = int(.8 * r); out = []
    a = np.full(len(v), 0.); A, B = v[:-2 * q], v[2 * q:]; a[q:-q] = np.degrees(np.arccos(np.clip((A * B).sum(1) / (np.linalg.norm(A, axis=1) * np.linalg.norm(B, axis=1) + 1e-9), -1, 1)))
    floor = S['floor'] if 'floor' in S else np.percentile(np.minimum(S['toe']['L'][:, 1], S['toe']['R'][:, 1])[~bad], 10) * k; y = H[:, 1] - floor
    i = q
    while i < len(v) - q:
        if a[i] < ang: i += 1; continue
        j = i
        while j < len(v) - q and a[j] >= ang: j += 1
        m = i + int(np.argmin(sp[i:j])); lo, hi = max(0, m - W), min(len(sp), m + W + 1); vi, vo = sp[lo:m + 1].max(), sp[m:hi].max()
        if min(vi, vo) >= lowest and not bad[lo:hi].any() and (not out or m - out[-1]['m'] > .5 * r):
            z = slice(max(0, m - int(.4 * r)), m + int(.4 * r)); acc = np.linalg.norm(np.gradient(v, axis=0) * r, axis=1)
            out.append(dict(m=m, t=m / r, vin=vi, vout=vo, vmin=sp[m], low=y[z].min(), slow=(sp[lo:hi] < .7).sum() / r, ang=a[i:j].max(), acc=acc[lo:hi].max()))
        i = j + 1
    good = ~bad; return out, sp, y, good
def pool(path):
    s = open(path).read(); s = s[s.index('POOL_DATA=') + 10:]; return json.JSONDecoder().raw_decode(s)[0]
