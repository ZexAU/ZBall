"""fall.py NPZ [subject ...]: how fast each person falls while both feet are off the floor, reading the file's own stamp (120 a second). 9.8 = stamp right; about 39 = recorded at 60."""
import sys, glob, os, re, numpy as np
W = dict(Hips=.15,Spine1=.35,Head=.08,LeftUpLeg=.05,RightUpLeg=.05,LeftLeg=.12,RightLeg=.12,LeftFoot=.03,RightFoot=.03,LeftForeArm=.025,RightForeArm=.025,LeftHand=.015,RightHand=.015)
def one(p):
    z = np.load(p); dt = float(z['dt']); com = sum(w*z[j][:,1] for j, w in W.items())/sum(W.values()); lo = np.minimum.reduce([z[s+j][:,1] for s in ('Left','Right') for j in ('ToeBase','ToeBase_end')]); fl = np.percentile(lo, 20); up = lo > fl+.05
    e = np.flatnonzero(np.diff(np.r_[0, up.astype(int), 0])).reshape(-1, 2); out = []
    for a, b in e:
        if a == 0 or b == len(up) or b-a < 9: continue
        if (b-a)*dt > 1.2: continue
        t = (np.arange(a, b)-(a+b)/2)*dt; c = np.polyfit(t, com[a:b], 2); r = com[a:b]-np.polyval(c, t)
        if r.std() < .004 and -2*c[0] > 3: out.append(-2*c[0])
    return out
want = sys.argv[2:]; S = {}
for p in sorted(glob.glob(sys.argv[1]+'/*.npz')):
    s = os.path.basename(p).split('_')[0]
    if not want or s in want: S.setdefault(s, []).extend(one(p))
for s, v in S.items():
    if v: print(f'{s}: {np.median(v):.1f} ({np.percentile(v,25):.1f}-{np.percentile(v,75):.1f}) n={len(v)}', end=' | ')
print('\nno flight found:', *[s for s, v in S.items() if not v])
