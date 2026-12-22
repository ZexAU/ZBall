# table.py JDIR LIST : one row of 07-data.md a clip. LIST holds "id t0 t1" a line (t0 t1 may be left out: the whole clip). Speeds and lengths in his OWN metres, see measure.py.
# head: how far the nose is turned from the way the hips face (+ left), at the start, middle and end. hands: how far apart, wrist-and-knuckle middle to middle, at the start, middle and end; and the least.
import sys, numpy as np
from measure import load, measure
def head(d, i):
    F = d['frames'][i]; h = np.array(F['hipL']) - np.array(F['hipR']); y = np.arctan2(-h[2], h[0]); a = np.array(F['nose']) - np.array(F['head']); t = np.degrees((np.arctan2(a[0], a[2]) - y + np.pi) % (2 * np.pi) - np.pi); return int(round(t))
print('| clip | seconds | pictures (at the true rate) | leg, scale | speed start / middle / end / top, m/s | way, m | strides | feet land (s) | both feet up (s) | head start / middle / end | hands apart start / middle / end / least, m |\n|' + '---|' * 11)
for l in open(sys.argv[2]):
    q = l.split()
    if not q or q[0][0] == '#': continue
    d = load(sys.argv[1], q[0]); m = measure(d, *(float(t) for t in q[1:3])); a, b = (int(round(t * 120)) for t in m['sec']); b = min(b, len(d['frames']) - 1); c = (a + b) // 2; f = 60 if d['src60'] else 120
    r = d['raw']; k = 2 if d['src60'] else 1; H = [np.linalg.norm((np.array(x['L'][0]) + np.array(x['L'][1]) - np.array(x['R'][0]) - np.array(x['R'][1])) / 2) for x in r]; g = lambda i: H[min(len(H) - 1, i // k)]
    print('| %s | %.2f-%.2f | %d-%d at %d | %.3f x%.3f | %.1f / %.1f / %.1f / %.1f | %.1f | %d | %s | %s | %d / %d / %d | %.2f / %.2f / %.2f / %.2f |' % (q[0], *m['sec'], *m['pics'], f, d['leg'], d['scale'], *m['speed'], m['path'], m['strides'], ' '.join('%s%.2f' % x for x in m['land']) or 'none', ' '.join('%.2f-%.2f' % x for x in m['air']) or 'none', head(d, a), head(d, c), head(d, b), g(a), g(c), g(b), min(H[a // k:b // k + 1])))
