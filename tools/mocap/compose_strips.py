# compose_strips.py DIR REF.json: stacks the game's screenshots (game_VIEW_K.png) over the reference skeleton at the same capture times
# into DIR/VIEW.png. REF.json: { "t": [...], "J": [ {joint: [x,y,z]} ... ] } in shares of height, +x left, +y up, +z forward (shot-ref-joints.json).
import json, sys, os
import numpy as np
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from PIL import Image, ImageDraw
d, refp = sys.argv[1], sys.argv[2]
T = json.load(open(os.path.join(d, 'times.json'))); R = json.load(open(refp))
B = [('pelvis','chest'),('chest','neck'),('neck','head'),('shL','shR'),('hipL','hipR'),('shL','elbowL'),('elbowL','wristL'),('wristL','tipL'),('shR','elbowR'),('elbowR','wristR'),('wristR','tipR'),('hipL','kneeL'),('kneeL','ankleL'),('ankleL','toeL'),('hipR','kneeR'),('kneeR','ankleR'),('ankleR','toeR')]
AX = {'side': (2, 1), 'front': (0, 1), 'top': (0, 2)}
for view in ['side', 'front', 'top']:
    a, b = AX[view]; ims = []
    for k, t in enumerate(T):
        g = Image.open(os.path.join(d, 'game_%s_%d.png' % (view, k))).convert('RGB')
        i = min(range(len(R['t'])), key=lambda q: abs(R['t'][q] - t)); J = R['J'][i]
        fig, ax = plt.subplots(figsize=(440 / 100, 560 / 100), dpi=100)
        # floor under the pelvis; jump height is out of the reference (the game owns it), so draw from the lowest ankle
        for p, q in B:
            if p in J and q in J:
                col = 'tab:red' if p.endswith('R') or q.endswith('R') else ('tab:blue' if p.endswith('L') or q.endswith('L') else 'k')
                ax.plot([J[p][a], J[q][a]], [J[p][b], J[q][b]], color=col, lw=3)
        h = J['head']; ax.plot([h[a]], [h[b]], 'o', color='k', ms=22, mfc='none')
        ax.set_aspect('equal'); ax.set_xlim(-0.8, 0.8); ax.set_ylim((-0.05, 1.55) if view != 'top' else (-0.8, 0.8)); ax.axis('off')
        ax.text(0, 0.0 if view == 'top' else -0.04, 'reference, capture t = %.2f s' % t, ha='center', fontsize=9)
        fig.canvas.draw(); r = Image.fromarray(np.asarray(fig.canvas.buffer_rgba())[:, :, :3])
        plt.close(fig)
        col = Image.new('RGB', (g.width, g.height + r.height), 'white'); col.paste(g, (0, 0)); col.paste(r.resize((g.width, r.height)), (0, g.height))
        ImageDraw.Draw(col).text((8, 6), 't = %.2f s' % t, fill='white'); ims.append(col)
    W = sum(i.width for i in ims); out = Image.new('RGB', (W, ims[0].height))
    x = 0
    for i in ims: out.paste(i, (x, 0)); x += i.width
    out.save(os.path.join(d, view + '.png'))
