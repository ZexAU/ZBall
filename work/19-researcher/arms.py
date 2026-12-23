# arms.py: the two palms of a recording in the man's own metres, floor at 0, 120 pictures a second, whichever source it comes from. load(path of a JSON from 07's load.js)
import json, numpy as np
def up2(X): Y = np.repeat(X, 2, axis=0)[:-1].astype(float); Y[1::2] = (X[:-1] + X[1:]) / 2; return Y
def smooth(X, w):
    if w < 1: return X
    k = np.hanning(2 * w + 3)[1:-1]; k /= k.sum(); P = np.pad(X, [(w, w)] + [(0, 0)] * (X.ndim - 1), mode='edge'); return np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), 0, P)
def load(p):
    d = json.load(open(p)); s = d['scale']; r = d['raw']; F = d['frames']; n = len(r); st = 2 if d['src60'] else 1
    raw = {k: np.array([(np.array(q[k][0]) + np.array(q[k][1])) / 2 for q in r]) for k in 'LR'}; pel = np.array([q['pel'] for q in r]); bp = d['ball'] is not None
    # the floor. BallPlay-M: the file's own (its ball rests 0.10 to 0.11 m up, its ankles 0.12). CMU: loader's floor is where our ankle stands on it, his joint is taken to be as high as ours, over the scale
    fp = np.array([f['pelvis'] for f in F])[::st][:n] / s; off = np.median(pel[:len(fp)] - fp, axis=0)
    if bp: off[1] = 0.0
    ball = None; c = None
    if bp:
        b = np.array(d['ball'])[::2][:n] / s; o3 = np.median(pel[:len(fp)] - fp, axis=0); ball = b + o3 - off; ball[:, 1] += 0.12 - max(0.09, min(0.12, ball[:, 1].min())) if ball[:, 1].min() < 0.2 else 0; c = np.array(d['contact'])[::2][:n]
    H = {k: raw[k] - off for k in 'LR'}; pel = pel - off
    lat = np.array([np.array(f['hipL']) - np.array(f['hipR']) for f in F])[::st][:n]; yaw = np.unwrap(np.arctan2(-lat[:, 2], lat[:, 0]))
    if st == 2:
        H = {k: up2(H[k]) for k in H}; pel = up2(pel); yaw = up2(yaw)
        if bp: ball = up2(ball); c = np.repeat(c, 2)[:-1]
    n = min(len(pel), len(yaw)); return dict(id=d['id'], fps=120, n=n, H={k: H[k][:n] for k in H}, pel=pel[:n], yaw=yaw[:n], ball=None if ball is None else ball[:n], c=None if c is None else c[:n], scale=s, frames=F, steps=d['steps'])
