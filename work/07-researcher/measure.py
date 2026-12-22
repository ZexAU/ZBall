# measure.py JDIR id[:t0:t1] ... : the numbers of 07-data.md, one line a clip. All speeds and lengths in the recorded man's OWN metres (times the scale = on the 1.90 m man).
# speed: how far the middle of the hips goes over the floor in 0.4 s, at the first, middle and last whole 0.4 s of the window, and the highest. steps: a foot coming down (heel or ball under 4.5 cm on the 1.90 m man, slower than 1.1 m/s).
# strides: from one landing of a foot to the next landing of the same foot, whole ones inside the window. air: both feet off the floor for 0.1 s or more.
# ball (BallPlay-M): met = the first picture where its path leaves free flight (more than 15 m/s2 away from falling) with a hand within 0.35 m; flag = the file's own touch mark; hand = the nearer palm.
import sys, json, numpy as np
def load(jd, id): return json.load(open(f'{jd}/{id}.json'))
def ball(d):
    s = d['scale']; b = np.array(d['ball'])[::2] / s; c = np.array(d['contact'])[::2]; n = len(b); r = d['raw'][:n]
    H = {k: np.array([(np.array(q[k][0]) + np.array(q[k][1])) / 2 for q in r]) for k in 'LR'}; off = np.median(np.array([q['pel'] for q in r]) - np.array([np.array(f['pelvis']) / s for f in d['frames'][::2]]), axis=0)
    B = b + off; D = {k: np.linalg.norm(H[k] - B, axis=1) for k in 'LR'}; a = np.full((n, 3), 0.0); a[1:-1] = (B[2:] - 2 * B[1:-1] + B[:-2]) * 3600; a[:, 1] += 9.81; return B, c, D, np.linalg.norm(a, axis=1), off
def events(d):
    B, c, D, a, off = ball(d); n = len(B); ev = []; near = np.minimum(D['L'], D['R'])
    for i in range(1, n):
        if c[i] and not c[i - 1]:   # taken: go back from the flag to where free flight ended
            j = i
            while j > 1 and a[j - 1] > 15 and near[j - 1] < 0.35: j -= 1
            k = min(n - 1, i + 6); ev.append(('taken', j / 60, i / 60, 'both' if max(D['L'][k], D['R'][k]) < 0.24 else 'L' if D['L'][k] < D['R'][k] else 'R'))
        if c[i - 1] and not c[i]: k = max(0, i - 2); ev.append(('let go', i / 60, i / 60, 'both' if max(D['L'][k], D['R'][k]) < 0.24 else 'L' if D['L'][k] < D['R'][k] else 'R'))
    z = B[:, 1] - off[1]
    for i in range(1, n - 1):
        if z[i] <= z[i - 1] and z[i] < z[i + 1] and B[i][1] < 0.25 + off[1] * 0: ev.append(('bounce', i / 60, None, ''))
    return sorted(ev, key=lambda e: e[1])
def measure(d, t0=None, t1=None):
    F = d['frames']; s = d['scale']; n = len(F); a = 0 if t0 is None else round(t0 * 120); b = n - 1 if t1 is None else min(n - 1, round(t1 * 120)); p = np.array([f['pelvis'] for f in F])[:, [0, 2]] / s; w = 24
    v = lambda i: float(np.linalg.norm(p[i + w] - p[i - w]) / 0.4); lo, hi = a + w, b - w; vs = [v(i) for i in range(lo, hi + 1)] if hi > lo else [np.nan]
    land = [q for q in d['steps'] if a < q['i0'] <= b and not q['open']]; strides = sum(1 for k, q in enumerate(land) if any(r['s'] == q['s'] for r in land[k + 1:])); down = np.zeros(n, bool)
    for q in d['steps']: down[q['i0']:q['i1']] = True
    air = []; i = a
    while i <= b:
        if not down[i]:
            j = i
            while j <= b and not down[j]: j += 1
            if j - i >= 12: air.append((round(i / 120, 2), round(j / 120, 2)))
            i = j
        i += 1
    path = float(np.abs(np.linalg.norm(np.diff(p[a:b + 1:6], axis=0), axis=1)).sum())
    return dict(sec=(a / 120, b / 120), pics=((a // 2 if d['src60'] else a), (b // 2 if d['src60'] else b)), speed=(vs[0], vs[len(vs) // 2], vs[-1], max(vs)), path=path, land=[(q['s'], round(q['i0'] / 120, 2)) for q in land], strides=strides, air=air)
if __name__ == '__main__':
    for x in sys.argv[2:]:
        q = x.split(':'); d = load(sys.argv[1], q[0]); m = measure(d, *(float(t) for t in q[1:3])); print('%s | %.2f-%.2f s | pictures %d-%d | leg %.3f x%.3f | speed %.1f %.1f %.1f top %.1f | %.1f m | strides %d | lands %s | air %s' % (q[0], *m['sec'], *m['pics'], d['leg'], d['scale'], *m['speed'], m['path'], m['strides'], ' '.join('%s%.2f' % l for l in m['land']), m['air']))
        if d['ball']: print('    ball:', '; '.join('%s %.2f%s %s' % (e[0], e[1], ' (flag %.2f)' % e[2] if e[0] == 'taken' else '', e[3]) for e in events(d)))
