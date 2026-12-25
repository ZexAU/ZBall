"""real37.py ATHLETICSPOSE/raw_markers_in_world OUT.json : legs of real men running fast, over the whole stride.
AthleticsPose (Suzuki and others 2025, CC BY-NC-SA 4.0): used as a ruler only, no frame of it goes on our man.
sprint = sprinters' maximal-ish runs; running = distance runners; sd = starts. 60 pictures a second, raised to 240 by a cubic.
Angles in the plane he runs in: thigh, shin + = lower end ahead; knee bend; foot (heel to toe) 0 = level, -90 = toes straight down, below = toes to the back; ankle = 90 when the sole is square to the shin, more = pointed."""
import numpy as np, glob, sys, json
from scipy.interpolate import CubicSpline
D, OUT = (sys.argv + ["", ""])[1:3]
SIDE = dict(R=dict(hip=6, knee=9, ank=15, heel=18, toe=19, b1=20, b5=21, sh=68, el=73, wr=77), L=dict(hip=24, knee=27, ank=33, heel=36, toe=37, b1=38, b5=39, sh=53, el=58, wr=62))
N, FP = 100, 240
def unwrap(foot): return np.where(foot > 90, foot - 360, foot)
def load(f):
    m = np.load(f)[:, :84] / 1000.0; ok = ~(np.abs(m).max(axis=(1, 2)) > 50); m = m[ok]
    fps = 30 if '/running/' in f and '20250126' in f else 60  # fps37.py: those fall as at 30
    t = np.arange(len(m)) / fps; T = np.arange(0, t[-1], 1 / FP); return T, CubicSpline(t, m, axis=0)(T)
def leg(m, s, fx):
    k = SIDE[s]; P = {n: m[:, i] for n, i in k.items()}; x = lambda a: a @ fx
    ang = lambda a, b: np.degrees(np.arctan2(x(b) - x(a), -(b[:, 2] - a[:, 2])))
    th, sh = ang(P['hip'], P['knee']), ang(P['knee'], P['ank']); ball = (P['b1'] + P['b5']) / 2
    foot = np.degrees(np.arctan2(P['toe'][:, 2] - P['heel'][:, 2], x(P['toe']) - x(P['heel']))); foot = np.where(foot > 100, foot - 360, foot)
    v = np.linalg.norm(np.gradient(ball, 1 / FP, axis=0), axis=1); low = np.minimum(P['toe'][:, 2], ball[:, 2])
    return dict(th=th, sh=sh, knee=th - sh, foot=foot, ankle=90 - foot + sh, v=v, low=low, ax=x(P['ank']) - x(P['hip']), ay=P['ank'][:, 2], hy=P['hip'][:, 2], leg=np.linalg.norm(P['hip'] - P['knee'], axis=1).mean() + np.linalg.norm(P['knee'] - P['ank'], axis=1).mean(), bx=x(ball), hipx=x(P['hip']),
      ua=ang(P['sh'], P['el']), el=180 - (ang(P['el'], P['wr']) - ang(P['sh'], P['el'])))
def downs(L):
    fl = np.percentile(L['low'], 3); d = (L['low'] < fl + 0.035) & (L['v'] < 2.6); runs = []; i = 0
    while i < len(d):
        if d[i]:
            j = i
            while j + 1 < len(d) and (d[j + 1] or (j + 3 < len(d) and d[j + 3])): j += 1
            if j - i > 0.05 * FP: runs.append((i, j))
            i = j + 1
        else: i += 1
    return runs
def main():
    R = []
    for kind in ['sprint', 'running', 'sd']:
        for f in sorted(glob.glob(f'{D}/{kind}/*/*.npy')):
            T, m = load(f)
            if len(m) < 40: continue
            d = m[-1, 0] - m[0, 0]; fx = d / np.linalg.norm(d); fx[2] = 0; fx /= np.linalg.norm(fx)
            for s in 'LR':
                L = leg(m, s, fx); O = leg(m, 'R' if s == 'L' else 'L', fx); r = downs(L); px = m[:, 0] @ fx; tr = np.degrees(np.arctan2((m[:, 46] - m[:, 0]) @ fx, m[:, 46, 2] - m[:, 0, 2]))
                for (a, e), (b, _) in zip(r, r[1:]):
                    P = (b - a) / FP; v = (px[b] - px[a]) / P
                    if not 0.3 < P < 0.9: continue
                    ix = np.linspace(a, b, N + 1); g = lambda q: np.interp(ix, np.arange(len(q)), q)
                    R.append(dict(kind=kind, who=f.split('/')[-2], file=f.split('/')[-1], side=s, v=v, P=P, rate=2 / P, down=(e - a) / FP, ahead=(L['bx'][a] - L['hipx'][a]), behind=(L['bx'][e] - L['hipx'][e]), leg=L['leg'], trunk=float(tr[a:b].mean()), t0=a / FP, x0=float(px[a] - px[0]), sp=float(m[:, 2, 2][a:b].min()), c={k: g(L[k]).round(3).tolist() for k in ['th', 'sh', 'knee', 'foot', 'ankle', 'ax', 'ay', 'hy', 'ua', 'el']}))
    json.dump(R, open(OUT, 'w')); return R
if __name__ == '__main__':
    R = main(); q = lambda a: f'{np.mean(a):.0f}±{np.std(a):.0f}'
    print('who, group | strides | m/s | steps/s | down s | thigh ahead, behind | knee most | shin back most | foot most back | past straight down % | past -120 % | ankle most open, least open in the air | ankle highest over the floor / leg, most behind hip / leg | lands ahead, leaves behind m | trunk')
    for kind in ['sprint', 'running', 'sd']:
        for w in sorted({r['who'] for r in R if r['kind'] == kind}) + ['ALL']:
            S = [r for r in R if r['kind'] == kind and (w == 'ALL' or r['who'] == w)]
            if not S: continue
            C = lambda k: np.array([r['c'][k] for r in S]); f = np.array([r['down'] / r['P'] for r in S]); air = np.array([[i / N > x + 0.05 for i in range(N + 1)] for x in f]); lg = np.array([r['leg'] for r in S])
            an = C('ankle'); print(kind, w, '|', len(S), '|', f"{np.mean([r['v'] for r in S]):.2f}", '|', f"{np.mean([r['rate'] for r in S]):.2f}", '|', f"{np.mean([r['down'] for r in S]):.3f}", '|', q(C('th').max(1)), q(-C('th').min(1)), '|', q(C('knee').max(1)), '|', q(-C('sh').min(1)), '|', q(C('foot').min(1)), '|', q(100 * (C('foot') < -90).mean(1)), '|', q(100 * (C('foot') < -120).mean(1)), '|', q(an.max(1)), q(np.where(air, an, 999).min(1)), '|', f"{np.mean(C('ay').max(1) / lg):.2f} {np.mean(-C('ax').min(1) / lg):.2f}", '|', f"{np.mean([r['ahead'] for r in S]):.2f} {np.mean([r['behind'] for r in S]):.2f}", '|', q([r['trunk'] for r in S]))
    for kind in ['sprint', 'running']:
        S = [r for r in R if r['kind'] == kind and (kind == 'sprint' or True)]
        if S:
            print('\nmean over the stride,', kind, 'n', len(S), 'v %.2f' % np.mean([r['v'] for r in S]), 'down %.2f' % np.mean([r['down'] / r['P'] for r in S]))
            for k in ['th', 'knee', 'sh', 'foot', 'ankle', 'ua', 'el']: print(k.ljust(6), ' '.join(f'{x:5.0f}' for x in np.mean([r['c'][k] for r in S], 0)[::5]))
