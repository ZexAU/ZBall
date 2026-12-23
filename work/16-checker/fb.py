"""Football half turns, my own rule: hips = middle of the four waist markers. The turning foot is the ankle that is stillest at the halt and further on;
it is 'down' while it moves under 0.8 m/s (gaps under 0.04 s closed, so one landing is not cut in two). Landing to furthest point of the hips."""
import numpy as np, c3d, glob, re
from scipy.signal import butter, filtfilt
def lp(x, r, f): b, a = butter(2, f / (r / 2)); return filtfilt(b, a, x, axis=0)
rows = []
for f in sorted(glob.glob('/tmp/fb/*.c3d')):
    r, m = c3d.read(f); m = {k.split(':')[-1]: v for k, v in m.items()}; name = re.findall(r'(PP\d+)_(\d)', f)[0]
    def g(k): x = m[k].copy(); t = np.arange(len(x)); ok = ~np.isnan(x[:, 0]); return np.stack([np.interp(t, t[ok], x[ok, j]) for j in range(3)], 1)
    try: h = lp(np.mean([g(k) for k in ('LASIS', 'RASIS', 'LPSIS', 'RPSIS')], 0), r, 6); A = {s: lp((g(s+'LM') + g(s+'MM')) / 2, r, 15) for s in 'LR'}
    except KeyError as e: print(name, 'missing', e); continue
    v = np.gradient(h[:, :2], 1/r, axis=0); s = np.hypot(*v.T); i = int(np.argmax(s[:len(s)//2])); u = v[i] / s[i]; al = v @ u; b = [j for j in range(i, len(al)-1) if al[j] > 0 >= al[j+1]]
    if not b: print(name, 'does not turn back'); continue
    H = b[0]; best = None
    for q in 'LR':
        w = np.linalg.norm(np.gradient(A[q], 1/r, axis=0), axis=1) < .8; n = int(.04 * r); j = np.flatnonzero(w); 
        for x, y in zip(j[:-1], j[1:]):
            if 1 < y - x <= n: w[x:y] = True
        if not w[max(0, H-3):H+4].any(): continue
        a = max(0, H-3) + int(np.argmax(w[max(0, H-3):H+4])); 
        while a > 0 and w[a-1]: a -= 1
        e = min(H, len(w)-1)
        while e < len(w)-1 and w[e+1]: e += 1
        on = A[q][H, :2] @ u
        if best is None or on > best[0]: best = (on, a, e)
    if best is None: print(name, 'no foot down'); continue
    _, a, e = best; x = h[:, :2] @ u; rows.append((s[i], x[H] - x[a], al[a], (e - a) / r, x[H] - x[i])); print(*name, 'in %.2f  landing to furthest %.2f m  at landing %.2f m/s  foot down %.2f s  top speed to furthest %.2f m' % rows[-1])
R = np.array(rows); print(len(R), 'half turns. Middle, least, most:'); 
for n, c in (('in', 0), ('landing to furthest', 1), ('speed at landing', 2), ('foot down', 3), ('top to furthest', 4)): print('  %-20s %.2f %.2f %.2f' % (n, np.median(R[:, c]), R[:, c].min(), R[:, c].max()))
k = np.polyfit(R[:, 0], R[:, 1], 1); print('  landing to furthest grows by %.3f m for each m/s; spread %.3f' % (k[0], np.std(R[:, 1] - np.polyval(k, R[:, 0]))))
k = np.polyfit(R[:, 2], R[:, 1], 1); print('  ... by %.3f m for each m/s of speed AT THE LANDING; spread %.3f; correlation %.2f' % (k[0], np.std(R[:, 1] - np.polyval(k, R[:, 2])), np.corrcoef(R[:, 1], R[:, 2])[0, 1]))
