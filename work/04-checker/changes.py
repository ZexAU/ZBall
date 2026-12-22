"""changes.py FILE...: first, lowest, highest and last full-window speed, and every whole stride's speed in order (foot, time it begins, m/s)"""
import sys, os
from check_lib import *
for f in sys.argv[1:]:
    nm = os.path.basename(f); cmu = bool(re.match(r'\d+_\d+', nm)); b = bvh(f); s = int(cmu); P = {k: v[s:]*OUR_LEG/b['leg'] for k, v in b['P'].items()}; dt = b['dt']; h = ((P['LeftUpLeg']+P['RightUpLeg'])/2)[:, [0, 2]]; v = slope_speed(h, dt); g = v[~np.isnan(v)]
    st = sorted((t, S[0], q) for S in ('Left', 'Right') for t, d, q in strides(P[S+'Foot'][:, [0, 2]], h, dt)[1]); print(f'{nm:38s} {len(h)*dt:.2f}s first {g[0]:.1f} low {g.min():.1f} top {g.max():.1f} last {g[-1]:.1f} | ', ' '.join(f'{S}{t:.2f}:{q:.2f}' for t, S, q in st[:12]))
