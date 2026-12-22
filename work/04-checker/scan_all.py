"""scan_all.py OUT TAR_OR_DIR...: every BVH: the root's path only. One line a file: leg, size, top fitted speed over a whole 0.4 s window (pieces with a jump of the hips left out), longest time at 5, 5.5, 6, 7, 8 m/s, jog to sprint and sprint to jog."""
import sys, os, tarfile, io
from check_lib import slope_speed, held, OUR_LEG
import numpy as np, re
def one(name, text, cmu):
    u = .056444 if cmu else .01; m = re.search(r'Frames:\s*(\d+)\s+Frame Time:\s*([\d.eE+-]+)', text); 
    if not m: return None
    off = {n: np.linalg.norm([float(x) for x in o.split()[:3]]) for n, o in re.findall(r'JOINT\s+(\w+)\s*\{\s*OFFSET\s+([^\n]+)', text[:m.start()])}
    try: leg = sum(off[s+b] for s in ('Left', 'Right') for b in ('Leg', 'Foot'))/2*u
    except KeyError: return None
    dt = float(m.group(2)); rows = [l.split(None, 3)[:3] for l in text[m.end():].split('\n') if l.strip()]; X = np.array(rows, float)[1 if cmu else 0:]*u*OUR_LEG/leg
    if len(X) < .45/dt: return None
    d = np.hypot(*np.diff(X[:, [0, 2]], axis=0).T); bad = np.where((d/dt > 16) | (np.abs(np.diff(X[:, 1]))/dt > 16))[0]
    v = np.full(len(X), np.nan); st = [0, *(bad+1), len(X)]
    for a, b in zip(st, st[1:]):
        if b-a > .45/dt: v[a:b] = slope_speed(X[a:b, [0, 2]], dt)
    if np.all(np.isnan(v)): return None
    g = np.nan_to_num(v); q = lambda l: held(g, dt, l)
    w = int(2.5/dt); ch = []
    for nm, s in (('up', 1), ('down', -1)):   # 2 to 3.6 m/s and 4.7 or more within 2.5 s, never under 1.8 between; how long the jog was held within 2.3 to 3.9 before it
        h = g[::s]; hit = np.where(h >= 4.7)[0]
        if not len(hit): continue
        best = None
        for i in np.where((hit > 0) & (h[hit-1] < 4.7))[0]:
            k = hit[i]; lo = max(0, k-w); z = h[lo:k]; low = np.where(z < 1.8)[0]; z = z[low[-1]+1:] if len(low) else z; j = np.sum(z <= 3.6)
            if j: 
                fl = max((np.sum((z >= c) & (z <= c+.5)) for c in np.arange(1.8, 3.6, .1)))*dt; best = max(best or 0, fl)
        if best: ch.append(f'{nm}:{best:.2f}')
    return name, len(X), round(1/dt), leg, OUR_LEG/leg, np.nanmax(v), q(5), q(5.5), q(6), q(7), q(8), ' '.join(ch)
if __name__ == '__main__':
    out = open(sys.argv[1], 'w'); print('file\tn\trate\tleg\tsize\ttop\ts>=5\ts>=5.5\ts>=6\ts>=7\ts>=8\tchange (longest time inside a 0.5 m/s band of the jog, s)', file=out); n = 0
    def put(r):
        if r: print(r[0], *r[1:3], *(f'{x:.3f}' for x in r[3:5]), *(f'{x:.2f}' for x in r[5:11]), r[11], sep='\t', file=out)
    for src in sys.argv[2:]:
        if os.path.isdir(src):
            for d, _, fs in os.walk(src):
                for f in sorted(fs):
                    if f.lower().endswith('.bvh'): n += 1; put(one(f, open(os.path.join(d, f), errors='replace').read(), bool(re.match(r'\d+_\d+\.', f))))
        else:
            with tarfile.open(src, 'r|gz') as t:
                for m in t:
                    b = os.path.basename(m.name)
                    if re.match(r'\d+_\d+\.bvh$', b): n += 1; put(one(b, t.extractfile(m).read().decode('latin1'), True))
    print(n, 'files')
