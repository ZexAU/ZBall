"""My own small strips, straight from the recording (his own size, no retarget): side and front by the way he faces at the first picture.
  python3 own_strip.py DATA OUT"""
import sys, numpy as np
from PIL import Image, ImageDraw
from rebuild import body, facing
D, O = sys.argv[1:3]; U = .0254 / .45; W, H, S = 120, 170, 78
B = [('Hips', 'Spine1'), ('Spine1', 'Neck'), ('Neck', 'Head'), ('Head', 'Head_end')] + [(s + a, s + b) for s in ('Left', 'Right') for a, b in (('UpLeg', 'Leg'), ('Leg', 'Foot'), ('Foot', 'ToeBase'), ('ToeBase', 'ToeBase_end'), ('Arm', 'ForeArm'), ('ForeArm', 'Hand'))]
def strip(name, path, unit, skip, a, z, n, clock=1):
    P, f, leg = body(path, unit, skip); fw, r = facing(P); i0 = int(a * f); F, R = fw[i0], r[i0]; idx = np.linspace(a * f, min(z * f, len(fw) - 1), n).astype(int); im = Image.new('RGB', (W * n, 2 * H), 'white'); g = ImageDraw.Draw(im)
    fl = min(np.percentile(P[s + 'ToeBase'][:, 1], 5) for s in ('Left', 'Right')) - .03
    for c, i in enumerate(idx):
        o = P['Hips'][i]
        for row, (ax, sg) in enumerate(((F, 1), (R, -1))):
            q = lambda k: (c * W + W / 2 + sg * ((P[k][i] - o)[[0, 2]] @ ax) * S, (row + 1) * H - 20 - (P[k][i][1] - fl) * S)
            g.line((c * W, (row + 1) * H - 20, c * W + W, (row + 1) * H - 20), fill='#aaa')
            for x, y in B:
                if x in P and y in P: g.line((*q(x), *q(y)), fill='#2b6cd4' if 'Left' in x else '#d4452b' if 'Right' in x else '#444', width=4)
        g.text((c * W + 4, 2 * H - 14), '%.2f s' % (i / f * clock), fill='black')
    g.text((3, 2), name, fill='black'); im.quantize(16).save('%s/%s.png' % (O, name.split()[0]))
import os; os.makedirs(O, exist_ok=True)
strip('102_28 0-5.85 s', D + '/cmu/102_28.bvh', U, 1, 0, 5.85, 16)
strip('139_33 file seconds 8.0-12.5 (true seconds are double)', D + '/cmu/139_33.bvh', U, 1, 8, 12.5, 14)
strip('140_06 0-6 s', D + '/cmu/140_06.bvh', U, 1, 0, 6, 12)
strip('Male1_C09 first hand 0-1.83 s', D + '/accad/x_Male1_bvh/Male1_C09_RunBackTurnRunForward.bvh', .01, 0, 0, 1.83, 14)
