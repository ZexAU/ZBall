"""ball.py CLIP [OUT.jpg] : a ball through the 180, on the recorded body. The hand's place is the game's own anchor (src/tuning.js: 0.42 m to the side, 0.95 m up, 0.35 m ahead of the body), turned with the recorded chest or hips.
1 how fast that place moves and where the plain guess (src/dribble.js dribblePush: the hand goes on as the body goes now) is wrong; 2 the arm's reach, the ball against the legs; 3 a man who holds the ball; 4 a guard with his hands up"""
from man import *; import sys
R = .12; e = .8
def yawof(l, r): return np.unwrap(np.arctan2(-(l - r)[:, 2], (l - r)[:, 0]))
def anchor(J, a, side, up, fwd, sy=None):  # side: + to his right
    F = np.stack([np.sin(a), 0 * a, np.cos(a)], 1); Rr = np.stack([-np.cos(a), 0 * a, np.sin(a)], 1); p = J['pelvis'] * [1, 0, 1] + F * fwd + Rr * side; p[:, 1] = up if sy is None else sy; return p
def seg(p, a, b): d = b - a; u = np.clip(((p - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(p - a - d * u)
def flight(y0, y1):  # the game's push: how long from hand to hand
    rise = y1 - R; vu = np.sqrt(2 * G * rise) * 1.08; vi = vu / e; h = y0 - R; vd = np.sqrt(max(0, vi * vi - 2 * G * h)); td = (np.sqrt(vd * vd + 2 * G * h) - vd) / G; tu = (vu - np.sqrt(max(0, vu * vu - 2 * G * rise))) / G; return td, tu, vd, vu
def armroom(J, S, T, D): return D - np.linalg.norm(T - J['sh' + S], axis=1)
if __name__ == '__main__':
    s = Man(sys.argv[1]); J = s.J; ln = lambda a, b: np.median(np.linalg.norm(J[a] - J[b], axis=1)); arm = ln('elbowL', 'shL') + ln('wristL', 'elbowL') + ln('tipL', 'wristL') / 2; z, l = s.m['zero'], s.m['lift']; hy, cy = yawof(J['hipL'], J['hipR']), yawof(J['shL'], J['shR']); ch = lowpass(hy + (cy - hy) * .5, 6); C = com3(J); vb = np.gradient(lowpass(C, 6), axis=0) * 120
    print(s.key, 'arm, shoulder to palm %.2f m' % arm, 'shoulders against hips least/most %.0f %.0f°' % (np.degrees(cy - hy)[z:l].min(), np.degrees(cy - hy)[z:l].max())); inside = s.other; names = {s.other: 'hand of the inside foot', s.push: 'hand of the push foot'}
    for up in (.95, .7):
        for S in (s.other, s.push):
            sg = 1 if S == 'R' else -1; A = anchor(J, ch, sg * .42, up, .35); v = np.linalg.norm(np.gradient(lowpass(A, 10), axis=0), axis=1) * 120; tp = A + [0, R * .9, 0]; rm = armroom(J, S, tp, arm); td, tu, vd, vu = flight(up, up); T = td + tu; print(' ball %.2f m up, %s (%s): the hand\'s place moves %.1f m/s at most; arm room least %.0f cm (at %.0f%%); a bounce takes %.2f s = %.0f%% of the move' % (up, names[S], S, v[z:l].max(), rm[z:l].min() * 100, s.pc(z + rm[z:l].argmin()), T, 100 * T / ((l - z) / 120)))
            o = []
            for p in range(-20, 101, 10):
                i = int(z + p / 100 * (l - z)); n = int(round(T * 120)); 
                if i + n >= s.n: continue
                P0, P1 = A[i], A[i + n]; guess = P0 + vb[i] * T; miss = np.linalg.norm((P1 - guess)[[0, 2]]) * 100; hv = np.linalg.norm((P1 - P0)[[0, 2]]) / T; cl = []
                for k in range(n + 1):
                    t = k / 120; b = P0 + (P1 - P0) * min(1, t / T); y = up - vd * t - G * t * t / 2 if t < td else R + vu * (t - td) - G * (t - td) ** 2 / 2; b = np.array([b[0], max(R, y), b[2]]); q = i + k; cl += [(seg(b, J[a + X][q], J[c + X][q]) - r, a + X) for X in 'LR' for a, c, r in (('hip', 'knee', .075), ('knee', 'ankle', .05), ('ankle', 'toe', .045))]
                c = min(cl); o.append('%d%%: miss %.0f, room to %s %.0f' % (p, miss, c[1], (c[0] - R) * 100))
            print('     pushed at  ' + ' | '.join(o))
    # held in both hands: 0.42 ahead of the chest, 1.2 m up as the game has it, and as high over the hips as that is when he stands
    st = J['pelvis'][:z, 1].max()
    for n, sy in (('1.20 m over the floor', None), ('1.20 m less the dip of the hips', 1.2 - (st - J['pelvis'][:, 1]))):
        H = anchor(J, ch, 0, 1.2, .42, sy); off = np.stack([-np.cos(ch), 0 * ch, np.sin(ch)], 1) * .11; rm = {S: armroom(J, S, H + off * (1 if S == 'R' else -1), arm)[z:l].min() * 100 for S in 'LR'}; kn = min((np.linalg.norm(H - J['knee' + S], axis=1)[z:l].min() - .07 - R) * 100 for S in 'LR'); tr = min((seg(H[i], J['pelvis'][i], J['neck'][i]) - .13 - R) * 100 for i in range(z, l)); print(' held, %s: arm room L %.0f R %.0f cm, to a knee %.0f, to the trunk %.0f; hands move against the shoulders by %.0f cm' % (n, rm['L'], rm['R'], kn, tr, 100 * np.ptp(np.linalg.norm(H - J['chest'], axis=1)[z:l])))
    D = downs(s); b0 = verdict(s, J, {S: np.zeros(s.n) for S in 'LR'}, D)
    for n, f in (('held in the chest\'s frame', lambda S, sg: (.11, 1.15, .42)), ('hands up, one high one out', lambda S, sg: ((.35, 1.95, .30) if S == s.push else (.65, 1.35, .25)))):
        B = s.parts(); w = ease(-10, 5, np.array([s.pc(i) for i in range(s.n)]))[:, None]
        for S in 'LR':
            sg = 1 if S == 'R' else -1; a, y, d = f(S, sg); dip = st - J['pelvis'][:, 1]; T_ = anchor(J, ch, sg * a, 0, d, y - dip); d_ = T_ - J['sh' + S]; L = np.linalg.norm(d_, axis=1, keepdims=True); u = d_ / L; ua, fa, hd = ln('elbowL', 'shL'), ln('wristL', 'elbowL'), ln('tipL', 'wristL'); L2 = np.minimum(L, arm * .985); lo = fa + hd / 2; cs = (ua ** 2 + L2 ** 2 - lo ** 2) / (2 * ua * L2); pole = np.stack([-UP] * s.n); pole = nrm(pole - u * dot(pole, u)); el = u * ua * cs + pole * ua * np.sqrt(np.maximum(0, 1 - cs ** 2)); f_ = nrm(u * L2 - el)
            for k, v in (('ua', el), ('fa', f_ * fa), ('hd', f_ * hd)): B[k + S] = B[k + S] * (1 - w) + v * w
        K, sh = s.build(B); r = verdict(s, K, sh, D); print(' %s: balance off %.1f cm (as recorded %.1f), fastest joint %.1f m/s (%s)' % (n, r['bal'], b0['bal'], r['fast'], r['at']))
        if len(sys.argv) > 2: s.rows = getattr(s, 'rows', [('as recorded', J)]) + [(n, K)]
    if len(sys.argv) > 2: import sheet; sheet.sheet(s, s.rows, sys.argv[2], front=False)
