"""Question 1 rebuilt from raw markers: move one part, look at leg reach, foot against floor, and where the push must come from."""
import numpy as np, body as B
MARK = {'M2': (1.48, 1.78, 2.33), 'M1': (1.26, 1.63, 2.14)}     # 0 %, push foot (left) lands, lifts: from body.down()
G = 9.81; UP = ['head', 'neck'] + [s + k for s in 'LR' for k in ('sho', 'elb', 'wri', 'fin')]
def rotz(p, c, a):
    q = p - c; ca, sa = np.cos(a)[:, None], np.sin(a)[:, None]
    return c + np.c_[q[:, :1] * ca - q[:, 1:2] * sa, q[:, :1] * sa + q[:, 1:2] * ca, q[:, 2:]]
def rota(p, c, ax, a):
    q = p - c; a = a[:, None]; return c + q * np.cos(a) + np.cross(ax, q) * np.sin(a) + ax * (q @ ax)[:, None] * (1 - np.cos(a))
class Clip:
    def __init__(s, n):
        s.n = n; s.fs, m, _ = B.load(n); s.J = B.joints(m); s.J = {k: (B.low(v, s.fs, 12) if v.shape[1] == 3 and k not in 'xy' else v) for k, v in s.J.items()}
        s.t0, s.tl, s.t1 = MARK[n]; s.t = np.arange(len(s.J['pel'])) / s.fs; s.pct = (s.t - s.t0) / (s.t1 - s.t0) * 100
        i = np.searchsorted(s.t, s.t0); v = s.J['pel'][i] - s.J['pel'][i - 12]; v[2] = 0; s.way = B.unit(v); s.side = np.cross([0, 0, 1.], s.way)
        z = lambda e0, e1, x: np.clip((x - e0) / (e1 - e0), 0, 1); sm = lambda u: u * u * (3 - 2 * u)
        s.w = sm(z(0, 12, s.pct)) * (1 - sm(z(100, 125, s.pct)))
        s.on = (s.t >= s.tl) & (s.t <= s.t1); s.mv = (s.t >= s.t0) & (s.t <= s.t1)
        s.L = {k: np.median(np.linalg.norm(s.J[k+'hip'] - s.J[k+'kne'], axis=1)) + np.median(np.linalg.norm(s.J[k+'kne'] - s.J[k+'ank'], axis=1)) for k in 'LR'}
        s.floor = min(np.percentile(s.J[k+'toe'][:, 2], 3) for k in 'LR'); s.dn = {k: B.down(s.J, s.fs, k)[0] for k in 'LR'}; s.base = s.measure(s.J)
    def measure(s, J):
        c = B.low(B.com(J), s.fs); a = np.gradient(np.gradient(c, 1/s.fs, axis=0), 1/s.fs, axis=0)
        zmp = (c - (c[:, 2:] - s.floor) * a / (G + a[:, 2:])) @ s.way
        lo = np.full(len(c), np.inf); hi = -lo
        for k in 'LR':
            for p in ('hee', 'toe', 'mt5'):
                x = J[k+p] @ s.way; use = s.dn[k]; lo = np.where(use, np.minimum(lo, x), lo); hi = np.where(use, np.maximum(hi, x), hi)
        out = np.maximum(0, np.maximum(lo - .02 - zmp, zmp - hi - .02)); ld = np.clip((G + a[:, 2]) / G, 0, None); u = s.on & np.isfinite(out) & (ld > .25); W = ld[u]; out = out[u] * 100
        ex = {k: (np.linalg.norm(J[k+'hip'] - J[k+'ank'], axis=1) - s.L[k]) * 100 for k in 'LR'}
        # yaw: how fast the whole body's spin about the upright changes = twist the feet must give (per kg, N m)
        return {'bal': (out * W).sum() / W.sum(), 'load': ld, 'zmp': zmp, 'spin': s.spin(J, c), 'worst': out.max(), 'ex': ex, 'c': c}
    def spin(s, J, c):
        """twist about the upright the floor must give, N m for a 90 kg man (point masses at the parts)"""
        P = [(.081, J['head']), (.25, J['neck']), (.247, J['pel'])] + [q for k in 'LR' for q in ((.028, (J[k+'sho'] + J[k+'elb']) / 2), (.022, (J[k+'elb'] + J[k+'wri']) / 2), (.1, (J[k+'hip'] + J[k+'kne']) / 2), (.0465, (J[k+'kne'] + J[k+'ank']) / 2), (.0145, J[k+'toe']))]
        # the trunk as a bar between the shoulders and one between the hips, so that its own turning counts
        P += [(.12, J['Lsho']), (.12, J['Rsho']), (-.24, (J['Lsho'] + J['Rsho']) / 2), (.08, J['Lhip']), (.08, J['Rhip']), (-.16, J['pel'])]
        L = 0
        for m, p in P: r = p - c; v = np.gradient(r, 1/s.fs, axis=0); L = L + m * (r[:, 0] * v[:, 1] - r[:, 1] * v[:, 0])
        return 90 * np.gradient(B.low(L, s.fs), 1/s.fs)
    def show(s, name, J):
        r = s.measure(J); sh = []
        for k in 'LR':
            u = s.dn[k] & s.mv; sh.append(max(0, (r['ex'][k][u].max() - max(0, s.base['ex'][k][u].max()))))
        return '%-38s short L %5.1f R %5.1f   bal %5.1f worst %5.1f   load least %4.2f most %4.2f g   twist most %4.0f Nm' % (name, sh[0], sh[1], r['bal'], r['worst'], r['load'][s.mv].min(), r['load'][s.mv].max(), np.abs(r['spin'][s.mv]).max())
    def shift(s, keys, d, w=None):
        J = dict(s.J); w = s.w if w is None else w
        for k in keys: J[k] = J[k] + w[:, None] * np.asarray(d)
        return J
