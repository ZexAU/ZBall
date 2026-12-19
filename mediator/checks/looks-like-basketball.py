#!/usr/bin/env python3
# Does 5v5 look like basketball? Counts what a blind watcher named on 19 Dec (branch overnight, docs/research/overnight/W1.md) on games already played: the track files a night keeps (M106).
# CJ, 19 Dec 14:03: a tool for after a series of major changes, not after every change; nothing in it is a priority or a target, and no bot ever reads it.
#   python3 mediator/checks/looks-like-basketball.py <folder with game-5v5-*.tsv.gz> [--explore 0] [--games 200] [--half 0|1: every other game, to see the spread]
# Distances in m, positions five times a second, so anything quicker than 0.2 s (the instant passes) is not counted. "Well into the front court": the man with the ball 3 m or more past half way.
import sys, gzip, glob, math, re, collections
a = sys.argv[1:]; opt = lambda k, d: type(d)(a[a.index(k) + 1]) if k in a else d
EX, NG, HALF = opt('--explore', 0.0), opt('--games', 200), opt('--half', -1)
files = sorted(glob.glob(a[0] + '/game-5v5-*.tsv*'), key=lambda f: int(re.search(r'-(\d+)\.tsv', f)[1]))
C = collections.Counter(); cross = []; G = 0; used = 0
for fn in files:
    if G >= NG: break
    R = []; P = []; H = None; ok = True
    for l in (gzip.open(fn, 'rt') if fn.endswith('gz') else open(fn)):
        f = l.rstrip('\n').split('\t')
        if f[0] == 'G' and abs(float(f[3]) - EX) > 1e-9: ok = False; break
        if f[0] == 'H' and f[1] == 'R': H = {k: i for i, k in enumerate(f[2:], 1)}
        elif f[0] == 'R': R.append(f)
        elif f[0] == 'P': P.append(f)
    if not ok: continue
    used += 1
    if HALF >= 0 and used % 2 != HALF: continue
    G += 1; seats = [k[:-2] for k in H if k.endswith('_x')]; v = lambda r, k: float(r[H[k]])
    way = lambda t: 1 if t == 'home' else -1
    # 1. with the ball well into the front court
    for r in R:
        h = r[H['has']]
        if r[H['phase']] != 'live' or r[H['inbound']] != '-' or h == '-': continue
        C['held'] += 1; s = way(h[:4]); X = {p: (s * v(r, p + '_x'), v(r, p + '_z')) for p in seats}
        C['knot'] += max(sum(math.dist(X[p], X[q]) < 2.5 for q in seats) for p in seats) >= 6
        if X[h][0] < 3: continue
        M = [X[p] for p in seats if p[:4] == h[:4] and p != h]
        C['front'] += 1; C['behind'] += any(m[0] < 0 for m in M); C['close'] += any(math.dist(m, X[h]) < 2.5 for m in M); C['rim'] += any(math.dist(m, (12.42, 0)) < 4.5 for m in M)
    # 2. jump shots: the ball leaves a man 3 m or more out and goes over 4.2 m
    i = 0
    while i < len(R) - 1:
        r = R[i]; h = r[H['has']]
        if not (h != '-' and R[i + 1][H['has']] == '-' and r[H['phase']] == 'live' and r[H['inbound']] == '-'): i += 1; continue
        j = i + 1; top = 0
        while j < len(R) and R[j][H['has']] == '-' and j - i < 18: top = max(top, v(R[j], 'by')); j += 1
        s = way(h[:4]); x, z = s * v(r, h + '_x'), v(r, h + '_z'); d = math.hypot(x - 12.42, z)
        if top > 4.2 and d > 3 and x > 0:
            C['jump'] += 1
            if d > 6.6: C['three'] += 1; C['corner'] += 14 - x < 3 and abs(z) > 5.5
            k = i                                                             # how long since the ball crossed half way
            while k > 0 and R[k][H['poss']] == r[H['poss']] and s * v(R[k], 'bx') > 0: k -= 1
            cross.append(v(r, 't') - v(R[k], 't'))
            for b in R[i + 2:min(j + 1, len(R))]:
                if math.hypot(s * v(b, 'bx') - 12.42, v(b, 'bz')) < 1.2 and v(b, 'by') < 3.6:
                    T = [(s * v(b, p + '_x'), v(b, p + '_z')) for p in seats if p[:4] == h[:4]]
                    C['seen'] += 1; C['norim'] += all(math.dist(m, (12.42, 0)) >= 4 for m in T); C['left'] += sum(m[0] < 0 for m in T); break
        i = j
    # 3. possessions
    B = collections.defaultdict(list)
    for r in R: B[r[H['poss']]].append(r)
    for p in P:
        C['poss'] += 1; C['oob'] += p[4] == 'out of bounds'
        q = B.get(p[1], []); had = [n for n, r in enumerate(q) if r[H['has']] != '-']
        if p[4] == 'out of bounds' and had and len(q) - 1 - had[-1] <= 1:
            n = had[-1]; who = q[n][H['has']]; m = n
            if who[:4] == p[2] and q[n][H['inbound']] == '-':
                while m > 0 and q[m - 1][H['has']] == who: m -= 1
                C['carried'] += (n - m + 1) * 0.2 <= 1
pc = lambda n, d: f"{100 * C[n] / max(1, C[d]):5.1f}%"; cross.sort()
print(f"{G} games at explore {EX:g} from {a[0]}")
for name, val in [
    ('Jump shot up: no attacker within 4 m of the rim when the ball gets there', pc('norim', 'seen')),
    ('Jump shot up: attackers already back in their own half (of 5)', f"{C['left'] / max(1, C['seen']):5.2f}"),
    ('Ball well into the front court: an attacker still in his own half', pc('behind', 'front')),
    ('  a team-mate within 2.5 m of the man with the ball', pc('close', 'front')),
    ('  a team-mate within 4.5 m of the rim', pc('rim', 'front')),
    ('Ball held anywhere: six or more of the ten within 2.5 m of one man', pc('knot', 'held')),
    ('Threes taken from a corner', pc('corner', 'three')),
    ('Jump shots: seconds since the ball crossed half way (median)', f"{cross[len(cross) // 2] if cross else 0:5.1f}"),
    ('Possessions that end out of bounds', pc('oob', 'poss')),
    ('  a man carries it out within a second of getting it', pc('carried', 'poss'))]: print(f"{val:>8}  {name}")
print(f"        ({C['seen']} jump shots, {C['front']} moments in the front court, {C['poss']} possessions)")
