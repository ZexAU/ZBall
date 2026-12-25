"""fps37.py RAW : how many pictures a second are the recordings? In the air a body falls at 9.81: the whole body's middle (rough weights of the parts), a parabola through each flight. scale = sqrt(9.81 / the fall read at 60 a second); fps = 60 x scale"""
import numpy as np, glob, sys, collections
from real37 import SIDE
sys.path.insert(0,'.')
P=[(0,.27),(44,.22),(49,.08),(53,.03),(68,.03),(58,.04),(73,.04),(62,.03),(77,.03)]+[(i,w) for a in SIDE.values() for i,w in((a['hip'],.05),(a['knee'],.09),(a['ank'],.05),(a['toe'],.01))]
W=np.array([w for _,w in P]);W/=W.sum();I=[i for i,_ in P];R=collections.defaultdict(list)
for k in('sprint','running'):
    for f in sorted(glob.glob(f'{sys.argv[1]}/{k}/*/*.npy')):
        m=np.load(f)[:,:84]/1000;z=(m[:,I,2]*W).sum(1);low=np.min([m[:,i,2] for a in SIDE.values() for i in(a['toe'],a['b1'],a['b5'],a['heel'])],0);fl=np.percentile(low,5);air=low>fl+.045;i=0
        while i<len(air):
            if air[i]:
                j=i
                while j+1<len(air) and air[j+1]:j+=1
                if 4<=j-i+1<=14:c=np.polyfit(np.arange(i,j+1)/60,z[i:j+1],2);R[(k,f.split('/')[-2],f.split('/')[-1][:8])].append(-2*c[0])
                i=j+1
            else:i+=1
for q,v in R.items():g=np.median(v);print(*q,len(v),'fall %.1f'%g,'fps %.0f'%(60*np.sqrt(9.81/max(g,.1))))
