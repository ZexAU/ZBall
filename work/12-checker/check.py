# check.py: python3 check.py <out folder of sim.js>. The checker's own measures of questions 1 to 3, from the joints alone.
import json, sys, numpy as np
D = sys.argv[1]; ix = json.load(open(D + '/index.json')); K = ix['keys']; nk = len(K); I = {k: i for i, k in enumerate(K)}; FPS = 120
A = np.fromfile(D + '/ours.f32', np.float32).reshape(-1, nk * 3 + 2); O = A[:, :-2].reshape(-1, nk, 3).astype(float); S = A[:, -2:]
R = np.fromfile(D + '/real.f32', np.float32).reshape(-1, nk, 3).astype(float)
swap = [I[k[:-1] + {'L': 'R', 'R': 'L'}[k[-1]]] if k[-1] in 'LR' else I[k] for k in K]
def hipyaw(J): d = J[:, I['hipL']] - J[:, I['hipR']]; return np.arctan2(-d[:, 2], d[:, 0])
def norm(J):
    y = hipyaw(J); c, s = np.cos(y)[:, None], np.sin(y)[:, None]; q = J.copy(); q[..., 0] -= J[:, :1, 0]; q[..., 2] -= J[:, :1, 2]
    return np.stack([q[..., 0] * c - q[..., 2] * s, q[..., 1], q[..., 0] * s + q[..., 2] * c], -1).astype(np.float32), np.unwrap(y)
wrap = lambda a: np.arctan2(np.sin(a), np.cos(a)); pct = lambda a: '%.0f%%' % (100 * np.mean(a)); q = lambda a, p: np.quantile(a, p)
# the recordings, both ways round
M = R[:, swap].copy(); M[..., 0] *= -1; refs = []; clip = []; ry = []
for m, X in enumerate((R, M)):
    for c, r in enumerate(ix['real']): n, y = norm(X[r['at']:r['at'] + r['n']]); refs.append(n); ry.append(y); clip += [c + m * 100] * r['n']
refs = np.concatenate(refs); ry = np.concatenate(ry); clip = np.array(clip); F = refs.reshape(len(refs), -1); FF = (F ** 2).sum(1)
def nearest(N):
    X = N.reshape(len(N), -1); out = np.empty(len(X), int)
    for i in range(0, len(X), 2000): x = X[i:i + 2000]; out[i:i + 2000] = (FF - 2 * x @ F.T).argmin(1)
    return out, np.linalg.norm(N - refs[out], axis=-1)
def fit(N, a):   # the turn about the upright that lays the recorded picture best on ours
    X, Y = refs[a].astype(float), N.astype(float); X = X - X.mean(1, keepdims=True); Y = Y - Y.mean(1, keepdims=True)
    return np.arctan2((X[..., 2] * Y[..., 0] - X[..., 0] * Y[..., 2]).sum(1), (X[..., 0] * Y[..., 0] + X[..., 2] * Y[..., 2]).sum(1))
