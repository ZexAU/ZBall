# mine.py: reads /tmp/t/mine-*.json (from mine.js) and rebuilds questions 1 to 3 from the ball's path and the joints alone.
import json, glob, sys, collections
import numpy as np
DT, G, R = 1/120, 9.81, .12
runs = [r for f in sorted(glob.glob('/tmp/t/mine-*.json')) for r in json.load(open(f))]
runs.sort(key=lambda r: (r['name'], r['ph'], r['hand']))
q = lambda a, p: float(np.percentile(a, p)) if len(a) else float('nan')
def seg(p, a, b):
    d = b-a; k = np.clip(((p-a)*d).sum(1)/(d*d).sum(1), 0, 1); return a+d*k[:, None]
rows = collections.defaultdict(lambda: collections.defaultdict(list)); starts = {}; worst = []
for r in runs:
    N = {n: i for i, n in enumerate(r['names'])}; R_ = r['rows']
    b = np.array([x['b'] for x in R_]); K = np.array([x['k'] for x in R_]).reshape(len(b), -1, 3); K0 = np.array([x['k0'] for x in R_]).reshape(len(b), -1, 3)
    v = np.array([x['v'] for x in R_]); h = np.array([x['h'] for x in R_]); own = np.array([x['own'] for x in R_])
    J = lambda n: K[:, N[n]]
    vel = np.zeros_like(b); vel[1:] = (b[1:]-b[:-1])/DT; acc = np.zeros_like(b); acc[1:-1] = (b[2:]-2*b[1:-1]+b[:-2])/DT**2
    acc[0] = acc[1]; acc[-1] = acc[-2]
    f = acc+np.array([0, G, 0])                                    # what is not gravity: the push on the ball, per kg
    free = np.linalg.norm(f, axis=1) < .6
    floor = np.zeros(len(b), bool); hits = [i for i in range(2, len(b)-3) if b[i, 1] < R+.09 and vel[i, 1] < -.5 and vel[i+2, 1] > .5 and (vel[i-1, 1] < -.5)]
    hits = [i for j, i in enumerate(hits) if j == 0 or i-hits[j-1] > 5]
    for i in hits: floor[max(0, i-2):i+4] = True
    gaps, pt = [], []
    for s in 'LR':
        c = seg(b, J('wrist'+s), J('tip'+s)); pt.append(c); gaps.append(np.linalg.norm(b-c, axis=1)-R)
    gb = np.where(h > 0, gaps[0], gaps[1]); P = np.where((h > 0)[:, None], pt[0], pt[1]); g = np.minimum(*gaps)
    inhand = ~free & ~floor; o = own == 'hand'
    d = rows[r['name']]; D = [d, rows['ALL']]
    # skip the first 0.5 s
    ok = np.arange(len(b)) > 60
    push = f/np.maximum(1e-9, np.linalg.norm(f, axis=1))[:, None]; n = (b-P)/np.maximum(1e-9, np.linalg.norm(b-P, axis=1))[:, None]; ang = np.degrees(np.arccos(np.clip((push*n).sum(1), -1, 1)))
    m = ok & o; sp = np.linalg.norm(v, axis=1)
    # touch lengths by the path alone
    lens = []; k = 0; ih = inhand & (g < .06)
    while k < len(b):
        if ih[k]:
            e = k
            while e < len(b) and (ih[e] or (e+2 < len(b) and ih[e+1:e+3].any())): e += 1
            if k > 60 and e < len(b)-2 and e-k > 3: lens.append((e-k)*DT)
            k = e
        k += 1
    dd = np.linalg.norm(K-K0, axis=2)*100
    side = np.where(h > 0, 1, 0); arm = np.where(side[:, None], (dd[:, [N['elbowL'], N['wristL']]]), (dd[:, [N['elbowR'], N['wristR']]])); oth = np.where(side[:, None], dd[:, [N['elbowR'], N['wristR']]], dd[:, [N['elbowL'], N['wristL']]])
    legs = dd[:, [N[x] for x in ['pelvis', 'hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'toeL', 'toeR']]]
    # landings of a foot: my own rule, the lowest of heel and toe comes under 4 cm above that foot's lowest level and its forward speed falls under 1.2 m/s
    land = {}
    for s in 'LR':
        low = np.minimum(J('heel'+s)[:, 1], J('toe'+s)[:, 1]); base = np.percentile(low, 2); tv = np.r_[0, np.linalg.norm(np.diff(J('toe'+s)[:, [0, 2]], axis=0), axis=1)/DT]; hv = np.r_[0, np.linalg.norm(np.diff(J('heel'+s)[:, [0, 2]], axis=0), axis=1)/DT]
        dn = (low < base+.04) & (np.minimum(tv, hv) < 1.2); L = []; last = -99
        for i in range(1, len(dn)):
            if dn[i]:
                if i-last > 12: L.append(i)
                last = i
        land[s] = np.array(L)
    opp = lambda i: land['R' if h[i] > 0 else 'L']; same = lambda i: land['L' if h[i] > 0 else 'R']
    for e in D:
        e['runs'].append(1); e['held'] += list(o[ok]); e['heldpath'] += list(inhand[ok] & (g[ok] < .06)); e['gap'] += list(np.abs(gb[m])*100); e['lens'] += lens
        e['agree'] += list((o == ~(free | floor))[ok & ~floor]); e['pull90'] += list(ang[m] > 90); e['pull45'] += list(ang[m] > 45); e['force'] += list(np.linalg.norm(f[m], axis=1))
        e['steer'] += list((inhand & ~o & (gb > .06))[ok]); e['arm'] += list(arm[ok].ravel()); e['wrist'] += list(arm[ok][:, 1]); e['free'] += list(oth[ok].ravel()); e['legs'] += [float(legs.max())]
        e['trunk'] += list(dd[ok][:, [N['mid'], N['neck'], N['shL'], N['shR']]].ravel()); e['level'] += list((b[:, 1]-P[:, 1])[m]*100)
        e['shoulder'] += list((P[:, 1] > np.where(h > 0, J('shL')[:, 1], J('shR')[:, 1])-.1)[m])
        moving = [i for i in hits if i > 60 and sp[i] > 1.5]
        for i in moving:
            for key, L in (('opp', opp(i)), ('same', same(i))):
                if len(L): x = (i-L)*DT; e[key].append(float(x[np.argmin(abs(x))]))
        for i in np.where(ok & (sp > 1.5))[0][::4]:
            L = opp(i)
            if len(L): e['chance'].append(abs((i-L)*DT).min() <= .1)
        gaps2 = np.diff([i for i in hits if i > 60])*DT; e['period'] += list(gaps2[gaps2 < 1.5]); e['rest'] += [float(-vel[i+3, 1]/vel[i-1, 1]) for i in hits if i > 60]
        for i in hits:
            if i > 60 and i+4 < len(b): e['kick'].append(float(np.linalg.norm(vel[i+3, [0, 2]]-vel[i-1, [0, 2]])))
        e['jump'] += [float(np.linalg.norm(f[i]))*DT for i in range(61, len(b)-1) if o[i-1] and not o[i]]
        e['far'].append(float(np.linalg.norm(b[:, [0, 2]]-J('pelvis')[:, [0, 2]], axis=1).max()))
    if r['name'].startswith('start'):
        i0 = int(round((1+r['off'])*120))
        for t in (1.5, 4):
            w = np.where(sp[i0:] > t)[0]; starts.setdefault((r['name'], t), []).append(w[0]*DT if len(w) else np.nan)
names = [n for n in rows if n != 'ALL']+['ALL']; M = lambda x: 100*float(np.mean(x)) if len(x) else float('nan')
print(f'{len(runs)} runs; the first 0.5 s of each left out')
print('\nQ1 | case | runs | held % (its own note) | held % (by the path) | touch s mid | palm off cm p50/p99/most | within 2 cm % | bounce gives back | kick at the floor m/s p50/p99/most | bent in air % | jump at letting go m/s mid/p90/most | farthest from hips m')
for n in names:
    e = rows[n]; print('|', n, '|', len(e['runs']), f"| {M(e['held']):.0f} | {M(e['heldpath']):.0f} | {q(e['lens'],50):.2f} | {q(e['gap'],50):.1f}/{q(e['gap'],99):.1f}/{max(e['gap']):.1f} | {M(np.array(e['gap'])<2):.1f} | {q(e['rest'],50):.2f} | {q(e['kick'],50):.2f}/{q(e['kick'],99):.2f}/{max(e['kick']):.2f} | {M(e['steer']):.2f} | {q(e['jump'],50):.1f}/{q(e['jump'],90):.1f}/{max(e['jump']):.1f} | {max(e['far']):.2f} |")
print('\nIn the hand: could an open hand do it? angle between the push the ball needs and the way the palm faces it | case | over 45 deg % (slips) | over 90 deg % (would have to pull) | push m/s2 p50/p99/most | ball centre above the palm % | palm at shoulder height %')
for n in names:
    e = rows[n]; print('|', n, f"| {M(e['pull45']):.0f} | {M(e['pull90']):.0f} | {q(e['force'],50):.0f}/{q(e['force'],99):.0f}/{max(e['force']):.0f} | {M(np.array(e['level'])>0):.0f} | {M(e['shoulder']):.1f} |")
print('\nQ2 | case | legs and hips most cm | trunk mid/p90 | ball arm mid/p90 | ball wrist mid/p90 | free arm mid/p90')
for n in names:
    e = rows[n]; print('|', n, f"| {max(e['legs']):.4f} | " + ' | '.join(f"{q(e[k],50):.1f}/{q(e[k],90):.1f}" for k in ('trunk', 'arm', 'wrist', 'free')), '|')
print('\nstarts, s to 1.5 and 4 m/s (middle):', {k[0][6:]: (round(float(np.nanmedian(starts[k])), 2), round(float(np.nanmedian(starts[(k[0], 4)])), 2)) for k in starts if k[1] == 1.5})
print('\nQ3 | case | moving bounces | after the other foot lands, mid p10 p90 | within 0.1 s % | by chance % | within 0.1 s of the SAME side foot % | bounce to bounce s mid p10 p90')
for n in names:
    e = rows[n]; o = np.array(e['opp']); s = np.array(e['same'])
    print('|', n, '|', len(o), f"| {q(o,50):.2f} {q(o,10):.2f} {q(o,90):.2f} | {M(abs(o)<=.1) if len(o) else 0:.0f} | {M(e['chance']):.0f} | {M(abs(s)<=.1) if len(s) else 0:.0f} | {q(e['period'],50):.2f} {q(e['period'],10):.2f} {q(e['period'],90):.2f} |")
print('\nthe path and its own note agree on held or not, % of moments away from the floor:', round(M(rows['ALL']['agree']), 1))
