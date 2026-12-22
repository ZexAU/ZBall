"""scan_events.py NPZ_DIR INDEX > events.tsv : searches every clip for stops, turns right round and cuts, from the path of the hips alone.
Speeds are the real person's own m/s; 'game' is the same made bigger to the 1.90 m skeleton (leg 0.982 m unless given). SIXTY lists persons recorded at 60 a second."""
import sys, glob, os, re, numpy as np
def uf(a, w, axis=0, mode=None):   # running mean, ends held
    h = w // 2; p = np.concatenate([np.repeat(a[:1], h + 1, 0), a, np.repeat(a[-1:], h, 0)]); c = np.cumsum(p, 0); return (c[w:] - c[:-w]) / w
LEG = float(os.environ.get('LEG', 0.982)); SIXTY = set(os.environ.get('SIXTY', '').split(','))
idx = {}
for l in open(sys.argv[2], errors='replace'):
    m = re.match(r'(\d+_\d+)\s+(.*)', l.strip())
    if m: idx[m[1]] = m[2].strip()[:60]
G = [0, 1, 2, 3, 6, 7]
rows = []
for f in sorted(glob.glob(sys.argv[1] + '/*.npz')):
    c = os.path.basename(f)[:-4]; z = np.load(f); dt = 1 / 60 if c.split('_')[0] in SIXTY or c in ('121_08', '121_09', '121_11') else 1 / 120; P = z['P'].astype(float); n = len(P); k = LEG / float(z['leg'])
    if n < 40: continue
    w = max(3, int(round(.1 / dt))) | 1; b = P[:, 0, [0, 2]]; b = uf(uf(b, w, axis=0, mode='nearest'), w, axis=0, mode='nearest'); v = np.gradient(b, dt, axis=0); s = np.hypot(*v.T); s[:3] = s[3]; s[-3:] = s[-4]
    if s.max() > 12: s = np.minimum(s, 12)
    if s.max() * k < 2.5: continue
    N = lambda t: int(round(t / dt))
    # stops: last time above 4 (game) before a time under 1
    lo = s * k < 1.0; i = 0
    while i < n:
        if lo[i] and (i == 0 or not lo[i - 1]) and i > 5:
            a = i
            while a > 0 and s[a] * k < 4 and i - a < N(2.5): a -= 1
            pk = s[max(0, i - N(1.6)):i].max() * k
            if pk >= 3.0:
                j = i
                while j < n and lo[j]: j += 1
                p0 = max(0, i - N(1.6)) + int(np.argmax(s[max(0, i - N(1.6)):i])); q = s[p0:i] * k; ab = p0 + (np.where(q >= 0.9 * pk)[0][-1])
                rows.append(('stop', c, i * dt, pk, (i - a) * dt if s[a] * k >= 4 else -1, (i - ab) * dt, (j - i) * dt, 0, 0, idx.get(c, '')))
        i += 1
    # turns: heading of travel now against T seconds later
    best = {}
    for T in (.4, .7, 1.0, 1.4):
        m = N(T); g = N(.12)
        if n < m + 2 * g + 2: continue
        A = np.arange(g, n - m - g); a, e = v[A], v[A + m]; sa, se = s[A] * k, s[A + m] * k
        ang = np.degrees(np.arctan2(a[:, 0] * e[:, 1] - a[:, 1] * e[:, 0], (a * e).sum(1)))
        for name, lo_, hi_, vin, vout in (('180', 140, 181, 1.8, 1.8), ('135', 110, 140, 2.2, 1.6), ('90', 70, 110, 2.6, 1.8), ('45', 33, 70, 3.0, 2.2)):
            ok = (abs(ang) >= lo_) & (abs(ang) < hi_) & (sa >= vin) & (se >= vout)
            i = 0; J = np.where(ok)[0]
            while len(J):
                grp = J[J < J[0] + N(1.2)]; b0 = grp[np.argmax(np.minimum(sa, se)[grp] + .5 * sa[grp])]; mid = s[A[b0]:A[b0] + m] * k
                key = (name, round((A[b0] + m / 2) * dt / .8))
                if key not in best: best[key] = (name, c, (A[b0] + int(np.argmin(mid))) * dt, sa[b0], mid.min(), se[b0], T, ang[b0], 0, idx.get(c, ''))
                J = J[J >= J[0] + N(1.2)]
    rows += best.values()
print('kind\tclip\tt\ta\tb\tc\td\tang\tx\tlabel')
for r in rows: print('\t'.join(x if isinstance(x, str) else f'{x:.2f}' for x in r))
