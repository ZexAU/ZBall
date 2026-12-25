"""air37.py real.json : the leg between leaving the floor (0) and landing (100), of the recorded sprinters and the distance runners, by speed: thigh, knee bend, ankle (90 = sole square to the shin). Written out in tenths of that time"""
import json,sys,numpy as np
R=json.load(open(sys.argv[1]));U=np.linspace(0,1,11)
def tab(S,t):
    print(f"\n{t}: {len(S)} strides of {len({r['who'] for r in S})}, {np.mean([r['v'] for r in S]):.2f} m/s, {np.mean([r['rate'] for r in S]):.2f} steps/s, on the floor {np.mean([r['down'] for r in S]):.3f} s, leg {np.mean([r['leg'] for r in S]):.2f} m, hips lowest..highest / leg {np.mean([min(r['c']['hy'])/r['leg'] for r in S]):.2f} {np.mean([max(r['c']['hy'])/r['leg'] for r in S]):.2f}")
    for k in ['th','knee','ankle','foot']:
        A=[];
        for r in S:
            f=r['down']/r['P'];A.append(np.interp((f+(1-f)*U)*100,np.arange(101),r['c'][k]))
        A=np.array(A);w={x:A[[i for i,r in enumerate(S) if r['who']==x]] for x in {r['who'] for r in S}};within=np.mean([a.std(0) for a in w.values() if len(a)>3],0) if any(len(a)>3 for a in w.values()) else A.std(0)*0
        print('  ',k.ljust(6),' '.join(f'{x:5.0f}' for x in A.mean(0)),' | one man from stride to stride, sd',f'{within.mean():.1f}')
sd=[r for r in R if r['kind']=='sd' and r['trunk']<75 and r['trunk']>20]
for a,b in[(3.5,4.6),(4.6,5.6),(5.6,6.4),(6.4,7),(7,9)]:tab([r for r in sd if a<=r['v']<b],f'speeding up, {a} to {b} m/s')
tab([r for r in R if r['kind']=='sprint' and r['who'] in('S04','S12')],'sprint, the two slowest');tab([r for r in R if r['kind']=='sprint' and 8<=r['v']<8.8],'sprint, 8 to 8.8');tab([r for r in R if r['kind']=='running'],'distance runners')
