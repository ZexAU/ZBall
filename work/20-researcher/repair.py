#!/usr/bin/env python3
"""repair.py PREFIX OUTDIR files... : topic 13's batch.py with one repair before it. When one of the four waist markers is lost, it is put back where the other three have it: the waist is one stiff piece,
so its shape is taken from the pictures with all four (nearest in time, up to 0.4 s either side) and laid on the three that are there. Everything else is as in to_bvh.py."""
import sys, os, runpy, numpy as np; T = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '13-researcher'); sys.path.insert(0, T); import to_bvh
old = to_bvh.load; W = ('LFWT', 'RFWT', 'LBWT', 'RBWT')
def lay(a, b):  # the turn and shift that brings points a onto b
    ca, cb = a.mean(0), b.mean(0); u, s, vt = np.linalg.svd((a - ca).T @ (b - cb)); d = np.sign(np.linalg.det(vt.T @ u.T)); R = vt.T @ np.diag([1, 1, d]) @ u.T; return R, cb - R @ ca
def load(f):
    M, rate = old(f)
    if all(m in M for m in W):
        A = np.stack([M[m] for m in W], 1); ok = np.isfinite(A).all(2); good = np.flatnonzero(ok.all(1)); n = 0
        if len(good) > 20:
            B = A.copy()
            for i in np.flatnonzero(ok.sum(1) == 3):
                k = int(np.flatnonzero(~ok[i])[0]); near = good[np.argsort(np.abs(good - i))[:24]]; keep = [j for j in range(4) if j != k]; q = []
                for g in near[::4]: R, t = lay(A[g][keep], A[i][keep]); q.append(R @ A[g][k] + t)
                B[i, k] = np.mean(q, 0); n += 1
            for j, m in enumerate(W): M[m] = B[:, j]
        if n: print(os.path.basename(f), 'waist markers put back:', n, file=sys.stderr)
    return M, rate
to_bvh.load = load
if __name__ == '__main__':
    import batch; sys.argv[0] = os.path.join(T, 'batch.py'); runpy.run_path(sys.argv[0], run_name='__main__')
