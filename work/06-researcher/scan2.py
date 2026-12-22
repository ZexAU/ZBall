"""scan2.py NPZ INDEX: second, looser look. back: hips travel more than 120 degrees off the way he faces, over 1.3 m/s for 0.35 s (1.90 m man), and what comes in the 1.5 s after. pivot: one stay of the ball of a foot (within 12 cm), hips turn 80 degrees or more one way inside it; F = free foot goes round the front, R = round the back."""
import sys, os, glob, re, numpy as np
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from scan import sm, runs, idx, LEG
SIX = ('143','141','106','75','88')
def one(p):
    i = os.path.basename(p)[:-4]; z = np.load(p); fps = 60 if i.split('_')[0] in SIX else 120; n = len(z['Hips'])
    if n < fps//2: return i, [], []
    ln = lambda a, b: np.median(np.linalg.norm(z[a]-z[b], axis=1)); leg = (ln('LeftUpLeg','LeftLeg')+ln('LeftLeg','LeftFoot')+ln('RightUpLeg','RightLeg')+ln('RightLeg','RightFoot'))/2; k = LEG/leg
    P = {j: z[j]*k for j in z.files if j != 'dt'}; fl = np.percentile(np.r_[P['LeftToeBase'][:,1], P['RightToeBase'][:,1]], 10); hip = (P['LeftUpLeg']+P['RightUpLeg'])/2; h = hip[:,1]-fl
    l = P['LeftUpLeg']-P['RightUpLeg']; yaw = np.unwrap(np.arctan2(-l[:,2], l[:,0])); w = int(.25*fps)|1; ys = sm(yaw[:,None], w)[:,0]; v = np.gradient(sm(hip, w), axis=0)*fps; sp = np.hypot(v[:,0], v[:,2]); d = np.abs(np.angle(np.exp(1j*(np.arctan2(v[:,0], v[:,2])-ys))))
    B = []; up = P['Neck'][:,1]-hip[:,1] > .25
    for a, b in runs((d > np.radians(120)) & (sp > 1.3) & (h > .5) & (h < 1.12) & up, int(.35*fps)):
        e = slice(b, min(n, b+int(1.5*fps))); f = (sp*np.cos(d))[e]; B.append((round(a/fps,1), round(b/fps,1), round(float(sp[a:b].max()),1), round(float(h[a:b].mean()),2), 'then', round(float(f.max()),1) if f.size else 0, int(np.degrees(np.ptp(ys[max(0,b-w):e.stop])))))
    V = []
    for s, o in (('Left','Right'),('Right','Left')):
        t = P[s+'ToeBase']; ot = P[o+'ToeBase']; a = 0
        while a < n-10:
            g = np.hypot(t[a:a+4*fps,0]-t[a,0], t[a:a+4*fps,2]-t[a,2]); bad = np.flatnonzero((g > .12) | (t[a:a+4*fps,1]-fl > .07)); b = a+(bad[0] if len(bad) else len(g))
            if b-a > .5*fps:
                # biggest one-way turn inside
                y = ys[a:b]; lo = np.minimum.accumulate(y); hi = np.maximum.accumulate(y); upm, dn = (y-lo).max(), (hi-y).max(); go = np.linalg.norm(np.diff(ot[a:b][:, [0,2]], axis=0), axis=1).sum(); lift = ot[a:b,1].max()-fl
                for m, sg in ((upm, 1), (dn, -1)):
                    if m > np.radians(80) and go > .6: V.append((s[0], 'F' if (sg > 0) == (s == 'Left') else 'R', round(a/fps,1), round(b/fps,1), int(np.degrees(m)), round(float(go),1), round(float(h[a:b].mean()),2)))
                a = b
            else: a += max(1, int(.05*fps))
    return i, B, V
if __name__ == '__main__':
    with Pool(4) as p: R = p.map(one, sorted(glob.glob(sys.argv[1]+'/*.npz')), 20)
    skip = re.compile('salsa|dance|playground|flip|cartwheel|ballet|charleston|lindy|summersult|motorcycle', re.I)
    print('BACK'); [print(i, idx.get(i,'?')[:36], b, end=' | ') for b, i in sorted([(b, i) for i, B, V in R for b in B if not skip.search(idx.get(i,'?'))], key=lambda x: -x[0][2])[:80]]
    print('\nPIVOT, turn over 130'); [print(i, idx.get(i,'?')[:30], b, end=' | ') for b, i in sorted([(b, i) for i, B, V in R for b in V if not skip.search(idx.get(i,'?')) and b[4] > 130 and b[6] < 1.0], key=lambda x: (x[0][0], x[0][1], -x[0][4]))]
    from collections import Counter; print('\n', Counter((b[0], b[1]) for i, B, V in R for b in V))
