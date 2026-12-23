"""The two helpers of breakit.py"""
import numpy as np, rebuild as R
FOOT = R.FOOT
def bodyshift(C, d, w=None):
    body = [k for k in C.J if k not in ('x', 'y') and k[1:] not in FOOT]; w = C.w if w is None else w
    K = C.shift([k for k in body if k[1:] != 'kne'], d, w); q = C.shift(['Lkne', 'Rkne'], np.asarray(d) / 2, w); K.update({k: q[k] for k in ('Lkne', 'Rkne')}); return K
def ramp(C, a, b, c, d):
    f = lambda e, g: (lambda u: u * u * (3 - 2 * u))(np.clip((C.pct - e) / (g - e), 0, 1)); return f(a, b) * (1 - f(c, d))
