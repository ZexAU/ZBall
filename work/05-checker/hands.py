"""05-checker: hand heights over the neck, trunk lean, hips against the feet at rest. python3 hands.py DIR clip[:fps] ..."""
import sys,numpy as np
from chk import measure
for a in sys.argv[2:]:
    c,_,f=a.partition(':');f=float(f or 120);m=measure('%s/%s.bvh'%(sys.argv[1],c),f);H,P,k=m['H'],m['P'],m['k']
    sp=m['sp'];top=int(sp[:int(1.5*f)].argmax());lo=[i for i in range(top,len(sp)) if sp[i]<.3];e=lo[0] if lo else len(sp)-1
    print(c,'top %.2f still %.2f'%(top/f,e/f),end=' | ')
    for s in('Left','Right'):
        n=s+'Hand';d=(H[n]-H['Neck'])[:e+1]*k*100;i=int(d.argmax());print('%s hand highest %.0f cm at %.2f'%(s,d[i],i/f),end='; ')
    up=P['Neck']-P['Hips'];ti=np.degrees(np.arctan2(np.hypot(up[:,0],up[:,2]),up[:,1]))[top:e+1];print('trunk off upright %.0f to %.0f, at still %.0f'%(ti.min(),ti.max(),ti[-1]),end='; ')
    ft=np.mean([P[s+j] for s in('Left','Right') for j in('Foot','ToeBase')],0);print('hips off feet middle %.0f cm at still'%(100*k*np.hypot(*(P['Hips']-ft)[e][[0,2]])),end='; ');print('hips lowest %.0f cm'%(H['Hips'][top:e+1].min()*k*100))
