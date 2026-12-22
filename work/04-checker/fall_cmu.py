"""fall_cmu.py SUBJECT...: my own fall test. Body's middle in the person's own metres, whenever both ankles and toes are 4 cm or more above their lowest usual height and stay so for 0.08 to 0.7 s; a curve is fitted to its height."""
import sys, glob, os
from check_lib import *
D = '/home/user/rec/cmu/cmu-mocap-master/data'
for s in sys.argv[1:]:
    G = []; nf = 0
    for f in sorted(glob.glob(f'{D}/{int(s):03d}/*.bvh')):
        if os.path.getsize(f) > 4.5e6: continue
        b = bvh(f); P = {k: v[1:]*.056444 for k, v in b['P'].items()}; dt = b['dt']; nf += 1
        if b['n'] < 40: continue
        com = sum(WT[k]*P[k][:, 1] for k in WT)/sum(WT.values()); up = np.ones(len(com), bool)
        for n in ('LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase'): y = P[n][:, 1]; up &= y > np.percentile(y, 4)+.04
        i = 0
        while i < len(up):
            if not up[i]: i += 1; continue
            j = i
            while j < len(up) and up[j]: j += 1
            if i > 0 and j < len(up) and 10 <= j-i <= 84:
                y = com[i+1:j-1]; t = np.arange(len(y))*dt; c = np.polyfit(t, y, 2); r = np.std(y-np.polyval(c, t))
                if r < .004: G.append(-2*c[0])
            i = j
    print(s, f'files {nf}', f'flights {len(G)}', 'middle fall %.1f, half of them between %.1f and %.1f' % (np.median(G), *np.percentile(G, [25, 75])) if G else 'none')
