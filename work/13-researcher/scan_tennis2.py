"""Rate and drop-outs of the tennis files: per trial the biggest jump of the hips from one picture to the next (cm), share of repeated pictures, and the fall in the air in cm a picture squared (needs 981/rate^2)."""
import sys, glob, numpy as np, ezc3d
from multiprocessing import Pool
def one(f):
    P = ezc3d.c3d(f)['data']['points'][:3].transpose(2, 1, 0)
    if len(P) < 120 or not np.isfinite(P).all(): return None
    h = P[:, 0]; st = np.linalg.norm(np.diff(h, axis=0), axis=1); same = float((np.abs(np.diff(P, axis=0)).max((1, 2)) < 1e-4).mean())
    toe = np.minimum(P[:, [15, 16], 2].min(1), P[:, [19, 20], 2].min(1)); fl = np.percentile(toe, 10); w = np.array([.15,.1,.2,.05,.08,0,.03,.02,.02,0,.03,.02,.02,.08,.05,.03,0,.08,.05,.03,0]); c = (P[:, :, 2] * w).sum(1) / w.sum(); air = toe > fl + 6; acc = []; i = 0
    while i < len(air):
        if air[i]:
            j = i
            while j < len(air) and air[j]: j += 1
            if 14 <= j - i <= 60: t = np.arange(j - i); acc.append(-2 * np.polyfit(t, c[i:j], 2)[0])
            i = j
        i += 1
    return '/'.join(f.split('/')[-2:]).replace(' ', '~'), len(P), float(st.max()), same, acc
if __name__ == '__main__':
    F = sorted(glob.glob(sys.argv[1] + '/**/*.c3d', recursive=True))
    with Pool(4) as p: R = [r for r in p.map(one, F, 32) if r]
    a = np.array([x for r in R for x in r[4]]); print('flights', len(a), 'fall cm/picture^2 middle %.4f quarter %.4f %.4f' % tuple(np.percentile(a, [50, 25, 75])), '-> pictures a second, if 9.81:', round((981 / np.median(a)) ** .5), file=sys.stderr)
    j = np.array([r[2] for r in R]); print('trials', len(R), 'biggest hip jump under 3 cm a picture:', int((j < 3).sum()), 'repeated pictures, mean', np.mean([r[3] for r in R]).round(3), file=sys.stderr)
    for r in R: print(r[0], r[1], round(r[2], 2), round(r[3], 3))
