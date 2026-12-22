"""strip.py FILE OUT.jpg: my own small strip (side above, front below, 14 pictures) straight from the recording's joints, made bigger to our leg. Left blue, right red."""
import sys
from check_lib import *
from PIL import Image, ImageDraw
f, o = sys.argv[1:3]; b = bvh(f); cmu = bool(re.match(r'\d+_\d+', f.split('/')[-1])); P = {k: v[int(cmu):]*OUR_LEG/b['leg'] for k, v in b['P'].items()}; n = len(P['Hips']); dt = b['dt']; S = 80; W, H = 112, 185; im = Image.new('RGB', (14*W, 2*H+14), 'white'); g = ImageDraw.Draw(im)
hip = (P['LeftUpLeg']+P['RightUpLeg'])/2; k = max(1, int(.2/dt)); fl = np.percentile(np.r_[P['LeftToeBase'][:, 1], P['RightToeBase'][:, 1]], 3)
for i, t in enumerate(np.linspace(0, n-1, 14).round().astype(int)):
    d = (hip[min(n-1, t+k)]-hip[max(0, t-k)])[[0, 2]]; d /= np.hypot(*d); r = np.array([d[1], -d[0]])
    for row, ax in ((0, d), (1, r)):
        q = lambda N: (i*W+W/2+((P[N][t]-hip[t])[[0, 2]]@ax)*S, (row+1)*H-6-(P[N][t][1]-fl)*S)
        for s, c in (('Left', (40, 90, 200)), ('Right', (205, 50, 40))):
            g.line([q(s+x) for x in ('UpLeg', 'Leg', 'Foot', 'ToeBase')], fill=c, width=5); g.line([q(s+x) for x in ('Arm', 'ForeArm', 'Hand')], fill=c, width=3)
        g.line([q('Hips'), q('Spine1'), q('Neck'), q('Head')], fill=(60, 60, 60), width=7)
    g.text((i*W+4, 2*H), f'{t*dt:.2f}s', fill='black')
im.save(o, quality=72)
