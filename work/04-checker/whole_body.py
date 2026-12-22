"""whole_body.py FILE...: speed of the body's middle (weights in check_lib.WT) and of the neck, beside the hips', on our man; hips can overtake a trunk that is straightening up"""
import sys, os
from check_lib import *
for f in sys.argv[1:]:
    b = bvh(f); P = {k: v*OUR_LEG/b['leg'] for k, v in b['P'].items()}; dt = b['dt']; com = sum(WT[k]*P[k] for k in WT)/sum(WT.values())
    for n, x in (('hips', (P['LeftUpLeg']+P['RightUpLeg'])/2), ('middle', com), ('neck', P['Neck'])):
        v = slope_speed(x[:, [0, 2]], dt); v = v[~np.isnan(v)]; d = (x[-1]-x[0])[[0, 2]]; print(f"{os.path.basename(f):28s} {n:7s} first {v[0]:.2f} middle {v[len(v)//2]:.2f} last {v[-1]:.2f} lowest {v.min():.2f} top {v.max():.2f} straight through {np.hypot(*d)/((len(x)-1)*dt):.2f}")
