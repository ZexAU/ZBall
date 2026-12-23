# mine2.py: second look at mine.js's runs, after reading the researcher's scripts: own free flight, jerks of the arm, jog, leg thickness, reach; and the recordings' bounces again from real-dribble.txt.
import json, glob, re, collections, os
import numpy as np
DT, G, R = 1/120, 9.81, .12; q = lambda a, p: float(np.percentile(a, p)) if len(a) else float('nan')
runs = [r for f in sorted(glob.glob('/tmp/t/mine-*.json')) for r in json.load(open(f))]
E = collections.defaultdict(lambda: collections.defaultdict(list))
def seg(p, a, b):
    d = b-a; k = np.clip(((p-a)*d).sum(1)/np.maximum(1e-9, (d*d).sum(1)), 0, 1); return np.linalg.norm(p-a-d*k[:, None], axis=1)
for r in runs:
    N = {n: i for i, n in enumerate(r['names'])}; X = r['rows']; b = np.array([x['b'] for x in X]); K = np.array([x['k'] for x in X]).reshape(len(b), -1, 3); K0 = np.array([x['k0'] for x in X]).reshape(len(b), -1, 3); h = np.array([x['h'] for x in X]); own = np.array([x['own'] for x in X]) == 'hand'; sp = np.linalg.norm([x['v'] for x in X], axis=1)
    es = [E[r['name']], E['ALL']]; i = 61; J = lambda n: K[:, N[n]]
    for e in es: e['top'].append(sp[-120:].mean())
    # own free flight: from the first two places after he let go, gravity and a bounce that gives back 0.8, nothing else
    while i < len(b)-1:
        if own[i-1] and not own[i]:
            j = i
            while j < len(b) and not own[j]: j += 1
            if j < len(b):
                v = (b[i+1]-b[i])/DT; v[1] += .5*G*DT; p = b[i].copy(); n = int(j-1-i); s = 4
                for _ in range(n*s):
                    v[1] -= G*DT/s; p = p+v*DT/s
                    if p[1] < R and v[1] < 0: p[1] = R+(R-p[1])*.8; v[1] *= -.8
                d = float(np.linalg.norm(p[[0, 2]]-b[j-1][[0, 2]]))
                for e in es: e['stray'].append(d*100)
            i = j
        i += 1
    dv = lambda Q: np.linalg.norm(Q[62:]-2*Q[61:-1]+Q[60:-2], axis=2).max(1)/DT
    A = [N[a+s] for a in ('elbow', 'wrist') for s in 'LR']; leg = np.min([seg(b, J(a+s), J(c+s)) for s in 'LR' for a, c in (('hip', 'knee'), ('knee', 'ankle'), ('ankle', 'toe'))], axis=0)
    sh = np.where((h > 0)[:, None], J('shL'), J('shR')); wr = np.where((h > 0)[:, None], J('wristL'), J('wristR')); el = np.where((h > 0)[:, None], J('elbowL'), J('elbowR'))
    u, w = el-sh, wr-el; ang = np.degrees(np.arccos(np.clip((u*w).sum(1)/np.linalg.norm(u, axis=1)/np.linalg.norm(w, axis=1), -1, 1))); level = (sh[:, 1]-wr[:, 1])
    for e in es:
        e['with'] += list(dv(K[:, A])); e['alone'] += list(dv(K0[:, A])); e['leg0'] += list(leg[61:] < .12); e['leg5'] += list(leg[61:] < .17); e['straight'] += list(((ang < 15) & own & (level < .25))[61:])
M = lambda x: 100*np.mean(x)
print('| case | speed at the end m/s | flights | more than 2 cm off my own free ball % | those: mid/most cm | arm joint changes speed in one picture, m/s p50/p99/most: with the ball | Trial A alone | ball in a leg %: bare line | leg 5 cm thick each way | ball held out on a straight arm near shoulder height % |')
for n in list(dict.fromkeys(sorted(k for k in E if k != 'ALL')))+['ALL']:
    e = E[n]; s = np.array(e['stray']); o = s[s > 2]
    print('|', n, f"| {np.mean(e['top']):.1f} | {len(s)} | {M(s>2):.1f} | {q(o,50):.0f}/{max(o) if len(o) else 0:.0f} | {q(e['with'],50):.2f}/{q(e['with'],99):.1f}/{max(e['with']):.1f} | {q(e['alone'],50):.2f}/{q(e['alone'],99):.1f}/{max(e['alone']):.1f} | {M(e['leg0']):.1f} | {M(e['leg5']):.1f} | {M(e['straight']):.1f} |")
# the recordings again, straight from the printed bounces
T = open(os.path.dirname(os.path.abspath(__file__))+'/../18-researcher/real-dribble.txt').read(); cid = ''; rec = []
for l in T.split('\n'):
    if 'pickle' in l: cid = l.split()[0]; continue
    if not l.startswith(' bounce') or re.search('pick2rrun_3|run2_5|run_4|042_018', cid): continue
    f = lambda k, s=l: (lambda m: None if not m or m.group(1) == '-' else float(m.group(1)))(re.search(k+r'\s+(-?[\d.]+|-)', s))
    rec.append((cid, f('bounce'), f('speed'), f('other'), f('next bounce'), f('top'), f('met'), -(f('let go') or 0)))
mv = [r for r in rec if r[2] > 1.5]; st = [r for r in rec if r[2] <= 1.5]
print('\nrecorded bounces, copies left out:', len(rec), '| over 1.5 m/s:', len(mv), '| slower:', len(st), '(the researcher used 9 and 10)')
print('moving: bounce after the other foot lands:', [None if r[3] is None else round(-r[3], 2) for r in mv], '-> within 0.1 s:', sum(r[3] is not None and abs(r[3]) <= .1 for r in mv), 'of', len(mv))
print('slow, no other-foot landing in the file (these the reading rule drops):', [(r[0][:22], r[1]) for r in st if r[3] is None])
g = lambda L: f"middle {np.median(L):.2f} ({min(L):.2f} to {max(L):.2f}), {len(L)}"
print('slow, all', len(st), ': bounce to bounce', g([r[4] for r in st if r[4]]), '| highest', g([r[5] for r in st]), '| in the air', g([r[6]+r[7] for r in st]))
