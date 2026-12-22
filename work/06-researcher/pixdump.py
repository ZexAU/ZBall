"""pixdump.py TRK REFTRK CLIP.json.gz ... : an ACCAD or 100STYLE clip of fr4j4/pixel-series-mocap as a track like dump.js makes (1.90 m man, 120 a second, one picture put half way between each two of its 60). Lengths of our man are read from a dump.js track (102_28).
That copy has the planted feet nailed to the floor by its maker, so a foot's own slide can NOT be read from it."""
import sys, os, json, numpy as np
from pixfit import world
from strip import load
m, P = load(sys.argv[2], '102_28'); L = lambda a, b: float(np.median(np.linalg.norm(P[a]-P[b], axis=1)))
D = {k: L(*k) for k in [('pelvis','spine'),('spine','mid'),('mid','neck'),('shL','elbowL'),('elbowL','wristL'),('wristL','tipL'),('hipL','kneeL'),('kneeL','ankleL'),('shL','shR'),('hipL','hipR'),('neck','head')]}
up = float(np.median(P['ankleL'][:,1][P['toeL'][:,1] < .03])); KEYS = m['keys']; HEEL, BALL, TOE, ANK = .055, .155, .075, .085
def one(f):
    d, R, h, c = world(f); k = (D['hipL','kneeL']+D['kneeL','ankleL'])/(.43+.40); T = {}; Y = np.array([0, 1., 0]); ax = lambda b, v=Y: R[b] @ np.asarray(v, float); h = h*k
    hl = ax('Hips', [1,0,0]); T['pelvis'] = h; T['spine'] = h+ax('Hips')*D['pelvis','spine']; T['mid'] = T['spine']+ax('Spine')*D['spine','mid']; u3 = ax('UpperChest'); T['neck'] = T['mid']+u3*D['mid','neck']
    cl = ax('UpperChest', [1,0,0]); T['chest'] = T['mid']+u3*D['mid','neck']*.85; T['head'] = T['neck']+ax('Head')*D['neck','head']; T['nose'] = T['head']+ax('Head', [0,0,1])*.11; fix = 0
    for s, n, g in (('L','Left',1), ('R','Right',-1)):
        T['hip'+s] = h+hl*g*D['hipL','hipR']/2; T['knee'+s] = T['hip'+s]+ax(n+'UpperLeg')*D['hipL','kneeL']; T['ankle'+s] = a = T['knee'+s]+ax(n+'LowerLeg')*D['kneeL','ankleL']
        T['sh'+s] = T['chest']+cl*g*D['shL','shR']/2; T['elbow'+s] = T['sh'+s]+ax(n+'UpperArm')*D['shL','elbowL']; T['wrist'+s] = T['elbow'+s]+ax(n+'LowerArm')*D['elbowL','wristL']; T['tip'+s] = T['wrist'+s]+ax(n+'Hand')*D['wristL','tipL']
        f3 = ax(n+'Foot'); yaw = np.arctan2(f3[:,0], f3[:,2]); pit = np.arcsin(np.clip(f3[:,1], -1, 1)); rest = np.median(pit[c[n]]) if c[n].any() else np.median(pit); pit = pit-rest; cs, sn = np.cos(pit), np.sin(pit)
        at = lambda fw, u: np.stack([a[:,0]+np.sin(yaw)*(fw*cs-u*sn), a[:,1]+fw*sn+u*cs, a[:,2]+np.cos(yaw)*(fw*cs-u*sn)], 1); T['heel'+s], T['toe'+s], T['tiptoe'+s] = at(-HEEL, -ANK), at(BALL, -ANK), at(BALL+TOE, -ANK)
    dn = np.r_[T['toeL'][c['Left'],1], T['toeR'][c['Right'],1]]; fl = np.median(dn)-.015 if len(dn) else 0
    A = np.stack([T[j] for j in KEYS], 1); A[...,1] -= fl; B = np.empty((2*len(A)-1,)+A.shape[1:]); B[::2] = A; B[1::2] = (A[1:]+A[:-1])/2; return d, B, k, fl
if __name__ == '__main__':
    for f in sys.argv[3:]:
        d, B, k, fl = one(f); i = os.path.basename(f)[:-8]; B.astype('f4').tofile(f'{sys.argv[1]}/{i}.f32'); json.dump(dict(n=len(B), keys=KEYS, fall=[], fix=dict(size=k, floor=fl, second_hand=True), fps=60), open(f'{sys.argv[1]}/{i}.json', 'w'))
