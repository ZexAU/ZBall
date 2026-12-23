# infer.py: the ball worked out from the two palms alone. See results/19-data.md, part 1.
#   strokes(D): every push down of either palm. solve(D): which of them drove a ball, in order; when it left the hand, struck the floor and met a hand again.
import sys, glob, numpy as np
from arms import load, smooth
G, R, E = 9.81, 0.12, 0.80
# set on BallPlay-M (calib.py prints them): the ball leaves LATE s after the palm goes down fastest, DROP m under the palm, at V0 + V1 x the palm's fastest speed down; it is met when it comes up to MEET m under the palm
K = dict(LATE=0.08, DROP=0.22, V0=0.0, V1=1.57, MEET=0.09, UP0=0.075, UP1=0.20)
def strokes(D):
    out = []
    for h in 'LR':
        y = smooth(D['H'][h][:, 1], 3); v = np.gradient(y) * 120; n = len(y); i = 1
        while i < n - 1:
            if v[i] < 0 and (v[i - 1] >= 0 or i == 1):
                j = i
                while j < n - 1 and v[j] < 0: j += 1
                k = i + int(np.argmin(v[i:j + 1])); drop = y[i] - y[j]; whole = j < n - 2 and i > 1
                if -v[k] > 0.55 and drop > 0.05: out.append(dict(h=h, top=i, k=k, low=j, v=-v[k], drop=drop, whole=whole))
                i = j
            i += 1
    return sorted(out, key=lambda s: s['k'])
def flight(D, s, kk=K):
    """the ball of push s: release picture and height, floor picture, and for either hand the picture it would be met"""
    i = min(D['n'] - 1, s['k'] + int(round(kk['LATE'] * 120))); y0 = max(R + 0.02, D['H'][s['h']][i][1] - kk['DROP']); vd = kk['V0'] + kk['V1'] * s['v']; h = y0 - R
    vf = np.sqrt(vd * vd + 2 * G * h); td = (vf - vd) / G; vu = E * vf; meet = {}
    for q in 'LR':
        for t in np.arange(int(kk['UP0'] * 120), int(kk['UP1'] * 120) + 1) / 120:
            j = int(round(i + (td + t) * 120)); yb = R + vu * t - G * t * t / 2
            if j >= D['n']: break
            if yb >= D['H'][q][j][1] - kk['MEET'] or vu - G * t <= 0 or t >= kk['UP1'] - 0.005: meet[q] = j; break
    return dict(rel=i, floor=i + td * 120, meet=meet, y0=y0, vd=vd, vu=vu, td=td)
P = dict(held=0.265, least=0.3, gap0=0.42, gap1=1.05, best=0.68, wide=0.35, cost=1.0, turn=0.3, front=0.5)
def fronts(D, h, i):   # how far in front of and beside his hips the palm is, in his own frame
    d = D['H'][h][i] - D['pel'][i]; y = D['yaw'][i]; return d[0] * np.sin(y) + d[2] * np.cos(y), (d[0] * np.cos(y) - d[2] * np.sin(y)) * (1 if h == 'L' else -1)
def worth(D, s, p=P):
    f, side = fronts(D, s['h'], s['k']); back = min(fronts(D, s['h'], i)[0] for i in range(max(0, s['k'] - 42), min(D['n'], s['k'] + 24), 3)); s['back'] = back   # an arm that swings in a run goes behind the hips; one with a ball stays in front
    return 0.55 * s['v'] + 2.2 * s['drop'] + p['front'] * min(0.35, max(-0.3, f)) - p['cost'] - (0.4 if side < -0.05 else 0) - 7 * min(0.3, max(0, -0.08 - back))
def solve(D, p=P, kk=K):
    S = [s for s in strokes(D) if np.linalg.norm(D['H']['L'][s['k']] - D['H']['R'][s['k']]) > p['held']]; n = len(S)   # both hands a ball's width apart: he holds it
    if not n: return [], 0
    for s in S: s['w'] = worth(D, s, p); s['f'] = flight(D, s, kk)
    best = [s['w'] - 0.5 * max(0, s['k'] / 120 - 0.9) for s in S]; prev = [-1] * n
    for b in range(n):
        for a in range(b):
            g = (S[b]['k'] - S[a]['k']) / 120
            if g < p['gap0'] or g > p['gap1']: continue
            m = S[a]['f']['meet'].get(S[b]['h'])
            if m is None or m > S[b]['top'] + 14: continue    # it must be back in that hand before the hand goes down again
            hd = np.linalg.norm((D['H'][S[b]['h']][m] - D['H'][S[a]['h']][S[a]['f']['rel']])[[0, 2]]) / ((m - S[a]['f']['rel']) / 120); bv = np.linalg.norm((D['pel'][m] - D['pel'][S[a]['f']['rel']])[[0, 2]]) / ((m - S[a]['f']['rel']) / 120)
            c = best[a] + S[b]['w'] - ((g - p['best']) / p['wide']) ** 2 * 0.5 - (p['turn'] if S[a]['h'] != S[b]['h'] else 0) - 0.15 * max(0, abs(hd - bv) - 5)
            if c > best[b]: best[b] = c; prev[b] = a
    tail = [best[i] - 0.5 * max(0, (D['n'] - S[i]['k']) / 120 - 0.9) for i in range(n)]; i = int(np.argmax(tail)); sc = tail[i]; out = []
    while i >= 0: out.append(S[i]); i = prev[i]
    out.reverse()
    while out and out[0]['w'] < p['least']: out.pop(0)
    while out and out[-1]['w'] < p['least']: out.pop()
    tot = sum(s['w'] for s in out); return out, sc
def show(D):
    q, sc = solve(D); print(D['id'].ljust(34), '%.2f s  score %.2f |' % (D['n'] / 120, sc), '  '.join('%s %.2f>%s v%.1f d%.2f w%.1f' % (s['h'], s['f']['rel'] / 120, '/'.join('%s%.2f' % (a, b / 120) for a, b in s['f']['meet'].items()), s['v'], s['drop'], s['w']) for s in q)); return q, sc
if __name__ == '__main__':
    for id in sys.argv[2:]: show(load(f'{sys.argv[1]}/{id}.json'))
