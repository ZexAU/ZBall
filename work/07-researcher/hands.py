# hands.py JDIR id [step] : the two hands as recorded (his own metres): how far apart, how high, how far in front of the chest, how fast; and the way head and hips face.
import sys, json, numpy as np
d = json.load(open(sys.argv[1] + '/' + sys.argv[2] + '.json')); r = d['raw']; n = len(r); fps = 60 if d['src60'] else 120; st = int(sys.argv[3]) if len(sys.argv) > 3 else 6
P = {k: np.array([(np.array(q[k][0]) + np.array(q[k][1])) / 2 for q in r]) for k in 'LR'}; C = np.array([q['chest'] for q in r]); F = d['frames']; m = 120 // fps
yaw = np.unwrap([np.arctan2(-(np.array(F[i * m]['hipL']) - np.array(F[i * m]['hipR']))[2], (np.array(F[i * m]['hipL']) - np.array(F[i * m]['hipR']))[0]) for i in range(n)])
def hy(i): a = np.array(F[i * m]['nose']) - np.array(F[i * m]['head']); return np.arctan2(a[0], a[2])
print(d['id'], 'fps', fps); print('  t   apart |  L up  fwd left speed |  R up  fwd left speed | head turned from hips (+ left)')
for i in range(0, n, st):
    fw = np.array([np.sin(yaw[i]), 0, np.cos(yaw[i])]); lf = np.array([np.cos(yaw[i]), 0, -np.sin(yaw[i])]); a, b = max(0, i - 2), min(n - 1, i + 2)
    row = ['%5.2f %5.2f' % (i / fps, np.linalg.norm(P['L'][i] - P['R'][i]))]
    for k in 'LR': v = P[k][i] - C[i]; row.append('%5.2f %5.2f %5.2f %5.1f' % (P[k][i][1], v @ fw, v @ lf, np.linalg.norm(P[k][b] - P[k][a]) * fps / (b - a)))
    h = np.degrees((hy(i) - yaw[i] + np.pi) % (2 * np.pi) - np.pi); print(' | '.join(row), '| %4.0f' % h)
