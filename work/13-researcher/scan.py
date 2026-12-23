"""Quick look for hard changes of direction in long C3D takes, from the waist markers only.
python3 -I scan.py files.c3d...  prints the hardest moments: change of speed over 0.4 s, m/s in the person's own size."""
import sys, numpy as np, ezc3d
from scipy.signal import butter, filtfilt
from multiprocessing import Pool
def one(f):
    try:
        c = ezc3d.c3d(f); lab = [l.split(':')[-1] for l in c['parameters']['POINT']['LABELS']['value']]
        r = c['header']['points']['frame_rate']; u = {'mm': .001, 'm': 1, 'cm': .01}[c['parameters']['POINT']['UNITS']['value'][0].strip()]
        i = [lab.index(k) for k in ('LFWT', 'RFWT', 'LBWT', 'RBWT') if k in lab]
        P = np.nanmean(np.where(c['data']['points'][:3, i] == 0, np.nan, c['data']['points'][:3, i]), 1).T * u
        for k in range(3):
            g = np.isfinite(P[:, k]); P[:, k] = np.interp(np.arange(len(P)), np.flatnonzero(g), P[g, k])
        j = [lab.index(k) for k in ('LTOE', 'RTOE') if k in lab]; T = c['data']['points'][:3, j]; T = np.where(T == 0, np.nan, T) * u; up = int(np.argmax(np.median(P, 0) - np.nanmedian(T, axis=(1, 2)))); b, a = butter(2, 6 / (r / 2)); V = np.gradient(filtfilt(b, a, P, axis=0), 1 / r, axis=0); V[:, up] = 0
        h = int(.2 * r); d = np.zeros(len(P)); d[h:-h] = np.linalg.norm(V[2 * h:] - V[:-2 * h], axis=1); s = np.linalg.norm(V, axis=1); out = []
        while d.max() > 1.8 and len(out) < 12:
            k = int(d.argmax()); A, B = V[max(0, k - h)], V[min(len(V) - 1, k + h)]
            an = np.degrees(np.arccos(np.clip(A @ B / (np.linalg.norm(A) * np.linalg.norm(B) + 1e-9), -1, 1)))
            out.append((f.split('/')[-1], round(k / r, 2), round(d[k], 1), round(s[max(0, k - h)], 1), round(s[k], 1), round(s[min(len(s) - 1, k + h)], 1), round(an), round(np.nanmin(P[max(0, k - h):k + h, up]) / np.median(P[:, up]), 2)))
            d[max(0, k - int(.8 * r)):k + int(.8 * r)] = 0
        return out
    except Exception as e: return [(f.split('/')[-1], 0, 0, 0, 0, 0, 0, str(e)[:60])]
if __name__ == '__main__':
    with Pool(4) as p: R = [x for o in p.imap_unordered(one, sys.argv[1:], 4) for x in o]
    print('file, time s, change m/s in .4 s, speed before, at, after, angle, waist height / usual')
    for x in sorted(R, key=lambda x: -x[2]): print(*x)
