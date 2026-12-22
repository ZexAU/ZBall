"""scan.py NPZ INDEX: looks through every clip for the four movements by numbers alone (no labels). Speeds and lengths at the 1.90 m man's size (his leg 0.947 m). Prints one table a movement; writes scan.json."""
import sys, os, glob, json, re, numpy as np
from multiprocessing import Pool
LEG = 0.947
idx = {}
for l in open(sys.argv[2] if len(sys.argv) > 2 and sys.argv[2].endswith('.txt') else os.devnull, errors='replace'):
    m = re.match(r'(\d+_\d+)\t(.*)', l.strip());
    if m: idx[m[1]] = re.sub(r'\s+', ' ', m[2]).replace('CleanedGRS', '').strip()
def sm(v, n):
    if len(v) < 2*n+1: return v
    k = np.ones(n)/n; p = np.pad(v, ((n//2, n-1-n//2),)+((0,0),)*(v.ndim-1), 'edge'); return np.apply_along_axis(lambda x: np.convolve(x, k, 'valid'), 0, p)
def runs(b, mn):
    e = np.flatnonzero(np.diff(np.r_[0, b.astype(int), 0])); return [(a, z) for a, z in e.reshape(-1, 2) if z-a >= mn]
def one(p):
    i = os.path.basename(p)[:-4]; z = np.load(p); fps = 60 if i.split('_')[0] in ('143','141','106','75','88') else 120
    n = len(z['Hips']);
    if n < 40: return None
    ln = lambda a, b: np.median(np.linalg.norm(z[a]-z[b], axis=1))
    leg = (ln('LeftUpLeg','LeftLeg')+ln('LeftLeg','LeftFoot')+ln('RightUpLeg','RightLeg')+ln('RightLeg','RightFoot'))/2; k = LEG/leg
    P = {j: z[j]*k for j in z.files if j != 'dt'}
    toes = np.r_[P['LeftToeBase'][:,1], P['RightToeBase'][:,1]]; fl = np.percentile(toes, 10); hip = (P['LeftUpLeg']+P['RightUpLeg'])/2
    l = P['LeftUpLeg']-P['RightUpLeg']; l[:,1] = 0; l /= np.linalg.norm(l, axis=1)[:,None]+1e-9; f = np.stack([-l[:,2], 0*l[:,0], l[:,0]], 1)
    w = max(3, int(.3*fps)); hs = sm(hip, w); v = np.gradient(hs, axis=0)*fps; ls = sm(l, w); fs = sm(f, w); vl = (v*ls).sum(1); vf = (v*fs).sum(1); sp = np.hypot(v[:,0], v[:,2])
    h = hip[:,1]-fl; yaw = np.unwrap(np.arctan2(f[:,0], f[:,2]))
    r = dict(id=i, fps=fps, sec=n/fps, leg=leg, what=idx.get(i, '?'))
    pads = {}
    for s in ('Left','Right'):
        t = sm(P[s+'ToeBase'], 5); a = sm(P[s+'Foot'], 5); vt = np.linalg.norm(np.gradient(t, axis=0), axis=1)*fps; pads[s] = (t, vt)
    slow = (pads['Left'][1] < .25) & (pads['Right'][1] < .25) & (sp < .25)
    hands = np.maximum(0, 0)+ (P['LeftHand'][:,1]+P['RightHand'][:,1])/2 - hip[:,1]; hf = (((P['LeftHand']+P['RightHand'])/2-hip)*f).sum(1)
    sep = np.linalg.norm((P['LeftFoot']-P['RightFoot'])[:, [0,2]], axis=1)
    r['stand'] = [(round(a/fps,1), round(b/fps,1), round(float(h[a:b].mean()/ (LEG+.09)),3), round(float(hands[a:b].mean()),2), round(float(hf[a:b].mean()),2), round(float(sep[a:b].mean()),2), round(float(h[a:b].min()/(LEG+.09)),2)) for a, b in runs(slow, int(3*fps))]
    side = (np.abs(vl) > .8) & (np.abs(vl) > 1.5*np.abs(vf)); r['slide'] = [(round(a/fps,1), round(b/fps,1), round(float(vl[a:b][np.abs(vl[a:b]).argmax()]),1), round(float(h[a:b].mean()/(LEG+.09)),2)) for a, b in runs(side, int(.4*fps))]
    back = (vf < -.9) & (np.abs(vf) > 1.5*np.abs(vl)); r['back'] = []
    for a, b in runs(back, int(.4*fps)):
        q = vf[b:b+int(2*fps)]; r['back'].append((round(a/fps,1), round(b/fps,1), round(float(vf[a:b].min()),1), round(float(h[a:b].mean()/(LEG+.09)),2), round(float(q.max()),1) if len(q) else 0, int(np.degrees(np.ptp(yaw[max(0,b-int(.3*fps)):b+int(1.5*fps)])))))
    r['pivot'] = []
    for s, o in (('Left','Right'),('Right','Left')):
        t, vt = pads[s]; ot = pads[o][0]; a = 0
        # longest stays of the ball of one foot within 12 cm, low, while the hips turn and the other foot travels
        while a < n-10:
            b = a
            c = t[a][[0,2]]; d = np.hypot(t[a:,0]-c[0], t[a:,2]-c[1]); bad = np.flatnonzero((d > .12) | (t[a:,1]-fl > .08)); b = a+(bad[0] if len(bad) else n-a)
            if b-a > .8*fps:
                tr = np.degrees(np.ptp(yaw[a:b])); go = np.linalg.norm(np.diff(ot[a:b][:, [0,2]], axis=0), axis=1).sum(); st = len(runs(pads[o][1][a:b] > .6, int(.08*fps)))
                if tr > 80 and go > .8: r['pivot'].append((s[0], round(a/fps,1), round(b/fps,1), int(tr), round(float(go),1), st, round(float(h[a:b].mean()/(LEG+.09)),2)))
                a = b
            else: a += max(1, int(.1*fps))
    return r
if __name__ == '__main__':
    with Pool(4) as p: R = [r for r in p.map(one, sorted(glob.glob(sys.argv[1]+'/*.npz')), 20) if r]
    json.dump(R, open(sys.argv[3], 'w'), default=float)
    print(len(R), 'clips')
    for k in ('stand','slide','back','pivot'): print(k, sum(1 for r in R if r[k]))
