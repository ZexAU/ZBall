# hidden2.py BPDIR INFERDIR: same test, his method with my palms, for three places of the palm and with the lateness set again; clips cut soon after the last bounce or not. Shows how much the 28 of 30 hangs on the numbers being fitted to one way of taking the palm.
import sys, io, contextlib, glob, numpy as np
with contextlib.redirect_stdout(io.StringIO()): import hidden as h
infer = h.infer; ps = [p for p in sorted(glob.glob(sys.argv[1] + '/*.pt')) if h.os.path.basename(p)[:7] in h.USED]
base = h.read
def rd(p, j):
    D = base(p); z = h.zipfile.ZipFile(p); a = np.frombuffer(z.read([n for n in z.namelist() if n.endswith('data/0')][0]), '<f4').reshape(-1, 337); b = a[:, 165:324].reshape(-1, 53, 3)
    D['H'] = {k: h.up(np.stack([q[:, 1], q[:, 2], q[:, 0]], 1).astype(float)) for k, q in (('L', (b[:, 17] + b[:, 17 + j]) / 2), ('R', (b[:, 36] + b[:, 36 + j]) / 2))}; return D
print('palm = middle of wrist and finger joint j; late s; found of; right hand; made up after a cut 0.2 s past the last catch / uncut; floor off s 50/90, lean')
for j in (4, 5, 6):
    for late in (.04, .06, .08):
        infer.K['LATE'] = late; r = []
        for cut in (1, 0):
            f = n = hd = ex = 0; e = []
            for p in ps:
                D = rd(p, j); T = h.truth(D)
                if cut and 'layup' in p: m = T[-1][0] + 40; D.update(n=m, H={k: v[:m] for k, v in D['H'].items()}, pel=D['pel'][:m], yaw=D['yaw'][:m])
                q, _ = infer.solve(D); un = set()
                for fl, a, b in T:
                    c = [(abs(s['f']['floor'] - fl) / 120, i) for i, s in enumerate(q) if i not in un]; d, i = min(c) if c else (9, 0); n += 1
                    if d > .2: continue
                    un.add(i); f += 1; hd += q[i]['h'] == a; e.append((q[i]['f']['floor'] - fl) / 120)
                ex += len(q) - len(un)
            r.append((f, n, hd, ex, e))
        (f, n, hd, ex, e), u = r; e = np.array(e); print(j, late, f, 'of', n, '| hand', hd, '| made up', ex, '/', u[3], '| %.3f %.3f %+.3f' % (np.median(abs(e)), np.percentile(abs(e), 90), e.mean()))
