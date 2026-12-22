#!/usr/bin/env python3
"""scan.py OUT.tsv UNIT_TO_M DIR... : speed of the hips along the floor in every BVH file under DIR (first six channels only, so it is quick).
Speed = distance over 0.4 s, centred (about one step, so the push of single steps is mostly out). m/s as recorded, before any scaling, at the pictures a second written in the file.
Columns: file, frames, dt, leg length (m, thigh+shin offsets), top speed, longest time (s) at or over 80/90 % ... see HEAD."""
import sys, os, re, numpy as np
from multiprocessing import Pool
LEGS=[('LeftLeg','LeftFoot'),('LeftKnee','LeftAnkle')]
def read(f):
    head=[];root=[];mot=False;dt=None
    with open(f,errors='replace') as h:
        for l in h:
            if dt is not None:
                p=l.split(None,6)
                if len(p)>=3: root.append((float(p[0]),float(p[1]),float(p[2])))
            elif l.startswith('Frame Time'): dt=float(l.split(':')[1])
            else: head.append(l)
    off={};n=None
    for l in head:
        p=l.split()
        if not p: continue
        if p[0] in('ROOT','JOINT'): n=p[1].split(':')[-1]
        elif p[0]=='End': n=None
        elif p[0]=='OFFSET' and n: off[n]=np.linalg.norm([float(x) for x in p[1:4]]); 
    leg=0
    for a,b in LEGS:
        if a in off and b in off: leg=off[a]+off[b];break
    return np.array(root),dt,leg
def runs(ok):
    e=np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0]));return list(zip(e[::2],e[1::2]))
def one(a):
    f,u=a
    try: P,dt,leg=read(f)
    except Exception as e: return f,None,str(e)
    if len(P)<8: return f,None,'short'
    P=P[1:]*u; h=max(1,int(round(.2/dt))); n=len(P)
    if n<2*h+2: return f,None,'short'
    v=np.hypot(*(P[2*h:,[0,2]]-P[:-2*h,[0,2]]).T)/(2*h*dt)   # at picture i+h
    row=[n+1,dt,leg*u,v.max()]
    for s in (4,4.5,5,6,7,8):
        r=runs(v>=s); b=max(r,key=lambda x:x[1]-x[0]) if r else (0,0)
        row+= [round((b[1]-b[0])*dt,2)]
    row+=[v[0],v[-1],v.min(),int(v.argmax())+h+1, round(float(np.hypot(*(P[-1]-P[0])[[0,2]])),2)]
    return f,row,''
HEAD='file frames dt leg top t4 t4.5 t5 t6 t7 t8 v_first v_last v_low f_top net_m'.split()
if __name__=='__main__':
    out,u=sys.argv[1],float(sys.argv[2]); fs=[os.path.join(d,x) for r in sys.argv[3:] for d,_,z in os.walk(r) for x in z if x.lower().endswith('.bvh')]
    with Pool(2) as p, open(out,'w') as o:
        o.write('\t'.join(HEAD)+'\n')
        for f,row,e in p.imap_unordered(one,[(f,u) for f in sorted(fs)],8):
            o.write(os.path.basename(f)+'\t'+('\t'.join(f'{x:.4g}' if isinstance(x,float) else str(x) for x in row) if row else 'FAILED '+e)+'\n')
