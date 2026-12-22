"""starts.py [WAY] FILE...: when he last stood (under 0.3 m/s), when the fitted speed (0.4 s, whole windows; at the ends straight line on what is left, marked ~) passes 2, 3, 4, 5, and the moments each foot is farthest ahead"""
import sys, os
from check_lib import *
for f in sys.argv[1:]:
    nm = os.path.basename(f); cmu = bool(re.match(r'\d+_\d+', nm)); b = bvh(f); u = .056444 if cmu else .01; s = int(cmu); P = {k: v[s:]*OUR_LEG/b['leg'] for k, v in b['P'].items()}; dt = b['dt']; h = ((P['LeftUpLeg']+P['RightUpLeg'])/2)[:, [0, 2]]
    v = slope_speed(h, dt); g = np.nan_to_num(v); top = np.nanargmax(v); st = np.where(g[:top] < .3)[0]; st = [i for i in st if v[i] == v[i]]; i0 = st[-1] if st else 0
    out = []
    for l in (2, 3, 4, 5): q = np.where(g[i0:] >= l)[0]; out.append(f'{(i0+q[0]+s)*dt:.2f}' if len(q) else 'no')
    steps = sorted([(t+s*dt, S[0]) for S in ('Left', 'Right') for t in strides(P[S+'Foot'][:, [0, 2]], h, dt)[0] if t > i0*dt-.2])
    print(f"{nm:34s} still until {(i0+s)*dt if st else -1:.2f}  2/3/4/5 at {' '.join(out)}  top {np.nanmax(v):.2f}  last full {v[~np.isnan(v)][-1]:.2f}  steps", ' '.join(f'{a}{t:.2f}' for t, a in steps[:7]))
