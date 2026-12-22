"""path.py FILE...: fitted speed every 0.1 s along a BVH, and which way the body faces against its way (180 = backwards)"""
import sys, os
from check_lib import *
for f in sys.argv[1:]:
    cmu = bool(re.match(r'\d+_\d+', os.path.basename(f))); b = bvh(f); u = .056444 if cmu else .01; s = int(cmu); P = {k: v[s:]*u*OUR_LEG/(b['leg']*u) for k, v in b['P'].items()}; dt = b['dt']
    h = (P['LeftUpLeg']+P['RightUpLeg'])/2; v = slope_speed(h[:, [0, 2]], dt); l = P['LeftUpLeg']-P['RightUpLeg']; face = np.arctan2(-l[:, 2], l[:, 0]); k = max(1, int(.1/dt)); d = np.zeros((len(h), 2)); d[k:-k] = h[2*k:, [0, 2]]-h[:-2*k, [0, 2]]; way = np.arctan2(d[:, 0], d[:, 1]); a = np.degrees(np.abs(np.angle(np.exp(1j*(face-way)))))
    print(os.path.basename(f), ' '.join(f'{i*dt:.1f}:{v[i]:.1f}/{a[i]:.0f}' for i in range(0, len(h), max(1, int(round(.1/dt)))) if v[i] == v[i]))
