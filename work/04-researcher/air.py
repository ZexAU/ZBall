#!/usr/bin/env python3
"""air.py JSONDIR id... : a second test of the pictures a second that does not need the feet-are-down rule. Both feet (heel and ball) at least AIR above the floor = in the air; a parabola through his body's middle there, in his own metres. 9.8 = right rate and right size. Also: longest time at or over 5, 5.5, 6 m/s on the 1.90 m man."""
import sys,json,numpy as np
from look import load,speed
AIR=.05
for i in sys.argv[2:]:
    c,J=load(sys.argv[1],i);lo=np.min([J[k+s][:,1] for k in('heel','toe') for s in 'LR'],0);up=lo>AIR
    if 'com' in c: y=np.array(c['com']);dt=c['comdt']
    else:
        W=dict(hipL=.1,hipR=.1,neck=.35,kneeL=.11,kneeR=.11,ankleL=.06,ankleR=.06,elbowL=.03,elbowR=.03,wristL=.025,wristR=.025);y=sum(w*J[n][:,1] for n,w in W.items())/c['size'];dt=1/120
    t=np.arange(len(y))*dt;u=np.array([up[min(len(up)-1,round(x*120))] for x in t]);e=np.flatnonzero(np.diff(np.r_[0,u.astype(int),0]));g=[]
    for a,b in zip(e[::2],e[1::2]):
        if a>0 and b<len(y) and (b-a)>=5 and (b-a)*dt>=.05: g.append(f'{-2*np.polyfit(t[a:b],y[a:b],2)[0]:.1f}({(b-a)*dt:.2f}s)')
    v=speed(J);h=lambda s:max((len(z) for z in ''.join('1' if x>=s else ' ' for x in v).split()),default=0)/120
    print(i,'| air',' '.join(g),'| over 4.5 %.2f, 5 %.2f, 5.5 %.2f, 6 %.2f s'%tuple(h(s) for s in(4.5,5,5.5,6)))
