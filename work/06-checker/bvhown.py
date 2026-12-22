"""Own reader of BVH files for the check of topic 06: joint positions, nothing else. Written without the researcher's scripts."""
import re, numpy as np
AX = {'X': 0, 'Y': 1, 'Z': 2}
def rot(axis, deg):
    a = np.radians(deg); c, s = np.cos(a), np.sin(a); R = np.zeros((len(a), 3, 3))
    i, j, k = axis, (axis + 1) % 3, (axis + 2) % 3
    R[:, i, i] = 1; R[:, j, j] = c; R[:, k, k] = c; R[:, j, k] = -s; R[:, k, j] = s
    return R
def load(path):
    head, body = open(path, errors='replace').read().split('MOTION', 1)
    names, par, off, chans, stack, last = [], [], [], [], [], None
    for l in head.splitlines():
        t = l.split()
        if not t: continue
        if t[0] in ('ROOT', 'JOINT', 'End'):
            names.append(' '.join(t[1:]) if t[0] != 'End' else names[stack[-1]] + '_end')
            par.append(stack[-1] if stack else -1); off.append([0, 0, 0]); chans.append([]); last = len(names) - 1
        elif t[0] == '{': stack.append(last)
        elif t[0] == '}': stack.pop()
        elif t[0] == 'OFFSET': off[stack[-1]] = [float(x) for x in t[1:4]]
        elif t[0] == 'CHANNELS': chans[stack[-1]] = t[2:]
    n = int(re.search(r'Frames:\s*(\d+)', body).group(1)); dt = float(re.search(r'Frame Time:\s*([\d.eE+-]+)', body).group(1))
    rows = [r.split() for r in body.split('Frame Time:')[1].splitlines()[1:] if r.strip()]
    w = sum(len(c) for c in chans); rows = [r for r in rows if len(r) == w]; D = np.array(rows, float)
    P, R, at = [None] * len(names), [None] * len(names), 0
    for j in range(len(names)):
        T = np.tile(np.array(off[j], float), (len(D), 1)); Q = np.tile(np.eye(3), (len(D), 1, 1))
        for c in chans[j]:
            v = D[:, at]; at += 1
            if c.endswith('position'):
                # the root's position channel is the whole place; elsewhere it replaces the offset
                T[:, AX[c[0]]] = v
            else: Q = Q @ rot(AX[c[0]], v)
        if par[j] < 0: P[j], R[j] = T, Q
        else: P[j] = P[par[j]] + np.einsum('nij,nj->ni', R[par[j]], T); R[j] = R[par[j]] @ Q
    return dict(names=names, par=par, off=np.array(off, float), chans=chans, dt=dt, n=n, P={a: p for a, p in zip(names, P)}, R=dict(zip(names, R)))
if __name__ == '__main__':
    import sys
    for f in sys.argv[1:]:
        b = load(f); print(f.split('/')[-1], 'frames', b['n'], 'read', len(next(iter(b['P'].values()))), 'dt', b['dt'], '=', round(1 / b['dt'], 2)); print('  ', ' '.join('%s[%s]' % (n, ','.join(map(str, o))) for n, o in zip(b['names'], np.round(b['off'], 2)) if not re.search('Thumb|Finger|Hand|Index', n)))
