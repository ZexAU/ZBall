#!/usr/bin/env python3
"""strips.py OUT.jpg STEP START N 'WAY|{case}' ... : one row a case, a picture every STEP s from START s after the stick changes (or, with s: before the number, after the set move begins). Seen from the side he came along (he runs to the right), 25 degrees from above-front;
red = his left, blue = his right, a dot = that foot is held down, small ticks on the floor every 0.5 m stand still in the world."""
import sys, json, subprocess, os, numpy as np; from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__)); out, step, st0, n = sys.argv[1], float(sys.argv[2]), sys.argv[3], int(sys.argv[4]); rows = sys.argv[5:]; cw, ch, S = 128, 235, 100; im = Image.new('RGB', (cw * n, (ch + 14) * len(rows)), 'white'); D = ImageDraw.Draw(im); az = np.radians(28)
B = [('hip', 'knee'), ('knee', 'ankle'), ('ankle', 'heel'), ('heel', 'toe'), ('toe', 'tiptoe'), ('sh', 'elbow'), ('elbow', 'wrist'), ('wrist', 'tip')]
for r, a in enumerate(rows):
    w, c = a.split('|', 1); d = json.loads(subprocess.run(['node', H + '/' + os.environ.get('CASES', 'cases.js'), 'dump', w, c], capture_output=True, text=True, check=True).stdout); K = {k: i for i, k in enumerate(d['keys'])}; o = next((l['t'] for l in d['log'] if l['e'] in ('out',)), d['changed'] or next((l['t'] for l in d['log'] if l['e'] == 'hit'), None)) if not st0.startswith('s:') else d['tset']; s0 = float(st0.replace('s:', '')); y0 = r * (ch + 14); D.text((3, y0 + 1), w + '  ' + c + '   seconds since ' + ('the move began' if st0.startswith('s:') else 'the way out began, or the bump'), fill='black')
    for j in range(n):
        t = o + s0 + j * step; F = d['T'][min(len(d['T']) - 1, max(0, round(t * 120)))]; P = np.array(F['P']); c0 = P[K['pelvis']]; ox = cw * j + cw / 2; fl = y0 + 14 + ch - 30
        def X(p): q = p - np.array([c0[0], 0, c0[2]]); h = q[2] * np.cos(az) + q[0] * np.sin(az); dp = q[0] * np.cos(az) - q[2] * np.sin(az); return (ox + h * S, fl - p[1] * S + dp * S * 0.22)
        for g in np.arange(np.floor(c0[2] * 2) / 2 - 1, c0[2] + 1.5, 0.5):
            x, y = X(np.array([c0[0], 0, g])); 
            if cw * j < x < cw * (j + 1): D.line((x, y - 3, x, y + 3), fill=(150, 150, 150) if abs(g % 1) > .01 else (0, 0, 0), width=2)
        g = lambda k: X(P[K[k]]); D.line([g('pelvis'), g('spine'), g('mid'), g('neck')], fill='black', width=3); D.line([g('hipL'), g('hipR')], fill='black', width=3); D.line([g('shL'), g('shR')], fill='black', width=3)
        for s, col in (('R', (30, 80, 200)), ('L', (210, 40, 40))):
            for p, q in B: D.line([g(p + s), g(q + s)], fill=col, width=3)
            if F['on'][s]: x, y = g('toe' + s); D.ellipse((x - 4, y + 5, x + 4, y + 13), fill=col)
        x, y = g('head'); D.ellipse((x - 11, y - 11, x + 11, y + 11), outline='black', width=2); D.line([(x, y), g('nose')], fill='black', width=3); D.text((cw * j + 3, y0 + 14), '%.2f%s' % (t - o, '' if F['pct'] is None else '  %d%%' % round(F['pct'] * 100)), fill='gray')
im.save(out, quality=85)
