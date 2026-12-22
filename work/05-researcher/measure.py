"""measure.py DIR : the tables of 05-data.md. Game size (1.90 m skeleton) unless it says real. A foot is down: heel or ball under 4.5 cm and slower than 1.1 m/s (tools/motion-oneshot/real-measure.js); in brackets the same foot by a stricter and a looser rule (0.6 m/s and 4 cm; 1.8 m/s and 5.5 cm)."""
import sys, numpy as np; from clip import Clip, wrap
D = sys.argv[1]
def alt(c, st):
    o = []
    for k in ('strict', 'loose'):
        b = [(min(e, st['i1']) - max(a, st['i0']), e - a) for s, a, e in c.m[k] if s == st['s'] and min(e, st['i1']) > max(a, st['i0'])]; o.append('%.2f' % (max(b)[1] / 120) if b else '-')
    return ' to '.join(o)
def raw(c, a, b): p = c.J['pelvis'][:, [0, 2]]; b = min(b, c.n - 1); return np.hypot(*(p[b] - p[a])) / ((b - a) / 120)
def swing(c, a, b):
    o = []
    f = np.radians(c.face)
    for s in 'LR':
        d = c.J['wrist' + s] - c.J['chest']; fw = d[:, 0] * np.sin(f) + d[:, 2] * np.cos(f); o.append((100 * np.ptp(fw[a:b]), 100 * np.ptp(d[a:b, 1])))
    return 'L %.0f/%.0f R %.0f/%.0f' % (*o[0], *o[1])
STOPS = '127_05 127_19 127_20 127_18 102_25 102_24 102_23 104_57 16_08 104_56 127_17 128_07 128_08 128_05 128_06 104_09 104_10 143_02 16_57 141_02 127_21 127_22 124_06 75_02 127_16'.split()
print('STOPS  clip | first 0.2 s | top (real) | from 4 to 1 | from 3 to 1 | metres 4 to 1 | mean slowing | lands while slowing from 4 (or 3) to 1 | landings after | under 0.3 from | hips lowest | lean least/most | side | highest hand over neck | hand furthest to side | hips off middle of feet at that time')
for id in STOPS:
    c = Clip(D, id); k = c.m['fix']['size']; s = c.sp; lo = np.where((s < 1) & (np.arange(c.n) > np.argmax(s > 3)))[0]; i1 = lo[0]; g = lambda v: (lambda w: w[-1] if len(w) else None)(np.where(s[:i1] >= v)[0]); i4, i3 = g(4), g(3); top = s[6:i1].max(); i0 = i4 if i4 is not None else i3 if i3 is not None else 0; dist = np.hypot(*np.diff(c.b[i0:i1 + 1], axis=0).T).sum(); still = np.where(s[i1:] < .3)[0]; q = i1 + still[0] if len(still) else c.n - 1
    L = [(x['s'], x['i0']) for x in c.steps if not x['open']]; dur = [x for x in L if i0 - 12 <= x[1] <= i1]; aft = [x for x in L if i1 < x[1] <= q + 60]; J = c.J; e = min(q + 24, c.n); f = np.radians(c.face)
    hh = max((100 * (J['wrist' + a][i0:e, 1] - J['neck'][i0:e, 1]).max(), a) for a in 'LR'); sd = max((100 * abs((J['wrist' + a] - J['chest'])[i0:e, 0] * np.cos(f[i0:e]) - (J['wrist' + a] - J['chest'])[i0:e, 2] * np.sin(f[i0:e])).max(), a) for a in 'LR'); m = (J['toeL'] + J['toeR'] + J['heelL'] + J['heelR'])[q] / 4; com = (J['pelvis'] * .5 + J['neck'] * .5)[q]
    print(id, '| %.1f | %.1f (%.1f) | %s | %s | %.2f | %.1f |' % (raw(c, 0, 24), top, top / k, '%.2f' % ((i1 - i4) / 120) if i4 is not None else 'never at 4', '%.2f' % ((i1 - i3) / 120) if i3 is not None else '-', dist, (s[i0] - s[i1]) / ((i1 - i0) / 120)), ' '.join('%s%.2f' % (a, b / 120) for a, b in dur), '|', ' '.join('%s%.2f' % (a, b / 120) for a, b in aft), '| %s | %.0f | %.0f/%.0f | %.0f | %s%.0f | %s%.0f | %.0f' % ('%.2f' % (q / 120) if len(still) else 'never', 100 * J['pelvis'][i0:e, 1].min(), c.lean[i0:e].min(), c.lean[i0:e].max(), max(c.side[i0:e], key=abs), hh[1], hh[0], sd[1], sd[0], 100 * np.hypot(com[0] - m[0], com[2] - m[2])), '| end', '%.2f of %.2f' % (s[-1], c.n / 120))
