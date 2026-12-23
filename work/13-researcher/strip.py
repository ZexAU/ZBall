#!/usr/bin/env python3
"""strip.py OUT.jpg clip.json t0 t1 [n=10] [title] : a strip of our man from two sides: seen from the front of the way he came (top) and from the side (bottom). Red = his left. A grey line is the floor, a dot under a foot = that foot counts as down."""
import sys, numpy as np; from PIL import Image, ImageDraw; sys.path.insert(0, __file__.rsplit('/', 1)[0] if '/' in __file__ else '.'); import measure as M
def strip(out, f, t0, t1, n=10, title=''):
    d = M.load(f); J = d['J']; N = len(J['pelvis']); a, b = max(0, int(t0 * 120)), min(N - 1, int(t1 * 120)); I = np.linspace(a, b, n).round().astype(int)
    c = J['pelvis'][:, [0, 2]]; e = min(N - 1, a + 18); w = c[e] - c[a]; w = w / (np.linalg.norm(w) or 1)
    if np.linalg.norm(c[e] - c[a]) < 0.15: h = J['hipL'][a] - J['hipR'][a]; w = np.array([-h[2], h[0]]); w = w / np.linalg.norm(w)
    left = np.array([w[1], -w[0]]); S = 105; cw, ch = 150, 235; im = Image.new('RGB', (cw * n, 2 * ch + 18), 'white'); D = ImageDraw.Draw(im); D.text((4, 3), '%s  %s  %.2f-%.2f s   top: from in front, bottom: from his right side' % (title, d['file'], a / 120, b / 120), fill='black')
    bones = [('hip', 'knee'), ('knee', 'ankle'), ('ankle', 'heel'), ('heel', 'toe'), ('toe', 'tiptoe'), ('sh', 'elbow'), ('elbow', 'wrist'), ('wrist', 'tip')]
    for j, i in enumerate(I):
        for row, ax in ((0, -left), (1, w)):
            o = J['pelvis'][i][[0, 2]]; X = lambda k: (cw * j + cw / 2 + float((J[k][i][[0, 2]] - o) @ (left if row == 0 else w)) * S * (1 if row else 1), 18 + ch * (row + 1) - 16 - J[k][i][1] * S)
            fl = 18 + ch * (row + 1) - 16; D.line((cw * j + 3, fl, cw * j + cw - 3, fl), fill=(170, 170, 170))
            D.line([X('pelvis'), X('spine'), X('mid'), X('neck')], fill='black', width=3); D.line([X('hipL'), X('hipR')], fill='black', width=3); D.line([X('shL'), X('shR')], fill='black', width=3)
            for s, col in (('R', (30, 80, 200)), ('L', (210, 40, 40))):
                for p, q in bones: D.line([X(p + s), X(q + s)], fill=col, width=3)
                if any(z['s'] == s and z['i0'] <= i < z['i1'] for z in d['steps']): x, y = X('toe' + s); D.ellipse((x - 3, fl + 4, x + 3, fl + 10), fill=col)
            x, y = X('head'); r = d['headR'] * S; D.ellipse((x - r, y - r, x + r, y + r), outline='black', width=2); D.line([(x, y), X('nose')], fill='black', width=2)
        D.text((cw * j + 4, 20), '%.2f' % (i / 120), fill='gray')
    im.save(out, quality=82)
if __name__ == '__main__': a = sys.argv; strip(a[1], a[2], float(a[3]), float(a[4]), int(a[5]) if len(a) > 5 else 10, a[6] if len(a) > 6 else '')
