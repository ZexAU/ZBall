"""parts.py [M2|M1|CMU] [sheet DIR]: the 180 with ONE part changed at a time, by a small, a middling and a large amount, the rest as recorded. Prints numbers, and draws strips when asked."""
import sys, numpy as np; from man import *
def window(s, a=0, b=100, inn=12, out=25):  # 0..1: on from a% to b%, eased
    p = np.array([s.pc(i) for i in range(s.n)]); return ease(a, a + inn, p) * (1 - ease(b, b + out, p))
def footshift(s, B, S, off, late=0):  # the foot S that lands in the move comes down at off (3-vector) from the recorded spot; carried over its swing before and after
    a, b = (s.m['land'], s.m['lift']) if S == s.push else [q for q in [(q['i0'], q['i1']) for q in s.steps if q['s'] == S] if q[0] < s.m['halt'] < q[1] + 10 or q[0] < s.m['halt'] and q[1] > s.m['zero'] + 20][-1]
    p0 = s.m['zero'] if S == s.push else a - 24; nx = [q['i0'] for q in s.steps if q['s'] == S and q['i0'] > b]; e = nx[0] if nx else b + 40; i = np.arange(s.n); w = ease(p0, a, i) * (1 - ease(b, e, i)); B['toe' + S] = B['toe' + S] + w[:, None] * off
