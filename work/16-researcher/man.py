"""man.py: one recorded 180 on the sandbox's 1.90 m man (a clip json made by work/13-researcher/man.js), taken apart into bones so that ONE part can be changed and the rest put back.
Units m, s; 120 pictures a second. 'way' = the level way he comes in on; ahead(+) is that way. See parts.py for the changes."""
import sys, os, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '13-researcher')); import measure as M
MAN = os.environ.get('MAN', '/tmp/d/man'); FPS = 120; G = 9.81
# marks, seconds in the clip: zero (the leg that will push starts to go out), land, halt (body's middle stops), low, lift (push foot leaves). push: the leg kicked out; other: the inside foot
CLIPS = {'M2': dict(f='Male2_C16_run_turn_around', push='L'), 'M1': dict(f='Male1_Run_C17_run_turn_around', push='L'), 'CMU': dict(f='143_42', push='R')}
UP = np.array([0, 1., 0]); nrm = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9); dot = lambda a, b: (a * b).sum(-1, keepdims=True)
def ry(v, a):  # turn about the vertical; + = to his left (x towards ... as atan2(x, z))
    a = np.asarray(a); c, s = np.cos(a), np.sin(a); return np.stack([v[..., 0] * c + v[..., 2] * s, v[..., 1], v[..., 2] * c - v[..., 0] * s], -1)
def rot(v, ax, a):  # Rodrigues, ax (n,3) unit, a (n,)
    a = np.asarray(a)[..., None]; return v * np.cos(a) + np.cross(ax, v) * np.sin(a) + ax * dot(ax, v) * (1 - np.cos(a))
