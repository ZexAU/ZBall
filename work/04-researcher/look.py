#!/usr/bin/env python3
"""look.py JSONDIR STRIPDIR id[:from-to] ... : one line of numbers a clip, and with STRIPDIR not '-' a strip (side above, front below, 14 pictures; left side blue, right side red).
from-to in seconds is the part looked at. Speeds are the hips' along the floor on the 1.90 m man (divide by 'size' for his own).
A foot is down by the project's own rule (real-measure.js steps: heel or ball under 4.5 cm and slower than SLOW m/s along the floor, 0.04 s gaps closed, 0.06 s at least)."""
import sys,json,numpy as np
SLOW=1.6
def load(d,i):
    c=json.load(open(f'{d}/{i}.json')); A=np.array(c['data']); return c,{n:A[:,k] for k,n in enumerate(c['names'])}
def steps(J,slow=SLOW,near=.045):
    n=len(J['pelvis']);out=[]
    for s in 'LR':
        dn=np.zeros(n,bool)
        for k in('heel','toe'):
            p=J[k+s];a=np.maximum(0,np.arange(n)-2);b=np.minimum(n-1,np.arange(n)+2);v=np.hypot(*(p[b]-p[a])[:,[0,2]].T)/((b-a)/120);dn|=(p[:,1]<near)&(v<slow)
        def seg(x): e=np.flatnonzero(np.diff(np.r_[0,x.astype(int),0]));return list(zip(e[::2],e[1::2]))
        for a,b in seg(~dn):
            if a>0 and b<n and b-a<5: dn[a:b]=True
        out+=[(a,b,s) for a,b in seg(dn) if b-a>=7]
    return sorted(out)
def speed(J,w=.2):
    p=J['pelvis'][:,[0,2]];n=len(p);h=int(w*120);a=np.maximum(0,np.arange(n)-h);b=np.minimum(n-1,np.arange(n)+h);return np.hypot(*(p[b]-p[a]).T)/((b-a)/120)
def ahead(J):
    """the moments a foot is farthest ahead of the hips (about 0.05 s before it lands): counts strides also where the picture rate or the floor is too rough for the rule above"""
    p=J['pelvis'][:,[0,2]];n=len(p);a=np.maximum(0,np.arange(n)-24);b=np.minimum(n-1,np.arange(n)+24);d=p[b]-p[a];d=d/np.maximum(np.hypot(*d.T)[:,None],1e-6);out=[]
    for s in 'LR':
        x=((J['ankle'+s][:,[0,2]]-p)*d).sum(1)
        for i in range(6,n-6):
            w=x[max(0,i-22):i+23]
            if x[i]==w.max() and x[i]>.12: out.append((i,s))
    return sorted(out)
def fall(c,J,st):
    """for clips from bvh-open.py: the same fit as real.js, from his own pictures"""
    if 'com' not in c: return c['fall']
    y=np.array(c['com']);dt=c['comdt'];dn=np.zeros(len(J['pelvis']),bool);o=[]
    for a,b,s in st: dn[a:b]=True
    t=np.arange(len(y))*dt;d=np.array([dn[min(len(dn)-1,int(round(x*120)))] for x in t]);e=np.flatnonzero(np.diff(np.r_[0,(~d).astype(int),0]))
    for a,b in zip(e[::2],e[1::2]):
        if a>0 and b<len(y) and (b-a)*dt>.05 and b-a>=5: o.append(-2*np.polyfit(t[a+1:b-1],y[a+1:b-1],2)[0])
    return o
