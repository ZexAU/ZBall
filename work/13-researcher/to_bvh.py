#!/usr/bin/env python3
"""to_bvh.py IN(.c3d|.trc) OUT.bvh : optical markers -> a BVH with CMU's joint names, so that the project's own real.js puts it on our man unchanged.
Marker sets: Vicon 41 (ACCAD, HDM05; one marker a knee, ankle, elbow) and Nitschke's 42 (both sides of each joint, no head, no hand).
Nothing is smoothed. Gaps are filled by a straight line and counted. Any rate is brought to 120 a second by straight lines between pictures.
Joint centres: hip = Bell's rule (36 % of the hip bones' marker width to the side of the middle, 19 % back, 30 % down); knee, ankle, elbow = middle of the two markers,
or the outer marker moved in by half a joint (knee 5.5 cm, ankle 4.0 cm, elbow 4.0 cm, for a man of 1.8 m).
hipfit(files) finds one person's hip joints from many of his clips: the point, fixed to the hip bones, that keeps its distance to the knee marker (used where one man has many clips).
The foot: only where it points and how far it is up from flat are the capture's; the joint of the toes is put where our man's own foot has it, so that real.js finds the floor."""
import sys, json, numpy as np
up3 = np.array([0, 1., 0])
U = 0.056444  # m in one of CMU's units
n = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
dot = lambda a, b: (a * b).sum(-1, keepdims=True)
perp = lambda v, a: n(v - a * dot(v, a))
def fill(a):
    bad = ~np.isfinite(a).all(1); g = int(bad.sum())
    if g == len(a): return None, g
    i = np.arange(len(a)); a = a.copy()
    if g:
        for k in range(3): a[bad, k] = np.interp(i[bad], i[~bad], a[~bad, k])
    return a, g
def load(f):
    if f.lower().endswith('.trc'):
        L = open(f).read().split('\n'); names = L[3].split('\t')[2::3]; names = [x.strip() for x in names if x.strip()]; rate = float(L[2].split('\t')[0])
        rows = [[float(x) if x.strip() else np.nan for x in l.rstrip('\r').split('\t')[:2 + 3 * len(names)]] for l in L[5:] if l.strip() and l[0].isdigit()]
        w = 2 + 3 * len(names); D = np.array([r + [np.nan] * (w - len(r)) for r in rows])[:, 2:].reshape(len(rows), len(names), 3); return {m: D[:, i] / 1000 for i, m in enumerate(names)}, rate
    import ezc3d
    c = ezc3d.c3d(f); p = c['parameters']['POINT']; names = [x.split(':')[-1].strip() for x in p['LABELS']['value']]; D = np.transpose(c['data']['points'][:3], (2, 1, 0)); un = (p['UNITS']['value'] or [''])[0].strip().lower(); k = 1000 if un == 'mm' else 100 if un == 'cm' else 1
    D = np.where((D == 0).all(-1, keepdims=True), np.nan, D) / k; D = np.stack([D[..., 0], D[..., 2], -D[..., 1]], -1)  # z up -> y up
    return {m: D[:, i] for i, m in enumerate(names)}, float(c['header']['points']['frame_rate'])
def hipfit(files):
    from scipy.optimize import least_squares
    P = {'L': [], 'R': []}
    for f in files:
        M, rate = load(f)
        try: A = [M[m] for m in ('LFWT', 'RFWT', 'LBWT', 'RBWT', 'LKNE', 'RKNE')]
        except KeyError: continue
        ok = np.isfinite(np.concatenate(A, 1)).all(1); A = [a[ok][::6] for a in A]
        if not len(A[0]): continue
        mid = (A[0] + A[1]) / 2; x = n(A[0] - A[1]); z = perp(mid - (A[2] + A[3]) / 2, x); y = np.cross(z, x)
        for s, K in (('L', A[4]), ('R', A[5])): d = K - mid; P[s].append(np.concatenate([dot(d, x), dot(d, y), dot(d, z), np.full((len(d), 1), np.median(np.linalg.norm(A[0] - A[1], axis=1)))], 1))
    out = {}
    for s, sg in (('L', 1), ('R', -1)):
        Q = np.concatenate(P[s]); W = np.median(Q[:, 3]); c0 = np.array([sg * 0.36 * W, -0.30 * W, -0.19 * W]); r0 = np.median(np.linalg.norm(Q[:, :3] - c0, axis=1)); w = 0.15 * np.sqrt(len(Q))
        r = least_squares(lambda p: np.concatenate([np.linalg.norm(Q[:, :3] - p[:3], axis=1) - p[3], (p[:3] - c0) * w / 1.5]), [*c0, r0], loss='soft_l1', f_scale=0.02).x; sd = lambda c: float(np.std(np.linalg.norm(Q[:, :3] - c, axis=1)) * 100)
        out[s] = [float(v) for v in r[:3]]; out['sd_' + s] = [round(sd(c0), 2), round(sd(r[:3]), 2)]; out['start_' + s] = [float(v) for v in c0]
    return out
