# finishes in games of tools/stall-find.js (log and track): python3 finishes.py <folder> ; dunks and layups begun, left the floor, made, stopped by a hand, gathers broken, points a possession
import sys,glob,re,collections
for d in sys.argv[1:]:
    C=collections.Counter(); n=0; per=[]
    for t in sorted(glob.glob(d+'/track/*.tsv')):
        n+=1; a=b=0
        for l in open(t):
            if l[0]=='R': break
            f=l.rstrip('\n').split('\t')
            if f[0]=='P' and f[8]!='1': a+=1; b+=int(f[5]); C['end '+f[4]]+=1
        C['poss']+=a; C['pts']+=b; per.append(round(b/a,2))
        kind=None
        for l in open(t.replace('/track/','/logs/').replace('.tsv','.txt')):
            if ' FINISH ' in l:
                m=re.search(r'FINISH (Gather for a (dunk|layup)|Dunk \(|Layup \(|Gather broken|No dunk)',l)
                if m:
                    k=m[1]; C[k]+=1
                    if k in('Dunk (','Layup ('): kind=k; tm=float(l.split('s ')[0])
            elif kind and (' MAKE ' in l or ' MISS ' in l) and float(l.split('s ')[0])-tm<4: C[kind+(' made' if ' MAKE ' in l else ' missed')]+=1; kind=None
            elif 'STOPPED' in l: C['stopped']+=1; kind=None
            elif ' WARN ' in l: C['warn']+=1
    p=C['poss']; g=lambda k:C[k]/n
    print(f"{d}: {n} games, {p/n:.0f} poss a game, {C['pts']/p:.3f} pts/poss (games {per}); a game: dunk gathers {g('Gather for a dunk'):.1f}, taken off {g('Dunk ('):.1f}, made {g('Dunk ( made'):.1f}, stopped {g('stopped'):.1f}; layup gathers {g('Gather for a layup'):.1f}, taken off {g('Layup ('):.1f}, made {g('Layup ( made'):.1f}; gathers broken {g('Gather broken'):.1f}; finishes made {g('Dunk ( made')+g('Layup ( made'):.1f}; ends "+', '.join(f"{k[4:]} {100*v/p:.0f}%" for k,v in C.most_common() if k.startswith('end ') and v>p*.02))
