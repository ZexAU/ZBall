#!/usr/bin/env python3
"""find.py CMU_DATA ACCAD_DIR : looks in every clip for (a) a start: under 0.3 m/s, then 3 m/s or more within 2.5 s; (b) jog to run and (c) run to jog: between a jog (2 to 3.6 m/s) and a run (4.7 or more) without going under 1.8 on the way, within 2.5 s.
Speeds of the hips over 0.4 s on the 1.90 m man, at the true pictures a second (60 for the people found by fall.js). Doubles of the CMU library left out."""
import sys,os,numpy as np
from multiprocessing import Pool
from scan import read
HALF={'33','34','74','75','77','84','87','88','89','90','106','107','139','141','143'};SAME={'78','106','77','121','91'}
def one(a):
    f,u,cm=a;n=os.path.basename(f)[:-4]
    try:P,dt,leg=read(f)
    except Exception:return
    if len(P)<40 or leg*u<.3:return
    if cm and n.split('_')[0] in HALF: dt*=2
    p=P[1:,[0,2]]*u*.946865/(leg*u);h=max(1,round(.2/dt));m=len(p)
    if m<2*h+3:return
    jump=np.hypot(*np.diff(p,axis=0).T)/dt
    v=np.hypot(*(p[2*h:]-p[:-2*h]).T)/(2*h*dt);w=int(2.5/dt);o=[];t=lambda i:(i+h)*dt
    if jump.max()>14: o.append('JUMPS')
    i=0
    while i<len(v):
        if v[i]<.3 and i+1<len(v) and v[i+1]>=.3:
            s=v[i:i+w]
            if s.max()>=3: k=i+int(s.argmax());o.append(f'start {t(i):.1f}s to {s.max():.1f} at {t(k):.1f}s');i=k
        i+=1
    for name,x in(('jog-to-run',v),('run-to-jog',v[::-1])):
        i=0
        while i<len(x):
            if 2<=x[i]<=3.6:
                j=i+int(np.argmax(x[i:i+w]>=4.7))
                if x[j]>=4.7 and x[i:j].min()>1.8:
                    pre=0;q=i
                    while q>=0 and 1.8<x[q]<=3.8:q-=1;pre+=1
                    e=j
                    while e<len(x) and x[e]>=4.5:e+=1
                    lo,hi=(i,j) if name[0]=='j' else(len(v)-1-i,len(v)-1-j);o.append(f'{name} jog {pre*dt:.1f}s ({x[i-pre+1:i+1].mean():.1f}) run {(e-j)*dt:.1f}s (top {x[j:e].max():.1f}) turn-over at {t(hi if name[0]=="j" else hi):.1f}s');i=e
            i+=1
    if o:return n,v.max(),o,m*dt
if __name__=='__main__':
    fs=[(os.path.join(d,x),.056444,1) for d,_,z in os.walk(sys.argv[1]) for x in z if x.endswith('.bvh') and x.split('_')[0] not in SAME]+[(os.path.join(d,x),.01,0) for d,_,z in os.walk(sys.argv[2]) for x in z if x.endswith('.bvh') and 'eric' not in x]
    with Pool(2) as p:
        for r in sorted(filter(None,p.imap_unordered(one,fs,16)),key=lambda r:-r[1]): print(f'{r[0]}\ttop {r[1]:.1f}\tlong {r[3]:.1f}s\t'+'; '.join(r[2]))
