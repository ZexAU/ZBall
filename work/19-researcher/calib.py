# calib.py JDIR : infer.py's numbers for the ball, read off BallPlay-M; then the ball hidden and worked out again, and compared. Clips that are copies of another are left out.
import sys, numpy as np
from arms import load, smooth
import infer
J = sys.argv[1]
CL = ['009_006pickle_dribble2shot', '011_018pickle_lrun_1', '012_018pickle_pick2rrun_2', '013_018pickle_pick2run_3', '013_018pickle_run2_3', '013_018pickle_run_3', '031_015pickle_layup_001_001', '034_015pickle_layup_013_008', '034_023pickle_layup_007_019', '040_018pickle_rturnover_30', '041_018pickle_pick2back_7', '043_018pickle_llegturn_35', '044_006pickle_lleg_2', '045_017pickle_lleg_008']
def truth(D):   # [(release, floor, meet, hand out, hand in)]: a gap in the touch mark with a bounce in it
    c = D['c']; B = D['ball']; out = []; i = 1; n = D['n']
    near = lambda i: min('LR', key=lambda h: np.linalg.norm(D['H'][h][i] - B[i]))
    while i < n:
        if c[i - 1] and not c[i]:
            j = i
            while j < n and not c[j]: j += 1
            k = i + int(np.argmin(B[i:j, 1]))
            if B[k, 1] < 0.25 and B[i][1] < 1.4: out.append((i - 1, k, j if j < n else None, near(i - 1), near(j) if j < n else None))
            i = j
        i += 1
    return out
Ds = {i: load(f'{J}/{i}.json') for i in CL}; rows = []
for id, D in Ds.items():   # a clip that ends in a shot is looked at only until the ball is picked up
    if 'layup' in id or 'shot' in id:
        n = truth(D)[0][2] + 24
        for k in ('pel', 'yaw', 'ball', 'c'): D[k] = D[k][:n]
        D['H'] = {h: D['H'][h][:n] for h in 'LR'}; D['n'] = n

for id, D in Ds.items():
    S = infer.strokes(D)
    for r, f, m, a, b in truth(D):
        s = min([s for s in S if s['h'] == a] or [None], key=lambda s: abs(s['k'] - r)); v = lambda X, i, w=2: (X[min(D['n'] - 1, i + w)] - X[max(0, i - w)]) * 120 / (min(D['n'] - 1, i + w) - max(0, i - w))
        rows.append([(r - s['k']) / 120, D['H'][a][r][1] - D['ball'][r][1], -v(D['ball'], min(r + 2, f - 3))[1], s['v'], (D['H'][b][m][1] - D['ball'][m][1]) if m else np.nan, (f - r) / 120, (m - f) / 120 if m else np.nan, s['drop'], np.linalg.norm(D['H'][a][r] - D['ball'][r]), np.linalg.norm(D['H'][b][m] - D['ball'][m]) if m else np.nan])
A = np.array(rows); pc = lambda x: ' '.join('%.2f' % v for v in np.nanpercentile(x, [10, 50, 90]))
print(len(A), 'bounces'); [print(n.ljust(44), pc(A[:, i])) for i, n in enumerate(['leaves after the palm goes down fastest, s', 'palm over ball as it leaves, m', 'ball down at, m/s', 'palm down fastest, m/s', 'palm over ball as it is met, m', 'to the floor, s', 'floor to hand, s', 'palm drop, m', 'palm to ball centre, leaving', 'palm to ball centre, met'])]
cf = np.polyfit(A[:, 3], A[:, 2], 1); print('ball speed = %.2f + %.2f x palm speed, left over %.2f' % (cf[1], cf[0], np.std(A[:, 2] - np.polyval(cf, A[:, 3]))))
print('\nHIDDEN AND WORKED OUT'); er = []; miss = extra = wrong = 0; pos = []
for id, D in Ds.items():
    T = truth(D); q, sc = infer.show(D); used = set()
    for r, f, m, a, b in T:
        c = [(abs(s['f']['floor'] - f) / 120, i) for i, s in enumerate(q) if i not in used]; d, i = min(c) if c else (9, 0)
        if d > 0.2: miss += 1; print('   missed', '%.2f' % (r / 120), a); continue
        used.add(i); s = q[i]; ok = s['h'] == a; wrong += not ok; nx = q[i + 1]['h'] if i + 1 < len(q) else a; mm = s['f']['meet'].get(b) if b else None
        er.append([(s['f']['rel'] - r) / 120, (s['f']['floor'] - f) / 120, (mm - m) / 120 if mm and m else np.nan])
        if b and i + 1 < len(q) and nx != b: print('   caught by the other hand', '%.2f' % (r / 120)); wrong += 1
    ex = [s for i, s in enumerate(q) if i not in used and s['f']['meet'] and s['f']['floor'] < D['n'] - 6]; extra += len(ex); [print('   not there', '%.2f' % (s['k'] / 120), s['h']) for s in ex]
er = np.array(er); print('bounces found', len(er), 'missed', miss, 'made up', extra, 'wrong hand', wrong); [print(n.ljust(8), 'off by, s: middle %.3f, 90%% within %.3f, most %.3f, lean %+.3f' % (np.nanmedian(abs(er[:, i])), np.nanpercentile(abs(er[:, i]), 90), np.nanmax(abs(er[:, i])), np.nanmean(er[:, i]))) for i, n in enumerate(['leaves', 'floor', 'met'])]