def T(s):  # the tests: name -> (group, function(B))
    w = window(s); P, O = s.push, s.other; W, L = s.w3, s.l3; X = lambda k: w[:, None] * k; out = []
    def add(g, n, f): out.append((g, n, f))
    TR = ['spine', 'mid', 'neck', 'chest', 'sh', 'head', 'nose'] + [k + S for k in ('ua', 'fa', 'hd') for S in 'LR']
    # 1 planted foot: put at a worked-out spot
    for c in (3, 10, 25):
        add('planted foot', '%d cm further out' % c, lambda B, c=c: footshift(s, B, P, W * c / 100)); add('planted foot', '%d cm nearer' % c, lambda B, c=c: footshift(s, B, P, -W * c / 100)); add('planted foot', '%d cm to the side' % c, lambda B, c=c: footshift(s, B, P, L * c / 100))
    def lock(B):
        for S in 'LR':
            D = downs(s)[S]; i = 0
            while i < s.n:
                if D[i]:
                    j = i
                    while j < s.n and D[j]: j += 1
                    m = i + int(.4 * (j - i)); d = B['toe' + S][m] - B['toe' + S][i:j]; d[:, 1] = 0; B['toe' + S][i:j] += d * np.minimum(1, np.minimum(np.arange(j - i) + 1, np.arange(j - i, 0, -1)) / 5.)[:, None]; i = j
                i += 1
    add('planted foot', 'pinned dead still', lock)
    # 2 swinging leg
    a, b = s.m['zero'], s.m['land']
    def own(B, top, mix=1):  # our own path between the same two ends: a smooth curve, highest in the middle
        i = np.arange(s.n); u = np.clip((i - a) / (b - a), 0, 1); e = u ** 3 * (10 - 15 * u + 6 * u * u); p0, p1 = B['toe' + P][a], B['toe' + P][b]; q = p0 + (p1 - p0) * e[:, None]; q[:, 1] += top * np.sin(np.pi * u) ** 2; m = ((i > a) & (i < b))[:, None] * mix; B['toe' + P] = B['toe' + P] * (1 - m) + q * m
    def ownfoot(B, top): own(B, top); i = np.arange(s.n); m = ((i > a) & (i < b)); u = np.clip((i - a) / (b - a), 0, 1)[:, None]; e = u * u * (3 - 2 * u); [B.__setitem__(k + P, np.where(m[:, None], B[k + P][a] * (1 - e) + B[k + P][b] * e, B[k + P])) for k in ('ankle', 'heel', 'tiptoe', 'pole')]
    add('swinging leg', 'own path, same ends', lambda B: own(B, .06)); add('swinging leg', 'own path and own foot angle', lambda B: ownfoot(B, .06)); add('swinging leg', 'own path, lifted 20 cm', lambda B: own(B, .2))
    def late(B, sec):  # lands late (+) or early (-); the body goes on
        i = np.arange(s.n); n = int(round(sec * 120)); src = np.where(i <= a, i, np.where(i >= b + n, i, a + (i - a) * (b - a) / max(1, b + n - a)))
        for k in ('toe', 'ankle', 'heel', 'tiptoe'): v = B[k + P]; B[k + P] = np.stack([np.interp(src, i, v[:, q]) for q in range(3)], 1)
    for z in (.025, .075, .15): add('swinging leg', 'lands %d ms late' % (z * 1000), lambda B, z=z: late(B, z))
    # 3 hips' height
    for c in (3, 8, 15): add("hips' height", '%d cm higher' % c, lambda B, c=c: B.__setitem__('pel', B['pel'] + X(UP * c / 100))); add("hips' height", '%d cm lower' % c, lambda B, c=c: B.__setitem__('pel', B['pel'] - X(UP * c / 100)))
    def noDip(B, keep): y = B['pel'][:, 1]; m = y[max(0, s.m['zero'] - 60):s.m['zero']].mean(); B['pel'][:, 1] = y + w * ((m + (y - m) * keep) - y)
    for k in (75, 50, 0): add("hips' height", '%d%% of the dip' % k, lambda B, k=k: noDip(B, k / 100))
    add("hips' height", 'smooth curve through 4 marks', lambda B: hipmarks(s, B))
    # 4 lean of the trunk
    def lean(B, deg, ax):
        for k in TR: B[k] = rot(B[k], np.broadcast_to(ax, (s.n, 3)), w * np.radians(deg))
    for c in (5, 15, 30): add('lean', '%d° more back the way he goes out' % c, lambda B, c=c: lean(B, -c, s.l3)); add('lean', '%d° less' % c, lambda B, c=c: lean(B, c, s.l3)); add('lean', '%d° to the side' % c, lambda B, c=c: lean(B, c, s.w3))
    # 5 the trunk's turning
    def yaw(B, a, hips=False):
        for k in TR + (['hl', 'poleL', 'poleR'] if hips else []): B[k] = ry(B[k], a)
    for c in (10, 25, 50): add("trunk's turning", 'shoulders %d° on' % c, lambda B, c=c: yaw(B, w * np.radians(c * np.sign(turnsign(s)))) ); add("trunk's turning", 'shoulders %d° behind' % c, lambda B, c=c: yaw(B, -w * np.radians(c * np.sign(turnsign(s)))))
    for c in (10, 25, 50): add("trunk's turning", 'hips and shoulders %d° behind' % c, lambda B, c=c: yaw(B, -w * np.radians(c * np.sign(turnsign(s))), True))
    # 6 free arm (the arm of the push side), 7 is in ball.py
    def arm(B, S, mix):
        fw = nrm(np.cross(B['sh'], UP)); dn = np.stack([-UP] * s.n); l = {k: np.linalg.norm(B[k + S], axis=1, keepdims=True) for k in ('ua', 'fa', 'hd')}; tgt = {'ua': nrm(dn - .15 * fw + .2 * nrm(B['sh']) * (1 if S == 'L' else -1)), 'fa': nrm(dn * .35 + fw), 'hd': nrm(dn * .35 + fw)}
        for k in l: B[k + S] = nrm(nrm(B[k + S]) * (1 - w[:, None] * mix) + tgt[k] * w[:, None] * mix) * l[k]
    for k in (25, 60, 100): add('free arm', '%d%% toward bent at the side' % k, lambda B, k=k: arm(B, P, k / 100))
    add('free arm', 'both arms bent at the side', lambda B: (arm(B, 'L', 1), arm(B, 'R', 1)))
    # 8 head
    for c in (20, 50, 90): add('head', 'looks %d° on' % c, lambda B, c=c: (B.__setitem__('nose', ry(B['nose'], w * np.radians(c * turnsign(s))))))
    # 9 the body's place and speed
    for c in (3, 10, 25):
        ph = ease(0, 67, np.array([s.pc(i) for i in range(s.n)])) * (1 - ease(100, 125, np.array([s.pc(i) for i in range(s.n)])))
        def place(B, c=c, ph=ph): B['pel'] = B['pel'] + ph[:, None] * W * c / 100
        def drag(B, c=c, ph=ph): B['pel'] = B['pel'] + ph[:, None] * W * c / 100; [B.__setitem__('toe' + S, B['toe' + S] + ph[:, None] * W * c / 100) for S in 'LR']
        add("body's place", '%d cm on, feet stay' % c, place); add("body's place", '%d cm on, feet taken along' % c, drag)
        def back(B, c=c, ph=ph): B['pel'] = B['pel'] - ph[:, None] * W * c / 100
        add("body's place", '%d cm short, feet stay' % c, back)
    add("body's place", "the game's own plant, feet stay", lambda B: gamepath(s, B)); add("body's place", "the game's own plant, feet taken along", lambda B: gamepath(s, B, True))
    return out
