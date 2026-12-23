# plot.py JDIR OUT.png id... : both palms' height over the floor (R orange, L blue, his own metres) against time; the ball's height grey and its touches marked below where the file has them.
import sys, numpy as np
from PIL import Image, ImageDraw
from arms import load
import infer
ids = sys.argv[3:]; W, H = 760, 190; cols = 2; im = Image.new('RGB', (W * cols, H * ((len(ids) + 1) // cols)), '#fff'); d = ImageDraw.Draw(im)
for k, id in enumerate(ids):
    D = load(f'{sys.argv[1]}/{id}.json'); x0, y0 = (k % cols) * W, (k // cols) * H; T = D['n'] / D['fps']; sx = 150 * min(1, 4.9 / T); X = lambda i: x0 + 8 + i / D['fps'] * sx; Y = lambda y: y0 + H - 14 - y * 105
    for q in range(int(T * 5) + 1): d.line((X(q / 5 * D['fps']), y0, X(q / 5 * D['fps']), y0 + H - 14), fill='#eee' if q % 5 else '#bbb')
    d.line((x0, Y(0), x0 + W, Y(0)), fill='#999'); d.text((x0 + 4, y0 + 2), id, fill='#000')
    if D['ball'] is not None:
        d.line([(X(i), Y(D['ball'][i][1])) for i in range(D['n'])], fill='#999', width=2)
        for i in range(D['n']):
            if D['c'][i]: d.line((X(i), y0 + H - 12, X(i), y0 + H - 6), fill='#333', width=3)
    q, sc = infer.solve(D)   # what was worked out: a bar where a hand has the ball, the ball's path dotted
    for a, s in enumerate(q):
        f = s['f']; r, m = f['rel'], f['meet'].get(q[a + 1]['h'] if a + 1 < len(q) else s['h'], D['n'] - 1); fl = f['floor']; col = '#1466c8' if s['h'] == 'L' else '#d8541e'
        st = 0 if a == 0 else q[a - 1]['f']['meet'].get(s['h'], 0); d.line((X(st), y0 + H - 4, X(r), y0 + H - 4), fill=col, width=4)
        for i in range(int(r), int(min(m, D['n'] - 1))):
            t = (i - r) / 120; t1 = (fl - r) / 120; y = f['y0'] - f['vd'] * t - 4.905 * t * t if i < fl else 0.12 + f['vu'] * (t - t1) - 4.905 * (t - t1) ** 2; d.ellipse((X(i) - 1, Y(y) - 1, X(i) + 1, Y(y) + 1), fill='#0a0')
    for h, c in (('L', '#1466c8'), ('R', '#d8541e')): d.line([(X(i), Y(D['H'][h][i][1])) for i in range(D['n'])], fill=c, width=2)
im.save(sys.argv[2])
