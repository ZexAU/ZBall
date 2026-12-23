"""feet.py : where the feet are, on the 1.90 m man, for the list a set move carries (question 6), and the whole way at 3, 4.5, 7 m/s if the game brakes at 6 m/s2 and hands over at 0%"""
from man import *
for k in ('M2', 'M1', 'CMU'):
    s = Man(k); m = s.m; J = s.J; o = J['pelvis'][m['zero']]; f = lambda v: '%+.0f on %+.0f left' % ((v - o) @ s.w3 * 100, (v - o) @ s.l3 * 100); D = downs(s); z, l = m['zero'], m['lift']; P, O = s.push, s.other
    print(k, 'push', P, 'cm from the hips at 0%'); mid = m['land'] + int(.4 * (l - m['land'])); x = [i for i in range(z, l) if D[O][i]]
    print('  push foot comes down at', f(J['toe' + P][mid]), '| hips at their furthest', f(J['pelvis'][z + int(np.argmax((J['pelvis'][z:l]) @ s.w3))]), '| foot-tip beyond the hips at halt %.0f cm' % ((J['tiptoe' + P][m['halt']] - J['pelvis'][m['halt']]) @ s.w3 * 100))
    print('  inside foot', O, ' '.join('%d%% %s,' % (s.pc(i), f(J['toe' + O][i])) for i in x[::max(1, len(x) // 5)]))
    ld = lambda i: np.degrees(np.arctan2((J['neck'][i] - J['pelvis'][i]) @ s.w3, J['neck'][i, 1] - J['pelvis'][i, 1])); sd = lambda i: np.degrees(np.arctan2((J['neck'][i] - J['pelvis'][i]) @ s.l3, J['neck'][i, 1] - J['pelvis'][i, 1])); ang = lambda a, b, i: np.degrees(np.unwrap(np.arctan2(-(J[a] - J[b])[:, 2], (J[a] - J[b])[:, 0])))[i]
    print('  trunk lean on(+)/left(+), shoulders turned:', ' '.join('%d%% %+.0f/%+.0f/%.0f,' % (p, ld(i), sd(i), abs(ang('shL', 'shR', i) - ang('shL', 'shR', z))) for p in (0, 20, 40, 53, 67, 78, 90, 100) for i in [int(z + p / 100 * (l - z))]))
    al = s.v @ s.way * s.size; v0 = al[z - 3:z + 4].mean(); c = np.cumsum(al[z:l]) / 120; far = c.max(); print('  on the man: speed at 0%% %.2f m/s, on to the furthest %.2f m;' % (v0, far), ' '.join('%.1f m/s: %.2f m braking in %.2f s, then %.2f = %.2f m, %.2f s;' % (v, max(0, (v * v - v0 * v0) / 12), max(0, (v - v0) / 6), far, max(0, (v * v - v0 * v0) / 12) + far, max(0, (v - v0) / 6) + (m['halt'] - z) / 120) for v in (3, 4.5, 7)))
