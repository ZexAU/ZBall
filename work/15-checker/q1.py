# q1.py: question 1 rebuilt straight from the reflective markers. No game code, no script of 15-researcher.
# 0% = ankle of the leg that goes out passes the hips along the way he comes in; 100% = that foot leaves the floor.
import sys, numpy as np, ezc3d
from scipy.signal import butter, filtfilt
D='/tmp/d/'
C=[('F1 C17','Female1/C17 -  run turn around.c3d'),('M1 C17','Male1/Run C17 - run turn around.c3d'),('M2 C16','Male2/C16 - run turn around.c3d'),('FB 8','fb_trial8.c3d'),('FB 9','fb_trial9.c3d'),('M1 C16','Male1/Run C16 - run turn right 135.c3d'),('M1 C13','Male1/Run C13 - run turn left 135.c3d'),('M2 C13','Male2/C13 - run turn left 135.c3d')]
def load(f):
    c=ezc3d.c3d(f);p=c['parameters']['POINT'];r=float(p['RATE']['value'][0]);X=c['data']['points'][:3]*(.001 if p['UNITS']['value'][0].strip()=='mm' else 1)
    M={}
    for i,n in enumerate(p['LABELS']['value'][:X.shape[1]]):
        x=X[:,i].T.copy();ok=np.isfinite(x).all(1)&(abs(x).sum(1)>1e-6)&(c['data']['meta_points']['residuals'][0][i]>=0)
        if ok.sum()<20: continue
        t=np.arange(len(x));M[n.split(':')[-1].strip()]=(np.stack([np.interp(t,t[ok],x[ok,a]) for a in range(3)],1),ok)
    return r,M
def lp(x,r,fc): b,a=butter(2,fc/(r/2));return filtfilt(b,a,x,axis=0)
def runs(m,n):
    e=np.flatnonzero(np.diff(np.r_[0,m.astype(int),0]));return [(a,b-1) for a,b in zip(e[::2],e[1::2]) if b-a>=n]
for name,f in C:
    r,M=load(D+f);g=lambda *n:np.mean([M[a][0] for a in n],0);fb=name[:2]=='FB'
    W=('LASIS','RASIS','LPSIS','RPSIS') if fb else ('LFWT','RFWT','LBWT','RBWT')
    pel=lp(g(*W),r,8);an={S:lp(g(S+'LM',S+'MM') if fb else M[S+'ANK'][0],r,15) for S in 'LR'}
    ft={S:(an[S] if fb else lp(M[S+'TOE'][0],r,15)) for S in 'LR'};he={S:(an[S] if fb else lp(M[S+'HEE'][0],r,15)) for S in 'LR'}
    v=np.gradient(pel,1/r,axis=0)[:,:2];sp=np.linalg.norm(v,axis=1)
    lab=np.all([M[a][1] for a in W],0);
    on={}
    for S in 'LR':
        o=np.zeros(len(sp),bool)
        for q,h in ((ft[S],.06),(he[S],.05)):
            s=np.linalg.norm(np.gradient(q,1/r,axis=0)[:,:2],axis=1);o|=(s<(1.0 if not fb else 1.2))&(q[:,2]<np.percentile(q[:,2],4)+(h if not fb else .08))
        on[S]=runs(o,int(.06*r))
        m=[];
        for a,b in on[S]:
            if m and a-m[-1][1]<.05*r: m[-1]=(m[-1][0],b)
            else: m.append((a,b))
        on[S]=m
    # hard foot: the most change of speed
    a0=int(.15*r);best=max(((np.linalg.norm(v[b]-v[a]),S,a,b) for S in 'LR' for a,b in on[S] if a>a0*0 and b<len(sp)-3))
    _,S,a,b=best;O='R' if S=='L' else 'L'
    w=max(0,a-int(.5*r));i=w+np.argmax(sp[w:a+1]);d=v[max(0,i-3):i+4].mean(0);d/=np.linalg.norm(d)
    rel=(an[S]-pel)[:,:2]@d;k=a
    while k>0 and rel[k]>0:k-=1
    if (a-k)/r>.45:  # it did not get behind the hips on this step: then the moment it was nearest to them in the 0.45 s before it landed
        k0=max(0,a-int(.45*r));k=k0+int(np.argmin(rel[k0:a]))
    z,T=k,b;al=v@d;pc=lambda i:100*(i-z)/(T-z)
    h=z+int(np.argmax(al[z:T+1]<0)) if (al[z:T+1]<0).any() else None
    slow=z+int(np.argmin(sp[z:T+1]));low=z+int(np.argmin(pel[z:T+1,2]))
    x=(M[W[0]][0]-M[W[1]][0])[:,:2];face=np.unwrap(np.arctan2(x[:,1],x[:,0]));st=np.percentile(pel[:,2],90)
    oth=[(round(pc(p)),round(pc(q))) for p,q in on[O] if q>=z and p<=T]
    print(f"\n{name}: foot {S} hard, whole {(T-z)/r:.2f} s, 15-70% {(T-z)*.55/r:.2f} s, in {sp[i]:.1f} m/s | lands {pc(a):.0f}% | halts along the way in {'-' if h is None else round(pc(h))}% slowest {pc(slow):.0f}% ({sp[slow]:.1f}) | lowest {pc(low):.0f}% | other foot down {oth}")
    print('   % speed-along turned hips-behind-foot-cm waist-height-% ' )
    for q in range(0,101,10):
        i=z+round(q/100*(T-z));print(f"   {q:3d} {al[i]:5.1f} {abs(np.degrees(face[i]-face[z])):4.0f} {100*((an[S]-pel)[i,:2]@d):5.0f} {100*pel[i,2]/st:4.0f}")
