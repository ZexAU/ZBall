# inhand.py JDIR : where the ball lies against the palm while a hand has it, from meeting (0) to leaving (1): BallPlay-M, his own metres, in his body's frame (front, up, out to that hand's side)
import sys, numpy as np
from arms import load
import calib_list as C
rows = []
for id in C.CL:
    if 'layup' in id or 'shot' in id: continue
    D = load(f'{sys.argv[1]}/{id}.json'); T = C.truth(D)
    for a, b in zip(T, T[1:]):
        m, r, h = a[2], b[0], a[4]
        if h != b[3]: continue
        for i in range(m, r + 1):
            d = D['ball'][i] - D['H'][h][i]; y = D['yaw'][i]; l = np.linalg.norm(d); rows.append(((i - m) / (r - m), d[0] * np.sin(y) + d[2] * np.cos(y), d[1], (d[0] * np.cos(y) - d[2] * np.sin(y)) * (1 if h == 'L' else -1), l, (r - m) / 120))
A = np.array(rows); print('u  front up out | length')
for u in np.arange(0, 1, .1):
    s = A[(A[:, 0] >= u) & (A[:, 0] < u + .1)]; print('%.2f %6.3f %6.3f %6.3f | %.3f  spread %.2f %.2f %.2f' % (u + .05, *s[:, 1:5].mean(0), *s[:, 1:4].std(0)))
print('time in the hand, s', np.percentile(A[:, 5], [5, 50, 95]).round(2))
