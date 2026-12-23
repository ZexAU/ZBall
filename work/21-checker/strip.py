"""strip.py OUT.png DATA LAB : every row one turn, 0.12 s apart, seen from the side of the way in; ACCAD first, then the fastest D54 turns by my own list."""
import sys, os, numpy as np, base64; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import stick as K
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
OUT, DATA, LAB = sys.argv[1:4]; LEG = .946865
B = [('Hips','Spine3'),('Spine3','Neck'),('Neck','Head'),('LeftShoulder','LeftArm'),('LeftArm','LeftForeArm'),('LeftForeArm','LeftHand'),('RightShoulder','RightArm'),('RightArm','RightForeArm'),('RightForeArm','RightHand'),('Hips','LeftUpLeg'),('LeftUpLeg','LeftLeg'),('LeftLeg','LeftFoot'),('LeftFoot','LeftToeBase'),('Hips','RightUpLeg'),('RightUpLeg','RightLeg'),('RightLeg','RightFoot'),('RightFoot','RightToeBase')]
PB = [('pelvis','neck'),('neck','head'),('shL','elbowL'),('elbowL','wristL'),('shR','elbowR'),('elbowR','wristR'),('shL','shR'),('pelvis','hipL'),('hipL','kneeL'),('kneeL','ankleL'),('ankleL','toeL'),('pelvis','hipR'),('hipR','kneeR'),('kneeR','ankleR'),('ankleR','toeR')]
rows = []
P = K.pool(LAB + '/work/20-researcher/pool-turns.js'); d = np.frombuffer(base64.b64decode(P['d']), '<i2').reshape(-1, len(P['keys']), 3) / 1000.; ix = {k: i for i, k in enumerate(P['keys'])}; o = 0; ac = []
for c in P['clips']:
    x = d[o:o + c['n']]; o += c['n']
    if c['n'] < 45: continue
    S = dict(hip=x[:, ix['pelvis']], toe={s: x[:, ix['toe' + s]] for s in 'LR'}, leg=LEG, rate=60., floor=.0285); T, sp, y, g = K.turns(S, 1.)
    for t in T: ac.append((t, c['id'], {k: x[:, i] for k, i in ix.items()}, sp, 60., PB))
for w in ('M1', 'M2', '102'): rows.append(sorted([a for a in ac if a[1].startswith(w) and a[0]['ang'] > 110], key=lambda a: -a[0]['vin'])[0])
al = []
for n in ('002', '003', '007', '009', '012'):
    S = K.bvh(f'{DATA}/D54_{n}.bvh'); k = LEG / S['leg']; T, sp, y, g = K.turns(S, k); fl = np.percentile(np.minimum(S['toe']['L'][:, 1], S['toe']['R'][:, 1])[g], 10); J = {a: (v - [0, fl, 0]) * k for a, v in S['P'].items()}
    T = sorted(T, key=lambda t: -t['vin']); rows += [(t, 'D54_' + n, J, sp, 120., B) for t in T[:2 if n == '002' else 1]]
fig, ax = plt.subplots(len(rows), 1, figsize=(17, 2.1 * len(rows)))
for a, (t, n, J, sp, r, bo) in zip(ax, rows):
    m = t['m']; H = J.get('Hips', J.get('pelvis')); q = int(.4 * r); w = H[max(0, m - int(.15 * r))] - H[max(0, m - q)]; w = w[[0, 2]] / (np.linalg.norm(w[[0, 2]]) + 1e-9)
    for i, dt in enumerate(np.arange(-.72, .85, .12)):
        f = m + int(dt * r)
        if f < 0 or f >= len(H): continue
        for p, z in bo:
            u, v = J[p][f] - H[m], J[z][f] - H[m]; col = '#d33' if 'Left' in z or z.endswith('L') else '#25a' if 'Right' in z or z.endswith('R') else '#333'; a.plot([i * 1.35 + u[[0, 2]] @ w * .5 + (u[[0,2]] - (H[f]-H[m])[[0,2]]) @ w * .5, i * 1.35 + v[[0, 2]] @ w * .5 + (v[[0,2]] - (H[f]-H[m])[[0,2]]) @ w * .5], [J[p][f][1], J[z][f][1]], color=col, lw=1.8)
        a.text(i * 1.35, 2.0, f'{sp[f]:.1f}', ha='center', fontsize=8)
    a.axhline(0, color='#999', lw=.6); a.set_ylim(-.1, 2.15); a.set_xlim(-1.2, 19.5); a.set_aspect('equal'); a.axis('off'); a.set_title(f"{n}  at {t['t']:.2f} s, in {t['vin']:.1f} out {t['vout']:.1f}, hips low {100*t['low']:.0f} cm", fontsize=9, loc='left')
plt.tight_layout(); plt.savefig(OUT, dpi=70)
