# events.py JDIR OUT.json : for every clip that is a dribble: when the ball left which hand, struck the floor and met which hand (s from the file's start). BallPlay-M: as recorded, with where the ball lay in the hand.
# CMU 102 and 06: worked out from the arms (infer.py). HAND is what I set by eye where infer.py left a gap, from the strips and the palms' curves: marked "guess".
import sys, json, numpy as np
from arms import load
import infer, calib_list as C
J = sys.argv[1]; out = {}
BP = ['011_018pickle_lrun_1', '012_018pickle_pick2rrun_2', '013_018pickle_pick2run_3', '013_018pickle_run2_3', '013_018pickle_run_3', '009_006pickle_dribble2shot', '031_015pickle_layup_001_001', '040_018pickle_rturnover_30', '041_018pickle_pick2back_7', '043_018pickle_llegturn_35', '044_006pickle_lleg_2', '045_017pickle_lleg_008']
CUT = {'009_006pickle_dribble2shot': 1.0, '031_015pickle_layup_001_001': 1.1}
for id in BP:
    D = load(f'{J}/{id}.json'); T = C.truth(D); ev = [[round(r / 120, 3), a, round(f / 120, 3), round(m / 120, 3) if m else None, b] for r, f, m, a, b in T]; off = []
    for i in range(0, D['n'], 2):
        h = min('LR', key=lambda h: np.linalg.norm(D['H'][h][i] - D['ball'][i])); d = D['ball'][i] - D['H'][h][i]; y = D['yaw'][i]
        off += [int(round(100 * v)) for v in (d[0] * np.sin(y) + d[2] * np.cos(y), d[1], (d[0] * np.cos(y) - d[2] * np.sin(y)) * (1 if h == 'L' else -1))]
    out[id] = dict(src='recorded', ev=ev, off=off, end=CUT.get(id))
HAND = {'102_16': [(0.46, 'R', 'L'), (1.43, 'L', 'L')], '102_17': [(0.58, 'L', 'R'), (1.28, 'R', 'R')]}
for id in ['102_%02d' % i for i in [1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 30, 31, 32, 33]] + ['06_%02d' % i for i in range(2, 14)]:
    D = load(f'{J}/{id}.json'); src = 'worked out'
    if id in HAND:
        src = 'guess'; ev = []
        for t, a, b in HAND[id]: s = dict(h=a, k=int((t - 0.08) * 120), v=2.6); f = infer.flight(D, s); ev.append([t, a, round(f['floor'] / 120, 3), round(f['meet'][b] / 120, 3) if b in f['meet'] else None, b])
    else:
        q, sc = infer.solve(D); ev = []
        for i, s in enumerate(q): f = s['f']; b = q[i + 1]['h'] if i + 1 < len(q) else s['h']; m = f['meet'].get(b); ev.append([round(f['rel'] / 120, 3), s['h'], round(f['floor'] / 120, 3), round(m / 120, 3) if m else None, b])
    out[id] = dict(src=src, ev=ev, off=None, end=None)
json.dump(out, open(sys.argv[2], 'w'), separators=(',', ':'))
for k, v in out.items(): print('| %s | %s | %s |' % (k, v['src'], '; '.join('%s %.2f, floor %.2f%s' % (e[1], e[0], e[2], ', %s %.2f' % (e[4], e[3]) if e[3] else '') for e in v['ev'])))
