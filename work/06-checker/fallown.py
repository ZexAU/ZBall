"""True pictures a second of the CMU people, by their fall. Own rule: both feet (ankle and toe joint) more than 3 cm over their
low level for 0.12 s or more at the stamp; the middle of the body is 0.6 hips + 0.4 neck; the first and last picture are cut off.
  python3 fallown.py DATA"""
import sys, glob, os, numpy as np
from concurrent.futures import ProcessPoolExecutor
from rebuild import body, runs
def one(p):
    P, f, leg = body(p, .0254 / .45, 1); lo = np.min([P[k][:, 1] - np.percentile(P[k][:, 1], 5) for k in ('LeftToeBase', 'RightToeBase', 'LeftFoot', 'RightFoot')], 0)
    y = .6 * (P['LeftUpLeg'] + P['RightUpLeg'])[:, 1] / 2 + .4 * P['Neck'][:, 1]; out = []
    for a, b in runs(lo > .03, int(.12 * f)):
        z = y[a + 1:b]; t = np.arange(len(z)) / f; c = np.polyfit(t, z, 2); out.append((-2 * c[0], len(z), np.std(z - np.polyval(c, t)) * 100))
    return os.path.basename(p)[:-4], [o for o in out if o[2] < 1 and o[1] < 150]
if __name__ == '__main__':
    G = {}
    with ProcessPoolExecutor(3) as ex:
        for n, o in ex.map(one, sorted(glob.glob(sys.argv[1] + '/cmu/*.bvh'))): G.setdefault(n.split('_')[0], []).extend([(n, *x) for x in o])
    for k, v in G.items(): print(k, 'flights', len(v), 'middle %.1f' % np.median([x[1] for x in v]) if v else '', ' '.join('%s:%.1f' % (x[0][len(k) + 1:], x[1]) for x in v[:40]))
