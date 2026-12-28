R=lambda *a:[x for r in a for x in (range(r[0],r[1]+1) if isinstance(r,tuple) else [r])]
S={'train':{'102':R((1,33)),'06':R((2,9)),'16':R(8,(11,46),(47,58)),'09':R((1,11)),'104':R((1,16),27),'127':R((3,20)),'143':R((1,4),42),'35':R((1,34)),'02':R((1,3)),'38':R((1,4)),'69':R((1,75)),'76':R(4,(9,11)),'131':R(1,2,(9,14)),'133':R((11,24))},
'a':{'08':R((1,6),(8,11)),'07':R((1,12)),'12':R((1,3)),'39':R((1,14)),'77':R((1,4),(10,13)),'91':R(1,3,4,10,17,22,29,31,34,57,62),'36':R(1,2,3,9),'141':R(1,2,3,19,20,25,(29,34)),'111':R(1,23,24,26,28,34,35),'140':R(6,7)},
'b':{'82':R(1,8,9,(11,15),18),'139':R((1,4),(10,13),26,27,28,30),'113':R(1,5,6,7,17,18,21,25),'114':R((13,15)),'132':R(13,(17,22),(45,50)),'136':R((20,26)),'137':R(28,29),'49':[1],'45':[1],'37':[1],'15':R(1,3,9,14),'06':R((10,15)),'05':[1],'29':[1],'47':[1]}}
import json,os
idx=json.load(open('idx.json'));out={}
for s,d in S.items():
    for p,l in d.items():
        for n in l:
            k='%s_%02d'%(p,n)
            if k in idx: out[k]=s
bp={}
for l in open('/home/user/lab/work/07-researcher/ids-ballplay.txt'):
    p=l.split()[1].split('/'); bp[p[-1][:-3]]=p[-2]
out['bp']={k:v for k,v in bp.items()}
json.dump(out,open('split.json','w'))
with open('list2','w') as f:
    for k in out:
        if k!='bp' and not os.path.exists('cmu/%s.bvh'%k): f.write('https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/%03d/%s.bvh cmu/%s.bvh\n'%(int(k.split('_')[0]),k,k))
print(sum(v=='train' for v in out.values()),sum(v=='a' for v in out.values()),sum(v=='b' for v in out.values()))
