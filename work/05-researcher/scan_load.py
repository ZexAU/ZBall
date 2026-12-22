"""scan_load.py CMU_DIR OUT_DIR : every CMU BVH (cgspeed conversion) to joint places in metres, one .npz a clip.
Own forward kinematics (numpy), not tools/mocap/bvh.js, so the two can be held against each other. Picture 0 (the converter's T pose) is dropped."""
import sys, glob, os, numpy as np
from multiprocessing import Pool
U = 0.056444
KEEP = ['Hips','Spine1','Neck1','Head','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftFoot','RightFoot','LeftToeBase','RightToeBase','LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand']
def load(path):
    s = open(path).read(); h, m = s.split('MOTION', 1)
    J, st, cur = [], [], None; end = False
    for ln in h.splitlines():
        t = ln.split()
        if not t: continue
        if t[0] in ('ROOT', 'JOINT'): J.append(dict(n=t[1], p=st[-1] if st else -1, o=None, c=[])); cur = len(J) - 1
        elif t[0] == 'End': end = True
        elif t[0] == '{': st.append(-2 if end else cur)
        elif t[0] == '}':
            st.pop(); end = False
        elif t[0] == 'OFFSET' and not end: J[cur]['o'] = np.array(t[1:4], float)
        elif t[0] == 'CHANNELS': J[cur]['c'] = t[2:]
    L = m.strip().split('\n', 2); n = int(L[0].split()[1]); dt = float(L[1].split()[2])
    D = np.array(L[2].split(), dtype=np.float32).reshape(n, -1)[1:].astype(float)
    return J, dt, D
def fk(J, D):
    n = len(D); P, R, c = {}, {}, 0
    for i, j in enumerate(J):
        tr = np.zeros((n, 3)); L = np.tile(np.eye(3), (n, 1, 1))
        for ch in j['c']:
            v = D[:, c]; c += 1; a = 'XYZ'.index(ch[0])
            if ch.endswith('position'): tr[:, a] = v
            else:
                r = np.radians(v); M = np.tile(np.eye(3), (n, 1, 1)); b, d = (a + 1) % 3, (a + 2) % 3
                M[:, b, b] = np.cos(r); M[:, d, d] = np.cos(r); M[:, b, d] = -np.sin(r); M[:, d, b] = np.sin(r); L = L @ M
        if j['p'] < 0: P[i] = tr; R[i] = L
        else: P[i] = P[j['p']] + np.einsum('nij,nj->ni', R[j['p']], tr + j['o']); R[i] = R[j['p']] @ L
    return {j['n']: P[i] for i, j in enumerate(J)}
def one(a):
    p, out = a
    try:
        J, dt, D = load(p); P = fk(J, D); o = {j['n']: j['o'] for j in J}
        leg = np.mean([np.linalg.norm(o[s + 'Leg']) + np.linalg.norm(o[s + 'Foot']) for s in ('Left', 'Right')]) * U
        np.savez(os.path.join(out, os.path.basename(p)[:-4]), dt=dt, leg=leg, P=np.stack([P[k] * U for k in KEEP], 1).astype(np.float32)); return None
    except Exception as e: return os.path.basename(p) + ': ' + repr(e)[:100]
if __name__ == '__main__':
    fs = sorted(glob.glob(sys.argv[1] + '/**/*.bvh', recursive=True), key=os.path.getsize, reverse=True); os.makedirs(sys.argv[2], exist_ok=True)
    with Pool(2) as p: bad = [r for r in p.imap_unordered(one, [(f, sys.argv[2]) for f in fs], 4) if r]
    print(len(fs), 'files,', len(bad), 'failed'); print('\n'.join(bad))
