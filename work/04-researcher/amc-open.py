#!/usr/bin/env python3
"""amc-open.py OUTDIR asf-dir file.amc... : HDM05 takes (ASF/AMC, 120 a second) on the 1.90 m man. With OUTDIR '-' only speeds."""
import sys,os,json,importlib,numpy as np
bo=importlib.import_module('bvh-open');U=.0254/.45
def R(rx,ry,rz):
    return bo.rot('Z',np.radians(np.atleast_1d(rz)))@bo.rot('Y',np.radians(np.atleast_1d(ry)))@bo.rot('X',np.radians(np.atleast_1d(rx)))
def asf(f):
    B={};K={};s=None
    for l in open(f,errors='replace'):
        p=l.split()
        if not p: continue
        if p[0].startswith(':'): s=p[0];continue
        if s==':bonedata':
            if p[0]=='begin': b={'dof':[]}
            elif p[0]=='name': B[p[1]]=b
            elif p[0]=='direction': b['d']=np.array([float(x) for x in p[1:4]])
            elif p[0]=='length': b['l']=float(p[1])
            elif p[0]=='axis': b['a']=R(*[float(x) for x in p[1:4]])[0]
            elif p[0]=='dof': b['dof']=p[1:]
        elif s==':hierarchy' and p[0] not in('begin','end'):
            for c in p[1:]: K[c]=p[0]
    return B,K
def fk(a,m):
    B,K=asf(a);D={}
    for l in open(m,errors='replace'):
        p=l.split()
        if len(p)>1 and p[0][0] not in ':#': D.setdefault(p[0],[]).append([float(x) for x in p[1:]])
    D={k:np.array(v) for k,v in D.items()};r=D['root'];n=len(r);G={'root':R(r[:,3],r[:,4],r[:,5])};P={'root':r[:,:3]}
    for b,pa in K.items():
        x=B[b];q={'rx':0*r[:,0],'ry':0*r[:,0],'rz':0*r[:,0]}
        for i,d in enumerate(x['dof']): q[d]=D[b][:,i]
        G[b]=G[pa]@(x['a']@R(q['rx'],q['ry'],q['rz'])@x['a'].T);P[b]=P[pa]+G[b]@(x['d']*x['l'])
    return {k:v*U for k,v in P.items()},(B['lfemur']['l']+B['ltibia']['l']+B['rfemur']['l']+B['rtibia']['l'])/2*U
if __name__=='__main__':
    out=sys.argv[1]
    for f in sys.argv[3:]:
        n=os.path.basename(f)[:-4];X,leg=fk(f"{sys.argv[2]}/{n[:6]}.asf",f);P=dict(chest=X['thorax'],headtop=X['head'])
        for s,S in(('l','L'),('r','R')): P.update({'hip'+S:X[s+'hipjoint'],'knee'+S:X[s+'femur'],'ankle'+S:X[s+'tibia'],'ball'+S:X[s+'foot'],'sh'+S:X[s+'clavicle'],'elbow'+S:X[s+'humerus'],'wrist'+S:X[s+'radius']})
        k=bo.D['leg']/leg
        if out=='-':
            p=X['root'][:,[0,2]];h=24;v=np.hypot(*(p[2*h:]-p[:-2*h]).T)/.4*k;w=v[::60];print(n,'leg %.3f size %.3f top %.2f at %.1fs of %.1f |'%(leg,k,v.max(),(v.argmax()+h)/120,len(p)/120),' '.join('%.1f'%x for x in w))
        else: bo.save(out,n,'HDM05',120,k,leg,bo.man(P,leg,k,1/120),P,1/120)
