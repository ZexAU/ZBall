"""clip.py: reads what open.js wrote. Speeds are of the hips along the floor, smoothed twice over 0.1 s, on the 1.90 m skeleton, 120 pictures a second."""
import json, numpy as np, sys, os
def sm(a, w=13):
    h = w // 2
    for _ in range(2):
        p = np.concatenate([2 * a[:1] - a[h:0:-1], a, 2 * a[-1:] - a[-2:-h - 2:-1]]); c = np.cumsum(np.concatenate([np.zeros((1,) + a.shape[1:]), p]), 0); a = (c[w:] - c[:-w]) / w
    return a
wrap = lambda d: (d + 180) % 360 - 180
class Clip:
    def __init__(s, d, id):
        s.m = json.load(open(f'{d}/{id}.json')); s.id = id; n = s.m['n']; A = np.fromfile(f'{d}/{id}.f32', np.float32).reshape(n, -1, 3).astype(float); s.n = n; s.J = {k: A[:, i] for i, k in enumerate(s.m['keys'])}; J = s.J
        b = sm(J['pelvis'][:, [0, 2]]); s.v = np.gradient(b, 1 / 120, axis=0); s.sp = np.hypot(*s.v.T); s.b = b
        s.head = np.degrees(np.unwrap(np.arctan2(s.v[:, 0], s.v[:, 1]))); d = J['hipL'] - J['hipR']; s.face = np.degrees(np.unwrap(np.arctan2(-d[:, 2], d[:, 0])))
        t = J['neck'] - J['pelvis']; f = np.radians(sm(s.face[:, None], 41)[:, 0]); s.lean = np.degrees(np.arctan2(t[:, 0] * np.sin(f) + t[:, 2] * np.cos(f), t[:, 1])); s.side = np.degrees(np.arctan2(t[:, 0] * np.cos(f) - t[:, 2] * np.sin(f), t[:, 1]))
        h = J['nose'] - J['head']; s.nod = np.degrees(np.arctan2(h[:, 1], np.hypot(h[:, 0], h[:, 2])))
        s.steps = s.m['steps']
    def slide(s, st):
        """how far the ball of the foot moves along the floor while the ball itself is down (cm): start to end, and the furthest apart it ever is"""
        p = s.J['toe' + st['s']][st['i0']:st['i1']]; on = p[:, 1] < .045; p = p[on][:, [0, 2]]
        if len(p) < 3: return 0, 0
        return 100 * np.hypot(*(p[-1] - p[0])), 100 * np.hypot(*(p[None] - p[:, None]).transpose(2, 0, 1)).max()
    def table(s):
        o = []
        for st in s.steps:
            a, b = st['i0'], st['i1'] - 1; sl = s.slide(st); o.append((st['s'] + ('<' if st['open'] else '') + ('>' if st['cut'] else ''), a / 120, b / 120, (b - a + 1) / 120, sl[0], sl[1], s.sp[a], s.sp[b], wrap(s.head[b] - s.head[a]) if min(s.sp[a], s.sp[b]) > .5 else float('nan'), s.face[b] - s.face[a]))
        return o
if __name__ == '__main__':
    for id in sys.argv[2:]:
        c = Clip(sys.argv[1], id); g = c.m['fall']; k = c.m['fix']; print(f"\n{id}: {c.n} pictures {c.n/120:.2f} s; size x{k['size']:.3f} leg {k['hisLeg']:.3f}; fall {[round(x,1) for x in g]}; speed each 0.1 s:", ' '.join('%.1f' % x for x in c.sp[::12])); print('  hands above neck cm (L R) each .1:', ' '.join('%d/%d' % (100 * (c.J['wristL'][i, 1] - c.J['neck'][i, 1]), 100 * (c.J['wristR'][i, 1] - c.J['neck'][i, 1])) for i in range(0, c.n, 24)))
        for r in c.table(): print('  %-3s %.2f-%.2f down %.2f slide %.0f/%.0f cm  speed %.1f>%.1f way %+.0f hips %+.0f' % r)
