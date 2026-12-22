"""per_clip.py DIR : one line a clip for the table 'Every clip worth keeping' of 05-data.md. Pictures are numbered as in the BVH file (0 is its T pose)."""
import sys, numpy as np; from clip import Clip, wrap
U = '''127_05 0 1.45|127_19 0 2.6|127_20 0 1.95|127_18 0 1.95|127_17 0 3.16|128_07 0 2.87|102_25 .7 2.46|102_24 .8 2.2|102_23 1.1 2.45|104_56 0 3.06|104_57 0 3.19|16_08 0 1.98|143_02 0 3.45|143_42 2.5 7.25|142_14 1.95 13.8|141_34 1.77 4.9|139_10 3.6 11.4|38_03 .07 4.7|143_04 3.13 15.5|139_12 2.1 6.9|139_13 7.85 12.6|102_28 .2 5.8|16_41 0 1.32|16_42 0 1.71|16_43 0 1.74|16_44 0 1.79|16_51 0 1.47|16_52 0 1.43|16_53 0 1.18|16_54 0 1.14|16_39 0 1.22|16_40 0 1.61|16_49 0 1.05|16_50 0 1.07|16_37 0 1.52|16_38 0 1.39|16_48 0 1.06|127_09 0 1.64|127_10 0 1.39|127_11 0 1.66|127_12 0 1.47|127_15 0 1.35|127_16 0 2.14|127_13 0 1.53|127_14 0 1.25|102_31 0 1.9|102_32 .7 2.5|102_26 .6 3.6|102_16 0 1.76|102_17 0 1.46|102_03 0 1.26|102_04 0 1.38|102_33 .6 1.82|102_02 0 1.44'''
for u in U.split('|'):
    id, a, b = u.split(); c = Clip(sys.argv[1], id); a, b = int(float(a) * 120), min(c.n - 1, int(float(b) * 120)); half = id.split('_')[0] in ('139', '141', '143'); f = lambda i: i // 2 + 1 if half else i + 1
    L = [x for x in c.steps if a <= x['i0'] <= b and not x['open']]; g = [x for x in c.m['fall']]; k = c.m['fix']; h = np.unwrap(np.radians(c.head)); d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(c.b, axis=0).T))]); best = None
    for i in range(a, b, 3):
        for j in range(i + 6, b, 3):
            t = abs(h[j] - h[i])
            if t >= np.radians(45):
                r = (d[j] - d[i]) / t
                if min(c.sp[i:j]) > .8 and (best is None or r < best): best = r
                break
    w = np.arange(a, b); hy = lambda i: np.degrees(np.arctan2(c.J['nose'][i, 0] - c.J['head'][i, 0], c.J['nose'][i, 2] - c.J['head'][i, 2])); hd = np.array([wrap(hy(i) - c.face[i]) for i in w]); q = w[c.sp[w] > .8]; ld = np.array([wrap(hy(i) - c.head[i]) for i in q])
    sw = np.radians(c.face[w]); ar = []
    for z in 'LR':
        e = c.J['wrist' + z][w] - c.J['chest'][w]; fw = e[:, 0] * np.sin(sw) + e[:, 2] * np.cos(sw); up = 100 * (c.J['wrist' + z][w, 1] - c.J['neck'][w, 1]); ar.append('%s %.0f, %+.0f' % (z, 100 * np.ptp(fw), up.max()))
    ex = '| %s | head to hips %+.0f to %+.0f, nose up or down %+.0f to %+.0f | %.1f before, %.1f after |' % ('; '.join(ar), np.percentile(hd, 2), np.percentile(hd, 98), np.percentile(c.nod[w], 2), np.percentile(c.nod[w], 98), c.sp[max(0, a - 60)] if a > 30 else float('nan'), c.sp[min(c.n - 1, b + 60)] if c.n - b > 30 else float('nan'))
    m = lambda i: c.sp[max(a, i - 6):min(b, i + 6) + 1].mean()
    print('| %s | %d to %d | %d | %s | %.3f, x%.3f | %.1f, %.1f, %.1f | %d (%d landings) | %s | %s |' % (id, f(a), f(b), 60 if half else 120, ('%.1f (%d)' % (np.median(g), len(g))) if g else 'never in the air', k['hisLeg'], k['size'], m(a), m((a + b) // 2), m(b), max(0, (len(L) - 1) // 2), len(L), {'L': 'left', 'R': 'right'}[L[0]['s']] if L else '-', '%.1f' % best if best else '-') + ex[1:])
