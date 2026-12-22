"""cadence.py NPZ id ...: steps a second and step length as the file is stamped (120). Walking with steps of a normal length at 3 to 4 a second means the clip was recorded at 60."""
import sys, numpy as np
for i in sys.argv[2:]:
    z = np.load(f'{sys.argv[1]}/{i}.npz'); L, R, h = z['LeftFoot'], z['RightFoot'], z['Hips']; n = len(h); v = np.gradient(h[:, [0,2]], axis=0)
    k = np.ones(61)/61; v = np.stack([np.convolve(v[:,a], k, 'same') for a in (0,1)], 1); sp = np.linalg.norm(v, axis=1)*120; u = v/(np.linalg.norm(v, axis=1)[:,None]+1e-9)
    d = ((L-R)[:, [0,2]]*u).sum(1); d = np.convolve(d, np.ones(9)/9, 'same'); mv = sp > .5; s = np.flatnonzero((np.diff(np.sign(d)) != 0) & mv[1:]); s = s[np.r_[True, np.diff(s) > 12]] if len(s) else s
    g = np.diff(s); g = g[(g < 150)]; leg = np.median(np.linalg.norm(z['LeftUpLeg']-z['LeftLeg'], axis=1)+np.linalg.norm(z['LeftLeg']-z['LeftFoot'], axis=1))
    print(i, f'leg {leg:.2f} m, moving {mv.mean()*n/120:.1f} s, speed {np.median(sp[mv]) if mv.any() else 0:.2f} m/s, steps/s {120/np.median(g) if len(g) else 0:.2f} from {len(g)}, step {np.median(sp[mv])*np.median(g)/120 if len(g) else 0:.2f} m')
