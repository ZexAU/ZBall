"""measure.py TRK NPZ clip:from:to ... : the numbers of 06-data.md. Everything on the 1.90 m man (leg as in real.js), seconds in the file after its T pose is dropped.
 speed  hips over the floor, smoothed 0.25 s, mean of the first, middle and last 0.3 s, and the most; 'fwd' and 'left' = along and across the way his hips face
 landings  real-measure.js's rule (heel or ball under 4.5 cm and slower than 1.1 m/s for 0.06 s); whole strides = landings of the foot that lands most, less one
 slide  the ball of a foot from the first to the last moment it is down (under 4.5 cm, slower than 1.1 m/s): how far it ends from where it began, and the furthest it gets; 'core' = the same in the middle 60 % of that time"""
import sys, os, numpy as np
from strip import load, yaw, downs
from scan import sm, runs
def closed(b, gap=5):
    b = b.copy()
    for a, z in runs(~b, 1):
        if a > 0 and z < len(b) and z-a < gap: b[a:z] = True
    return b
def one(trk, spec):
    i, a, b = spec.split(':'); m, P = load(trk, i); n = m['n']; A, B = int(float(a)*120), min(n, int(float(b)*120)); y = np.unwrap(yaw(P)); ys = sm(y[:,None], 25)[:,0]
    v = np.gradient(sm(P['pelvis'], 31), axis=0)*120; sp = np.hypot(v[:,0], v[:,2]); fw = v[:,0]*np.sin(ys)+v[:,2]*np.cos(ys); lf = v[:,0]*np.cos(ys)-v[:,2]*np.sin(ys); D = downs(P); M = (A+B)//2; g = lambda q, k: float(q[max(A,k-18):min(B,k+18)].mean())
    f = np.stack([np.sin(ys), 0*ys, np.cos(ys)], 1); tr = P['neck']-P['pelvis']; lean = np.degrees(np.arctan2((tr*f).sum(1), tr[:,1]))[A:B]; h = P['pelvis'][A:B,1]*100; w = (P['wristL']+P['wristR'])/2-P['pelvis']; hw = w[A:B,1]*100; hf = (w*f).sum(1)[A:B]*100
    nose = P['nose']-P['head']; hy = np.degrees(np.angle(np.exp(1j*(np.arctan2(nose[:,0], nose[:,2])-y))))[A:B]; land, S = [], []
    for s in 'LR':
        d = closed(D[s])
        for p, q in runs(d, 7):
            if A <= p < B and p > 0: land.append((p/120, s))
        t = P['toe'+s][:, [0,2]]; u = np.r_[0, np.linalg.norm(np.diff(sm(t, 5), axis=0), axis=1)*120]; bd = closed((P['toe'+s][:,1] < .045) & (u < 1.1))
        for p, q in runs(bd[A:B], 12):
            c = t[A+p:A+q]; k = int(len(c)*.2); e = c[k:len(c)-k]; S.append((s, (A+p)/120, (q-p)/120, np.linalg.norm(c[-1]-c[0])*100, np.linalg.norm(c-c[0], axis=1).max()*100, np.linalg.norm(e-e[0], axis=1).max()*100, np.linalg.norm(np.median(c, 0)-c, axis=1).max()*100))
    land.sort(); cnt = {s: sum(l[1] == s for l in land) for s in 'LR'}; sw = P['pelvis'][A:B][:, [0,2]]; sway = (sw-sw.mean(0))*100
    print(f'\n{i} {A/120:.2f}-{B/120:.2f} s (of {n/120:.2f}); size x{m["fix"]["size"]*(1 if m["fix"].get("second_hand") else 1):.3f}, his leg {m["fix"].get("hisLeg",0):.3f} m')
    print(f'  speed start {g(sp,A):.2f} mid {g(sp,M):.2f} end {g(sp,B):.2f} most {sp[A:B].max():.2f} | fwd {fw[A:B].min():.1f}..{fw[A:B].max():.1f} left {lf[A:B].min():.1f}..{lf[A:B].max():.1f} | hips face {np.degrees(ys[A:B].min()-ys[A]):.0f}..{np.degrees(ys[A:B].max()-ys[A]):.0f}, end {np.degrees(ys[B-1]-ys[A]):.0f}')
    print(f'  landings {" ".join(f"{s}{t:.2f}" for t, s in land[:24])} -> {len(land)}, strides {max(0, max(cnt.values())-1)}, first {land[0][1] if land else "-"}; knees: hips {h.min():.0f}-{h.max():.0f} (middle {np.median(h):.0f}) cm; lean {np.percentile(lean,5):.0f}..{np.percentile(lean,95):.0f}; wrists over hips {np.median(hw):.0f}, ahead {np.median(hf):.0f} cm; head turns {np.percentile(hy,2):.0f}..{np.percentile(hy,98):.0f}')
    if S: z = np.array([x[2:] for x in S]); print(f'  slide, {len(S)} plants: end to end middle {np.median(z[:,1]):.1f} most {z[:,1].max():.1f}; furthest middle {np.median(z[:,2]):.1f} most {z[:,2].max():.1f}; core middle {np.median(z[:,3]):.1f} most {z[:,3].max():.1f} cm;', ' '.join(f'{x[0]}{x[1]:.1f}+{x[2]:.1f}s:{x[3]:.0f}/{x[4]:.0f}/{x[5]:.0f}' for x in sorted(S, key=lambda x: x[1])[:16]))
    print(f'  sway of hips: side-to-side spread {sway.std(0).max():.1f} cm, range {np.ptp(sway,0).max():.0f} cm; hips up and down {h.std():.1f} cm; feet apart {np.median(np.linalg.norm((P["ankleL"]-P["ankleR"])[A:B][:, [0,2]], axis=1))*100:.0f} cm')
if __name__ == '__main__': [one(sys.argv[1], s) for s in sys.argv[2:]]
