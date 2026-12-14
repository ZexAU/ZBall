# plot_ref.py: draw a reference JSON (tools/mocap/extract.js) as side / front / top stick strips. python3 plot_ref.py REF.json OUT.png t0 t1 n
import json, sys
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
ref = json.load(open(sys.argv[1])); out = sys.argv[2]; t0, t1, n = float(sys.argv[3]), float(sys.argv[4]), int(sys.argv[5])
B = [('pelvis','chest'),('chest','neck'),('neck','head'),('shL','shR'),('hipL','hipR'),('shL','elbowL'),('elbowL','wristL'),('wristL','tipL'),('shR','elbowR'),('elbowR','wristR'),('wristR','tipR'),('hipL','kneeL'),('kneeL','ankleL'),('ankleL','toeL'),('hipR','kneeR'),('kneeR','ankleR'),('ankleR','toeR')]
views = {'side': (2, 1, 'forward ->'), 'front': (0, 1, 'body left <-'), 'top': (0, 2, 'x left / z fwd')}
fig, ax = plt.subplots(3, n, figsize=(2.0 * n, 9))
for c in range(n):
    t = t0 + (t1 - t0) * c / (n - 1); f = ref['frames'][min(len(ref['frames']) - 1, int(round(t * ref['fps'])))]['J']
    for r, (name, (a, bb, lab)) in enumerate(views.items()):
        A = ax[r][c]
        for p, q in B:
            col = 'tab:red' if p.endswith('R') or q.endswith('R') else ('tab:blue' if p.endswith('L') or q.endswith('L') else 'k')
            xs = [f[p][a], f[q][a]]; ys = [f[p][bb], f[q][bb]]
            
            A.plot(xs, ys, color=col, lw=2)
        h = f['head']; hx = h[a]; A.plot([hx], [h[bb]], 'o', color='k', ms=9, mfc='none')
        A.set_aspect('equal'); A.set_xlim(-0.7, 0.7); A.set_ylim((-0.1, 1.5) if name != 'top' else (-0.7, 0.7)); A.set_xticks([]); A.set_yticks([])
        if r == 0: A.set_title('%.2fs' % t, fontsize=8)
        if c == 0: A.set_ylabel(name)
plt.tight_layout(); plt.savefig(out, dpi=70)
