"""How fast a change is eased in decides whether it is possible: push on the floor and twist for shoulders and hips."""
import numpy as np, rebuild as R
from breakit_f import ramp, bodyshift
for n in ('M2', 'M1'):
    C = R.Clip(n); J = C.J; print('==', n, C.show('as recorded', J)); T = C.t1 - C.t0
    for d in (10, 25, -25, 50):
        for a in (12, 40, 70):
            w = ramp(C, 0, a, 100, 100 + max(25, a)); K = dict(J)
            for k in R.UP: K[k] = R.rotz(J[k], (J['neck'] + J['pel']) / 2, w * np.radians(d))
            print(C.show('shoulders %+d deg eased in %.2f s' % (d, a / 100 * T), K))
