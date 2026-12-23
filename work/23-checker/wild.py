# wild.py: adds the parts in wild/ together
import json,glob,collections
G=collections.defaultdict(list)
for f in sorted(glob.glob('wild/*.json')): G['-'.join(f[5:].split('-')[:3])].append(json.load(open(f))['ALL'])
for k,A in G.items():
    fl=sum(a['flights'] for a in A); T=sum(a['tries'] for a in A)
    print(f"{k:16} tries of 20 s {T} | lost in {sum(a['lost'] for a in A)} | flights {fl} | helped over 2 cm {sum(a['helpedPct']*a['flights'] for a in A)/fl:.0f}% | bent over 10 / 30 / 100 cm {[sum(a['bentOver'][i] for a in A) for i in range(3)]} | most cm {max(a['helpMostCm'] or 0 for a in A)} | pull {sum(a['pullPct'] for a in A)/len(A):.1f}% | down and up {sum(a['floorFreeDownUp'] for a in A)} of {sum(a['floorToFloor'] for a in A)} | palm off most {max(a['palmOffCm'][3] for a in A)}")
