"""The checker's own reader for CMU BVH and BallPlay-M .pt files. Written before opening the researcher's scripts.
Metres, seconds, y up, the recorded man's own size. No skeleton of ours, no torch."""
import numpy as np, zipfile
U=2.54/100/0.45                      # cgspeed BVH unit (inches * 0.45) to metres
def bvh(path):
    names=[];par=[];off=[];ch=[];st=[];L=open(path).read().split('\n');i=0;cur=-1
    while not L[i].startswith('MOTION'):
        w=L[i].split();i+=1
        if not w: continue
        if w[0] in('ROOT','JOINT','End'): names.append(w[1] if w[0]!='End' else names[cur]+'_end');par.append(cur);off.append([0,0,0]);ch.append([]);new=len(names)-1
        elif w[0]=='{': st.append(cur);cur=new
        elif w[0]=='}': cur=st.pop()
        elif w[0]=='OFFSET': off[cur]=[float(x) for x in w[1:4]]
        elif w[0]=='CHANNELS': ch[cur]=w[2:]
    n=int(L[i+1].split()[1]);dt=float(L[i+2].split()[2])
    M=np.array([[float(x) for x in l.split()] for l in L[i+3:i+3+n]])
    k=0;R=[];P=[]
    for j in range(len(names)):
        r=np.tile(np.eye(3),(n,1,1));t=np.tile(np.array(off[j]),(n,1))
        for c in ch[j]:
            v=M[:,k];k+=1;a='XYZ'.index(c[0])
            if 'pos' in c: t[:,a]+=v
            else:
                q=np.radians(v);m=np.tile(np.eye(3),(n,1,1));b,d=(a+1)%3,(a+2)%3
                m[:,b,b]=m[:,d,d]=np.cos(q);m[:,b,d]=-np.sin(q);m[:,d,b]=np.sin(q);r=r@m
        if par[j]<0: P.append(t);R.append(r)
        else: P.append(P[par[j]]+np.einsum('nij,nj->ni',R[par[j]],t));R.append(R[par[j]]@r)
    P=np.stack(P,1)*U
    J={a:P[1:,i] for i,a in enumerate(names)}       # picture 0 is the T-pose
    G={a:R[i][1:] for i,a in enumerate(names)}
    m={'hip':'Hips','head':'Head','top':'Head_end','neck':'Neck1'}
    for s,S in(('L','Left'),('R','Right')):
        m.update({s+'thigh':S+'UpLeg',s+'knee':S+'Leg',s+'ankle':S+'Foot',s+'ball':S+'ToeBase',s+'toe':S+'ToeBase_end',s+'sho':S+'Arm',s+'elb':S+'ForeArm',s+'wri':S+'Hand',s+'knu':S+'HandIndex1'})
    return {k:J[v] for k,v in m.items()},1/dt,G
def pt(path):
    A=np.frombuffer(zipfile.ZipFile(path).read([n for n in zipfile.ZipFile(path).namelist() if n.endswith('data/0')][0]),'<f4').reshape(-1,337).astype(float)
    Q=A[:,165:324].reshape(-1,53,3)
    y=lambda p:np.stack([p[...,0],p[...,2],-p[...,1]],-1)   # z up to y up
    Q=y(Q);# order found from which bones keep their length: 0-8 legs, 9-14 trunk to head, 15-18 left arm, 19-33 fingers, 34-37 right arm, 38-52 fingers
    J=dict(hip=Q[:,0],head=Q[:,14],top=Q[:,14],neck=Q[:,13],Lthigh=Q[:,1],Lknee=Q[:,2],Lankle=Q[:,3],Lball=Q[:,4],Ltoe=Q[:,4],Rthigh=Q[:,5],Rknee=Q[:,6],Rankle=Q[:,7],Rball=Q[:,8],Rtoe=Q[:,8],
      Lsho=Q[:,16],Lelb=Q[:,17],Lwri=Q[:,18],Rsho=Q[:,35],Relb=Q[:,36],Rwri=Q[:,37],Lknu=Q[:,22],Rknu=Q[:,41])
    return J,Q,y(A[:,324:327]),A
def com(J):
    """Body centre from ordinary segment masses (de Leva, rounded)."""
    m=lambda a,b,f:J[a]*(1-f)+J[b]*f
    c=.43*m('neck','hip',.45)+.08*J['head']+.0;w=.51
    for s in'LR':
        for a,b,f,k in(('thigh','knee',.42,.14),('knee','ankle',.44,.043),('ankle','toe',.5,.014),('sho','elb',.55,.027),('elb','wri',.45,.016),('wri','knu',.6,.006)): c=c+k*m(s+a,s+b,f);w+=k
    return c/w
def speed(J,fps,w=.4):
    h=J['hip'][:,[0,2]];n=int(round(w*fps));return np.linalg.norm(h[n:]-h[:-n],axis=1)/w
