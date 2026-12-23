# hidden.py BPDIR INFERDIR: the hidden-ball test with my own reading of the BallPlay-M files (github.com/wyhuai/SkillMimic), my own truth and my own count. infer.py itself is the researcher's.
import sys, glob, os, zipfile, types, numpy as np
sys.path.insert(0, sys.argv[2]); sys.modules['arms'] = types.SimpleNamespace(load=None, smooth=None)
def smooth(X, w):
    k = np.hanning(2 * w + 3)[1:-1]; k /= k.sum(); return np.convolve(np.pad(X, w, mode='edge'), k, 'valid')
sys.modules['arms'].smooth = smooth; import infer
up = lambda X: np.stack([np.interp(np.arange(2 * len(X) - 1) / 2, np.arange(len(X)), X[:, i]) for i in range(X.shape[1])], 1)
def read(p):
    z = zipfile.ZipFile(p); a = np.frombuffer(z.read([n for n in z.namelist() if n.endswith('data/0')][0]), '<f4').reshape(-1, 337); body = a[:, 165:324].reshape(-1, 53, 3); ball = a[:, 324:327]
    y = lambda q: np.stack([q[:, 1], q[:, 2], q[:, 0]], 1).astype(float)   # up is the file's z; a turn, not a mirror
    palm = {h: y((body[:, w] + body[:, w + 4]) / 2) for h, w in (('L', 17), ('R', 36))}; lat = y(body[:, 1]) - y(body[:, 5]); yaw = np.unwrap(np.arctan2(-lat[:, 2], lat[:, 0])); B = up(y(ball))
    return dict(id=os.path.basename(p)[:-3], n=len(B), H={h: up(palm[h]) for h in 'LR'}, pel=up(y(body[:, 0])), yaw=up(yaw[:, None])[:, 0], ball=B)
def truth(D):   # a floor strike: the ball is low and turns from down to up. Out of the hand: the last picture before it with the ball no longer falling faster than free fall alone would make it (its push is over), hand = the palm nearer then
    y = D['ball'][:, 1]; v = np.gradient(y) * 120; out = []
    for i in range(3, D['n'] - 3):
        if y[i] == y[i-3:i+4].min() and y[i] < .22 and v[max(0, i-6)] < -1.5 and v[min(D['n']-1, i+6)] > 1:
            if out and i - out[-1][0] < 24: continue
            j = i
            while j > 0 and min(np.linalg.norm(D['H'][h][j] - D['ball'][j]) for h in 'LR') > .3: j -= 1
            k = i
            while k < D['n'] - 1 and min(np.linalg.norm(D['H'][h][k] - D['ball'][k]) for h in 'LR') > .22: k += 1
            near = lambda q: min('LR', key=lambda h: np.linalg.norm(D['H'][h][q] - D['ball'][q])); out.append((i, near(j), near(k) if k < D['n'] - 1 else None))
    return out
USED = ['009_006', '011_018', '012_018', '013_018', '031_015', '034_015', '034_023', '040_018', '041_018', '043_018', '044_006', '045_017']
tot = {}
for p in sorted(glob.glob(sys.argv[1] + '/*.pt')):
    D = read(p); g = 'set on' if D['id'][:7] in USED else 'other'; T = truth(D); q, sc = infer.solve(D); un = set(); r = tot.setdefault(g, dict(clips=0, true=0, found=0, hand=0, to=0, toN=0, extra=0, err=[], clean=0, none=0)); r['clips'] += 1; miss = []
    for f, a, b in T:
        c = [(abs(s['f']['floor'] - f) / 120, i) for i, s in enumerate(q) if i not in un]; d, i = min(c) if c else (9, 0); r['true'] += 1
        if d > .2: miss.append(round(f / 120, 2)); continue
        un.add(i); r['found'] += 1; r['err'].append(d); r['hand'] += q[i]['h'] == a
        if b and i + 1 < len(q): r['toN'] += 1; r['to'] += q[i + 1]['h'] == b
    ex = [round(s['k'] / 120, 2) for i, s in enumerate(q) if i not in un]; r['extra'] += len(ex)
    if not T: r['none'] += 1; r['clean'] += not ex
    print(g.ljust(7), D['id'].ljust(40), 'low %.2f' % D['ball'][:, 1].min(), 'true', [(round(f / 120, 2), a + '>' + str(b)) for f, a, b in T], 'missed', miss, 'not there', ex)
for g, r in tot.items(): print(g, {k: v for k, v in r.items() if k != 'err'}, 'floor off s 50/90/most', *(np.percentile(r['err'], [50, 90, 100]).round(3) if r['err'] else []))
