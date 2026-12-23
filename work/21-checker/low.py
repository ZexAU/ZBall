"""low.py FILES: own look at the low stance, shuffle, bound and stop sessions: speed, hips while moving, and how far under standing they go."""
import sys, os, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import stick as K
for f in sys.argv[1:]:
    S = K.bvh(f); k = .946865 / S['leg']; T, sp, y, g = K.turns(S, k); mv = g & (sp > .6); st = np.percentile(y[g], 95)
    v = np.array([t['vin'] for t in T]); print(os.path.basename(f)[:-4], 'speed99 %.1f' % np.percentile(sp[g], 99), '| hips moving, lowest 5%% / middle %.0f / %.0f' % tuple(100 * np.percentile(y[mv], [5, 50])), '| tall %.0f' % (100 * st), '| turns', len(T), 'in %.1f (%.1f)' % (np.median(v), v.max()) if len(v) else '')
