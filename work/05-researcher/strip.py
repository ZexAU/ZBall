"""strip.py DIR OUT clip[:from:to[:n]] ... : a strip of each clip: from the side, from the front (both held to the way he runs at the start of it), and the path from above with the footprints. Blue is his left, red his right."""
import sys, os, numpy as np; from PIL import Image, ImageDraw; from clip import Clip
L, R, B = (40, 90, 200), (205, 60, 40), (70, 70, 75); CW, CH, S = 150, 200, 84
def cell(c, i, yaw):
    J = c.J; o = c.b[i]; cs, sn = np.cos(yaw), np.sin(yaw); im = Image.new('RGB', (2 * CW, 4 * CH), (244, 243, 238)); d = ImageDraw.Draw(im)
    for row, view in enumerate(('side', 'front')):
        def P(p):
            x, z = p[0] - o[0], p[2] - o[1]; f, l = x * sn + z * cs, x * cs - z * sn   # forward along the run, and his left
            h, dep = (f, l) if view == 'side' else (l, f); return (CW + 2 * S * h, (row + 1) * 2 * CH - 24 - 2 * S * p[1], -dep if view == 'side' else dep)
        y0 = (row + 1) * 2 * CH - 24; d.line([(0, y0), (2 * CW, y0)], fill=(170, 168, 160), width=2); seg = []
        for s, col in (('L', L), ('R', R)):
            for a, b, w in (('hip', 'knee', 17), ('knee', 'ankle', 13), ('ankle', 'heel', 9), ('heel', 'toe', 9), ('toe', 'tiptoe', 8), ('sh', 'elbow', 11), ('elbow', 'wrist', 9), ('wrist', 'tip', 8)): seg.append((J[a + s][i], J[b + s][i], w, col))
        for a, b, w in (('pelvis', 'spine', 24), ('spine', 'neck', 24), ('neck', 'head', 10), ('shL', 'shR', 16), ('hipL', 'hipR', 20)): seg.append((J[a][i], J[b][i], w, B))
        seg = [(P(a), P(b), w, q) for a, b, w, q in seg]; hd, no = P(J['head'][i]), P(J['nose'][i]); seg.append((hd, no, -17, B))
        for a, b, w, q in sorted(seg, key=lambda s: s[0][2] + s[1][2]):
            if w < 0: d.ellipse([a[0] + w, a[1] + w, a[0] - w, a[1] - w], fill=q); d.line([a[:2], b[:2]], fill=(240, 180, 40), width=8); continue
            d.line([a[:2], b[:2]], fill=q, width=w); r = w / 2
            for e in (a, b): d.ellipse([e[0] - r, e[1] - r, e[0] + r, e[1] + r], fill=q)
    im = im.resize((CW, 2 * CH), Image.BILINEAR); d = ImageDraw.Draw(im); d.text((4, 2), '%.2f s  %.1f m/s' % (i / 120, c.sp[i]), fill=(0, 0, 0)); return im
def top(c, a, b, yaw, w, h):
    im = Image.new('RGB', (w, h), (255, 255, 255)); d = ImageDraw.Draw(im); cs, sn = np.cos(yaw), np.sin(yaw); q = lambda p: np.stack([p[..., 0] * sn + p[..., 1] * cs, p[..., 0] * cs - p[..., 1] * sn], -1); pa = q(c.b[a:b]); lo, hi = pa.min(0) - .5, pa.max(0) + .5; k = min(w / (hi[0] - lo[0]), h / (hi[1] - lo[1])); T = lambda p: tuple(((q(p) - lo) * k * [1, -1] + [0, h]).tolist())
    d.line([T(p) for p in c.b[a:b]], fill=(120, 120, 120), width=2)
    for i in range(a, b, 12): x, y = T(c.b[i]); d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(0, 0, 0))
    for st in c.steps:
        i = (st['i0'] + st['i1']) // 2
        if st['i1'] > a and st['i0'] < b: s = st['s']; d.line([T(c.J['heel' + s][i][[0, 2]]), T(c.J['tiptoe' + s][i][[0, 2]])], fill=L if s == 'L' else R, width=6); x, y = T(c.J['heel' + s][i][[0, 2]]); d.text((x + 4, y + 3), '%.2f' % (st['i0'] / 120), fill=(0, 0, 0))
    d.text((4, 2), 'from above; a dot each 0.1 s; a foot with the time it lands; 1 m = the bar', fill=(0, 0, 0)); d.line([(6, 18), (6 + k, 18)], fill=(0, 0, 0), width=3); return im
if __name__ == '__main__':
    os.makedirs(sys.argv[2], exist_ok=True)
    for a in sys.argv[3:]:
        p = a.split(':'); c = Clip(sys.argv[1], p[0]); i0 = int(float(p[1]) * 120) if len(p) > 1 else 0; i1 = min(c.n - 1, int(float(p[2]) * 120)) if len(p) > 2 else c.n - 1; n = int(p[3]) if len(p) > 3 else 12; j = min(c.n - 1, i0 + 30); e = c.b[j] - c.b[i0]; yaw = np.arctan2(e[0], e[1]) if np.hypot(*e) > .15 else np.arctan2(*(c.b[i1] - c.b[i0]))
        W = Image.new('RGB', (n * CW, 2 * CH + 260 + 18), (255, 255, 255)); ImageDraw.Draw(W).text((4, 3), f'CMU {c.id}   pictures {i0}-{i1} at 120 a second   blue = left, red = right, yellow = nose   upper row from his right side, lower row from in front', fill=(0, 0, 0))
        for k, i in enumerate(np.linspace(i0, i1, n).astype(int)): W.paste(cell(c, i, yaw), (k * CW, 18))
        W.paste(top(c, i0, i1, yaw, n * CW, 260), (0, 2 * CH + 18)); W.save(f'{sys.argv[2]}/{c.id}.jpg', quality=72)