def turnsign(s):
    hl = s.J['hipL'] - s.J['hipR']; y = np.unwrap(np.arctan2(-hl[:, 2], hl[:, 0])); return np.sign(y[s.m['lift']] - y[s.m['zero']])
def hipmarks(s, B):  # hips' height from four numbers only: at 0%, landing, lowest, lift
    k = [s.m['zero'], s.m['land'], s.m['low'], s.m['lift']]; y = B['pel'][:, 1].copy(); from scipy.interpolate import PchipInterpolator; f = PchipInterpolator(k, y[k]); i = np.arange(k[0], k[-1] + 1); B['pel'][k[0]:k[-1] + 1, 1] = f(i)
def gamepath(s, B, drag=False):  # src/movereal.js: brakes at 6 m/s2 to 3 m/s, then 0.45 s on the plant foot, smooth from 3 in to 0.3 out, then speeds up at 9 (kept to the way out)
    z = s.m['zero']; v0 = float(s.v[z - 30:z].mean(0) @ s.way) * s.size; k = s.size; v = np.zeros(s.n); q = v0; tp = None; T_ = .45; vin = 0
    for i in range(s.n):
        if i < z: v[i] = np.nan; continue
        if tp is None:
            if q > 3 * k: q = max(3 * k, q - 6 * k / 120)
            else: tp = i; vin = q
        if tp is not None:
            u = (i - tp) / 120 / T_
            if u < 1: m = u * u * (3 - 2 * u); q = vin + (-.1 * vin - vin) * m
            else: q = max(-4.5 * k, q - 38 * k / 120)
        v[i] = q
    al = (B['pel'] @ s.w3).copy(); d = np.zeros(s.n); d[z:] = al[z] + np.cumsum(np.nan_to_num(v[z:])) / 120 - al[z:]; e = min(s.n, s.m['lift'] + 10); d[e:] = d[e - 1]; B['pel'] = B['pel'] + d[:, None] * s.w3; s.gd = d
    if drag: [B.__setitem__('toe' + S, B['toe' + S] + d[:, None] * s.w3) for S in 'LR']
def run(s, f): B = s.parts(); f and f(B); return s.build(B)
if __name__ == '__main__':
    key = sys.argv[1] if len(sys.argv) > 1 else 'M2'; s = Man(key); D = downs(s); H = '%-16s %-38s' + ' %8s' * 10; print(H % ('part', 'change', 'slide', 'too far', 'knee', 'knee spd', 'balance', 'worst', 'sideways', 'fastest', 'floor', 'arm-body')); print(H % ('', '', 'cm', 'cm', '°', '°/s', 'cm', 'cm', 'cm', 'm/s', 'cm', 'cm'))
    base = verdict(s, *run(s, None), D); show = lambda g, n, r: print('%-16s %-38s' % (g, n) + ' %8.1f' * 10 % tuple(r[k] for k in ('slide', 'short', 'knee', 'kspeed', 'bal', 'balmax', 'side', 'fast', 'under', 'armbody')) + ' ' + r['at']); show('as recorded', '', base)
    for g, n, f in T(s): show(g, n, verdict(s, *run(s, f), D))
