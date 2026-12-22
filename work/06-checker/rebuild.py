"""Speed, strides, turn and foot slide of the clips the data leans on, from the files alone.
  python3 rebuild.py DATA      (DATA holds cmu/ and accad/ as fetch.sh leaves them)
Lengths on the 1.90 m man (hip to ankle 0.947 m), as in 06-data.md. A foot is down when its toe joint is within 3 cm of
the lowest 5 % of its own heights and slower than 0.8 m/s (his own size), for 0.08 s or more: my rule, not the researcher's."""
import sys, numpy as np
from bvhown import load
G = 9.81
def smooth(x, k):
    k = max(1, int(round(k)) | 1); p = np.pad(x, [(k // 2, k // 2)] + [(0, 0)] * (x.ndim - 1), mode='edge')
    c = np.cumsum(np.concatenate([np.zeros((1,) + x.shape[1:]), p]), 0); return (c[k:] - c[:-k]) / k
def runs(m, least):
    e = np.flatnonzero(np.diff(np.r_[0, m.astype(int), 0])); return [(a, b - 1) for a, b in zip(e[::2], e[1::2]) if b - a >= least]
def body(path, unit, skip=0, fps=None):
    b = load(path); P = {k: v[skip:] * unit for k, v in b['P'].items()}; f = fps or 1 / b['dt']
    d = lambda a, c: np.median(np.linalg.norm(P[a] - P[c], axis=1))
    leg = np.mean([d(s + 'UpLeg', s + 'Leg') + d(s + 'Leg', s + 'Foot') for s in ('Left', 'Right')])
    return P, f, leg
def facing(P):
    r = P['RightUpLeg'] - P['LeftUpLeg']; r = r[:, [0, 2]] / np.linalg.norm(r[:, [0, 2]], axis=1)[:, None]
    # y up: forward = up x right turned so that right is his right
    fwd = np.c_[r[:, 1], -r[:, 0]]; return fwd, r
def down(P, f, foot, h=.03, v=.8):
    t = P[foot + 'ToeBase']; sp = np.linalg.norm(np.gradient(smooth(t, f * .03), axis=0), axis=1) * f
    return runs((t[:, 1] < np.percentile(t[:, 1], 5) + h) & (sp < v), max(2, int(.08 * f)))
def report(name, path, unit, skip=0, fps=None, a=0, z=None, change=False):
    P, f, leg = body(path, unit, skip, fps); s = .947 / leg; h = (P['LeftUpLeg'] + P['RightUpLeg']) / 2
    v2 = np.gradient(smooth(h[:, [0, 2]], f * .25 / 1), axis=0) * f * s; sp = np.linalg.norm(v2, axis=1); fwd, r = facing(P)
    A, Z = int(a * f), len(h) if z is None else min(len(h), int(z * f)); w = int(.3 * f); m = (A + Z) // 2
    vf, vr = (v2 * fwd).sum(1), (v2 * r).sum(1); q = slice(A, Z); yaw = np.degrees(np.unwrap(np.arctan2(fwd[:, 0], fwd[:, 1])))
    print('\n%s  file rate %.1f  pictures %d  %.2f s  leg %.3f m  scale %.3f' % (name, f, len(h), len(h) / f, leg, s))
    print('  speed start/middle/end %.2f / %.2f / %.2f  most %.2f   forward %.2f..%.2f  to his right %.2f..%.2f' % (sp[A:A + w].mean(), sp[m - w // 2:m + w // 2].mean(), sp[Z - w:Z].mean(), sp[q].max(), vf[q].min(), vf[q].max(), vr[q].min(), vr[q].max()))
    print('  hips %.0f-%.0f cm  turn %.0f deg (first to last)' % (h[q, 1].min() * s * 100, h[q, 1].max() * s * 100, yaw[Z - 1] - yaw[A]))
    if change: c = [i / f for i in range(A + 1, Z) if vr[i - 1] * vr[i] < 0]; print('  sideways speed passes zero at', np.round(c, 2))
    for foot in ('Left', 'Right'):
        t = P[foot + 'ToeBase'][:, [0, 2]] * 100; R = [(x, y) for x, y in down(P, f, foot) if y > A and x < Z]
        print('  %-5s down %2d: ' % (foot, len(R)) + '  '.join('%.2f-%.2f %.0f/%.0f' % (x / f, y / f, np.linalg.norm(t[y] - t[x]), np.linalg.norm(t[x:y + 1] - t[x], axis=1).max()) for x, y in R))
    return P, f, s, sp, vf, vr, yaw
def fall(path, unit, skip=0, fps=None):
    """Curve of the middle of the body while both feet are clear of the floor. Flights: both toes and ankles more than 5 cm over their low level."""
    P, f, leg = body(path, unit, skip, fps); out = []
    lo = [P[k][:, 1] - np.percentile(P[k][:, 1], 5) for k in ('LeftToeBase', 'RightToeBase', 'LeftFoot', 'RightFoot')]
    y = .6 * (P['LeftUpLeg'] + P['RightUpLeg'])[:, 1] / 2 + .4 * P['Neck'][:, 1]
    for x, e in runs(np.min(lo, 0) > .05, int(.12 * f)):
        t = np.arange(e - x + 1) / f; out.append((-2 * np.polyfit(t, y[x:e + 1], 2)[0], x / f, e / f))
    return out
if __name__ == '__main__':
    D = sys.argv[1]; U = .0254 / .45
    report('102_28', D + '/cmu/102_28.bvh', U, 1, change=True)
    for a, z in ((8.8, 11.4), (18.4, 20.7), (1.9, 3.5)): report('139_33 %.1f-%.1f' % (a, z), D + '/cmu/139_33.bvh', U, 1, a=a, z=z)
    for n, p in (('Male1_C09 first hand', 'x_Male1_bvh/Male1_C09_RunBackTurnRunForward'), ('Female1_C09 first hand', 'x_Female1_bvh/Female1_C09_RunBackwardsTurnRunForward'), ('Male2_C9 first hand', 'x_Male2_bvh/Male2_C9_RunBackwardsTurnRunForward')):
        report(n, '%s/accad/%s.bvh' % (D, p), .01, 0)
