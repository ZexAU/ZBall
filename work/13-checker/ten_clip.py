# First steps in the tennis files, straight from the finished joints at 200 a second: speed of the hips, and how far the planted foot drifts. ten_clip.py DIR all_data.csv clean-list
import sys, glob, numpy as np, ezc3d
from raw import lp, runs
from ten_rate import com
r = 200.
def go(f, show=None):
    P = ezc3d.c3d(f)['data']['points'][:3].transpose(2, 1, 0)/100; v = np.gradient(lp(com(P*100)/100, r, 8), 1/r, axis=0)[:, :2]; s = np.linalg.norm(v, axis=1); O = []
    for S, an, to in (('L', 15, 16), ('R', 19, 20)):
        x = lp(P[:, to], r, 15); a = lp(P[:, an], r, 15); sp = np.linalg.norm(np.gradient(x, 1/r, axis=0)[:, :2], axis=1); lo = np.percentile(x[:, 2], 10)
        for i, j in runs((sp < .8) & (x[:, 2] < lo+.05), int(.12*r)):
            q = (j-i)//5; m = x[i+q:j-q+1, :2]; ma = a[i+q:j-q+1, :2]; f_ = lambda m: 100*np.linalg.norm(m-np.median(m, 0), axis=1).max()
            O.append((S, i/r, j/r, f_(m), f_(ma), np.linalg.norm(v[j]-v[i]), s[i], s[j]))
    if show: print(show, 'top speed %.1f' % s.max(), *['%s %.2f-%.2f ball of foot drifts %.1f cm, ankle %.1f, change %.1f m/s, out %.1f' % (o[0], o[1], o[2], o[3], o[4], o[5], s[int(o[2]*r):int(o[2]*r)+100].max()) for o in O if o[2] > show[1] and o[1] < show[2]], sep='\n    ')
    return O
D = sys.argv[1]
go(D+'/vp1/vp1_Session 1_neutral 2_129.c3d', ('vp1 129', 3.9, 4.9)); g = [f for f in glob.glob(D+'/vp3/*_212.c3d')]; print(g); [go(f, ('vp3 212', 3.9, 4.8)) for f in g]
import re; names = [l.split()[0][3:] for l in open('../13-researcher/measured.txt') if l.startswith('tn_')]; al = {re.sub(r'[^A-Za-z0-9]+', '_', f.split('/')[-1][:-4]): f for f in glob.glob(D+'/*/*.c3d')}
O = []; miss = 0
for n in names:
    m = [k for k in al if k.startswith(n)] 
    if n in al or m: O += [o for o in go(al.get(n) or al[m[0]])]
    else: miss += 1
d = np.array([o[3] for o in O]); hard = np.array([o[3] for o in O if o[5] > 1.5]); print(len(names), 'of his clips,', miss, 'not matched;', len(O), 'times down: ball of the foot drifts, middle %.1f cm, worst tenth over %.1f' % (np.median(d), np.percentile(d, 90)), '; only pushes over 1.5 m/s:', len(hard), 'middle %.1f, worst tenth %.1f' % (np.median(hard), np.percentile(hard, 90)))
