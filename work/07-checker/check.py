"""Speed, true rate, landings and strides of the three clips; hands and ball. python3 check.py REC"""
import sys;from mine import *
D=sys.argv[1]+'/' if len(sys.argv)>1 else ''
def feet(J,fps,floor):
    """Down: the lower of ankle and ball is near its own standing height AND slow. Own thresholds, tried three ways."""
    out={}
    for hh,vv in((.03,.8),(.045,1.1),(.06,1.4)):
        r=[]
        for s in'LR':
            d=np.zeros(len(J['hip']),bool)
            for p in('ankle','ball'):
                q=J[s+p];v=np.linalg.norm(np.gradient(q,1/fps,axis=0),axis=1);d|=(q[:,1]-floor[s+p]<hh)&(v<vv)
            k=max(1,int(.05*fps))                       # close gaps and drop blips under 0.05 s
            for val in(False,True):
                e=np.flatnonzero(np.diff(np.r_[-1,d.astype(int),-1]))
                for a,b in zip(e[:-1],e[1:]):
                    if d[a]==val and b-a<k and a>0 and b<len(d): d[a:b]=not val
            out[s,hh]=d;r+=[(round(float(i+1)/fps,2),s) for i in np.flatnonzero(~d[:-1]&d[1:])]
        out[hh]=sorted(r)
    return out
def g(y,fps,a,b):
    t=np.arange(a,b)/fps;return -2*np.polyfit(t,y[a:b],2)[0]
def rep(name,J,fps,a,b,floor):
    s=slice(int(round(a*fps)),int(round(b*fps))+1);K={k:v[s] for k,v in J.items()};v=speed(K,fps);n=len(v)
    way=np.linalg.norm(np.diff(K['hip'][:,[0,2]],axis=0),axis=1).sum()
    print(f"\n== {name} {a}-{b} s: speed {v[0]:.2f}/{v[n//2]:.2f}/{v[-1]:.2f} top {v.max():.2f} way {way:.2f}")
    F=feet(J,fps,floor)
    for h in(.03,.045,.06):
        e=[(round(t-a,2),x) for t,x in F[h] if a<=t<=b];st=sum(max(0,sum(x==y for _,y in e)-1) for x in'LR')
        up=~(F['L',h]|F['R',h])[s];d=np.flatnonzero(np.diff(np.r_[0,up.astype(int),0]));ups=[(round(i/fps,2),round(j/fps,2)) for i,j in zip(d[::2],d[1::2]) if (j-i)/fps>.08]
        print(f' {h}: strides {st}',' '.join(f'{x}{t}' for t,x in e),'| up',ups)
        c=com(J)[:,1]
        for i,j in ups:
            p,q=s.start+int((i+.02)*fps),s.start+int((j-.02)*fps)
            if (q-p)/fps>=.12: print(f'    fall of body {i}-{j}: {g(c,fps,p,q):.1f}')
    h=np.linalg.norm((K['Lwri']+K['Lknu'])/2-(K['Rwri']+K['Rknu'])/2,axis=1);k=int(round(fps*.05))
    print(' hands apart each 0.05 s:',' '.join(f'{x:.2f}' for x in h[::k]))
    return h
fl=lambda J:{s+p:float(np.percentile(J[s+p][:,1],3)) for s in'LR' for p in('ankle','ball')}
if __name__=="__main__":
  J,f,_=bvh(D+'cmu/102_19.bvh');rep('102_19',J,f,0,1.875,fl(J))
  J,f,_=bvh(D+'cmu/86_14.bvh');F=fl({k:v[600:2400] for k,v in J.items()})
  for a,b in((8,10.6),(11.6,13.8),(5,7.2),(15,20)): rep('86_14',J,f,a,b,F)
  J,Q,ball,A=pt(D+'bp/031_015pickle_layup_001_001.pt');rep('layup_001_001',J,60,0,160/60,fl(J))
  acc=np.zeros_like(ball);acc[1:-1]=(ball[2:]-2*ball[1:-1]+ball[:-2])*3600
  R=np.linalg.norm(ball-Q[:,38:53].mean(1),axis=1);L=np.linalg.norm(ball-Q[:,19:34].mean(1),axis=1)
  print(' frame time ball_y ay handR handL flag')
  for i in range(30,161,2): print(i,round(i/60,2),ball[i,1].round(2),acc[i,1].round(0),R[i].round(2),L[i].round(2),A[i,336])
