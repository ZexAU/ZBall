"""Quick look over all tennis returns (21 joints, cm, 200 pictures/s): python3 -I scan_tennis.py DIR > list
per trial: file, hip travel to the side (m), top sideways speed (m/s), time from .3 to 1.5 m/s, hips' lowest / usual, ankles' widest (m), biggest change of speed in .4 s, free fall seen (m/s2)"""
import sys, glob, numpy as np, ezc3d
from multiprocessing import Pool
from scipy.signal import butter, filtfilt
b, a = butter(2, 6 / 100)
def one(f):
    try:
        P = ezc3d.c3d(f)['data']['points'][:3].transpose(2, 1, 0) / 100
        if len(P) < 120 or not np.isfinite(P).all(): return f, 0, 0, 0, 0, 0, 0, 0
        h = (P[:, 13] + P[:, 17]) / 2; V = np.gradient(filtfilt(b, a, h, axis=0), .005, axis=0); s = np.hypot(V[:, 0], V[:, 1]); k = int(s.argmax()); w = 40
        lo = np.flatnonzero(s[:k + 1] < .3); hi = np.flatnonzero(s[:k + 1] >= 1.5); q = (hi[hi > lo[-1]][0] - lo[-1]) / 200 if len(lo) and len(hi) and (hi > lo[-1]).any() else -1
        d = np.hypot(*(V[2 * w:, :2] - V[:-2 * w, :2]).T); an = np.linalg.norm(P[:, 15, :2] - P[:, 19, :2], axis=1); leg = np.median(np.linalg.norm(P[:, 13] - P[:, 14], axis=1) + np.linalg.norm(P[:, 14] - P[:, 15], axis=1))
        return '/'.join(f.split('/')[-2:]), round(float(np.ptp(h[:, :2], 0).max()), 2), round(float(s.max()), 2), round(q, 3), round(float(h[:, 2].min() / leg), 2), round(float(an.max()), 2), round(float(d.max()), 2), round(float(leg), 3)
    except Exception as e: return f, 0, 0, 0, 0, 0, 0, 0
if __name__ == '__main__':
    F = sorted(glob.glob(sys.argv[1] + '/**/*.c3d', recursive=True))
    with Pool(3) as p: R = p.map(one, F, 32)
    print('file, travel m, top speed m/s, s from .3 to 1.5 m/s, hips lowest / leg, ankles widest m, change in .4 s m/s, leg m')
    for r in R: print(*[str(x).replace(' ', '~') for x in r])
