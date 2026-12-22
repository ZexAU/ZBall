"""05-checker: own BVH reader and measures, written before the researcher's scripts were opened.
Use: python3 chk.py DIR clip[:fps] ...   (fps default 120)"""
import sys, re, numpy as np
U = 0.0254/0.45      # metres in one CMU BVH unit
LEG = 0.947          # game skeleton, hip to ankle
def rot(ax, d):
    a=np.radians(d); c,s=np.cos(a),np.sin(a); o,z=np.ones_like(a),np.zeros_like(a)
    m={'X':[o,z,z,z,c,-s,z,s,c],'Y':[c,z,s,z,o,z,-s,z,c],'Z':[c,-s,z,s,c,z,z,z,o]}[ax]
    return np.stack(m,-1).reshape(-1,3,3)
def read(path):
    head,mot=open(path).read().split('MOTION'); J=[];st=[];cur=None
    for l in head.splitlines():
        t=l.split()
        if not t: continue
        if t[0] in('ROOT','JOINT','End'):
            cur=dict(n=t[1] if t[0]!='End' else J[st[-1]]['n']+'_end',p=st[-1] if st else -1,ch=[]); J.append(cur)
        elif t[0]=='{': st.append(len(J)-1)
        elif t[0]=='}': st.pop()
        elif t[0]=='OFFSET': cur['o']=np.array(list(map(float,t[1:4])))
        elif t[0]=='CHANNELS': cur['ch']=t[2:]
    L=mot.strip().splitlines(); D=np.array([list(map(float,x.split())) for x in L[2:] if x.strip()])
    P={};R=[];X=[];k=0
    for j in J:
        r=np.tile(np.eye(3),(len(D),1,1)); tr=np.zeros((len(D),3))
        for c in j['ch']:
            v=D[:,k];k+=1
            if c.endswith('position'): tr[:,'XYZ'.index(c[0])]=v
            else: r=r@rot(c[0],v)
        if j['p']<0: x=tr+j['o'];g=r
        else: x=X[j['p']]+np.einsum('nij,j->ni',R[j['p']],j['o']); g=R[j['p']]@r
        X.append(x);R.append(g);P[j['n']]=x
    ln=lambda n:np.linalg.norm(next(j['o'] for j in J if j['n']==n))
    leg=(ln('LeftLeg')+ln('LeftFoot')+ln('RightLeg')+ln('RightFoot'))/2
    return {n:v[1:]*U for n,v in P.items()}, R[0][1:], leg*U    # picture 0 (T pose) dropped
