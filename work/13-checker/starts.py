# In the stretches the researcher counts, how much of a "start" is standing still first? Counted here only from the last moment under 0.5 m/s to the fastest; stops: from the fastest to the first moment under 0.5 m/s. starts.py NAME man/*.json
import sys, numpy as np; sys.path.insert(0, '/home/user/lab/work/13-researcher'); from measure import load, analyse
U = [0, 0, 0]; A = 0
for f in sys.argv[2:]:
    o, sp, v, c = analyse(load(f)); m = np.zeros((3, len(sp)+1), bool); z = np.zeros(len(sp)+1, bool)
    for r in o:
        if r['dv'] < 1.5: continue
        a, b = int(r['tin']*120), int(r['tout']*120)
        if abs(r['turn']) >= 45 and r['vin'] >= 2 and r['vout'] >= 1.5: k = 0; s = (a, b)
        elif r['vin'] >= 2.5 and r['vmin'] < 1: k = 1; w = np.where(sp[a:b+1] < .5)[0]; s = (a, a+(w[0] if len(w) else b-a))
        elif r['vmin'] < .5 and r['vout'] >= 2: k = 2; w = np.where(sp[a:b+1] < .5)[0]; s = (a+(w[-1] if len(w) else 0), b)
        else: continue
        m[k, s[0]:s[1]] = 1; z[a:b] = 1
    for k in range(3): U[k] += m[k].sum()/120
    A += z.sum()/120
print(sys.argv[1], 'counted by the researcher %.1f s; moving only: turns %.1f, stops %.1f, starts %.1f, sum %.1f' % (A, *U, sum(U)))
