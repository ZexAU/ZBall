#!/usr/bin/env python3
"""convert.py IN.bvh OUT.bvh : a RoboMoCap skeleton file with CMU's joint names, so that the game's own real.js puts it on our man unchanged. No movement is touched.
Four trunk joints become three (LowerBack = Spine, Spine = Spine2, Spine1 = Spine3; Spine1 stays in the chain under another name). The end of a hand becomes a joint. real.js skips picture 0 (CMU's T pose), so the first picture is written twice.
The rate is 120 a second for every session: the files say 90 in five of them, and RoboMoCap's own meta.json says that is wrong."""
import sys,re
t=open(sys.argv[1]).read(); h,m=t.split('MOTION',1)
for a,b in(('Spine3','Spine1'),('Spine2','Spine'),('Spine1','SpineX'),('Spine','LowerBack')): h=re.sub(r'JOINT '+a+r'\s*\n','JOINT @'+b+'\n',h)
h=h.replace('@','')
L=h.split('\n'); hand=None; o=[]
for i,l in enumerate(L):
    s=l.strip()
    if s.startswith('JOINT'): hand=s.split()[1] if s.endswith('Hand') else None
    if s=='End Site' and hand:
        ind=l[:len(l)-len(l.lstrip())]; off=next(x for x in L[i+1:] if 'OFFSET' in x).strip(); o+= [ind+'JOINT '+hand+'Index1',ind+'{',ind+'\t'+off,ind+'\tCHANNELS 0',ind+'\tEnd Site',ind+'\t{',ind+'\t\tOFFSET 0 0 0',ind+'\t}']; skip=2; hand='!'; continue
    if hand=='!':   # the end's own { and OFFSET are written already; its } closes the new joint
        if s=='{' or s.startswith('OFFSET'): continue
        hand=None
    o.append(l)
r=[x for x in m.strip().split('\n')]; n=int(r[0].split()[1]); d=[x for x in r[2:] if x.strip()]; assert len(d)==n,(len(d),n)
open(sys.argv[2],'w').write('\n'.join(o).rstrip()+'\nMOTION\nFrames: %d\nFrame Time: 0.00833333\n'%(n+1)+'\n'.join([d[0]]+d)+'\n')
