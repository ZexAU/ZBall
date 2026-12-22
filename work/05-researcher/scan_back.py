"""scan_back.py NPZ_DIR INDEX : a second, looser search for out-and-back runs: the way of travel turned by 140 or more within 0.4 to 3 s, at 1.6 m/s or more (game size) before and after. Dances left out (05, 43, 60, 61, 94)."""
import os, sys, glob, re, numpy as np
os.environ['LEG'] = '0.9469'; SIX = set('33,34,74,84,75,77,139,87,88,89,141,106,143'.split(',')); SKIP = set('05,43,60,61,94,106,77,78,84,85,90,91,20,21'.split(','))
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scan_events.py')).read(); exec(src[src.index('def uf'):src.index('LEG =')])
idx = dict(m.groups() for l in open(sys.argv[2], errors='replace') if (m := re.match(r'(\d+_\d+)\s+(.*)', l.strip())))
for f in sorted(glob.glob(sys.argv[1] + '/*.npz')):
    c = os.path.basename(f)[:-4]; p = c.split('_')[0]
    if p in SKIP: continue
    z = np.load(f); dt = 1 / 60 if p in SIX or c in ('121_08', '121_09', '121_11') else 1 / 120; P = z['P'].astype(float); n = len(P); k = .9469 / float(z['leg'])
    if n < 60: continue
    w = int(round(.12 / dt)) | 1; b = uf(uf(P[:, 0, [0, 2]], w), w); v = np.gradient(b, dt, axis=0) * k; s = np.hypot(*v.T)
    if s.max() < 1.6 or s.max() > 11: continue
    best = None
    for T in (.4, .7, 1, 1.4, 1.8, 2.4, 3):
        m = int(T / dt)
        if n < m + 30: continue
        a, e = v[:-m], v[m:]; ang = np.degrees(np.arctan2(a[:, 0] * e[:, 1] - a[:, 1] * e[:, 0], (a * e).sum(1))); q = np.minimum(s[:-m], s[m:]); q = np.where(abs(ang) >= 140, q, 0); i = int(q.argmax())
        if q[i] >= 1.6 and (best is None or q[i] > best[0] * 1.15): best = (q[i], T, i * dt, s[i], s[i:i + m].min(), s[i + m], ang[i])
    if best: print(c, 'in %.1f low %.1f out %.1f  at %.1f s within %.1f s turned %d ' % (best[3], best[4], best[5], best[2], best[1], best[6]), idx.get(c, '')[:50])