def ease(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
class Man:
    def __init__(s, key):
        c = CLIPS[key]; s.key = key; d = s.d = M.load('%s/%s.json' % (MAN, c['f'])); J = s.J = {k: v.copy() for k, v in d['J'].items()}; s.n = len(J['pelvis']); s.push = c['push']; s.other = 'R' if s.push == 'L' else 'L'
        s.t = np.arange(s.n) / FPS; o, sp, v, cm = M.analyse(d); s.c0, s.v = cm, v; s.size = d['size']
        P = s.push; big = [r for r in o if r['s'] == P and abs(r['turn']) > 120 and not r['open']]; r = max(big, key=lambda r: r['dv'])
        a = int(r['t0'] * 120); w = v[max(0, a - 40)]; s.way = w / np.linalg.norm(w); along = v @ s.way
        prev = [q for q in d['steps'] if q['s'] == P and q['i1'] <= a + 2 and q['i0'] < a - 5]; z = prev[-1]['i1']
        halt = a + int(np.argmax(along[a:] < 0)); lo = z + int(np.argmin(J['pelvis'][z:int(r['t1'] * 120) + 5, 1])); s.m = dict(zero=z, land=a, halt=halt, low=lo, lift=int(r['t1'] * 120)); s.steps = d['steps']
        s.L = {}
        s.thigh = np.median(np.linalg.norm(J['kneeL'] - J['hipL'], axis=1)); s.shin = np.median(np.linalg.norm(J['ankleL'] - J['kneeL'], axis=1)); s.leg = s.thigh + s.shin
        s.w3 = np.array([s.way[0], 0, s.way[1]]); s.l3 = np.cross(UP, s.w3)
    def pc(s, i): z, l = s.m['zero'], s.m['lift']; return 100 * (i - z) / (l - z)
    def parts(s):
        J = s.J; B = dict(pel=J['pelvis'].copy(), hl=(J['hipL'] - J['hipR']) / 2, spine=J['spine'] - J['pelvis'], mid=J['mid'] - J['spine'], neck=J['neck'] - J['mid'], head=J['head'] - J['neck'], nose=J['nose'] - J['head'], sh=(J['shL'] - J['shR']) / 2, chest=(J['shL'] + J['shR']) / 2 - J['mid'])
        for S in 'LR':
            B['ua' + S] = J['elbow' + S] - J['sh' + S]; B['fa' + S] = J['wrist' + S] - J['elbow' + S]; B['hd' + S] = J['tip' + S] - J['wrist' + S]; B['toe' + S] = J['toe' + S].copy()
            for k in ('ankle', 'heel', 'tiptoe'): B[k + S] = J[k + S] - J['toe' + S]
            a = J['knee' + S] - J['hip' + S]; u = nrm(J['ankle' + S] - J['hip' + S]); p = a - u * dot(a, u); good = np.linalg.norm(p, axis=1) > .03; ix = np.arange(s.n); p = nrm(p); p = nrm(np.stack([np.interp(ix, ix[good], p[good, k]) for k in range(3)], 1)); B['pole' + S] = p
        return B
    def build(s, B):
        J = {}; J['pelvis'] = B['pel']; J['hipL'] = B['pel'] + B['hl']; J['hipR'] = B['pel'] - B['hl']; J['spine'] = B['pel'] + B['spine']; J['mid'] = J['spine'] + B['mid']; J['neck'] = J['mid'] + B['neck']; J['head'] = J['neck'] + B['head']; J['nose'] = J['head'] + B['nose']; c = J['chest'] = J['mid'] + B['chest']; J['shL'] = c + B['sh']; J['shR'] = c - B['sh']; short = {}
        for S in 'LR':
            J['elbow' + S] = J['sh' + S] + B['ua' + S]; J['wrist' + S] = J['elbow' + S] + B['fa' + S]; J['tip' + S] = J['wrist' + S] + B['hd' + S]; J['toe' + S] = B['toe' + S]
            for k in ('ankle', 'heel', 'tiptoe'): J[k + S] = B['toe' + S] + B[k + S]
            h = J['hip' + S]; d = J['ankle' + S] - h; l = np.linalg.norm(d, axis=1); most = s.leg * .9995; short[S] = np.maximum(0, l - most); L = np.minimum(l, most); u = nrm(d); J['ankle' + S] = h + u * L[:, None]
            for k in ('toe', 'heel', 'tiptoe'): J[k + S] = J[k + S] + (J['ankle' + S] - h - d)   # what a leg cannot reach, the foot gives (measured as 'short')
            cs = np.clip((s.thigh ** 2 + L ** 2 - s.shin ** 2) / (2 * s.thigh * L), -1, 1); p = B['pole' + S] - u * dot(B['pole' + S], u); J['knee' + S] = h + u * (s.thigh * cs)[:, None] + nrm(p) * (s.thigh * np.sqrt(1 - cs * cs))[:, None]
        return J, short
def com3(J): w = sum(M.WT.values()); return sum(J[k] * x for k, x in M.WT.items()) / w
def lowpass(x, f=8): from scipy.signal import butter, filtfilt; b, a = butter(2, f / 60); return filtfilt(b, a, x, axis=0)
def balance(s, J, down, across=False):
    """Where on the floor the push must come from for the body's middle to move as it does (a point body), against where the feet that are down are, along his way: cm outside heel..toe-tip of them, 0 inside"""
    c = lowpass(com3(J)); a = np.gradient(np.gradient(c, axis=0), axis=0) * FPS ** 2; w = s.l3 if across else s.w3; z = (c - (c[:, 1:2] / np.maximum(a[:, 1:2] + G, 3)) * a) @ w * 100; out = np.zeros(s.n)
    for i in range(s.n):
        x = [J[k + S][i] @ w * 100 for S in 'LR' if down[S][i] for k in ('heel', 'toe', 'tiptoe')]
        if x: out[i] = z[i] - max(x) if z[i] > max(x) else min(0, z[i] - min(x))
        else: out[i] = np.nan
    return out
def kneeang(J, S): a = nrm(J['knee' + S] - J['hip' + S]); b = nrm(J['ankle' + S] - J['knee' + S]); return np.degrees(np.arccos(np.clip((a * b).sum(1), -1, 1)))
def downs(s):
    D = {}; 
    for S in 'LR':
        D[S] = np.zeros(s.n, bool)
        for q in s.steps:
            if q['s'] == S: D[S][q['i0']:q['i1']] = True
        y = s.J['toe' + S][:, 1]; v = np.linalg.norm(np.gradient(lowpass(s.J['toe' + S]), axis=0)[:, [0, 2]], axis=1) * FPS; D[S] |= (y < .12) & (v < .6)   # a foot that turns on its toes, or that the clip draws a little high, still carries him
    return D
def verdict(s, J, short, down, ref=None):
    """numbers for one version, from 0% to 100% (0.05 s more each side)"""
    a, b = s.m['zero'] - 6, s.m['lift'] + 6; r = {}; sl = 0
    for S in 'LR':
        i = a
        while i < b:
            if down[S][i]:
                j = i
                while j < s.n and down[S][j]: j += 1
                q = J['toe' + S][i:j][:, [0, 2]] - s.J['toe' + S][i:j][:, [0, 2]]; m = q[min(len(q) - 1, int(.3 * len(q)))]; seg = slice(2, None); sl = max(sl, np.linalg.norm(q[seg] - m, axis=1).max() * 100 if len(q) > 3 else 0); i = j
            i += 1
    r['slide'] = sl; r['short'] = max(short[S][a:b].max() for S in 'LR') * 100
    R = ref or s.J; r['knee'] = max(np.abs(kneeang(J, S) - kneeang(R, S))[a:b].max() for S in 'LR'); ks = lambda J: max(np.abs(np.gradient(lowpass(kneeang(J, S), 20)))[a:b].max() for S in 'LR') * FPS; r['kspeed'] = ks(J)
    q = balance(s, J, down); l, m = s.m['land'] + 4, s.m['lift'] - 2; r['bal'] = np.nanmean(np.abs(q[l:m])); r['balmax'] = np.nanmax(np.abs(q[l:m])); r['side'] = np.nanmean(np.maximum(0, np.abs(balance(s, J, down, True)[l:m]) - 5))
    c = lambda k: J[k] - com3(J); f = [(np.linalg.norm(np.gradient(c(k), axis=0), axis=1)[a:b].max() * FPS, k) for k in ('wristL', 'wristR', 'kneeL', 'kneeR', 'toeL', 'toeR', 'head')]; r['fast'], r['at'] = max(f)
    r['under'] = -min(0, min(J[k + S][a:b, 1].min() for k in ('heel', 'toe') for S in 'LR')) * 100
    tr = J['neck'] - J['pelvis']; hd = []
    for S in 'LR':
        for k in ('wrist', 'elbow'): p = J[k + S] - J['pelvis']; u = np.clip((p * tr).sum(1) / (tr * tr).sum(1), 0, 1); hd.append(np.linalg.norm(p - tr * u[:, None], axis=1)[a:b].min() * 100)
    r['armbody'] = min(hd); return r
if __name__ == '__main__':
    for k in CLIPS:
        s = Man(k); J, sh = s.build(s.parts()); d = downs(s); print(k, 'size %.2f' % s.size, {n: '%.2f s %.0f%%' % (i / 120, s.pc(i)) for n, i in s.m.items()}, 'leg %.3f' % s.leg, 'rebuild error mm %.1f' % (max(np.linalg.norm(J[q] - s.J[q], axis=1)[s.m['zero']:s.m['lift']].max() for q in s.J if q != 'chest') * 1000)); r = verdict(s, J, sh, d); print('  ', {a: (round(float(b), 1) if not isinstance(b, str) else b) for a, b in r.items()})
        for S in 'LR':
            x = np.flatnonzero(np.diff(d[S].astype(int))); print('   down', S, [('%.2f' % ((i + 1) / 120), '%.0f%%' % s.pc(i + 1)) for i in x if -40 < s.pc(i) < 170])