FOOT = ['ank', 'hee', 'toe', 'mt5']
def tests(C):
    J = C.J; body = [k for k in J if k not in ('x', 'y') and k[1:] not in FOOT]; out = [C.show('as recorded', J)]
    # knees go half way with the hips; the thigh/shin mass effect of this is small
    def bodyshift(d):
        K = C.shift([k for k in body if k[1:] != 'kne'], d); K.update({k: C.shift(['Lkne', 'Rkne'], np.asarray(d) / 2)[k] for k in ('Lkne', 'Rkne')}); return K
    for cm in (3, -3, 10, -10, 25, -25): out.append(C.show('body %+d cm on, feet stay' % cm, bodyshift(C.way * cm / 100)))
    for cm in (3, 8, -3, -8, -15): out.append(C.show('hips %+d cm high' % cm, bodyshift([0, 0, cm / 100])))
    for cm in (3, -3, 10, -10, 25, -25): out.append(C.show('push foot %+d cm out' % cm, C.shift(['L'+f for f in FOOT], C.way * cm / 100)))
    for cm in (10, 25): out.append(C.show('push foot %+d cm outward side' % cm, C.shift(['L'+f for f in FOOT], C.side * cm / 100)))
    for d in (10, -10, 25, -25, 50, -50):
        K = dict(J); 
        for k in UP: K[k] = rotz(J[k], (J['neck'] + J['pel']) / 2, C.w * np.radians(d))
        out.append(C.show('shoulders %+d deg' % d, K))
    for d in (5, -5, 15, -15, 30, -30):
        K = dict(J)
        for k in UP: K[k] = rota(J[k], J['pel'], C.side, C.w * np.radians(d))
        out.append(C.show('lean %+d deg (+ = on along the way)' % d, K))
    return out
if __name__ == '__main__':
    for n in ('M2', 'M1'):
        C = Clip(n); print('==', n, 'leg', {k: round(v, 3) for k, v in C.L.items()})
        print('\n'.join(tests(C)))
        x = (C.J['pel'] - C.J['pel'][np.searchsorted(C.t, C.t0)]) @ C.way; cx = (C.base['c'] - C.base['c'][np.searchsorted(C.t, C.t0)]) @ C.way; v = np.gradient(cx, 1/C.fs)
        for t, l in ((C.t0, '0%'), (C.tl, 'land'), (C.t[np.argmax(np.where(C.mv, cx, -9))], 'furthest'), (C.t1, 'lift')):
            i = np.searchsorted(C.t, t); print('%-9s t %.2f pct %3.0f hips on %.2f m, body middle on %.2f m, speed %.2f, hips high %.2f' % (l, t, C.pct[i], x[i], cx[i], v[i], C.J['pel'][i, 2] - C.floor))
        k = n == 'M2' and 1.10 or 1.12; il = np.searchsorted(C.t, C.tl); print('landing to furthest: body middle %.2f m (own size %.2f)' % (cx[C.mv].max() - cx[il], (cx[C.mv].max() - cx[il]) / k))
