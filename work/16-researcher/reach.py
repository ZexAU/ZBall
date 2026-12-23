"""reach.py: how much room the legs have through the 180: leg length less the distance hip to ankle (cm), foot by foot, and how far the hips may go up, on or back before a planted leg is too short"""
from man import *
for k in CLIPS:
    s = Man(k); J = s.J; d = downs(s); print(k, 'push', s.push)
    for p in (0, 20, 40, 53, 67, 78, 90, 100):
        i = int(round(s.m['zero'] + p / 100 * (s.m['lift'] - s.m['zero']))); o = []
        for S in (s.push, s.other):
            v = J['ankle' + S][i] - J['hip' + S][i]; room = (s.leg - np.linalg.norm(v)) * 100
            def most(u): 
                x = np.arange(0, .6, .002); L = np.linalg.norm(v[None] - x[:, None] * u, axis=1); q = np.flatnonzero(L > s.leg); return x[q[0]] * 100 if len(q) else 60
            o.append('%s %s room %4.1f up %4.1f on %4.1f back %4.1f' % (S, 'down' if d[S][i] else 'air ', room, most(UP), most(s.w3), most(-s.w3)))
        print('  %3d%%  pelvis %5.1f  ' % (p, J['pelvis'][i, 1] * 100), ' | '.join(o))