TOP = [i for i, k in enumerate(K) if not any(w in k for w in ('knee', 'ankle', 'heel', 'toe'))]
def smooth(x, w=13): k = np.ones(w) / w; return np.stack([np.convolve(np.pad(x[:, j], w // 2, mode='edge'), k, 'valid') for j in range(x.shape[1])], 1)
def vel(J): return np.gradient(smooth(J[:, 0][:, [0, 2]]), axis=0) * FPS
def plants(J):
    ev = []
    for s in 'LR':
        t, h = J[:, I['toe' + s]], J[:, I['heel' + s]]; sp = np.linalg.norm(np.gradient(t[:, [0, 2]], axis=0), axis=1) * FPS; low = (np.minimum(t[:, 1], h[:, 1]) < .06) & (sp < .7); i = 0
        while i < len(low):
            if low[i]:
                j = i
                while j < len(low) and low[j]: j += 1
                if j - i >= 6: ev.append((i, s, J[(i + j) // 2, I['ankle' + s]][[0, 2]]))
                i = j
            i += 1
    return sorted(ev, key=lambda e: e[0])
def steps(J):
    e = plants(J); L, T = [], []
    for a, b in zip(e, e[1:]):
        if a[0] > 0 and a[1] != b[1] and 9 < (b[0] - a[0]) < 90: L.append(np.linalg.norm(b[2] - a[2]) * 100); T.append((b[0] - a[0]) / FPS)
    return np.array(L), np.array(T)
def body(J): return J[:, 0, 1] * 100, np.linalg.norm((J[:, I['ankleL']] - J[:, I['ankleR']])[:, [0, 2]], axis=1) * 100
def begin(c): jog = c['list'][1][1] == 0 and c['group'] != 'start'; return round(sum(round(x[0] * FPS) for x in c['list'][:2 if jog else 1]))

print('== 1. what the picture is made of (every 4th picture from the stick change on; nearest recorded picture of all whole clips, both ways round)')
print('%-11s %8s %8s %8s %8s %9s %10s %10s %10s' % ('group', 'under1cm', 'under2cm', 'under5cm', 'mid cm', 'speed>5%', 'speed>25%', 'turned>20', 'mid turn'), ' trunk and arms alone under 2 cm;  pictures the speed and turn come from (both ends within 1 cm of the same clip)')
G = {}
for c in ix['cases']:
    J = O[c['at'] + begin(c):c['at'] + c['n']]; N, y = norm(J); a, d = nearest(N[::4]); m = d.mean(1); up = d[:, TOP].mean(1); y4 = y[::4] + fit(N[::4], a); h = 3   # 3 looks = 12 pictures
    di = a[h:] - a[:-h]; ok = (clip[a[h:]] == clip[a[:-h]]) & (m[h:] < 2) & (m[:-h] < .01) & (m[h:] < .01) & (di > 6) & (di < 20)
    ratio = di / 12; turn = np.degrees(np.abs((y4[h:] - y4[:-h]) - (ry[a[h:]] - ry[a[:-h]]))) / .1
    G.setdefault(c['group'], []).append((m * 100, ratio[ok], turn[ok], a, up * 100))
def row(n, v):
    m = np.concatenate([x[0] for x in v]); r = np.concatenate([x[1] for x in v]); t = np.concatenate([x[2] for x in v]); print('%-11s %8s %8s %8s %8.1f %9s %10s %10s %10.0f   %s   %d' % (n, pct(m < 1), pct(m < 2), pct(m < 5), np.median(m), pct(abs(r - 1) > .05), pct(abs(r - 1) > .25), pct(t > 20), np.median(t), pct(np.concatenate([x[4] for x in v]) < 2), len(r)))
for g, v in G.items(): row(g, v)
row('all', [x for v in G.values() for x in v])
pl = np.array([ix['real'][k % 100]['id'].startswith('102') for k in clip]); print('player\'s own clips:', {g: pct(pl[np.concatenate([x[3] for x in v])]) for g, v in G.items()})

print('\n== 2. hips, feet, steps (cm, s): hips mid, low; feet mid, most; step mid, long(9 in 10); step time mid; number of steps')
def line(n, Js): h = np.concatenate([body(J)[0] for J in Js]); f = np.concatenate([body(J)[1] for J in Js]); st = [steps(J) for J in Js]; L = np.concatenate([s[0] for s in st]); T = np.concatenate([s[1] for s in st]); print('%-20s %6.1f %6.1f  %6.1f %6.1f  %6.1f %6.1f  %5.2f  %d' % (n, np.median(h), np.median([body(J)[0].min() for J in Js]), np.median(f), np.median([body(J)[1].max() for J in Js]), np.median(L) if len(L) else 0, q(L, .9) if len(L) else 0, np.median(T) if len(T) else 0, len(L)))
real = {r['id']: R[r['at']:r['at'] + r['n']] for r in ix['real']}
for k in ['102_13', '102_14', '102_16', '102_17', '102_28', '102_30', '102_32', '16_45', '09_01']: line('real ' + k, [real[k]])
names = sorted({c['name'] for c in ix['cases'] if c['group'] != 'gap'})
def cut(c): e = c['n'] - (360 if c['group'].startswith('side') else 0); return O[c['at'] + begin(c):c['at'] + e]
for n in names: line('ours ' + n, [cut(c) for c in ix['cases'] if c['name'] == n])

print('\n== 3a. while the stick goes side to side: over = widest sideways spread of the hips, along = how far off the other way, steps a second, share of time he goes the stick\'s way (over 0.3 m/s)')
for n in [n for n in names if n.startswith('side')]:
    ov, al, ps, sh, pk = [], [], [], [], []
    for c in [c for c in ix['cases'] if c['name'] == n]:
        J = cut(c); st = S[c['at'] + begin(c):][:len(J)]; y = c['yaw']; ahead = np.array([np.sin(y), np.cos(y)]); side = np.array([np.cos(y), -np.sin(y)]); p = J[:, 0][:, [0, 2]]; v = vel(J); ov.append(np.ptp(p @ side)); al.append(abs((p[-1] - p[0]) @ ahead)); ps.append(len(plants(J)) / (len(J) / FPS)); sg = np.sign(st @ side); vs = (v @ side) * sg; sh.append(np.mean(vs > .3)); pk.append(q(abs(v @ side), .9))
    print('%-15s over %.1f (%.1f to %.1f)  along %.1f (%.1f to %.1f)  steps/s %.1f  sideways speed 9 in 10 under %.1f  his way = the stick\'s %s' % (n, np.median(ov), min(ov), max(ov), np.median(al), min(al), max(al), np.median(ps), np.median(pk), pct(sh)))
print('\n== 3b. seconds from the last stick change until he goes the stick\'s way at 1.5 / 3.5 / 4 m/s for good: least / middle / most (never = not within the case)')
def reach(c):
    k = begin(c) if not c['group'].startswith('side') else c['n'] - 360
    if c['group'] == 'gap': k = c['n'] - round(2.2 * FPS)
    J = O[c['at']:c['at'] + c['n']]; a = c['yaw'] + np.radians(c['list'][-1][1]); v = vel(J)[k:] @ np.array([np.sin(a), np.cos(a)]); r = []
    for lim in (1.5, 3.5, 4):
        bad = np.where(v[:-6] < lim)[0]; r.append(np.inf if len(bad) and bad[-1] >= len(v) - 13 else (bad[-1] + 1) / FPS if len(bad) else 0)
    return r
for n in sorted({c['name'] for c in ix['cases'] if c['list'][-1][1] is not None}):
    r = np.array([reach(c) for c in ix['cases'] if c['name'] == n]); print('%-15s' % n, '   '.join('%.2f / %.2f / %.2f%s' % (r[:, j].min(), np.quantile(r[:, j], .5, method='nearest'), r[:, j].max(), ' (never %d of %d)' % (np.isinf(r[:, j]).sum(), len(r)) if np.isinf(r[:, j]).any() else '') for j in range(3)))
rs = {g: np.array([reach(c) for c in ix['cases'] if c['group'] == g]) for g in ('side-stand', 'side-jog')}
for g, r in rs.items(): print(g, 'all, 1.5 m/s: middle %.2f, 9 in 10 under %.2f, most %.2f' % (np.median(r[:, 0]), q(r[:, 0], .9), r[:, 0].max()))
