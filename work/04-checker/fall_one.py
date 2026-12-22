"""fall_one.py LIFT FILE...: every flight in one file, feet LIFT m over their lowest; fall in m/s2 and how well the curve fits (mm)"""
import sys, os
from check_lib import *
L = float(sys.argv[1]); allg = {}
for f in sys.argv[2:]:
    b = bvh(f); P = {k: v[1:]*.056444 for k, v in b['P'].items()}; dt = b['dt']; com = sum(WT[k]*P[k][:, 1] for k in WT)/sum(WT.values()); up = np.ones(len(com), bool); h = (P['LeftUpLeg']+P['RightUpLeg'])[:, [0, 2]]/2
    for n in ('LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase'): y = P[n][:, 1]; up &= y > np.percentile(y, 4)+L
    e = np.diff(np.r_[0, up.astype(int), 0]); out = []
    for i, j in zip(np.where(e == 1)[0], np.where(e == -1)[0]):
        if i > 0 and j < len(up) and 7 <= j-i <= 84: y = com[i+1:j-1]; t = np.arange(len(y))*dt; c = np.polyfit(t, y, 2); out.append((i, j-i, -2*c[0], np.std(y-np.polyval(c, t))*1000)); allg.setdefault(os.path.basename(f).split('_')[0], []).append(-2*c[0])
    st = strides(P['LeftFoot'][:, [0, 2]], h, dt)[1]
    print(os.path.basename(f), 'flights (picture, pictures long, fall, misfit mm):', ' '.join(f'({i},{n},{g:.0f},{r:.1f})' for i, n, g, r in out[:10]), '| left strides s:', ' '.join(f'{x[1]:.2f}' for x in st[:6]))
for k, g in allg.items(): print('person', k, 'n', len(g), 'middle %.1f' % np.median(g))