def smooth(x,w):
    w=max(1,int(round(w)));w+=1-w%2
    if w<3: return x
    pad=np.pad(x,((w//2,w//2),(0,0)),mode='reflect',reflect_type='odd'); k=np.ones(w)/w
    return np.stack([np.convolve(pad[:,i],k,'valid') for i in range(x.shape[1])],1)
SEG=[('Hips','Spine1',.30),('Spine1','Neck',.20),('Neck','Head_end',.08)]+[(s+a,s+b,m) for s in('Left','Right') for a,b,m in(('UpLeg','Leg',.10),('Leg','Foot',.0465),('Foot','ToeBase',.0145),('Arm','ForeArm',.028),('ForeArm','Hand',.022))]
def com(P):
    P=dict(P); w=0;s=0
    for a,b,m in SEG:
        if a in P and b in P: s=s+m*(P[a]+P[b])/2;w+=m
    return s/w
def floor_fix(P,fps):
    """Floor as a plane, fitted to low, slow foot points (person 127's floor climbs)."""
    A=[];B=[]
    for n in('LeftToeBase','RightToeBase','LeftToeBase_end','RightToeBase_end'):
        p=P[n];v=np.linalg.norm(np.gradient(smooth(p,.05*fps),1/fps,axis=0),axis=1);m=v<.5
        A.append(p[m])
    A=np.concatenate(A)
    if len(A)<20: return np.array([0,0,min(P[n][:,1].min() for n in P)]),0
    c=np.linalg.lstsq(np.c_[A[:,0],A[:,2],np.ones(len(A))],A[:,1],rcond=None)[0]
    for _ in range(5):
        e=A[:,1]-A[:,[0,2]]@c[:2]-c[2]; k=np.abs(e)<max(.02,1.5*np.median(np.abs(e))); c=np.linalg.lstsq(np.c_[A[k][:,0],A[k][:,2],np.ones(k.sum())],A[k][:,1],rcond=None)[0]
    return c,len(A)
def measure(path,fps=120):
    P,Rh,leg=read(path);k=LEG/leg;c,_=floor_fix(P,fps); H={n:p[:,1]-p[:,[0,2]]@c[:2]-c[2] for n,p in P.items()}
    h=P['Hips'][:,[0,2]]; h=smooth(smooth(h,.1*fps),.1*fps); v=np.gradient(h,1/fps,axis=0)*k; sp=np.linalg.norm(v,axis=1)
    # feet: down = ball or heel low and slow (heights in game size)
    ev={};down={}
    for s in('Left','Right'):
        d=0
        for n in(s+'ToeBase',s+'Foot'):
            base=np.percentile(H[n],3); q=smooth(P[n],.03*fps); vv=np.linalg.norm(np.gradient(q,1/fps,axis=0),axis=1)*k
            d=d|(((H[n]-base)*k<.045)&(vv<1.2))
        d=np.array(d,bool); g=int(.05*fps)
        for want in(True,False):        # close gaps, then drop blips, under 0.05 s
            i=0
            while i<len(d):
                j=i
                while j<len(d) and d[j]==d[i]: j+=1
                if d[i]!=want and j-i<g and i>0 and j<len(d): d[i:j]=want
                i=j
        down[s]=d; e=np.diff(np.r_[0,d.astype(int),0]); ev[s]=list(zip(np.where(e==1)[0],np.where(e==-1)[0]))
    # fall: own CoM, height of it while neither foot is near the floor
    C=com(P); air=np.ones(len(sp),bool)
    for n in('LeftToeBase','RightToeBase','LeftFoot','RightFoot','LeftToeBase_end','RightToeBase_end'): air&=(H[n]-np.percentile(H[n],3))*k>.03
    e=np.diff(np.r_[0,air.astype(int),0]); fl=[]
    for a,b in zip(np.where(e==1)[0],np.where(e==-1)[0]):
        if b-a>=6: t=np.arange(b-a)/fps; fl.append((-2*np.polyfit(t,C[a:b,1],2)[0],b-a))
    return dict(P=P,H=H,R=Rh,k=k,leg=leg,h=h,v=v,sp=sp,ev=ev,down=down,fl=fl,fps=fps,slope=np.degrees(np.arctan(np.hypot(*c[:2]))))
def facing(m):
    d=(m['P']['LeftUpLeg']-m['P']['RightUpLeg'])[:,[0,2]]; return np.unwrap(np.arctan2(d[:,0],d[:,1]))
if __name__=='__main__':
    for a in sys.argv[2:]:
        c,_,f=a.partition(':');f=float(f or 120);m=measure('%s/%s.bvh'%(sys.argv[1],c),f);sp=m['sp'];n=len(sp)
        g=[x for x,_ in m['fl']];w=[x for _,x in m['fl']]
        print('\n%s  pictures %d  at %g/s = %.2f s  leg %.3f scale %.3f  floor slope %.1f deg'%(c,n,f,n/f,m['leg'],m['k'],m['slope']))
        print('  fall per flight (m/s2, pictures):',' '.join('%.1f(%d)'%x for x in m['fl']) or 'none','| weighted %.1f'%np.average(g,weights=np.array(w)**2.) if g else '')
        print('  speed each 0.1 s:',' '.join('%.1f'%sp[int(i)] for i in np.arange(0,n,f/10)))
        top=int(sp.argmax());print('  top %.2f at %.2f s (real %.2f)'%(sp[top],top/f,sp[top]/m['k']),end='; ')
        x4=[i for i in range(top,n-1) if sp[i]>=4>sp[i+1]];x1=next((i for i in range(top,n) if sp[i]<1),None);x3=[i for i in range(top,n-1) if sp[i]>=3>sp[i+1]]
        if x4 and x1 and [i for i in x4 if i<x1]: i=[i for i in x4 if i<x1][-1];print('4 to 1 in %.2f s, %.2f m'%((x1-i)/f,sp[i:x1].sum()/f),end='; ')
        if x3 and x1 and [i for i in x3 if i<x1]: i=[i for i in x3 if i<x1][-1];print('3 to 1 in %.2f s'%((x1-i)/f),end='; ')
        lo=np.where(sp<.3)[0];print('first under 0.3 at',('%.2f'%(lo[0]/f)) if len(lo) else 'never')
        ang=np.degrees(np.unwrap(np.arctan2(m['v'][:,0],m['v'][:,1])));fa=np.degrees(facing(m))
        print('  path turns %.0f, hips turn %.0f (+ left)'%(ang[-1]-ang[0],fa[-1]-fa[0]))
        L=sorted((s0,e0,s) for s in m['ev'] for s0,e0 in m['ev'][s])
        for s0,e0,s in L:
            b=m['P'][s+'ToeBase'][s0:e0][:,[0,2]]*m['k'];print('   %s %.2f-%.2f%s down %.2f slide %.0f cm speed %.1f'%(s[0],s0/f,e0/f,'+' if e0>=n else '',(e0-s0)/f,100*np.linalg.norm(b-b[0],axis=1).max(),sp[s0]))
