#!/usr/bin/env python3
"""c3d-open.py OUTDIR ID file.c3d calib.c3d calib.bvh [from-to]: ACCAD's marker file on the 1.90 m man, at its own 120 pictures a second.
Where each joint sits among the markers near it is learnt from a recording of the same person that ACCAD gives both ways (markers and skeleton); then used on the marker file, which is often longer than ACCAD's own 30-a-second skeleton."""
import sys,json,importlib,numpy as np
from c3d import read
bo=importlib.import_module('bvh-open')
NEAR=dict(hipL=['LFWT','RFWT','LBWT','RBWT'],hipR=['LFWT','RFWT','LBWT','RBWT'],kneeL=['LTHI','LKNE','LSHN','LANK'],kneeR=['RTHI','RKNE','RSHN','RANK'],ankleL=['LSHN','LANK','LHEE','LTOE'],ankleR=['RSHN','RANK','RHEE','RTOE'],ballL=['LANK','LHEE','LTOE','LMT5'],ballR=['RANK','RHEE','RTOE','RMT5'],chest=['C7','CLAV','LSHO','RSHO'],headtop=['LFHD','RFHD','LBHD','RBHD'],shL=['LSHO','CLAV','C7','LUPA'],shR=['RSHO','CLAV','C7','RUPA'],elbowL=['LUPA','LELB','LFRM'],elbowR=['RUPA','RELB','RFRM'],wristL=['LFRM','LWRA','LWRB','LFIN'],wristR=['RFRM','RWRA','RWRB','RFIN'])
def marks(f):
    c=read(f);X=c['xyz'];X=np.stack([X[...,1],X[...,2],X[...,0]],-1)   # his z is up; ours is y
    M={l.split(':')[-1]:X[:,i].copy() for i,l in enumerate(c['labels'])}
    for v in M.values():   # gaps up to 0.17 s are filled by a straight line
        ok=np.flatnonzero(np.isfinite(v[:,0]))
        for a,b in zip(ok[:-1],ok[1:]):
            if 1<b-a<=20:
                for k in range(3): v[a:b,k]=np.interp(np.arange(a,b),[a,b],[v[a,k],v[b,k]])
    return M,c['rate']
def rigid(A,B):
    a,b=A.mean(0),B.mean(0);U_,_,V=np.linalg.svd((A-a).T@(B-b));R=(U_@np.diag([1,1,np.sign(np.linalg.det(U_@V))])@V).T;return R,b-R@a
def bones(f):
    X,ol,off,dt=bo.load(f);M=bo.MAPS[0];P={}
    for a,n in M.items():
        if a in('chest','head'): P['headtop' if a=='head' else a]=(X.get(n+'_end',X[n]) if a=='head' else X[n])*.01
        else: P[a]=X[n]*.01;P[a[:-1]+'R']=X[bo.other(n)]*.01
    leg=(ol[M['kneeL']]+ol[M['ankleL']]+ol[bo.other(M['kneeL'])]+ol[bo.other(M['ankleL'])])/2*.01;return P,leg,dt
def learn(cf,bf):
    M,rate=marks(cf);P,leg,dt=bones(bf);W=np.nanmean([M[m] for m in NEAR['hipL']],0);W[~np.all([np.isfinite(M[m][:,0]) for m in NEAR['hipL']],0)]=np.nan;hb=(P['hipL']+P['hipR'])/2;st=dt*rate;best=(9,)
    for o in range(0,int(len(W)-1)):
        i=(o+np.arange(len(hb))*st).round().astype(int);w=i<len(W);j=i[w];g=np.isfinite(W[j,0])
        if g.sum()<max(10,.6*len(hb)): continue
        R,t=rigid(hb[w][g],W[j][g]);e=np.sqrt((((hb[w][g]@R.T+t)-W[j][g])**2).sum(1).mean())
        if e<best[0]: best=(e,o,R,t)
    def fit(o):
        i=(o+np.arange(len(hb))*st).round().astype(int);w=(i>=0)&(i<len(W));T={}
        A,B=[],[]   # turn and shift from shoulders, hips and ankles against the middle of their markers
        for n in('hipL','hipR','shL','shR','ankleL','ankleR','headtop'):
            q=np.mean([M[m][i[w]] for m in NEAR[n]],0);g=np.isfinite(q[:,0]);A.append(P[n][w][g]);B.append(q[g])
        R,t=rigid(np.concatenate(A),np.concatenate(B))
        for n,ms in NEAR.items():
            J=(P[n]@R.T+t)[w];Q=np.stack([M[m][i[w]] for m in ms],1);g=np.isfinite(Q[:,:,0]).all(1)&np.isfinite(J[:,0]);Q,J=Q[g],J[g]
            S=Q[len(Q)//2]-Q[len(Q)//2].mean(0);L=[]
            for q,j in zip(Q,J): r,s=rigid(S,q);L.append(r.T@(j-s))
            T[n]=(S,np.median(L,0),float(np.median(np.linalg.norm(L-np.median(L,0),axis=1))))
        return sum(v[2] for v in T.values()),o,T
    e,o,T=min((fit(o) for o in range(best[1]-14,best[1]+15)),key=lambda x:x[0]);e/=len(NEAR)
    print('learnt from',bf.split('/')[-1],'joints steady among their markers to %.1f cm, starts at picture %d; joints steady to (cm):'%(e*100,o),{n:round(v[2]*100,1) for n,v in T.items()});return T,leg
def use(T,cf):
    M,rate=marks(cf);n=len(M['C7']);P={}
    for j,(S,l,_) in T.items():
        Q=np.stack([M[m] for m in NEAR[j]],1);out=np.full((n,3),np.nan)
        for i in range(n):
            g=np.isfinite(Q[i,:,0])
            if g.sum()>=3: r,s=rigid(S[g],Q[i][g]);out[i]=r@l+s
        P[j]=out
    return P,rate
if __name__=='__main__':
    out,id_,cf,cc,cb=sys.argv[1:6];T,leg=learn(cc,cb);P,rate=use(T,cf);ok=np.all([np.isfinite(v[:,0]) for v in P.values()],0);e=np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0]));a,b=max(zip(e[::2],e[1::2]),key=lambda x:x[1]-x[0])
    if len(sys.argv)>6: a,b=[int(x) for x in sys.argv[6].split('-')]
    print(id_,'whole body seen, pictures',a,'to',b,'of',len(ok),'at',rate);P={k:v[a:b] for k,v in P.items()};k=bo.D['leg']/leg;bo.save(out,id_,'ACCAD c3d',rate,k,leg,bo.man(P,leg,k,1/rate),P,1/rate)
