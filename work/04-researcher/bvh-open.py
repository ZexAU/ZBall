#!/usr/bin/env python3
"""bvh-open.py OUTDIR UNIT_TO_M SRC FPS file.bvh... : any other BVH on the same 1.90 m man, saved like cmu-open.js does (brought to 120 a second by straight lines between pictures; nothing smoothed).
Hips and ankles: his places times one number (our leg over his). Knee: his own bend plane. Trunk, arms, head: his directions, our lengths. Foot flat where his is flat. FPS 0 = as the file says."""
import sys, json, os, numpy as np
H=1.9; D=dict(thigh=.468635,shin=.47823,leg=.946865,heel=.057,ball=.1501,toe=.0817,hipW=.0959664,pad=.0285,up=.0475,shW=.1805,ua=.317376,fa=.299193,hand=.209931,trunk=.6424,neck=.14181)
NAMES=['pelvis','mid','neck','head','nose']+[n+s for n in('hip','knee','ankle','heel','toe','tiptoe','sh','elbow','wrist','tip') for s in 'LR']
MAPS=[dict(hipL='LeftUpLeg',kneeL='LeftLeg',ankleL='LeftFoot',ballL='LeftToeBase',shL='LeftArm',elbowL='LeftForeArm',wristL='LeftHand',chest='Neck',head='Head'),
 dict(hipL='LeftHip',kneeL='LeftKnee',ankleL='LeftAnkle',ballL='LeftToe',shL='LeftShoulder',elbowL='LeftElbow',wristL='LeftWrist',chest='Neck',head='Head'),
 dict(hipL='lfemur',kneeL='ltibia',ankleL='lfoot',ballL='ltoes',shL='lhumerus',elbowL='lradius',wristL='lhand',chest='neck',head='head')]
def other(n): return n.replace('Left','Right') if 'Left' in n else 'r'+n[1:]
def rot(ax,a):
    c,s=np.cos(a),np.sin(a);o=np.zeros_like(a);i=np.ones_like(a)
    m={'X':[i,o,o,o,c,-s,o,s,c],'Y':[c,o,s,o,i,o,-s,o,c],'Z':[c,-s,o,s,c,o,o,o,i]}[ax]; return np.stack(m,-1).reshape(-1,3,3)
def load(f):
    t=open(f,errors='replace').read(); h,m=t.split('MOTION',1); tk=h.split(); J=[];st=[];i=0
    while i<len(tk):
        w=tk[i]
        if w in('ROOT','JOINT'): J.append(dict(n=tk[i+1].split(':')[-1],p=st[-1] if st else None,off=None,ch=[]));st.append(len(J)-1);i+=3
        elif w=='End': J.append(dict(n=J[st[-1]]['n']+'_end',p=st[-1],off=None,ch=[]));st.append(len(J)-1);i+=3
        elif w=='}': st.pop();i+=1
        elif w=='OFFSET': J[st[-1]]['off']=np.array([float(x) for x in tk[i+1:i+4]]);i+=4
        elif w=='CHANNELS': k=int(tk[i+1]);J[st[-1]]['ch']=tk[i+2:i+2+k];i+=2+k
        else: i+=1
    L=m.strip().splitlines(); dt=float(L[1].split(':')[1]); X=np.array([l.split() for l in L[2:] if l.strip()],float)
    P={};R={};c=0
    for a,j in enumerate(J):
        n=len(X); tr=np.zeros((n,3)); Q=np.tile(np.eye(3),(n,1,1))
        for ch in j['ch']:
            v=X[:,c];c+=1
            if ch.endswith('position'): tr[:,'XYZ'.index(ch[0])]=v
            else: Q=Q@rot(ch[0].upper(),np.radians(v))
        if j['p'] is None: P[a]=tr;R[a]=Q
        else: pr=j['p'];P[a]=P[pr]+R[pr]@j['off'];R[a]=R[pr]@Q
    return {j['n']:P[a] for a,j in enumerate(J)},{j['n']:np.linalg.norm(j['off']) for j in J},{j['n']:j['off'] for j in J},dt
