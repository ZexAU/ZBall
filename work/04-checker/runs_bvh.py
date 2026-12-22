"""runs_bvh.py FILE...: speed, whole strides, time held, for BVH files (up is Y). Skips picture 0 for CMU (T pose)."""
import sys, os, numpy as np
from check_lib import *
UNIT = {'cmu': .056444, 'accad': .01}
for f in sys.argv[1:]:
    src = 'cmu' if re.match(r'\d+_\d+', os.path.basename(f)) else 'accad'; b = bvh(f); u = UNIT[src]; s = 1 if src == 'cmu' else 0; P = {k: v[s:]*u for k, v in b['P'].items()}; dt = b['dt']; leg = b['leg']*u; size = OUR_LEG/leg
    hip = (P['LeftUpLeg']+P['RightUpLeg'])/2; xy = hip[:, [0, 2]]*size; v, e = slope_speed(xy, dt), end_speed(xy, dt); g = v[~np.isnan(v)]; ge = e[~np.isnan(e)]
    print(f"\n{os.path.basename(f)}  n={len(xy)} rate={1/dt:.1f} long={(len(xy)-1)*dt:.2f}s leg={leg:.3f} size={size:.3f}")
    if not len(g): continue
    print(f"  fitted 0.4 s speed: first {g[0]:.2f} middle {g[len(g)//2]:.2f} last {g[-1]:.2f} min {g.min():.2f} top {g.max():.2f}; end-to-end way top {ge.max():.2f}; whole clip mean {np.sum(np.hypot(*np.diff(xy,axis=0).T))/((len(xy)-1)*dt):.2f}, own {g.max()/size:.2f}")
    print('  held over 5.0/5.5/6.0: ', *(f"{held(e,dt,l):.2f}" for l in (5,5.5,6)), '(full windows only)')
    for S in ('Left', 'Right'):
        for nm, sg in (('ahead', 1), ('behind', -1)):
            t, st = strides(P[S+'Foot'][:, [0, 2]]*size, xy, dt, sg); print(f"  {S[0]} {nm:6s} at", ' '.join(f'{x:.2f}' for x in t), '| strides', ', '.join(f'{d:.2f}s {q:.2f}m/s' for _, d, q in st))
    sp = P['Neck']-hip if 'Neck' in P else P['Head']-hip; i = np.arange(len(xy)); d = xy[-1]-xy[0]; d /= np.hypot(*d); print(f"  trunk lean {np.degrees(np.arctan2(sp[:,[0,2]]@d, sp[:,1])).mean():.0f} deg")
