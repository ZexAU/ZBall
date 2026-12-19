#!/usr/bin/env python3
# nba.py (brief H1): how long NBA players keep a ball that was passed to them, from raw SportVU tracking (25 pictures a second, 2015-16; github.com/sealneaward/nba-movement-data).
#   python3 nba.py FOLDER_OF_7z [--csv FILE]          (pip install py7zr numpy). The games are not kept in this repo.
# A PASS CAUGHT: the ball leaves a man (over REACH from everybody, or going away at over FLY), and the next man it settles with is a team-mate: within NEAR of him and no longer flying.
# The same ruler reads our games: put run.js --film files in a folder of their own.
# The hold ends when it flies off again: a SHOT if it goes over 11 ft before anybody has it, else a PASS if a team-mate has it next. A DRIBBLE: the ball's lowest point under 1.3 ft while he has it.
import sys, glob, json, os, tempfile, collections
import numpy as np, py7zr
NEAR, REACH, FLY = 3.0, 4.0, 18.0     # ft, ft, ft/s
def rows(path):
    if path.endswith('.json'):                             # our own game (run.js --film 0,3000 --filmhz 25), in feet, read by the same ruler
        F = json.loads(open(path).readline())['frames']; k = 3.28084; M = []
        for f in F: M.append([1 if f['run'] else 2, f['t'] * 1000, f['g'], None, None, [[-1, -1, f['b'][0] * k, f['b'][2] * k, f['b'][1] * k]] + [[m[0][:4], i + 1, m[1] * k, m[2] * k, 0] for i, m in enumerate(f['men'])]])
        return M
    with tempfile.TemporaryDirectory() as d:
        with py7zr.SevenZipFile(path) as z: z.extractall(d)
        j = json.load(open(glob.glob(d + '/**/*.json', recursive=True)[0]))
    seen = {}
    for e in j['events']:
        for m in e['moments']:
            if len(m[5]) == 11 and m[5][0][0] == -1: seen[m[1]] = m
    return [seen[k] for k in sorted(seen)]
def spells(M):
    t = np.array([m[1] for m in M]) / 1000; q = np.array([m[0] for m in M]); gc = np.array([m[2] if m[2] is not None else -1 for m in M])
    B = np.array([m[5][0][2:5] for m in M], float); P = np.array([[p[2:4] for p in m[5][1:]] for m in M], float); ids = np.array([[p[1] for p in m[5][1:]] for m in M]); tm = np.array([[p[0] for p in m[5][1:]] for m in M])
    cut = np.flatnonzero((np.diff(t) > 0.1) | (np.diff(q) != 0)) + 1
    out = []
    for a, b in zip(np.r_[0, cut], np.r_[cut, len(t)]):
        if b - a < 50: continue
        T, b3, p, I, K, G = t[a:b], B[a:b], P[a:b], ids[a:b], tm[a:b], gc[a:b]
        v = np.zeros(len(T)); v[1:-1] = np.hypot(*(b3[2:, :2] - b3[:-2, :2]).T) / (T[2:] - T[:-2])
        d = np.hypot(p[:, :, 0] - b3[:, None, 0], p[:, :, 1] - b3[:, None, 1]); n = d.argmin(1); dn = d.min(1); i = np.arange(len(T))
        own = np.where((dn < NEAR) & (v < FLY) & (b3[:, 2] < 9.5), I[i, n], 0); team = dict(zip(I.ravel(), K.ravel()))
        fly = (dn > REACH) | (v >= FLY) | (b3[:, 2] > 10)
        S, k = [], 0                                        # spells of one man: [id, from, to], bridged over anything that is not a flight (a dribble runs away from him a little)
        while k < len(T):
            if own[k]:
                w = own[k]; e = k; m = k
                while m + 1 < len(T) and not (fly[m + 1] and (m + 2 >= len(T) or fly[min(m + 2, len(T) - 1)])):
                    m += 1
                    if own[m] == w: e = m
                    elif own[m] and own[m] != w and (own[m:m + 3] == own[m]).all(): break
                S.append([w, k, e]); k = max(e + 1, k + 1)
            else: k += 1
        # a gap in which the ball did not fly to anybody else is the same hold
        J = []
        for s in S:
            if J and J[-1][0] == s[0] and b3[J[-1][2]:s[1] + 1, 2].max() < 9 : J[-1][2] = s[2]
            else: J.append(s)
        for x, y, z in zip(J, J[1:], J[2:] + [None]):
            if team[x[0]] != team[y[0]] or x[0] == y[0]: continue
            gap = b3[x[2]:y[1] + 1]; dist = np.hypot(*(gap[-1, :2] - gap[0, :2])); ft = T[y[1]] - T[x[2]]
            if dist < 5 or ft < 0.1 or ft > 2.5 or gap[:, 2].max() > 14 or G[y[1]] == G[max(0, x[1])]: continue       # no hand-offs; the clock ran
            hold = T[y[2]] - T[y[1]]; low = np.flatnonzero(b3[y[1]:y[2] + 1, 2] < 1.3); nxt = b3[y[2]:(z[1] if z else min(len(T), y[2] + 50)) + 1, 2].max()
            kind = 'shot' if nxt > 11 else 'pass' if z and team[z[0]] == team[y[0]] and z[0] != y[0] else 'other'
            out.append(dict(hold=hold, flight=ft, dist=dist, dribble=(T[y[1] + low[0]] - T[y[1]]) if len(low) else None, kind=kind, back=bool(z and z[0] == x[0] and kind == 'pass'), clock=float(G[y[1]]), q=int(q[a])))
    return out
