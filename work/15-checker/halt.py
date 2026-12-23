# halt.py: when the body halts in Female1 C17 and Male1 C17 for the waist markers and for the whole body's middle (13-checker's raw.py), low-passed at 4 to 12 a second
import sys; sys.path.insert(0,'../13-checker')
import numpy as np
from raw import load, com, lp
for n,f,z,T,d in (('F1 C17','/tmp/d/Female1/C17 -  run turn around.c3d',None,None,0),('M1 C17','/tmp/d/Male1/Run C17 - run turn around.c3d',None,None,0)):
    r,M,g=load(f);c,p=com(M)
    for nm,x in (('waist',p),('whole body',c)):
        o=[]
        for fc in (4,8,12):
            v=np.gradient(lp(x,r,fc),1/r,axis=0)[:,:2];s=np.linalg.norm(v,axis=1);k=int(len(s)*.2);i0=int(np.argmax(s[:len(s)*6//10]));w=v[i0]/s[i0];a=v@w;i=i0+int(np.argmax(a[i0:]<0));m=i0+int(np.argmin(s[i0:i+int(.4*r)]));o.append(f'{fc}/s: reverses {i/r+g["start"]:.2f} s, slowest {m/r+g["start"]:.2f}')
        print(n,nm,' | '.join(o))
