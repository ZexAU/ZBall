"""run.py DATA LAB: questions 1 (and the comparison) with stick.py. DATA has <action>_<session>.bvh; LAB is this branch's folder (for the A2 pool)."""
import sys, glob, os, numpy as np, base64; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import stick as K
DATA, LAB = sys.argv[1:3]; LEG = 0.946865
def med(a): return float(np.median(a)) if len(a) else float('nan')
def slide(S, k):
    """planted toe: within 3 cm of its own floor and under 0.8 m/s for 0.12 s or more; slide = farthest from its middle place, cm"""
    r = S['rate']; bad = K.lost(S); out = []
    for s in 'LR':
        p = S['toe'][s] * k; fl = np.percentile(p[~bad][:, 1], 5); v = np.r_[0, np.linalg.norm(np.diff(p[:, [0, 2]], axis=0), axis=1)] * r; on = (p[:, 1] < fl + .03) & (v < .8) & ~bad; i = 0
        while i < len(on):
            if not on[i]: i += 1; continue
            j = i
            while j < len(on) and on[j]: j += 1
            if j - i >= .12 * r: q = p[i:j][:, [0, 2]]; out.append(100 * np.linalg.norm(q - np.median(q, 0), axis=1).max())
            i = j
    return out
def line(name, S, k, **kw):
    T, sp, y, g = K.turns(S, k, **kw); sl = slide(S, k); f = lambda k_, fn=np.median: fn([t[k_] for t in T]) if T else float('nan')
    print(f"{name:14s} scale {k:4.2f} speed99 {np.percentile(sp[g], 99):4.1f} top {sp[g].max():4.1f} | turns {len(T):3d} in {f('vin'):4.1f} ({f('vin', max):4.1f}) out {f('vout'):4.1f} ({f('vout', max):4.1f}) slow<0.7 {f('slow'):4.2f}s hips {100*f('low'):4.0f} ({100*f('low', min):4.0f}) of standing {100*np.percentile(y[g], 90):4.0f} acc {f('acc'):4.1f} | slide {med(sl):4.1f}/{np.percentile(sl, 90) if sl else float('nan'):4.1f} lost {100*(1-g.mean()):3.0f}%"); return T
print('FREE FALL, standing jumps D31: hips speed up downwards by (m/s2, unscaled, at 120 a second); true is 9.8')
for f in sorted(glob.glob(DATA + '/D31_*.bvh')):
    S = K.bvh(f); y = S['hip'][:, 1]; fl = min(S['toe'][s][:, 1].min() for s in 'LR'); lo = np.minimum(S['toe']['L'][:, 1], S['toe']['R'][:, 1]); ref = np.percentile(lo, 10); up = lo > ref + .10; i = 0; g = []
    while i < len(up):
        if not up[i]: i += 1; continue
        j = i
        while j < len(up) and up[j]: j += 1
        if .12 * 120 <= j - i <= .7 * 120: t = np.arange(j - i) / 120; g.append(-2 * np.polyfit(t, y[i:j], 2)[0])
        i = j
    print(os.path.basename(f), 'jumps', len(g), 'median', round(med(g), 2), 'quartiles', np.round(np.percentile(g, [25, 75]), 2) if g else '')
allT = {}
for a in ('D54', 'D53', 'D56', 'D43'):
    print(a)
    for f in sorted(glob.glob(f'{DATA}/{a}_*.bvh')):
        if os.path.getsize(f) < 1000: continue
        S = K.bvh(f); n = os.path.basename(f)[:-4]; T = line(n, S, LEG / S['leg']); allT.setdefault(a, []).extend([dict(t, n=n) for t in T])
print('POOL of Trial A2, by person')
P = K.pool(LAB + '/work/20-researcher/pool-turns.js'); d = np.frombuffer(base64.b64decode(P['d']), '<i2').reshape(-1, len(P['keys']), 3) / 1000.; ix = {k: i for i, k in enumerate(P['keys'])}; o = 0; by = {}
for c in P['clips']:
    x = d[o:o + c['n']]; o += c['n']; S = dict(hip=x[:, ix['pelvis']], toe={s: x[:, ix['toe' + s]] for s in 'LR'}, leg=LEG, rate=60., floor=.0285)
    if c['n'] < 45: continue
    T, sp, y, g = K.turns(S, 1.0); who = c['id'].split('_')[0]; e = by.setdefault(who, dict(T=[], sl=[], sp=[])); e['T'] += T; e['sl'] += slide(S, 1.0); e['sp'] += list(sp)
for w, e in by.items():
    T = e['T']
    if T: print(f"{w:5s} speed99 {np.percentile(e['sp'], 99):4.1f} turns {len(T):3d} in {med([t['vin'] for t in T]):4.1f} ({max(t['vin'] for t in T):4.1f}) out {med([t['vout'] for t in T]):4.1f} ({max(t['vout'] for t in T):4.1f}) hips {100*med([t['low'] for t in T]):4.0f} ({100*min(t['low'] for t in T):4.0f}) acc {med([t['acc'] for t in T]):4.1f} slow {med([t['slow'] for t in T]):4.2f} slide {med(e['sl']):4.1f}/{np.percentile(e['sl'], 90):4.1f}")
for a, T in allT.items():
    if not T: print(a, 'no turns'); continue
    v = np.array([min(t['vin'], 9) for t in T]); l = 100 * np.array([t['low'] for t in T]); print(a, 'all turns', len(T), 'in', round(med(v), 2), 'out', round(med([t['vout'] for t in T]), 2), 'hips', round(med(l)), 'in>=2.5:', int((v >= 2.5).sum()), 'hips<=80:', int((l <= 80).sum()), 'both>=2.5:', sum(t['vin'] >= 2.5 and t['vout'] >= 2.5 for t in T), 'fastest', [(t['n'], round(float(t['t']), 1), round(float(t['vin']), 1), round(float(t['vout']), 1), round(100 * t['low'])) for t in sorted(T, key=lambda t: -t['vin'])[:5]])
