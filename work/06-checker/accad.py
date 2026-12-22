"""The run backwards with the turn, first hand: speed and foot slide straight from the markers (C3D, 120 a second).
  python3 accad.py DATA"""
import sys, glob, re, numpy as np
from c3down import load
from rebuild import smooth, runs
D = sys.argv[1]
def one(pat, bone=None):
    p = [x for x in glob.glob(D + '/accad/' + pat) if 'MACOSX' not in x][0]; X, L, f, par = load(p); L = [l.split(':')[-1] for l in L]; M = {l: X[:, i] / 1000 for i, l in enumerate(L)}
    pel = np.mean([M[k] for k in ('LFWT', 'RFWT', 'LBWT', 'RBWT')], 0); ok = ~np.isnan(pel[:, 0]); r = max(runs(ok, 10), key=lambda q: q[1] - q[0]); A, Z = r[0], r[1] + 1
    h = pel[A:Z]; rt = (M['RFWT'] - M['LFWT'])[A:Z, :2]; rt /= np.linalg.norm(rt, axis=1)[:, None]; fw = np.c_[-rt[:, 1], rt[:, 0]]
    k = int(.25 * f); v = (h[k:, :2] - h[:-k, :2]) / k * f; mid = k // 2; F = (v * fw[mid:mid + len(v)]).sum(1); S = np.linalg.norm(v, axis=1); yaw = np.degrees(np.unwrap(np.arctan2(fw[:, 1], fw[:, 0])))
    print('\n%s  %d pictures at %.0f = %.2f s, hips seen %.2f-%.2f s' % (p.split('/')[-1], len(X), f, len(X) / f, A / f, Z / f))
    back = F < -.5; b = runs(back, 6)
    print('  own size: most backwards %.2f, most forwards %.2f m/s; runs back %s' % (F.min(), F.max(), ['%.2f-%.2f' % ((A + mid + x) / f, (A + mid + y) / f) for x, y in b]))
    print('  every 0.1 s: seconds, along the way he faces, any way, facing deg:', ' '.join('%.2f:%.1f/%.1f/%.0f' % ((A + mid + i) / f, F[i], S[i], yaw[mid + i] - yaw[0]) for i in range(0, len(F), 12)))
    for s in 'LR':
        T, He, M5 = M[s + 'TOE'], M[s + 'HEE'], M[s + 'MT5']; lo = np.nanpercentile(T[:, 2], 5); vt = np.full(len(T), np.nan); vt[2:-2] = np.linalg.norm(T[4:] - T[:-4], axis=1) / 4 * f
        R = runs((T[:, 2] < lo + .03) & (vt < .8), int(.06 * f)); g = lambda Q, x, y: '%.1f/%.1f' % (100 * np.linalg.norm(Q[y, :2] - Q[x, :2]), 100 * np.nanmax(np.linalg.norm(Q[x:y + 1, :2] - Q[x, :2], axis=1)))
        print('  %s down (toe marker; outer edge) cm landing-to-lift/furthest: ' % s + '  '.join('%.2f-%.2f %s; %s' % (x / f, y / f, g(T, x, y), g(M5, x, y)) for x, y in R if A <= x and y < Z))
    # fall: middle of the hip and chest markers while both toes and heels are clear
    c = np.nanmean([pel, M['C7'], M['STRN']], 0); air = np.min([M[s + q][:, 2] - np.nanpercentile(M[s + q][:, 2], 5) for s in 'LR' for q in ('TOE', 'HEE')], 0) > .03
    out = []
    for x, y in runs(air, int(.07 * f)):
        z = c[x:y + 1, 2]
        if not np.isnan(z).any(): out.append('%.1f (%.2f s)' % (-2 * np.polyfit(np.arange(len(z)) / f, z, 2)[0], len(z) / f))
    print('  fall in m/s2 while both feet are up:', out)
for p in ('x_Male1Running_c3d/Run C9 -*', 'x_Female1Running_c3d/C9 -*', 'x_Male2Running_c3d/C9 -*', 'x_Male1Running_c3d/Run C7 -*', 'x_Male2Running_c3d/C7 -*', 'x_Female1Running_c3d/C7 -*', 'x_Male1Running_c3d/Run C10 -*'):
    try: one(p)
    except IndexError: print('no file for', p)
