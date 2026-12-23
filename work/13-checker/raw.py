# My own measuring, straight from the reflective markers in the C3D file. No game code, no researcher's script.
# python3 -I raw.py files.c3d ...   (ACCAD marker names)
import sys, numpy as np, ezc3d
from scipy.signal import butter, filtfilt
def load(f):
    c = ezc3d.c3d(f); p = c['parameters']['POINT']; r = float(p['RATE']['value'][0])
    k = .001 if p['UNITS']['value'][0].strip() == 'mm' else 1.
    X = c['data']['points'][:3]*k; res = c['data']['meta_points']['residuals'][0]
    ok = (res >= 0) & np.isfinite(X).all(0); t = np.where(ok[:41].sum(0) >= 30)[0]; t0 = t[0]; X = X[:, :, t[0]:t[-1]+1]; res = res[:, t[0]:t[-1]+1]  # drop empty ends
    M = {}; gaps = {'start': t0/r/100}
    for i, n in enumerate(p['LABELS']['value'][:X.shape[1]]):
        x = X[:, i].T.copy(); bad = (res[i] < 0) | ~np.isfinite(x).all(1) | (np.abs(x).sum(1) < 1e-6)
        if bad.all(): continue
        t = np.arange(len(x)); gaps[n.split(':')[-1]] = bad.mean()
        for a in range(3): x[:, a] = np.interp(t, t[~bad], x[~bad, a])
        M[n.split(':')[-1]] = x
    return r, M, gaps
def lp(x, r, fc):
    b, a = butter(2, fc/(r/2)); return filtfilt(b, a, x, axis=0, padlen=min(len(x)-1, int(r/2)))
def com(M):
    m = lambda *n: np.mean([M[a] for a in n if a in M], 0)
    pel = m('LFWT','RFWT','LBWT','RBWT'); s = 0; w = 0
    def add(k, x):
        nonlocal s, w; s = s+k*x; w += k
    add(.142, pel); add(.355, .5*pel+.5*m('C7','CLAV')); add(.081, m('LFHD','RFHD','LBHD','RBHD'))
    for S in 'LR':
        hip = pel*.4+.6*m(S+'FWT', S+'BWT')-[0, 0, .07]; kn, an = M[S+'KNE'], M[S+'ANK']
        add(.100, .567*hip+.433*kn); add(.0465, .567*kn+.433*an); add(.0145, m(S+'HEE', S+'TOE'))
        add(.028, m(S+'SHO', S+'ELB')); add(.022, m(S+'ELB', S+'WRA', S+'WRB'))
    return s/w, pel
def runs(m, n):
    o = []; i = 0
    while i < len(m):
        if m[i]:
            j = i
            while j+1 < len(m) and m[j+1]: j += 1
            if j-i+1 >= n: o.append((i, j))
            i = j+1
        else: i += 1
    return o
def feet(M, r, floor, balls=('LTOE', 'RTOE')):
    out = []
    for S in 'LR':
        b = lp(M[S+'TOE'], r, 20); h = lp(M[S+'HEE'], r, 20)
        vb = np.linalg.norm(np.gradient(b, 1/r, axis=0)[:, :2], axis=1); vh = np.linalg.norm(np.gradient(h, 1/r, axis=0)[:, :2], axis=1)
        lowb = np.percentile(b[:, 2], 3); lowh = np.percentile(h[:, 2], 3)
        on = ((vb < .8) & (b[:, 2] < lowb+.05)) | ((vh < .8) & (h[:, 2] < lowh+.04))
        for i, j in runs(on, int(.08*r)):
            q = (j-i)//5; seg = b[i+q:j-q+1, :2]
            out.append((S, i, j, float(np.linalg.norm(seg-seg[0], axis=1).max()) if len(seg) else 0))
    return sorted(out, key=lambda a: a[1])
ang = lambda a, b: np.degrees(np.arctan2(a[0]*b[1]-a[1]*b[0], a@b))
if __name__ == '__main__':
    for f in sys.argv[1:]:
        r, M, g = load(f); c, pel = com(M); v = np.gradient(lp(c, r, 8), 1/r, axis=0)[:, :2]; vp = np.gradient(lp(pel, r, 8), 1/r, axis=0)[:, :2]
        sp = np.linalg.norm(v, axis=1); n = int(.5*r)
        best = None; F = feet(M, r, 0)
        for S, i, j, sl in F:
            d = np.linalg.norm(v[j]-v[i])
            if best is None or d > best[0]: best = (d, S, i, j, sl)
        if not best: print(f, 'no feet'); continue
        d, S, i, j, sl = best
        a = max(0, i-n)+int(np.argmax(sp[max(0, i-n):i+1])); b = j+int(np.argmax(sp[j:j+n+1]))
        leg = np.median(np.linalg.norm(M['LKNE']-M['LANK'], axis=1))
        z = pel[:, 2]; stand = np.percentile(z, 90)
        up = lp(c, r, 8)[:, 2]; 
        P = np.linalg.norm(np.gradient(vp, 1/r, axis=0), axis=1); sl_m = np.median([q[3] for q in F])*100
        oth = [q[3]*100 for q in F]
        print(f"{f.split('/')[-2][:7]} {f.split('/')[-1][:38]:38s} {len(z)/r:5.2f}s foot {S} {i/r:.2f}-{j/r:.2f} in {sp[a]:.1f} out {sp[b]:.1f} slow {sp[a:b+1].min():.1f} turn {ang(v[a],v[b]):5.0f} step {ang(v[i],v[j]):5.0f} push {d/((j-i)/r)/9.81:.1f}g  waist low {z[a:b+1].min()*100:.0f} of {stand*100:.0f}cm  slide {sl*100:.1f} (all {np.median(oth):.1f}/{np.percentile(oth,90):.1f}) gaps {100*max(v for k, v in g.items() if k != 'start'):.0f}%  empty start {100*g['start']:.2f}s")