U=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def man(P,leg,k,dt,cut=None,restdrop=None):
    """P: joint -> n x 3 in his own metres; returns joints at 120 a second on our man"""
    if cut: P={n:v[cut[0]:cut[1]] for n,v in P.items()}
    n=len(P['hipL']); T=np.arange(int((n-1)*dt*120)+1)/120/dt; g=lambda v:np.stack([np.interp(T,np.arange(n),v[:,i]) for i in range(3)],-1); P={a:g(v)*k for a,v in P.items()}
    J={}; pel=(P['hipL']+P['hipR'])/2; hl=U(P['hipL']-P['hipR'])
    # floor: the ball of a foot that is nearly still
    ys=[]
    for s in 'LR':
        b=P['ball'+s]; v=np.linalg.norm(np.gradient(b,1/120,axis=0),axis=1); ys+=list(b[v<.35,1])
    fl=(np.median(ys) if len(ys)>8 else np.quantile(np.r_[P['ballL'][:,1],P['ballR'][:,1]],.02))-D['pad']
    for v in P.values(): v[:,1]-=fl
    pel=(P['hipL']+P['hipR'])/2; J['pelvis']=pel; up=U(P['chest']-pel); J['neck']=pel+up*D['trunk']; J['mid']=pel+up*.36
    fw=np.cross(hl,up); hd=U(P['headtop']-P['chest']) if 'headtop' in P else up; J['head']=J['neck']+hd*D['neck']; J['nose']=J['head']+np.cross(hl,hd)*.1
    cl=U(P['shL']-P['shR']); ch=pel+up*.52
    for s,sg in(('L',1),('R',-1)):
        hip=pel+hl*sg*D['hipW']; a=P['ankle'+s]; d=a-hip; ln=np.linalg.norm(d,axis=1,keepdims=True); m=np.minimum(ln,D['leg']*.9995); u=d/ln; a=hip+u*m
        cs=(D['thigh']**2+m*m-D['shin']**2)/(2*D['thigh']*m); sn=np.sqrt(np.maximum(0,1-cs*cs)); q=P['knee'+s]-hip; q=U(q-u*(q*u).sum(1,keepdims=True)); J['hip'+s]=hip;J['knee'+s]=hip+u*D['thigh']*cs+q*D['thigh']*sn;J['ankle'+s]=a
        f=P['ball'+s]-P['ankle'+s]; hz=np.hypot(f[:,0],f[:,2]); v=np.linalg.norm(np.gradient(P['ball'+s],1/120,axis=0),axis=1); pt=np.arctan2(f[:,1],hz); w=v<.35; pt=pt-(np.median(pt[w]) if w.sum()>8 else restdrop or -.5); yaw=np.arctan2(f[:,0],f[:,2]); c,z=np.cos(pt),np.sin(pt)
        at=lambda F,UU:a+np.stack([np.sin(yaw)*(F*c-UU*z),F*z+UU*c,np.cos(yaw)*(F*c-UU*z)],-1); J['heel'+s]=at(-D['heel'],-D['up']);J['toe'+s]=t=at(D['ball'],-D['up']); tp=np.where(t[:,1]+z*D['toe']<D['pad'],np.arcsin(np.clip((D['pad']-t[:,1])/D['toe'],-1,1)),pt); J['tiptoe'+s]=t+D['toe']*np.stack([np.sin(yaw)*np.cos(tp),np.sin(tp),np.cos(yaw)*np.cos(tp)],-1)
        sh=ch+cl*sg*D['shW']; e=sh+U(P['elbow'+s]-P['sh'+s])*D['ua']; wv=U(P['wrist'+s]-P['elbow'+s]); J['sh'+s]=sh;J['elbow'+s]=e;J['wrist'+s]=e+wv*D['fa'];J['tip'+s]=J['wrist'+s]+wv*D['hand']
    return J
def save(out,id_,src,fps,k,leg,J,P,dt):
    # fall: his body's middle in his own metres
    W=dict(hipL=.1,hipR=.1,chest=.35,kneeL=.11,kneeR=.11,ankleL=.06,ankleR=.06,elbowL=.03,elbowR=.03,wristL=.025,wristR=.025); com=sum(w*P[a][:,1] for a,w in W.items())
    json.dump(dict(id=id_,src=src,fps=fps,size=k,leg=leg,tilt=0,com=[round(float(x),5) for x in com],comdt=dt,names=NAMES,data=np.round(np.stack([J[n] for n in NAMES],1),4).tolist()),open(f'{out}/{id_}.json','w'))
if __name__=='__main__':
    out,u,src,fps=sys.argv[1],float(sys.argv[2]),sys.argv[3],float(sys.argv[4])
    for a in sys.argv[5:]:
        f,_,r=a.partition('@'); cut=[int(x) for x in r.split('-')] if r else None   # file.bvh@100-400 = only those pictures
        X,ol,off,dt=load(f); dt=1/fps if fps else dt; M=next(m for m in MAPS if m['kneeL'] in X)
        P={}
        for a_,n in M.items():
            if a_ in('chest','head'): P[a_ if a_=='chest' else 'headtop']=X.get(n+'_end',X[n])*u if a_=='head' else X[n]*u
            else: P[a_]=X[n]*u; P[a_[:-1]+'R']=X[other(n)]*u
        leg=(ol[M['kneeL']]+ol[M['ankleL']]+ol[other(M['kneeL'])]+ol[other(M['ankleL'])])/2*u; k=D['leg']/leg
        if cut: P={n:v[cut[0]:cut[1]] for n,v in P.items()}
        save(out,os.path.basename(f)[:-4]+(('@'+r) if r else ''),src,round(1/dt,2),k,leg,man(P,leg,k,dt),P,dt)
