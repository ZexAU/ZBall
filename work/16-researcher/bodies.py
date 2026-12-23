"""bodies.py : the same 180 played quicker or slower, longer or shorter, and on men of other heights: push along the floor, balance and the legs' reach. Real metres of the 1.90 m man."""
from man import *; import parts
def push(s, k, scale=1):  # time k times as fast, all lengths times scale: mean and most push along the floor (g) and share of it to the weight on the foot, from landing to lift
    c = lowpass(com3(s.J)); a = np.gradient(np.gradient(c, axis=0), axis=0) * 14400 * k * k * scale; h = np.linalg.norm(a[:, [0, 2]], axis=1); i = slice(s.m['land'], s.m['lift']); v = np.maximum(a[:, 1] + G, .5); return h[i].mean() / G, np.percentile(h[i], 95) / G, h[i].mean() / v[i].mean()
def off(s, k, scale=1):  # where the push must come from, against the feet, at that rate: cm outside
    c = lowpass(com3(s.J)) ; a = np.gradient(np.gradient(c, axis=0), axis=0) * 14400 * k * k * scale; w = s.w3; z = (c - c[:, 1:2] / np.maximum(a[:, 1:2] + G, 3) * a) @ w * 100 * scale if False else ((c - c[:, 1:2] / np.maximum(a[:, 1:2] + G, 3) * a) @ w * 100); D = downs(s); o = []
    for i in range(s.m['land'] + 4, s.m['lift'] - 2):
        x = [s.J[q + S][i] @ w * 100 for S in 'LR' if D[S][i] for q in ('heel', 'toe', 'tiptoe')]
        if x: o.append(max(0, z[i] - max(x), min(x) - z[i]))
    return np.mean(o), max(o)
for key in ('M2', 'M1'):
    s = Man(key); T = (s.m['lift'] - s.m['zero']) / 120; print(key, 'as recorded %.2f s on the 1.90 m man' % T); print('  played at   seconds   push mean / hardest twentieth (g)   push over weight   push comes from outside his feet, mean / worst cm')
    for k in (.6, .7, .8, .9, 1, 1.1, 1.2, 1.3, 1.5): print('   %.2f      %.2f      %.2f / %.2f      %.2f      %.1f / %.1f' % (k, T / k, *push(s, k), *off(s, k)))
    print('  heights: all lengths by height; same seconds, and seconds by the root of the height')
    for H in (1.65, 1.75, 1.9, 2.15, 2.25): q = H / 1.9; a = push(s, 1, q); b = push(s, q ** -.5, q); z, h = s.m['zero'], s.m['halt']; al = s.c0 @ s.way * (s.J['pelvis'][0, 1] * 0 + 1); d = (al[h] - al[z]) * q; print('   %.2f m: carried on from 0%% %.2f m, in %.1f m/s; same seconds push %.2f g; seconds %.2f, in %.1f m/s, push %.2f g' % (H, d, (s.v[z] @ s.way) * s.size * q, a[0], T * q ** .5, (s.v[z] @ s.way) * s.size * q ** .5, b[0]))
    print('  the path (body and feet) made longer or shorter along his way, legs worked out')
    for f in (.7, .8, .9, 1.1, 1.2, 1.3, 1.5):
        B = s.parts(); o = s.J['pelvis'][s.m['halt']] @ s.w3
        for k in ('pel', 'toeL', 'toeR'): B[k] = B[k] + ((B[k] @ s.w3 - o) * (f - 1))[:, None] * s.w3
        J, sh = s.build(B); r = verdict(s, J, sh, downs(s)); a = np.linalg.norm(np.gradient(np.gradient(lowpass(com3(J)), axis=0), axis=0)[:, [0, 2]], axis=1)[s.m['land']:s.m['lift']].mean() * 14400 / G; print('   x %.1f: leg too short by %.1f cm, knee off by %.0f°, balance off %.1f cm, push %.2f g' % (f, r['short'], r['knee'], r['bal'], a))
    print('  one place on the floor for every man (nothing made to fit): the same hips\' path and foot spots under other legs, too short by, cm')
    for H in (1.65, 1.75, 2.15):
        q = H / 1.9; m = 0
        for S in 'LR': v = s.J['ankle' + S] - s.J['hip' + S]; v = v.copy(); v[:, 1] *= q; m = max(m, (np.linalg.norm(v, axis=1) - s.leg * q)[s.m['zero']:s.m['lift']].max() * 100)
        print('   %.2f m: %.1f' % (H, max(0, m)))
