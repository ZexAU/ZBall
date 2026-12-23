# truth.py JDIR : what the ball and the palm do in the BallPlay-M dribbles (his own metres). One line a touch: when, which hand, how high and how fast palm and ball are as they meet and part.
import sys, json, glob, numpy as np
def load(p):
    """palms and ball in the man's own metres, floor at 0, at the file's own pictures a second"""
    d = json.load(open(p)); s = d['scale']; st = 2 if d['src60'] else 1; fps = 60 if d['src60'] else 120; F = d['frames'][::st]; n = len(d['raw']); n = min(n, len(F)); r = d['raw'][:n]
    pel = np.array([F[i]['pelvis'] for i in range(n)]) / s; off = np.median(np.array([q['pel'] for q in r]) - pel, axis=0)
    H = {k: np.array([(np.array(q[k][0]) + np.array(q[k][1])) / 2 for q in r]) - off for k in 'LR'}
    lat = np.array([np.array(F[i]['hipL']) - np.array(F[i]['hipR']) for i in range(n)]); yaw = np.unwrap(np.arctan2(-lat[:, 2], lat[:, 0]))
    B = np.array(d['ball'])[::2][:n] / s if d['ball'] else None; c = np.array(d['contact'])[::2][:n] if d['contact'] else None
    return dict(id=d['id'], fps=fps, n=n, H=H, pel=pel, yaw=yaw, ball=B, c=c, steps=d['steps'], scale=s)
def touches(c):
    out = []; i = 0
    while i < len(c):
        if c[i]:
            j = i
            while j + 1 < len(c) and c[j + 1]: j += 1
            out.append((i, j)); i = j + 1
        else: i += 1
    return out
def hand(D, a, b): m = {k: np.linalg.norm(D['H'][k][a:b + 1] - D['ball'][a:b + 1], axis=1).mean() for k in 'LR'}; return min(m, key=m.get), m
if __name__ == '__main__':
    for p in sorted(glob.glob(sys.argv[1] + '/0*pickle_*.json')):
        if not any(k in p for k in ['run', 'turn', 'lleg', 'back_7', 'dribble2', 'layup', '018']): continue
        D = load(p); f = D['fps']; v = lambda X, i: (X[min(D['n'] - 1, i + 1)] - X[max(0, i - 1)]) * f / (min(D['n'] - 1, i + 1) - max(0, i - 1)); print(D['id'], '%.2fs' % (D['n'] / f), 'touch%', int(100 * D['c'].mean()), 'low %.2f' % D['ball'][:, 1].min())
        for a, b in touches(D['c']):
            h, m = hand(D, a, b); P = D['H'][h]; B = D['ball']; print('   %.2f-%.2f %s off %.2f/%.2f | meet ball y %.2f v %.1f palm y %.2f v %.1f | part ball y %.2f v %.1f palm y %.2f v %.1f' % (a / f, b / f, h, m['L'], m['R'], B[a][1], v(B, a)[1], P[a][1], v(P, a)[1], B[b][1], v(B, b)[1], P[b][1], v(P, b)[1]))