CAL = {}
def football(M):
    """Wilmes (Zenodo 3732988): legs and hip bones only. The missing markers are MADE UP, so that the rest of the chain runs: a trunk that stands up from the hips, hanging arms, a foot that points across the ankle's
    own axis, stands flat or on its ball while the ankle is low, and hangs square to the shin in the air. Only hips, knees, ankles and their timing are the capture's."""
    F = {m: fill(M[m])[0] for m in ('LASIS', 'RASIS', 'LPSIS', 'RPSIS', 'LMEK', 'LLEK', 'RMEK', 'RLEK', 'LMM', 'LLM', 'RMM', 'RLM')}; up = np.array([0, 1., 0])
    o = {'LAsi': F['LASIS'], 'RAsi': F['RASIS'], 'Sacr': (F['LPSIS'] + F['RPSIS']) / 2}; x = n(F['LASIS'] - F['RASIS']); mid = (o['LAsi'] + o['RAsi'] + 2 * o['Sacr']) / 4; fz = n(np.cross(x, up)); py = np.cross(perp(o['LAsi'] + o['RAsi'] - 2 * o['Sacr'], x), x); tr = n(up + 0.15 * fz)
    h0 = min(np.percentile(np.concatenate([(F[s + 'MM'] + F[s + 'LM'])[:, 1] / 2 for s in 'LR']), 3), 9)
    for s, sg in (('L', 1), ('R', -1)):
        o[s + 'KneM'], o[s + 'KneL'], o[s + 'AnkM'], o[s + 'AnkL'] = F[s + 'MEK'], F[s + 'LEK'], F[s + 'MM'], F[s + 'LM']; a = (F[s + 'MM'] + F[s + 'LM']) / 2; k = (F[s + 'MEK'] + F[s + 'LEK']) / 2
        ax = n(F[s + 'LM'] - F[s + 'MM']) * sg; f = np.cross(ax, n(k - a)); h = n(f * [1, 0, 1]); air = np.arcsin(np.clip(n(f)[:, 1], -1, 1)); lift = a[:, 1] - h0; low = -np.arcsin(np.clip(lift / 0.17, 0, .9)); w = np.clip((lift - 0.08) / 0.08, 0, 1); p = (low * (1 - w) + air * w)[:, None]
        t = a + h * (0.14 * np.cos(p) + 0.05 * np.sin(p)) + up * (0.14 * np.sin(p) - 0.05 * np.cos(p)); o[s + 'ToeM'] = o[s + 'ToeL'] = t; o[s + 'Hee'] = a - h * 0.05 - up * 0.05
        sh = mid + tr * 0.48 + x * sg * 0.18; e = sh - up * 0.28 + x * sg * 0.05; q = e + n(fz - 0.3 * up) * 0.25; o[s + 'Sho'] = sh; o[s + 'ElbM'] = o[s + 'ElbL'] = e; o[s + 'RSP'] = o[s + 'USP'] = q
    o['C7'] = mid + tr * 0.50 - fz * 0.05; o['Clav'] = mid + tr * 0.44 + fz * 0.08; o['Strn'] = mid + tr * 0.30 + fz * 0.1; return o
def tennis(M, info):
    """Tennis returns (Zenodo 18683813): not markers but 21 finished joints, in OptiTrack's order (hips, 2 back, neck, head, 4 a left arm, 4 a right arm, 4 a left leg, 4 a right leg), in cm.
    The file's own rate field is wrong (it holds the number of pictures): RATE21 is used."""
    p = {i: fill(M['point%d' % i])[0] for i in range(1, 22)}; J = {'Hips': (p[14] + p[18]) / 2}; up = np.array([0, 1., 0])
    for S, a, l in (('Left', 7, 14), ('Right', 11, 18)):
        J[S + 'Arm'], J[S + 'ForeArm'], J[S + 'Hand'] = p[a], p[a + 1], p[a + 2]; J[S + 'HandIndex1'] = p[a + 2] + n(p[a + 2] - p[a + 1]) * 0.08
        J[S + 'UpLeg'], J[S + 'Leg'], J[S + 'Foot'], J[S + 'ToeBase'] = p[l], p[l + 1], p[l + 2], p[l + 3]; J['heel' + S[0]] = p[l + 2]
    sx = perp(p[7] - p[11], n(p[4] - J['Hips'])); Y = {'LowerBack': n(p[3] - J['Hips']), 'Spine': n(p[3] - J['Hips']), 'Spine1': n(p[4] - p[3])}
    hy = n(p[5] - p[4]) * 0.5 + up * 0.5; hy = n(hy); hz = perp(np.cross(sx, up), hy); info.update(head='made up: looks where the chest points', gaps={}, W=float(np.median(np.linalg.norm(p[14] - p[18], axis=1))) / 0.72); return J, Y, sx, hy, hz
