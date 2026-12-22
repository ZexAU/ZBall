"""05-checker: how far the way and the hips turn between two times. python3 share.py"""
import numpy as np
from chk import measure,facing
def sh(f,fps,T):
    m=measure(f,fps);h=np.degrees(np.unwrap(np.arctan2(m['v'][:,0],m['v'][:,1])));a=np.degrees(facing(m));print(f.split('/')[-1])
    for x,y,w in T: i,j=int(x*fps),min(int(y*fps),len(h)-1);print('  %.2f to %.2f %s: way %+.0f, hips %+.0f, speed %.1f least %.1f'%(x,y,w,h[j]-h[i],a[j]-a[i],m['sp'][i],m['sp'][i:j].min()))
    s=m['sp'];q=np.where(s[int(T[0][0]*fps):int(T[-1][1]*fps)]<1)[0];print('  time under 1 m/s %.2f s'%(len(q)/fps))
sh('/tmp/x/143_42.bvh',60,[(4.17,4.32,'right down alone'),(4.32,4.52,'left alone'),(4.52,5.05,'both down'),(5.05,5.30,'right alone'),(5.30,5.75,'left')])
sh('/tmp/bvh/16_52.bvh',120,[(.09,.27,'L'),(.27,.35,'R'),(.35,.48,'L'),(.48,.72,'R'),(.72,1.0,'L'),(1.0,1.25,'R'),(1.25,1.4,'L')])
sh('/tmp/x/94_15.bvh',120,[(7.22,7.78,'R'),(7.78,8.01,'L'),(8.01,8.83,'R alone'),(8.83,9.39,'L')])
