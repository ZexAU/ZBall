# ballplay-palm-speed.py: the receiving palm's peak step in the BallPlay-M hand switches (T1d, docs/crossover-hand.md).
# Needs the SkillMimic repo (github.com/wyhuai/skillmimic, Apache 2.0) cloned beside it and numpy; run from skillmimic/data/motions/BallPlay-M:
#   python3 /path/to/tools/mocap/ballplay-palm-speed.py
# Data layout (skillmimic/utils/motion_data_handler.py): 60 fps, 337 columns; body_pos = columns 165:324 (53 bodies x 3), ball = 324:327, hand-ball contact = column 336.
# Palm centre = mean of wrist, index1, middle1, pinky1 (L: bodies 18,19,22,25; R: 37,38,41,44), the brief's definition. Hand switches = consecutive contact segments by different
# hands (the nearer palm). Window: 6 frames before the other hand's release to the first frame after the catch. Layup clips (turnhook, turnlayup) are not dribble hand switches.
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glob, numpy as np

from ballplay_loadpt import load
PL=[18,19,22,25]; PR=[37,38,41,44]
rows=[]
SKIP = ('turnhook/', 'turnlayup/', 'rturn2lhand/')   # layups are not dribble hand switches; rturn2lhand is the same clip as turn
for f in sorted(glob.glob('*/*.pt')):
    if f.startswith(SKIP): continue
    d=load(f)
    if d.shape[1]<337: continue
    bp=d[:,165:165+159].reshape(-1,53,3); ball=d[:,324:327]; c=d[:,336]>0.5
    pal={'L':bp[:,PL].mean(1),'R':bp[:,PR].mean(1)}; pel=bp[:,0]
    # segments
    seg=[];i=0;n=len(c)
    while i<n:
        if c[i]:
            j=i
            while j+1<n and c[j+1]: j+=1
            seg.append((i,j)); i=j+1
        else: i+=1
    hands=[]
    for a,b in seg:
        m=(a+b)//2
        dl=np.linalg.norm(pal['L'][a:b+1]-ball[a:b+1],axis=1).mean(); dr=np.linalg.norm(pal['R'][a:b+1]-ball[a:b+1],axis=1).mean()
        hands.append('L' if dl<dr else 'R')
    for k in range(1,len(seg)):
        if hands[k]!=hands[k-1]:
            rel=hands[k]; a=seg[k][0]; r0=seg[k-1][1]   # release of other hand .. catch by receiving hand
            lo=max(1,r0-6); hi=min(n-1,a+1)             # from 6 frames before the push to the first frame after the catch
            for frame in ('world','body'):
                P=pal[rel]-(pel if frame=='body' else 0)
                st=np.linalg.norm(P[lo:hi+1]-P[lo-1:hi],axis=1)
                rows.append((f,k,rel,frame,a-r0,st.max(),int(np.argmax(st))+lo-a,st[-1],st[-2] if len(st)>1 else 0))
import collections
print('clip, seg, receiving hand, frame, frames push->catch, max step m/frame (=m/s/60), frame of max rel. to catch, step at catch frame, step before')
for r in rows: print('%s %d %s %s gap=%d max=%.4f at%+d catchstep=%.4f prev=%.4f'%r)
for fr in ('world','body'):
    v=[r[5] for r in rows if r[3]==fr]
    print(fr,'n=%d max=%.4f mean=%.4f median=%.4f  (m/s: max %.2f mean %.2f)'%(len(v),max(v),np.mean(v),np.median(v),max(v)*60,np.mean(v)*60))