TURN = {'143_42': (3.4, 6.5), '142_14': (3.2, 5.2), '142_14b': (6.1, 8.3), '142_14c': (9.2, 11.2), '141_34': (3, 5.2), '139_10': (5, 9.9), '102_28': (2.0, 3.4), '102_28b': (3.4, 5.0), '38_03': (1, 3.6), '139_12': (3.4, 6.1), '139_13': (9.6, 11.9), '143_04': (9.0, 11.3), '104_33': (5.4, 8), '54_08': (2.8, 4.7)}
for id in '102_31 102_32 102_11 102_12 102_15 102_18 102_19 102_13 102_14 102_16 102_17 102_20 102_21 102_26 102_02 102_03 102_04 102_33 16_37 16_38 16_39 16_40 16_41 16_42 16_43 16_44 16_48 16_49 16_50 16_51 16_52 16_53 16_54 127_09 127_10 127_11 127_12 127_13 127_14 127_15 127_16 128_02 128_03'.split(): TURN[id] = None
TURN['102_20'] = (3.6, 5.0); TURN['102_21'] = (3.0, 4.3); TURN['102_26'] = (.6, 2.0); TURN['102_26b'] = (2.0, 3.6); TURN['102_32'] = (.8, 2.5); TURN['102_33'] = (.8, 1.83); TURN['127_16'] = (0, 1.4); TURN['16_52'] = (0.05, 1.43); TURN['102_18'] = (.5, 1.9); TURN['102_19'] = (.6, 1.88)
print('\nTURNS  clip | window | way turned | hips turned | speed in, least, out (real in) | each step: foot, outside or inside of the turn, landing, share of the turn from this landing to the next, down (strict to loose), ball of foot moves cm, speed there | arms front-back/up-down cm')
for id, w in TURN.items():
    c = Clip(D, id.rstrip('bc')); a, b = (0, c.n - 1) if w is None else (int(w[0] * 120), min(c.n - 1, int(w[1] * 120))); s = c.sp; ok = np.where(s > .5, 1, 0); h = c.head; tot = h[b - 6] - h[a + 6]; sg = 'L' if tot > 0 else 'R'; st = [x for x in c.steps if a <= x['i0'] < b and not x['open']]; o = []
    for i, x in enumerate(st):
        n = st[i + 1]['i0'] if i + 1 < len(st) else b - 6; o.append('%s %s %.2f %+.0f %.2f%s (%s) %.0f %.1f' % (x['s'], 'IN' if x['s'] == sg else 'out', x['i0'] / 120, h[n] - h[x['i0']], (x['i1'] - x['i0']) / 120, '>' if x['cut'] else '', alt(c, x), c.slide(x)[1], s[x['i0']]))
    pk = max(s[a + 3:a + max(30, (b - a) // 3)]); print(id, '| %.2f-%.2f | %+.0f %s | %+.0f | %.1f %.1f %.1f (%.1f) |' % (a / 120, b / 120, tot, 'left' if tot > 0 else 'right', c.face[b] - c.face[a], pk, s[a:b].min(), s[a + 2 * (b - a) // 3:b].max(), pk / c.m['fix']['size']), '; '.join(o), '|', swing(c, a, b))
