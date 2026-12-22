# strip.py JDIR OUT id[:t0:t1[:n]] ... : a strip a clip, top row from his left side (he goes or faces to the right), bottom row from the front. JDIR is load.js's OUT.
# left arm and leg blue, right red, trunk and head dark, ball orange (filled: the file says it is touched; ring: not; an orange arrow: it is above the picture, at that height). Under each picture: seconds from the clip's start; L or R: that foot is down.
import sys, json, os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
CW, CH, SS = 150, 236, 2; PX = 78.0
BONES = [('hipR', 'kneeR', 'R', 9), ('kneeR', 'ankleR', 'R', 7), ('heelR', 'tiptoeR', 'R', 6), ('ankleR', 'heelR', 'R', 5), ('shR', 'elbowR', 'R', 6), ('elbowR', 'wristR', 'R', 5), ('wristR', 'tipR', 'R', 4),
         ('pelvis', 'spine', 'T', 14), ('spine', 'mid', 'T', 14), ('mid', 'neck', 'T', 14), ('shL', 'shR', 'T', 7), ('hipL', 'hipR', 'T', 9), ('neck', 'head', 'T', 5),
         ('hipL', 'kneeL', 'L', 9), ('kneeL', 'ankleL', 'L', 7), ('heelL', 'tiptoeL', 'L', 6), ('ankleL', 'heelL', 'L', 5), ('shL', 'elbowL', 'L', 6), ('elbowL', 'wristL', 'L', 5), ('wristL', 'tipL', 'L', 4)]
COL = {'L': (40, 105, 215), 'R': (210, 55, 45), 'T': (70, 74, 84)}
font = ImageFont.load_default(size=11 * SS)
def heading(F, a, b):
    p0, p1 = np.array(F[a]['pelvis']), np.array(F[b]['pelvis']); d = p1 - p0
    if math.hypot(d[0], d[2]) > 1.2: return math.atan2(d[0], d[2])
    s = c = 0
    for i in range(a, b + 1, 6):
        h = np.array(F[i]['hipL']) - np.array(F[i]['hipR']); y = math.atan2(-h[2], h[0]); s += math.sin(y); c += math.cos(y)
    return math.atan2(s, c)
def strip(d, t0=None, t1=None, n=12):
    F = d['frames']; fps = d['fps']; a = 0 if t0 is None else int(t0 * fps); b = len(F) - 1 if t1 is None else min(len(F) - 1, int(t1 * fps)); yaw = heading(F, a, b)
    fw = np.array([math.sin(yaw), 0, math.cos(yaw)]); lf = np.array([math.cos(yaw), 0, -math.sin(yaw)])
    im = Image.new('RGB', (CW * n * SS, (CH * 2 + 14) * SS), (244, 244, 241)); dr = ImageDraw.Draw(im)
    for k in range(n):
        i = round(a + (b - a) * k / (n - 1)); J = F[i]; c = np.array(J['pelvis'])
        for row, (ax, dep) in enumerate([(fw, lf), (lf, fw)]):   # side: seen from his left, forward to the right. front: seen from ahead, his left on our right
            ox, oy = (k + .5) * CW * SS, ((row + 1) * CH - 14) * SS; dr.line([(k * CW * SS + 4, oy), ((k + 1) * CW * SS - 4, oy)], fill=(190, 190, 185), width=SS)
            P = lambda p: (ox + float(np.dot(np.array(p) - c, ax)) * PX * SS, oy - p[1] * PX * SS)
            items = [(float(np.dot((np.array(J[p]) + np.array(J[q])) / 2 - c, dep)), 'b', (p, q, col, w)) for p, q, col, w in BONES] + [(float(np.dot(np.array(J['head']) - c, dep)), 'h', None)]
            if d['ball']: items.append((float(np.dot(np.array(d['ball'][i]) - c, dep)), 'o', None))
            for _, t, v in sorted(items, key=lambda x: x[0]):
                if t == 'b': p, q, col, w = v; x, y = P(J[p]), P(J[q]); dr.line([x, y], fill=COL[col], width=w * SS); [dr.ellipse([z[0] - w * SS / 2, z[1] - w * SS / 2, z[0] + w * SS / 2, z[1] + w * SS / 2], fill=COL[col]) for z in (x, y)]
                elif t == 'h': x = P(J['head']); r = 0.115 * PX * SS; dr.ellipse([x[0] - r, x[1] - r, x[0] + r, x[1] + r], fill=(105, 110, 120)); y = P(J['nose']); front = np.dot(np.array(J['nose']) - np.array(J['head']), dep) > -0.03; r = 3 * SS; dr.ellipse([y[0] - r, y[1] - r, y[0] + r, y[1] + r], fill=(250, 215, 60) if front else (60, 60, 60))
                else:
                    x = P(d['ball'][i]); r = 0.121 * PX * SS * (d['scale'] if d['scale'] else 1)
                    if x[1] - r < (row * CH + 14) * SS:   # above this row: a mark at the top with the ball's height on the 1.90 m man, never drawn into the other row
                        X = min(max(x[0], (k * CW + 30) * SS), ((k + 1) * CW - 30) * SS); Y = (row * CH + 20) * SS; dr.polygon([(X, Y), (X - 5 * SS, Y + 8 * SS), (X + 5 * SS, Y + 8 * SS)], fill=(200, 100, 10)); dr.text((X, Y + 9 * SS), 'ball %.1f m' % d['ball'][i][1], fill=(200, 100, 10), font=font, anchor='mt')
                    elif k * CW * SS < x[0] < (k + 1) * CW * SS: dr.ellipse([x[0] - r, x[1] - r, x[0] + r, x[1] + r], fill=(238, 140, 40) if d['contact'][i] else None, outline=(200, 100, 10), width=2 * SS)
        down = ''.join(s for s in 'LR' if any(q['s'] == s and q['i0'] <= i < q['i1'] for q in d['steps']))
        dr.text(((k + .5) * CW * SS, (CH * 2 - 1) * SS), '%.2f  %s' % (i / fps, down or '-'), fill=(40, 40, 40), font=font, anchor='mt')
    dr.text((4 * SS, 2 * SS), d['id'], fill=(0, 0, 0), font=font); return im.resize((im.width // SS, im.height // SS), Image.LANCZOS)
if __name__ == '__main__':
    jd, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
    for a in sys.argv[3:]:
        q = a.split(':'); d = json.load(open(os.path.join(jd, q[0] + '.json'))); t = [float(x) if x else None for x in q[1:3]] + [None] * (3 - len(q[:3])); im = strip(d, t[0], t[1], int(q[3]) if len(q) > 3 else 12); name = q[0] + ('_%s-%s' % (q[1], q[2]) if len(q) > 2 else '') + '.jpg'; im.save(os.path.join(out, name), quality=72)
