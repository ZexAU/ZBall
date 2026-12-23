"""Trying to break the table: parts it calls free, and the body's place, which it calls not free."""
import numpy as np, rebuild as R
from breakit_f import ramp, bodyshift
FOOT = R.FOOT
for n in ('M2', 'M1'):
    C = R.Clip(n); J = C.J; print('==', n); print(C.show('as recorded', J))
    for cm in (8, 15):
        for nm, w in (('in 12%', C.w), ('in by landing (40%)', ramp(C, 0, 40, 100, 140)), ('in 0-70%, out 70-140%', ramp(C, 0, 70, 70, 140))):
            print(C.show('hips -%d cm, %s' % (cm, nm), bodyshift(C, [0, 0, -cm / 100], w)))
    for cm in (3, 8): print(C.show('hips +%d cm, in by landing' % cm, bodyshift(C, [0, 0, cm / 100], ramp(C, 0, 40, 100, 140))))
    w = ramp(C, 0, 40, 100, 140)
    for cm in (10, -10, 25, -25):
        K = bodyshift(C, C.way * cm / 100, w)
        for f in FOOT: K['L'+f] = J['L'+f] + ramp(C, 0, 36, 101, 130)[:, None] * C.way * cm / 100
        print(C.show('body AND push foot spot %+d cm on' % cm, K))
        print(C.show('   body alone %+d cm, same easing' % cm, bodyshift(C, C.way * cm / 100, w)))
    # body's place by a law: a five-power curve from place, speed and push at 0 % to those at lift; middle mark at the halt
    i0, i1 = np.searchsorted(C.t, C.t0), np.searchsorted(C.t, C.t1); p = np.array([J['pel'] @ C.way, J['pel'] @ C.side]).T
    dv = np.gradient(R.B.low(p, C.fs), 1/C.fs, axis=0); dd = np.gradient(dv, 1/C.fs, axis=0); T = (i1 - i0) / C.fs; t = np.arange(i1 - i0 + 1) / C.fs
    M = np.array([[1,0,0,0,0,0],[0,1,0,0,0,0],[0,0,2,0,0,0],[1,T,T**2,T**3,T**4,T**5],[0,1,2*T,3*T**2,4*T**3,5*T**4],[0,0,2,6*T,12*T**2,20*T**3]])
    law = np.stack([np.vander(t, 6, increasing=True) @ np.linalg.solve(M, [p[i0,k], dv[i0,k], dd[i0,k], p[i1,k], dv[i1,k], dd[i1,k]]) for k in (0, 1)], 1)
    off = np.zeros_like(p); off[i0:i1+1] = law - p[i0:i1+1]; d3 = off[:, :1] * C.way + off[:, 1:] * C.side
    K = bodyshift(C, [1, 1, 1]); q = lambda k, f: J[k] + f * d3
    for k in J:
        if k in ('x', 'y') or k[1:] in FOOT: K[k] = J[k]
        else: K[k] = q(k, .5 if k[1:] == 'kne' else 1)
    print(C.show('body by a smooth law, ends only', K), '  law against recording, most %.1f cm' % (np.abs(off).max() * 100))
    # free arm (inside, R): upper arm hangs, elbow 90 deg, fore-arm along the way the hips face
    for nm, arms, uni in (('free arm at the side, bent', 'R', 0), ('both arms', 'LR', 0)):
        K = dict(J); fw = np.c_[J['x'][:, :2], np.zeros(len(C.t))]; fw = R.B.unit(fw)
        for k in arms:
            la = np.median(np.linalg.norm(J[k+'elb'] - J[k+'sho'], axis=1)); lf = np.median(np.linalg.norm(J[k+'wri'] - J[k+'elb'], axis=1)); W = C.w[:, None]
            e = J[k+'sho'] + [0, 0, -la]; wr = e + fw * lf
            K[k+'elb'] = J[k+'elb'] * (1 - W) + e * W; K[k+'wri'] = J[k+'wri'] * (1 - W) + wr * W; K[k+'fin'] = K[k+'wri']
        print(C.show(nm, K)); sp = max(np.linalg.norm(np.gradient(K[k+'wri'] - K['pel'], 1/C.fs, axis=0), axis=1)[C.mv].max() for k in arms); print('      hand fastest against hips %.1f m/s, recorded %.1f' % (sp, max(np.linalg.norm(np.gradient(J[k+'wri'] - J['pel'], 1/C.fs, axis=0), axis=1)[C.mv].max() for k in arms)))
    K = dict(J); h = C.w * np.radians(50); K['head'] = R.rotz(J['head'], J['neck'], h); print(C.show('head looks 50 deg on', K))
