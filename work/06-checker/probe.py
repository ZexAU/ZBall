"""Two doubts from rebuild.py: the speed at the first and last picture, and the two feet of 102_28 round 4.08 s."""
import sys, numpy as np
from rebuild import load, body, smooth
D = sys.argv[1]; U = .0254 / .45
def speeds(name, path, unit, skip, a=0, z=None):
    P, f, leg = body(path, unit, skip); s = .947 / leg; n = len(P['Hips']); A, Z = int(a * f), n if z is None else min(n, int(z * f)); w = max(1, int(.3 * f)); m = (A + Z) // 2
    for what, h in (('hip joints', (P['LeftUpLeg'] + P['RightUpLeg']) / 2), ('hips point', P['Hips'])):
        row = []
        for x, y in ((A, A + w), (m - w // 2, m + w // 2), (Z - 1 - w, Z - 1)): row.append(np.linalg.norm(h[y][[0, 2]] - h[x][[0, 2]]) / (y - x) * f * s)
        cut = h[A:Z][:, [0, 2]]; k = int(.25 * f); v = np.linalg.norm(cut[k:] - cut[:-k], axis=1) / k * f * s
        print('  %-24s %-11s straight line over 0.3 s: %.2f / %.2f / %.2f   over 0.25 s, most %.2f' % (name, what, *row, v.max()))
speeds('102_28', D + '/cmu/102_28.bvh', U, 1)
for a, z in ((8.8, 11.4), (18.4, 20.7), (1.9, 3.5)): speeds('139_33 %.1f-%.1f' % (a, z), D + '/cmu/139_33.bvh', U, 1, a, z)
for p in ('x_Male1_bvh/Male1_C09_RunBackTurnRunForward', 'x_Female1_bvh/Female1_C09_RunBackwardsTurnRunForward', 'x_Male2_bvh/Male2_C9_RunBackwardsTurnRunForward'): speeds(p.split('/')[1][:12], '%s/accad/%s.bvh' % (D, p), .01, 0)
P, f, leg = body(D + '/cmu/102_28.bvh', U, 1)
for foot, a, z in (('Left', 3.4, 4.6), ('Right', 3.5, 4.5)):
    t = P[foot + 'ToeBase']; lo = np.percentile(t[:, 1], 5); v = np.linalg.norm(np.gradient(smooth(t, 4), axis=0), axis=1) * f; print(foot, 'toe joint of 102_28: seconds, cm over its low level, m/s, cm on the floor from 3.75 s')
    print('  ' + '  '.join('%.2f %.1f %.2f %.0f' % (i / f, (t[i, 1] - lo) * 100, v[i], 100 * np.linalg.norm(t[i][[0, 2]] - t[int(3.75 * f)][[0, 2]])) for i in range(int(a * f), int(z * f), 6)))
