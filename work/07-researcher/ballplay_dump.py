# ballplay_dump.py MOTION OUT FILE.pt... : BallPlay-M clips to JSON (joints, ball, the file's own ball-touch flag, all as given: metres, z up, 60 a second).
# The falling of the ball, in m/s2, is measured in every stretch of 8 pictures or more with no touch and no bounce (0.2 m off the floor): 9.8 means 60 a second is right.
import sys, os, json
sys.path.insert(0, os.path.join(sys.argv[1], 'tools/mocap'))
from ballplay_loadpt import load
import numpy as np
F = 'Index1 Index2 Index3 Middle1 Middle2 Middle3 Pinky1 Pinky2 Pinky3 Ring1 Ring2 Ring3 Thumb1 Thumb2 Thumb3'.split()
arm = lambda s: [s + n for n in ['Thorax', 'Shoulder', 'Elbow', 'Wrist'] + F]
names = ['Pelvis', 'L_Hip', 'L_Knee', 'L_Ankle', 'L_Toe', 'R_Hip', 'R_Knee', 'R_Ankle', 'R_Toe', 'Torso', 'Spine', 'Spine2', 'Chest', 'Neck', 'Head'] + arm('L_') + arm('R_')
os.makedirs(sys.argv[2], exist_ok=True)
def rotm(v):
    a = np.linalg.norm(v)
    if a < 1e-9: return np.eye(3)
    k = v / a; K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
for p in sys.argv[3:]:
    d = np.asarray(load(p)).astype(float); pos = d[:, 165:324].reshape(-1, 53, 3); ball = d[:, 324:327]; con = np.round(d[:, 336]).astype(int); id = os.path.basename(p)[:-3]
    fall = []; n = len(d); i = 0; free = (con == 0) & (ball[:, 2] > 0.2)
    while i < n:
        if free[i]:
            j = i
            while j < n and free[j]: j += 1
            if j - i >= 12: t = np.arange(i + 2, j - 2) / 60; fall.append(round(-2 * np.polyfit(t, ball[i + 2:j - 2, 2], 2)[0], 2))
            i = j
        else: i += 1
    # the way the head looks: turns down the chain root, Torso, Spine, Spine2, Chest, Neck, Head (joint turns are in the bodies' own order, without the root)
    chain = [names.index(x) - 1 for x in ['Torso', 'Spine', 'Spine2', 'Chest', 'Neck', 'Head']]; hf = []
    for r in d:
        R = rotm(r[3:6])
        for c in chain: R = R @ rotm(r[9 + 3 * c:12 + 3 * c])
        hf.append((R @ np.array([0, 0, 1.0])).round(4).tolist())
    json.dump(dict(id=id, fps=60, names=names, pos=pos.round(4).tolist(), ball=ball.round(4).tolist(), contact=con.tolist(), fall=fall, headF=hf), open(os.path.join(sys.argv[2], id + '.json'), 'w'))
    b = pos[:, names.index('Pelvis')]; hd = np.array(hf)