RATE21 = 200.0
def joints(M, info, cal=None):
    if 'point21' in M: return tennis(M, info)
    gaps = {}
    def g(*names):
        for m in names:
            if m in M:
                a, k = fill(M[m]); gaps[m] = k
                if a is not None: return a
        return None
    J = {}; up = np.array([0, 1., 0]); two = 'LKneM' in M
    if two: LA, RA, back = g('LAsi'), g('RAsi'), g('Sacr')
    else: LA, RA = g('LFWT', 'LASI'), g('RFWT', 'RASI'); back = (g('LBWT', 'LPSI') + g('RBWT', 'RPSI')) / 2
    mid = (LA + RA) / 2; W = float(np.median(np.linalg.norm(LA - RA, axis=1))); x = n(LA - RA); z = perp(mid - back, x); y = np.cross(z, x)
    hip = {s: mid + x * sg * 0.36 * W - z * 0.19 * W - y * 0.30 * W for s, sg in (('L', 1), ('R', -1))}; 
    if cal: hip = {s: mid + x * cal[s][0] + y * cal[s][1] + z * cal[s][2] for s in 'LR'}
    J['Hips'] = (hip['L'] + hip['R']) / 2; pelvY = y
    c7, cla, st = g('C7'), g('CLAV', 'Clav'), g('STRN', 'Strn'); t10 = g('T10')
    neck = (c7 * 0.6 + cla * 0.4); 
    for s, sg, S in (('L', 1, 'Left'), ('R', -1, 'Right')):
        if two:
            kn = (g(s + 'KneM') + g(s + 'KneL')) / 2; an = (g(s + 'AnkM') + g(s + 'AnkL')) / 2; toe = (g(s + 'ToeM') + g(s + 'ToeL')) / 2; heel = g(s + 'Hee')
            el = (g(s + 'ElbM') + g(s + 'ElbL')) / 2; wr = (g(s + 'RSP') + g(s + 'USP')) / 2; hand = wr + n(wr - el) * 0.08; sh = g(s + 'Sho')
        else:
            K, A, toe, heel = g(s + 'KNE'), g(s + 'ANK'), g(s + 'TOE'), g(s + 'HEE'); f = n(toe - heel); lat = n(np.cross(up, f)) * sg   # outward
            thigh = n(K - hip[s]); shin = n(A - K); outK = perp(perp(x * sg, thigh) * 0.5 + perp(lat, shin) * 0.5, thigh)
            kn = K - outK * 0.055; an = A - perp(lat, shin) * 0.040
            el = g(s + 'ELB'); wr = g(s + 'WRA'); wb = g(s + 'WRB'); wr = wr if wb is None else (wr + wb) / 2; sh = g(s + 'SHO'); hand = g(s + 'FIN'); hand = wr + n(wr - el) * 0.08 if hand is None else hand
        J[S + 'UpLeg'], J[S + 'Leg'], J[S + 'Foot'], J[S + 'ToeBase'], J['heel' + s] = hip[s], kn, an, toe, heel
        J[S + 'Arm'], J[S + 'ForeArm'], J[S + 'Hand'], J[S + 'HandIndex1'] = sh, el, wr, hand
    for S in ('Left', 'Right'): J[S + 'Arm'] = J[S + 'Arm'] + n(J['Hips'] - neck) * 0.04
    if not two:   # the outer elbow marker moved in, across the arm's own bend
        for s, S in (('L', 'Left'), ('R', 'Right')):
            a, e, w = J[S + 'Arm'], J[S + 'ForeArm'], J[S + 'Hand']; ax = np.cross(n(e - a), n(w - e)); q = np.linalg.norm(ax, axis=1, keepdims=True); sg = 1 if S == 'Left' else -1
            J[S + 'ForeArm'] = e + n(ax) * 0.04 * sg * np.clip(q / 0.3, 0, 1)
    chest = (t10 + st) / 2 if t10 is not None else None
    sx = perp(J['LeftArm'] - J['RightArm'], n(neck - J['Hips'])); Y = {}
    if chest is None: Y['LowerBack'] = n(neck - J['Hips']) * 0.5 + pelvY * 0.5; Y['LowerBack'] = n(neck - J['Hips']); Y['Spine'] = Y['Spine1'] = n(neck - J['Hips'])
    else: Y['LowerBack'] = Y['Spine'] = n(chest - J['Hips']); Y['Spine1'] = n(neck - chest)
    h = [g(m) for m in ('LFHD', 'RFHD', 'LBHD', 'RBHD')]
    if all(a is not None for a in h): hz = n((h[0] + h[1] - h[2] - h[3])); hx = perp(h[0] + h[2] - h[1] - h[3], hz); hy = np.cross(hz, hx); info['head'] = 'measured'
    else: fz = np.cross(sx, up); hz = n(fz); hy = n(Y['Spine1'] * 0.5 + up * 0.5); hz = perp(hz, hy); info['head'] = 'made up (no markers): looks where the chest points'
    if info['head'] == 'measured':  # the band of four markers has its own rest tilt: level over the clip's middle
        t = float(np.median(np.arcsin(np.clip(hz[:, 1], -1, 1)))); info['headTilt'] = round(np.degrees(t), 1); hx = np.cross(hy, hz); hz, hy = hz * np.cos(t) - hy * np.sin(t), hy * np.cos(t) + hz * np.sin(t)
    info['gaps'] = {k: v for k, v in gaps.items() if v}; info['W'] = W
    return J, Y, sx, hy, hz
