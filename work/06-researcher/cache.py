"""cache.py DIR OUT: every BVH under DIR -> OUT/<id>.npz with world places (metres, CMU inches x 0.056444, y up) of the main joints, picture 0 (T pose) dropped."""
import sys, os, glob, numpy as np
from multiprocessing import Pool
KEEP = ['Hips','Spine1','Neck','Head','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','LeftToeBase_end','RightUpLeg','RightLeg','RightFoot','RightToeBase','RightToeBase_end','LeftArm','LeftForeArm','LeftHand','RightArm','RightForeArm','RightHand']
U = 0.056444
def rot(ax, d):
    a = np.radians(d); c, s = np.cos(a), np.sin(a); z, o = np.zeros_like(a), np.ones_like(a)
    m = {'X':[o,z,z,z,c,-s,z,s,c],'Y':[c,z,s,z,o,z,-s,z,c],'Z':[c,-s,z,s,c,z,z,z,o]}[ax]
    return np.stack(m, -1).reshape(-1, 3, 3)
def read(path):
    txt = open(path).read(); h, m = txt.split('MOTION', 1); tok = h.split(); i = 1; J = []; stack = []
    while i < len(tok):
        t = tok[i]
        if t in ('ROOT', 'JOINT'): J.append([tok[i+1], stack[-1] if stack else -1, None, []]); cur = len(J)-1; i += 2
        elif t == 'End': J.append([J[stack[-1]][0] + '_end', stack[-1], None, []]); cur = len(J)-1; i += 2
        elif t == '{': stack.append(cur); i += 1
        elif t == '}': stack.pop(); i += 1
        elif t == 'OFFSET': J[stack[-1]][2] = np.array([float(x) for x in tok[i+1:i+4]]); i += 4
        elif t == 'CHANNELS': n = int(tok[i+1]); J[stack[-1]][3] = tok[i+2:i+2+n]; i += 2+n
        else: i += 1
    k = m.index('Frame Time:'); rest = m[k+11:].split(None, 1); dt = float(rest[0]); nch = sum(len(j[3]) for j in J)
    d = np.array(rest[1].split(), dtype=float); d = d[:len(d)//nch*nch].reshape(-1, nch); return J, dt, d
def fk(J, d):
    P, R, c = [], [], 0
    for name, par, off, ch in J:
        loc = None; tr = np.zeros((len(d), 3))
        for x in ch:
            v = d[:, c]; c += 1
            if x.endswith('position'): tr[:, 'XYZ'.index(x[0])] = v
            else: r = rot(x[0], v); loc = r if loc is None else loc @ r
        if par < 0: P.append(tr); R.append(loc)
        else: P.append(P[par] + np.einsum('nij,nj->ni', R[par], off + tr)); R.append(R[par] @ loc if loc is not None else R[par])
    return {j[0]: p for j, p in zip(J, P)}
def one(a):
    p, out = a; i = os.path.basename(p)[:-4]
    try:
        J, dt, d = read(p); Q = fk(J, d[1:]); np.savez(os.path.join(out, i), dt=dt, **{k: (Q[k]*U).astype('f4') for k in KEEP}); return None
    except Exception as e: return i + ' ' + repr(e)
if __name__ == '__main__':
    fs = sorted(glob.glob(sys.argv[1] + '/**/*.bvh', recursive=True), key=os.path.getsize, reverse=True); os.makedirs(sys.argv[2], exist_ok=True)
    with Pool(4) as pool: bad = [r for r in pool.imap_unordered(one, [(f, sys.argv[2]) for f in fs]) if r]
    print(len(fs), 'files,', len(bad), 'unreadable', bad[:20])
