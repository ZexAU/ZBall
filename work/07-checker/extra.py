"""The nine BallPlay-M files 07-data.md does not name: speed, way, landings, hop. python3 extra.py DIR"""
import sys;from mine import *;from check import feet,fl
for n in'016pickle_chestpass 016pickle_pass_014 016pickle_pass_016 022pickle_shot_6 011pickle_shot_003 011pickle_shot_005 011pickle_shot_007 011pickle_shot_008 011pickle_shot_010 011pickle_shot_012'.split():
    J,Q,B,A=pt(f'{sys.argv[1]}/{n}.pt');v=speed(J,60);F=feet(J,60,fl(J));up=~(F['L',.045]|F['R',.045]);d=np.flatnonzero(np.diff(np.r_[0,up.astype(int),0]))
    print(n,len(B),'pictures',f'{(len(B)-1)/60:.2f} s | speed {v[0]:.1f}/{v[len(v)//2]:.1f}/{v[-1]:.1f} top {v.max():.1f} | way {np.linalg.norm(np.diff(J["hip"][:,[0,2]],axis=0),axis=1).sum():.1f} | lands',' '.join(f'{s}{t}' for t,s in F[.045]),'| up',[(round(i/60,2),round(j/60,2)) for i,j in zip(d[::2],d[1::2]) if j-i>4],'| let go',[round(i/60,2) for i in range(1,len(B)) if A[i-1,336] and not A[i,336]])
