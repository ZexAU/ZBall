# A clock test for the tennis files that does not use the table's own 5 ms steps: the authors give the hit time in seconds after the serve. Find the serve in the file (where the table's
# row 0 fits), find the picture in which the hitting hand is fastest, and see how many pictures go by per second of hit time. Also a stricter fall test: every foot joint over 5 cm.
import sys, csv, re, numpy as np, ezc3d
from multiprocessing import Pool
from ten_rate import com
T = {}
for i, r in enumerate(csv.reader(open(sys.argv[3]))):
    if i == 0: H = r; a = H.index('side_tendency_minus_200'); continue
    try: T[r[0], int(r[1])] = (np.array([float(x) for x in r[a:]]), float(r[H.index('hit_time')]), r[H.index('hit_true_false')])
    except ValueError: pass
def one(l):
    f = l.split()[0]; k = (f.split('/')[0], int(re.search(r'_(\d+)\.c3d', f)[1])); P = ezc3d.c3d(sys.argv[1]+'/'+f.replace('~', ' '))['data']['points'][:3].transpose(2, 1, 0); c = com(P); fall = []
    ft = P[:, [15, 16, 19, 20], 2]; clr = (ft-np.percentile(ft, 10, axis=0)).min(1); air = clr > 4; i = 0
    while i < len(air):
        if air[i]:
            j = i
            while j < len(air) and air[j]: j += 1
            if 12 <= j-i <= 80: t = np.arange(j-i); q = np.polyfit(t, c[i:j, 2], 2); fall.append((-2*q[0], j-i, np.std(np.polyval(q, t)-c[i:j, 2])))
            i = j
        i += 1
    h = None
    if k in T and T[k][2] == '1':
        s = T[k][0]; n = len(s); q = (c-(P[:, 15]+P[:, 19])/2)[:, 0]
        if len(q) > n+100:
            w = np.lib.stride_tricks.sliding_window_view(q, n); w = w-w.mean(1, keepdims=True); y = s-s.mean(); r = np.abs(w@y)/(np.linalg.norm(w, axis=1)*np.linalg.norm(y)+1e-9); st = int(r.argmax())
            if r[st] > .985:
                z = st+40; sp = np.maximum(*[np.linalg.norm(P[6:, m]-P[:-6, m], axis=1) for m in (8, 12)]); g = sp[z+60:z+420]
                if len(g) > 50: h = (k[0], T[k][1], int(g.argmax())+60+3)
    return fall, h
if __name__ == '__main__':
    L = open(sys.argv[2]).read().strip().split('\n')
    with Pool(3) as p: R = p.map(one, L, 16)
    F = np.array([x for r in R for x in r[0]]); F = F[(F[:, 2] < .3) & (F[:, 0] > .005)]
    if len(F): print(len(F), 'times in the air, cm a picture squared', np.percentile(F[:, 0], [25, 50, 75]).round(4), 'rate at 9.81:', np.sqrt(981/np.percentile(F[:, 0], [25, 50, 75])).round())
    h = [r[1] for r in R if r[1]]; v = np.array([x[0] for x in h]); t = np.array([x[1] for x in h]); g = np.array([x[2] for x in h], float); print(len(h), 'hits; hit time s', np.percentile(t, [5, 50, 95]).round(2), 'hand fastest, pictures after serve', np.percentile(g, [5, 50, 95]))
    def slope(m):
        from numpy.linalg import lstsq
        k = m.copy()
        for _ in range(6): A = np.stack([t[k], np.ones(k.sum())], 1); s, o = lstsq(A, g[k], rcond=None)[0]; e = g-s*t-o; k = m & (abs(e) < max(8, 2*np.median(abs(e[m]))))
        return s, o, k.sum(), np.std(e[k])
    s = slope(np.ones(len(h), bool)); print('all: %.0f pictures per second, start %.0f, from %d trials, spread %.1f pictures' % s)
    rng = np.random.default_rng(0); 
    for p_ in sorted(set(v)):
        if (v == p_).sum() > 40: print(p_, '%.0f per s, start %.0f, %d trials, spread %.1f' % slope(v == p_))
    q = (t > .6) & (t < 1.4) & (g < 380); print('pictures from the serve to the fastest hand, over the hit time: middle %.0f, quarters %.0f %.0f, by player' % tuple(np.percentile((g/t)[q], [50, 25, 75])), {p: int(np.median((g/t)[q & (v == p)])) for p in sorted(set(v))})
