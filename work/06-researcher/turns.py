"""turns.py TRK turn|low clip:from:to ... : 'turn' = how the hips turn (when 10, 50 and 90 % of it is done, fastest, which feet are down meanwhile, speed over the floor at those moments); 'low' = hips' height every 0.25 s and the time from 10 to 90 % of the change. 1.90 m man, seconds."""
import sys, numpy as np
from strip import load, yaw, downs
from scan import sm
for s in sys.argv[3:]:
    i, a, b = s.split(':'); m, P = load(sys.argv[1], i); A, B = int(float(a)*120), min(m['n'], int(float(b)*120)); D = downs(P)
    q = np.degrees(sm(np.unwrap(yaw(P))[:,None], 15)[:,0]) if sys.argv[2] == 'turn' else sm(P['pelvis'][:,1:2], 15)[:,0]*100
    x = q[A:B]; d = x[-1]-x[0]; f = (x-x[0])/d; T = [A+int(np.argmax(f >= k)) for k in (.1, .5, .9)]; v = np.gradient(sm(P['pelvis'], 31), axis=0)*120; sp = np.hypot(v[:,0], v[:,2])
    feet = ''.join('B' if D['L'][k] and D['R'][k] else 'L' if D['L'][k] else 'R' if D['R'][k] else '-' for k in range(T[0], T[2]+1, 6))
    print(f'{i} {A/120:.2f}-{B/120:.2f}: change {d:.0f}; 10/50/90 % at {T[0]/120:.2f} {T[1]/120:.2f} {T[2]/120:.2f} s ({(T[2]-T[0])/120:.2f} s); fastest {np.abs(np.gradient(x)).max()*120:.0f} a second; speed then {sp[T[0]]:.1f} {sp[T[1]]:.1f} {sp[T[2]]:.1f}; slowest {sp[T[0]:T[2]+1].min():.1f}; feet down each 0.05 s {feet}')
    if sys.argv[2] == 'low': print('   ', ' '.join(f'{k/120:.2f}:{q[k]:.0f}' for k in range(A, B, 30)))
