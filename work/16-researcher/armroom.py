"""armroom.py : room left in each arm (cm) to a ball at the game's place beside him, by moment, at three heights; and how far the recorded hand is from that place"""
from ball import *
for key in ('M2', 'M1'):
    s = Man(key); J = s.J; ln = lambda a, b: np.median(np.linalg.norm(J[a] - J[b], axis=1)); arm = ln('elbowL', 'shL') + ln('wristL', 'elbowL') + ln('tipL', 'wristL') / 2; hy, cy = yawof(J['hipL'], J['hipR']), yawof(J['shL'], J['shR']); ch = lowpass((hy + cy) / 2, 6)
    for S in (s.other, s.push):
        for up in (.95, .8, .6):
            A = anchor(J, ch, .42 * (1 if S == 'R' else -1), up, .35); q = armroom(J, S, A + [0, .1, 0], arm) * 100; h = np.linalg.norm(A - J['wrist' + S], axis=1) * 100; I = [int(s.m['zero'] + p / 100 * (s.m['lift'] - s.m['zero'])) for p in (0, 20, 40, 53, 67, 78, 90, 100)]; print(key, 'inside hand' if S == s.other else 'push-side hand', 'ball %.2f up' % up, 'at 0 20 40 53 67 78 90 100%: room', ' '.join('%3.0f' % q[i] for i in I), '| recorded wrist off by', ' '.join('%3.0f' % h[i] for i in I))
