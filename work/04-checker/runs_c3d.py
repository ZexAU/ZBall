"""runs_c3d.py SIZE FILE...: the same from ACCAD's marker files, 120 a second. Hips = middle of the four waist markers where all four are seen; foot = ankle and heel markers. Fall = curve through the height of the body's markers while both feet are up."""
import sys, os
from check_lib import *
size = float(sys.argv[1])
def body(M):
    g = lambda *n: np.mean([M[x] for x in n], 0)
    return dict(tr=g('CLAV', 'C7'), hip=g('LFWT', 'RFWT', 'LBWT', 'RBWT'), head=g('LFHD', 'RFHD'), lk=M['LKNE'], rk=M['RKNE'], la=M['LANK'], ra=M['RANK'], le=M['LELB'], re=M['RELB'], lw=M['LWRB'], rw=M['RWRA'])
MW = dict(tr=.30, hip=.24, head=.08, lk=.10, rk=.10, la=.035, ra=.035, le=.03, re=.03, lw=.025, rw=.025)
for f in sys.argv[2:]:
    M, rate, inf = c3d(f); M = {k.split(':')[-1]: v for k, v in M.items()}; dt = 1/rate
    H = np.mean([M[x] for x in ('LFWT', 'RFWT', 'LBWT', 'RBWT')], 0); ok = np.where(~np.isnan(H[:, 0]))[0]
    # longest unbroken piece
    cut = np.split(ok, np.where(np.diff(ok) > 1)[0]+1); seg = max(cut, key=len); a, b = seg[0], seg[-1]+1; xy = H[a:b, :2]*size; v, e = slope_speed(xy, dt), end_speed(xy, dt); g = v[~np.isnan(v)]
    print(f"\n{os.path.basename(f)} rate {rate:.0f}, hips whole in pictures {a+1}-{b} of {len(H)} (first of file = 1) = {(b-a)*dt:.2f} s")
    if len(g): print(f"  fitted speed on our man: first {g[0]:.2f} middle {g[len(g)//2]:.2f} last {g[-1]:.2f} min {g.min():.2f} top {g.max():.2f}; end-to-end min {np.nanmin(e):.2f} top {np.nanmax(e):.2f}; held 5.0/5.5/6.0: {held(e,dt,5):.2f} {held(e,dt,5.5):.2f} {held(e,dt,6):.2f} s; over the whole piece {np.hypot(*(xy[-1]-xy[0]))/((b-a-1)*dt):.2f}")
    for S in 'LR':
        for mk in ('ANK', 'HEE'):
            F = M[S+mk][a:b, :2]*size; good = np.where(~np.isnan(F[:, 0]))[0]
            if len(good) < 20: continue
            i0, i1 = good[0], good[-1]+1; F2 = F[i0:i1].copy(); x = np.arange(i1-i0); q = ~np.isnan(F2[:, 0])
            for c in (0, 1): F2[:, c] = np.interp(x, x[q], F2[q, c])
            t, st = strides(F2, xy[i0:i1], dt); print(f"  {S} {mk} ahead at", ' '.join(f'{(i0+a+1)*dt+y:.2f}' for y in t), '| strides', ', '.join(f'{d:.3f}s {q:.2f}m/s' for _, d, q in st))
    # fall
    feet = np.array([M[s+m][:, 2] for s in 'LR' for m in ('HEE', 'TOE', 'MT5', 'ANK')]); low = np.nanpercentile(feet, 3, axis=1); up = np.all(feet > (low+.025)[:, None], 0)   # nan counts as not up
    try: B = body(M); com = sum(MW[k]*B[k][:, 2] for k in MW)
    except KeyError as x: print('  no body', x); continue
    out = []; i = 0
    while i < len(up):
        if up[i]:
            j = i
            while j < len(up) and up[j]: j += 1
            y = com[i+1:j-1]
            if j-i >= 9 and not np.isnan(y).any(): t = np.arange(len(y))*dt; out.append((i+1, (j-i)*dt, -2*np.polyfit(t, y, 2)[0]))
            i = j
        else: i += 1
    print('  fall:', '; '.join(f'at {i}, {d:.2f} s in the air: {q:.1f}' for i, d, q in out) or 'no clean flight')
