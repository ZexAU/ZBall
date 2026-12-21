# CI7: closed-form checks behind CI7-check.md (run with: python3 -I race.py)
# 1) Sprint curve v = vmax(1 - e^(-t a0/vmax)) from a still start: 22.86 m time, and the head start
#    (metres already moving before the timer starts) needed to match combine times.
# 2) I7's CJ-case race (Table A) re-run: margin = defender hand time - ball time at his best point.
import numpy as np
def brentq(f, a, b):
    for _ in range(60):
        m = (a + b) / 2
        a, b = (m, b) if f(a) * f(m) > 0 else (a, m)
    return (a + b) / 2
def x_of(t, v0, a0, vm):
    k = a0 / vm; return vm * t - (vm - v0) / k * (1 - np.exp(-k * t))
def t_for(d, a0, vm, head=0.0, v0=0.0):
    ts = np.linspace(0, 8, 80001); xs = x_of(ts, v0, a0, vm)
    return np.interp(d + head, xs, ts) - np.interp(head, xs, ts)
print('22.86 m from still / with 0.5 m / 1.0 m head start')
for a0, vm in ((6.98, 8.3), (7.5, 8.5), (7.7, 9.0), (12, 8.0), (16, 9.0)):
    print(a0, vm, [round(t_for(22.86, a0, vm, h), 2) for h in (0, 0.5, 1.0)], '5 m:', round(t_for(5, a0, vm), 2))
for a0, vm in ((6.98, 8.3), (7.5, 8.5), (7.7, 9.0)):
    print('head start for 3.23 / 3.35 s at', a0, vm, [round(brentq(lambda h: t_for(22.86, a0, vm, h) - T, 0, 5), 2) for T in (3.23, 3.35)])
def margin(D, pv, pw, vm, a0, ws, off=3.0, run=3.0, react=0.25, hand=0.12, coast=False):
    r = 0.475 * ws; best = 9
    for s in np.linspace(0.3, D - 0.3, 400):
        tb = pw + s / pv; y0 = off - (run * react if coast else 0); dx = s - D / 2
        d = max(0, np.hypot(dx, y0) - r); v0 = run * y0 / np.hypot(dx, y0)
        ts = np.linspace(0, 6, 6001); th = react + (np.interp(d, x_of(ts, v0, a0, vm), ts) if d > 0 else 0) + hand
        best = min(best, th - tb)
    return best
P = {50: (10.5, 0.10), 75: (11.8, 0.07), 99: (13.5, 0.05)}
I7D = {50: (8.0, 12, 1.95), 75: (8.5, 14, 2.05), 99: (9.0, 16, 2.20)}
FVD = {50: (8.0, 6.3, 1.95), 75: (8.5, 7.0, 2.05), 99: (9.0, 7.7, 2.20)}
for name, Dd, coast in (('I7 bodies, frozen in lag (reproduces I7 Table A)', I7D, False),
                        ('I7 bodies, keeps running in lag', I7D, True),
                        ('F-V bodies, keeps running in lag', FVD, True)):
    print(name)
    for D in (4, 8, 12, 16):
        print(' ', D, [round(margin(D, *P[75], *Dd[k], coast=coast), 2) for k in (50, 75, 99)])
# What reading early is worth against a 50 -> 99 defender, measured bodies, 75 passer.
for run in (0.0, 3.0):
    for D in (8, 16):
        r50 = margin(D, *P[75], *FVD[50], run=run, coast=True); r99 = margin(D, *P[75], *FVD[99], run=run, coast=True)
        e1 = margin(D, *P[75], *FVD[99], run=run, coast=True, react=0.15); e3 = margin(D, *P[75], *FVD[99], run=run, coast=True, react=-0.05)
        print('running at', run, 'm/s, pass', D, 'm: 50->99 gains', round(r50 - r99, 3), '; reading 0.10 s early gains', round(r99 - e1, 3), '; 0.30 s early', round(r99 - e3, 3))
