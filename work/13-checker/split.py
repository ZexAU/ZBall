# How the researcher's seconds split by kind, with his own measure.py and his limits. split.py NAME man/*.json
import sys, numpy as np; sys.path.insert(0, '/home/user/lab/work/13-researcher'); from measure import load, analyse
T = {}; one = 0; det = []
for f in sys.argv[2:]:
    d = load(f); o, sp, v, c = analyse(d); m = np.zeros((4, len(sp)+1), bool)
    for r in o:
        if r['dv'] < 1.5: continue
        k = 0 if abs(r['turn']) >= 45 and r['vin'] >= 2 and r['vout'] >= 1.5 else 1 if r['vin'] >= 2.5 and r['vmin'] < 1 else 2 if r['vmin'] < .5 and r['vout'] >= 2 else None
        if k is None: continue
        m[k, int(r['tin']*120):int(r['tout']*120)] = 1; m[3, int(r['t0']*120):int(r['t1']*120)] = 1
        det.append((d['file'][:34], 'turn stop start'.split()[k], 'in %.1f out %.1f slow %.1f turn %.0f step %.0f down %.2fs' % (r['vin'], r['vout'], r['vmin'], r['turn'], r['stepTurn'], r['t1']-r['t0'])))
    for i, k in enumerate(('turn', 'stop', 'start', 'foot down only')): T[k] = T.get(k, 0)+m[i].sum()/120
    T['any'] = T.get('any', 0)+m[:3].any(0).sum()/120
print(sys.argv[1], {k: round(float(v), 1) for k, v in T.items()})
if len(sys.argv) < 200: [print('  ', *x) for x in det]
