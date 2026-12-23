"""How many pictures a second do the tennis files have? In a hop the body's middle falls at 9.81 m/s2. Per clean trial: the 24 pictures (then 16, 32) in which the body's middle curves down hardest, and that curve in cm a picture squared.
python3 -I rate_tennis.py DIR clean-list"""
import sys, numpy as np, ezc3d
from multiprocessing import Pool
W = np.array([.10,.1,.2,.05,.08,0,.03,.02,.02,0,.03,.02,.02,.05,.08,.03,.01,.05,.08,.03,.01])
def one(a):
    P = ezc3d.c3d(a[0])['data']['points'][:3].transpose(2, 1, 0); c = (P[:, :, 2] * W).sum(1) / W.sum(); out = []
    for m in (16, 24, 32):
        t = np.arange(m) - (m - 1) / 2; q = t * t - (t * t).mean(); k = np.convolve(c, q[::-1] / (q * q).sum(), 'valid') * 2; i = int(k.argmin())
        toe = [P[i + m // 4:i + m - m // 4, j, 2].min() - np.percentile(P[:, j, 2], 5) for j in (16, 20)]; out.append((-k[i], min(toe)))
    return out
if __name__ == '__main__':
    F = [(sys.argv[1] + '/' + l.split()[0].replace('~', ' '), 0) for l in open(sys.argv[2])]
    with Pool(4) as p: R = np.array(p.map(one, F, 16))
    for i, m in enumerate((16, 24, 32)):
        a = R[:, i, 0][R[:, i, 1] > 4]; print(m, 'pictures; trials with both feet over 4 cm', len(a), 'curve', np.percentile(a, [10, 25, 50, 75, 90]).round(4), 'rate if 9.81:', np.sqrt(981 / np.percentile(a, [25, 50, 75])).round())
