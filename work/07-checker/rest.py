"""Nearest match of the missed files to the known ones, and the turned-down rebounds. python3 rest.py REC MISSED"""
import sys;from mine import *;from check import feet,fl
R,X=sys.argv[1:3];A={n:pt(f'{X}/{n}.pt') for n in'016pickle_chestpass 016pickle_pass_014 016pickle_pass_016 004_016pickle_pass_001 022pickle_shot_6 009_006pickle_dribble2shot 005_014pickle_shot_001 006_014pickle_shot_003 007_014pickle_shot_005 011pickle_shot_003 011pickle_shot_005 011pickle_shot_007 011pickle_shot_008 011pickle_shot_010 011pickle_shot_012'.split()}
sig=lambda J:np.stack([np.linalg.norm(J['Lwri']-J['Rwri'],axis=1),np.linalg.norm(J['Lankle']-J['Rankle'],axis=1),J['hip'][:,1],J['Lwri'][:,1],J['Rwri'][:,1]],1)
N=list(A)
for i,a in enumerate(N):
    J=A[a][0];best=[]
    for b in N:
        if a==b: continue
        x,y=sig(J),sig(A[b][0])
        for o in range(-90,91):
            u,v=(x[o:],y) if o>=0 else (x,y[-o:]);m=min(len(u),len(v))
            if m>40: best.append((round(float(abs(u[:m]-v[:m]).mean()),4),b,o,m))
    print(a,'leg %.3f'%(np.linalg.norm(J['Lthigh'][0]-J['Lknee'][0])+np.linalg.norm(J['Lknee'][0]-J['Lankle'][0])),'nearest',min(best))
print('turned down:')
import glob,os
for p in sorted(glob.glob(R+'/bp/002_*rebound*')):
    n=os.path.basename(p)[:-3];q=n.split('pickle_')
    if not(q[0]in('002_015','002_022') or n=='002_023pickle_rebound_6' or (q[0]=='002_025' and q[1].split('_')[1] in('2','3','13','15','18'))): continue
    J,Q,B,Z=pt(p);F=feet(J,60,fl(J));up=~(F['L',.045]|F['R',.045]);d=np.flatnonzero(np.diff(np.r_[0,up.astype(int),0]));on=[i for i in range(1,len(B)) if Z[i,336] and not Z[i-1,336]]
    print(n,f'{len(B)/60:.2f} s up',[(round(i/60,2),round(j/60,2)) for i,j in zip(d[::2],d[1::2]) if j-i>4],'touch',[(round(i/60,2),*(round(float(np.linalg.norm(Q[min(i+4,len(B)-1),k]-B[min(i+4,len(B)-1)],axis=1).min()),2) for k in(slice(18,34),slice(37,53)))) for i in on],'hip rise %.2f'%(J['hip'][:,1].max()-np.median(J['hip'][:,1])),'speed top %.1f'%speed(J,60).max())