def euler(X, Yy, Z):  # columns -> Rz Ry Rx, degrees
    ry = np.arcsin(np.clip(-X[:, 2], -1, 1)); rz = np.arctan2(X[:, 1], X[:, 0]); rx = np.arctan2(Yy[:, 2], Z[:, 2]); return np.degrees(np.stack([rz, ry, rx], 1))
def convert(src, out, t0=None, t1=None, cal=None):
    M, rate = load(src); rate = RATE21 if 'point21' in M else rate; M = {m: v / 100 for m, v in M.items()} if 'point21' in M else M; fb = 'LASIS' in M and 'LMEK' in M
    if fb:
        ok = np.isfinite(np.concatenate([M[m] for m in ('LASIS', 'RASIS', 'LMEK', 'LLEK', 'RMEK', 'RLEK', 'LMM', 'LLM', 'RMM', 'RLM')], 1)).all(1); w = np.where(ok)[0]; M = {m: v[w[0]:w[-1] + 1] for m, v in M.items()}; holes = int((~ok[w[0]:w[-1] + 1]).sum()); M = football(M)
    info = {'src': src, 'rate': rate, 'n': len(next(iter(M.values())))}
    req = [m for m in (tuple('point%d' % i for i in range(1, 22)) if 'point21' in M else ('LKneL', 'RKneL', 'LAnkL', 'RAnkL', 'LToeM', 'RToeM') if 'LKneM' in M else ('LKNE', 'RKNE', 'LANK', 'RANK', 'LTOE', 'RTOE', 'LFWT', 'RFWT')) if m in M]; ok = np.all([np.isfinite(M[m]).all(1) for m in req], 0); w = np.where(ok)[0]
    if not len(w): raise SystemExit('no picture with all leg markers')
    a, b = w[0], w[-1] + 1   # the ends where a leg marker is missing are cut off, not made up
    if t0 is not None: a = max(a, int(t0 * rate))
    if t1 is not None: b = min(b, int(t1 * rate))
    M = {m: v[a:b] for m, v in M.items()}; info['from'] = a / rate
    if fb: info['madeUp'] = 'trunk, arms, head, feet'; info['holes'] = holes
    J, Y, sx, hy, hz = joints(M, info, cal); N = b - a
    # leg lengths: a check on lost or swapped markers
    L = {s: (np.linalg.norm(J[S + 'Leg'] - J[S + 'UpLeg'], axis=1), np.linalg.norm(J[S + 'Foot'] - J[S + 'Leg'], axis=1)) for s, S in (('L', 'Left'), ('R', 'Right'))}
    info['leg'] = {s: [round(float(np.median(v)), 3) for v in L[s]] for s in L}; info['legSpread_cm'] = {s: [round(float(np.percentile(v, 99) - np.percentile(v, 1)) * 100, 1) for v in L[s]] for s in L}
    rest = {}
    for s, S in (('L', 'Left'), ('R', 'Right')):
        d = J[S + 'ToeBase'] - J[S + 'Foot']; p = np.arctan2(d[:, 1], np.hypot(d[:, 0], d[:, 2])); sp = np.linalg.norm(np.gradient(J[S + 'ToeBase'], axis=0), axis=1) * rate; sh = np.linalg.norm(np.gradient(J['heel' + s], axis=0), axis=1) * rate
        flat = (sp < 0.35) & (sh < 0.35); info.setdefault('flat', {})[s] = int(flat.sum()); rest[s] = float(np.median(p[flat])) if flat.sum() >= 5 else None
    if fb: rest = {'L': -0.343, 'R': -0.343}
    if rest['L'] is None: rest['L'] = rest['R']
    if rest['R'] is None: rest['R'] = rest['L']
    if rest['L'] is None: rest = {'L': -0.42, 'R': -0.42}; info['restGuess'] = True
    info['footRest_deg'] = {s: round(np.degrees(rest[s]), 1) for s in rest}
    lg = np.mean([np.median(L[s][0]) + np.median(L[s][1]) for s in L]); fw, dn = 0.1585 * lg, 0.0502 * lg   # our foot: ankle to ball, forward and down, in his size (Motion.dims: 0.079 H, 0.025 H, leg 0.4984 H at 1.90 m)
    for s, S in (('L', 'Left'), ('R', 'Right')):
        d = J[S + 'ToeBase'] - J[S + 'Foot']; h = np.hypot(d[:, 0], d[:, 2]); p = np.arctan2(d[:, 1], h) - rest[s]; f = np.stack([d[:, 0] / h, 0 * h, d[:, 2] / h], 1); c, q = np.cos(p)[:, None], np.sin(p)[:, None]
        J[S + 'ToeBase'] = J[S + 'Foot'] + f * (fw * c + dn * q) + up3 * (fw * q - dn * c); info['footRest_deg'][s] = round(float(np.degrees(rest[s])), 1); rest[s] = -float(np.arctan2(dn, fw))
    ch = {}; I = np.zeros((N, 3))
    for k in ('Hips', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftHandIndex1', 'RightArm', 'RightForeArm', 'RightHand', 'RightHandIndex1'): ch[k] = (J[k], None)
    for k in Y: X = perp(sx, Y[k]); ch[k] = (J['Hips'], (X, Y[k], np.cross(X, Y[k])))
    ch['Head'] = (J['Hips'], (np.cross(hy, hz), hy, hz))
    med = lambda S: (float(np.median(L[S[0]][0])), float(np.median(L[S[0]][1])))
    off = {}
    for s, S in (('L', 'Left'), ('R', 'Right')): t, sn = med(S); off[S + 'Leg'] = (0, -t / U, 0); off[S + 'Foot'] = (0, -sn / U, 0); off[S + 'ToeBase'] = (0, np.sin(rest[s]) * 2.5, np.cos(rest[s]) * 2.5); off[S + 'UpLeg'] = ((1 if s == 'L' else -1) * 0.36 * info['W'] / U, 0, 0)
    t = np.arange(N) / rate; T = np.arange(0, t[-1], 1 / 120); cols = []; lines = ['HIERARCHY', 'ROOT World', '{', 'OFFSET 0 0 0', 'CHANNELS 0']
    for k, (P, R) in ch.items():
        o = np.array(off.get(k, (0, 0, 0))); lines += ['JOINT ' + k, '{', 'OFFSET %.6f %.6f %.6f' % tuple(o), 'CHANNELS 6 Xposition Yposition Zposition Zrotation Yrotation Xrotation', 'End Site', '{', 'OFFSET 0 0 0', '}', '}']
        Q = np.stack([np.interp(T, t, P[:, i]) for i in range(3)], 1) / U - o; cols.append(Q)
        if R is None: cols.append(np.zeros((len(T), 3)))
        else: Rr = [np.stack([np.interp(T, t, c[:, i]) for i in range(3)], 1) for c in R]; yy = n(Rr[1]); xx = perp(Rr[0], yy); cols.append(euler(xx, yy, np.cross(xx, yy)))
    D = np.concatenate(cols, 1); D = np.concatenate([D[:1], D])  # real.js throws picture 0 away
    lines += ['}', 'MOTION', 'Frames: %d' % len(D), 'Frame Time: %.8f' % (1 / 120)]
    open(out, 'w').write('\n'.join(lines) + '\n' + '\n'.join(' '.join('%.5f' % v for v in r) for r in D) + '\n'); info['sec'] = round(len(T) / 120, 3); return info
if __name__ == '__main__': print(json.dumps(convert(sys.argv[1], sys.argv[2])))
