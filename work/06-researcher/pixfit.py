"""pixfit.py CLIP.json.gz ... : works out the skeleton behind fr4j4/pixel-series-mocap clips (they give turns only) from the planted feet: while a foot is marked down, the ball of it must not move.
Prints hip joint, thigh, shin and foot vectors, each in its own bone's axes, in metres; writes pixskel.json."""
import sys, gzip, json, numpy as np
def qm(q):
    q = np.asarray(q, float); q /= np.linalg.norm(q, axis=-1, keepdims=True); x, y, z, w = q.T
    return np.stack([1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w), 2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w), 2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)], -1).reshape(-1, 3, 3)
PAR = dict(Spine='Hips', Chest='Spine', UpperChest='Chest', Neck='UpperChest', Head='Neck')
for s in ('Left', 'Right'): PAR.update({s+'Shoulder':'UpperChest', s+'UpperArm':s+'Shoulder', s+'LowerArm':s+'UpperArm', s+'Hand':s+'LowerArm', s+'UpperLeg':'Hips', s+'LowerLeg':s+'UpperLeg', s+'Foot':s+'LowerLeg', s+'Toes':s+'Foot'})
def world(path):
    d = json.load(gzip.open(path)); F = d['frames']; R = {'Hips': qm([f['q'].get('Hips', [0,0,0,1]) for f in F])}
    for b, p in PAR.items(): R[b] = R[p] @ qm([f['q'].get(b, [0,0,0,1]) for f in F])
    return d, R, np.array([f['hips'] for f in F], float), {s: np.array([f['contactos'][s[0]] for f in F]) > .5 for s in ('Left', 'Right')}
if __name__ == '__main__':
    out = {}
    for s in ('Left', 'Right'):
        A, B = [], []
        for p in sys.argv[1:]:
            d, R, h, c = world(p); k = 4; ok = np.array([c[s][i:i+k+1].all() for i in range(len(h)-k)]); i = np.flatnonzero(ok)
            M = np.concatenate([R[b][i+k]-R[b][i] for b in ('Hips', s+'UpperLeg', s+'LowerLeg', s+'Foot')], 2); A.append(M.reshape(-1, 12)); B.append(-(h[i+k]-h[i]).reshape(-1))
        A, B = np.concatenate(A), np.concatenate(B); w = np.ones(len(B))
        for _ in range(8): x = np.linalg.lstsq(A*w[:,None], B*w, rcond=None)[0]; r = A@x-B; w = 1/np.sqrt(np.maximum(np.abs(r), .0005))
        print(s, 'hip', x[:3].round(3), 'thigh', x[3:6].round(3), 'shin', x[6:9].round(3), 'foot', x[9:].round(3), 'left over, middle mm', round(np.median(np.abs(r))*1000, 2), 'of', len(B)); out[s] = x.tolist()
    json.dump(out, open('pixskel.json', 'w'))