def line(c,J,a,b):
    st=steps(J);v=speed(J);A,B=int(a*120),min(len(v),int(b*120));L=[x for x in st if A<=x[0]<B and x[0]>0]
    p=J['pelvis'][:,[0,2]];S=[]
    for i,x in enumerate(L):
        y=next((z for z in L[i+1:] if z[2]==x[2]),None)
        if y: S.append((x[2],np.hypot(*(p[y[0]]-p[x[0]]))/((y[0]-x[0])/120),(y[0]-x[0])/120))
    F=[x for x in ahead(J) if A<=x[0]<B];Q=[]
    for i,x in enumerate(F):
        y=next((z for z in F[i+1:] if z[1]==x[1]),None)
        if y and y[0]-x[0]<150: Q.append(f"{x[1]}{np.hypot(*(p[y[0]]-p[x[0]]))/((y[0]-x[0])/120):.2f}({(y[0]-x[0])/120:.2f}s)")
    f=fall(c,J,st);q=v[A:B]
    up=J['neck']-J['pelvis'];d=p[min(len(p)-1,B-1)]-p[A];d=d/(np.hypot(*d)+1e-9);lean=np.degrees(np.arctan2(up[A:B][:,[0,2]]@d,up[A:B,1]))
    print(f"{c['id']} [{a:.2f}-{B/120:.2f}s of {len(v)/120:.2f}] rate {c['fps']} size {c['size']:.3f} leg {c['leg']:.3f} | speed start {q[0]:.2f} mid {q[len(q)//2]:.2f} end {q[-1]:.2f} top {q.max():.2f} low {q.min():.2f} | landings {' '.join(f'{x[2]}{x[0]/120:.2f}' for x in L)} | strides {' '.join(f'{s}{x:.2f}({t:.2f}s)' for s,x,t in S)} | feet ahead {' '.join(f'{x[1]}{x[0]/120:.2f}' for x in F)} | strides by that {' '.join(Q)} | fall {' '.join(f'{x:.0f}' for x in f)} | lean {lean.mean():.0f}")
    return st,v,A,B
def strip(c,J,A,B,f,n=14,W=112,H=190):
    from PIL import Image,ImageDraw
    p=J['pelvis'];d=(p[B-1]-p[A])[[0,2]]
    if np.hypot(*d)<.5: hl=(J['hipL']-J['hipR'])[(A+B)//2][[0,2]]; d=np.array([-hl[1],hl[0]])   # stays in place: the way he faces
    d=d/np.hypot(*d);r=np.array([-d[1],d[0]]);S=84;im=Image.new('RGB',(n*W,2*H+14),'white');g=ImageDraw.Draw(im);B_=(40,90,200);R_=(205,50,40);K=(60,60,60)
    for i,k in enumerate(np.linspace(A,B-1,n).round().astype(int)):
        for row,ax in((0,d),(1,-r)):
            cx=i*W+W/2;gy=(row+1)*H-8;q=lambda N:(cx+((J[N][k]-p[k])[[0,2]]@ax)*S,gy-J[N][k][1]*S);g.line([(i*W,gy),(i*W+W-2,gy)],fill=(190,190,190))
            far,near=('L','R') if row==0 else ('L','R')
            def limb(s):
                col=B_ if s=='L' else R_;g.line([q('hip'+s),q('knee'+s),q('ankle'+s)],fill=col,width=6,joint='curve');g.polygon([q('ankle'+s),q('heel'+s),q('toe'+s),q('tiptoe'+s)],fill=col);g.line([q('sh'+s),q('elbow'+s),q('wrist'+s)],fill=col,width=4,joint='curve');g.line([q('wrist'+s),q('tip'+s)],fill=col,width=3)
            limb(far);g.line([q('pelvis'),q('mid'),q('neck')],fill=K,width=10,joint='curve');g.line([q('shL'),q('shR')],fill=K,width=5);g.line([q('hipL'),q('hipR')],fill=K,width=5);limb(near)
            x,y=q('head');g.ellipse([x-8,y-9,x+8,y+9],fill=K);g.line([(x,y),q('nose')],fill=(240,160,0),width=4)
        g.text((i*W+4,2*H),f'{k/120:.2f}s',fill='black')
    g.text((4,2),c['id']+'  size x%.3f'%c['size'],fill='black');im.save(f,quality=72)
if __name__=='__main__':
    d,o=sys.argv[1:3]
    for a in sys.argv[3:]:
        i,_,r=a.partition(':');c,J=load(d,i);t0,t1=[float(x) for x in r.split('-')] if r else (0,1e3);st,v,A,B=line(c,J,t0,min(t1,len(J['pelvis'])/120))
        if o!='-': strip(c,J,A,B,f"{o}/{i.replace('@','_').replace(' ','_')}{'_'+r if r else ''}.jpg")