def qs(v): v = np.sort(np.array(v)); return f"n {len(v):5d}  5% {np.quantile(v,.05):.2f}  10% {np.quantile(v,.1):.2f}  25% {np.quantile(v,.25):.2f}  middle {np.median(v):.2f}  75% {np.quantile(v,.75):.2f}  mean {v.mean():.2f} | under 0.2 s {100*(v<.2).mean():.0f}%  0.3 s {100*(v<.3).mean():.0f}%  0.5 s {100*(v<.5).mean():.0f}%  1 s {100*(v<1).mean():.0f}%"
if __name__ == '__main__':
    A = []
    for f in sorted(glob.glob(sys.argv[1] + '/*.7z') + glob.glob(sys.argv[1] + '/*.json')):
        s = spells(rows(f)); A += [dict(r, game=os.path.basename(f)[:-3]) for r in s]; print(os.path.basename(f), len(s), 'passes caught', collections.Counter(r['kind'] for r in s), flush=True)
    print('flight of the pass      ', qs([r['flight'] for r in A])); print('pass length, ft         ', qs([r['dist'] for r in A]))
    print('kept the ball, all      ', qs([r['hold'] for r in A]))
    N = [r for r in A if r['dribble'] is None]
    for k in ('pass', 'shot'): print(f'catch to {k} gone, no dribble', qs([r['hold'] for r in N if r['kind'] == k]))
    print('catch to first bounce   ', qs([r['dribble'] for r in A if r['dribble'] is not None]))
    print('first thing seen (bounce, or the ball gone)', qs([r['dribble'] if r['dribble'] is not None else r['hold'] for r in A if r['kind'] != 'other' or r['dribble'] is not None]))
    P = [r for r in A if r['kind'] == 'pass']; print('passes straight back', sum(r['back'] for r in P), 'of', len(P), '; within 1 s of the catch', sum(r['back'] and r['hold'] < 1 for r in P))
    for lo, hi in ((0, .4), (.4, .6), (.6, .9), (.9, 9)): q = [r for r in N if r['kind'] == 'pass' and lo <= r['flight'] < hi]; print(f'  flight {lo} to {hi} s: catch to pass gone', qs([r['hold'] for r in q]) if q else '-')
    json.dump(A, open(sys.argv[sys.argv.index('--csv') + 1], 'w')) if '--csv' in sys.argv else None
