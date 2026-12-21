# CI12 re-test of I12's bot shot log (nerve/shots.jsonl), written without reading I12's analyse.js method in advance of the idea.
# For each player's chance-carrying field goals in one game, in time order: (made - p) on the next shot, after a make minus after a miss.
# Because p is the game's own make chance for that shot, this residual test has no Miller-Sanjurjo bias; the null redraws every shot from its own p, 2000 times.
# Usage: python3 -I retest.py <path to shots.jsonl>
import json, sys, collections, numpy as np
S=[json.loads(l) for l in open(sys.argv[1])]
print(len(S), 'shots;', sum(s['ft'] for s in S), 'free throws;', sum(s['p'] is not None for s in S), 'with a chance')
blk=lambda s: 'block' in (s.get('how') or '').lower()
def seqs(filt):
    d=collections.defaultdict(list)
    for s in S:
        if not s['ft'] and s['p'] is not None and filt(s): d[(s['seed'],s['player'])].append(s)
    return [sorted(v,key=lambda x:x['t']) for v in d.values()]
rng=np.random.default_rng(7)
def test(name,filt):
    L=seqs(filt); prev=[];res=[]
    for q in L:
        for a,b in zip(q,q[1:]): prev.append(a['made']); res.append(b['made']-b['p'])
    prev=np.array(prev,bool);res=np.array(res); d=res[prev].mean()-res[~prev].mean()
    allp=[np.array([s['p'] for s in q]) for q in L]; nd=[]
    for _ in range(2000):
        pv=[];rr=[]
        for ps in allp:
            m=rng.random(len(ps))<ps; pv+=list(m[:-1]); rr+=list(m[1:]-ps[1:])
        pv=np.array(pv,bool);rr=np.array(rr); nd.append(rr[pv].mean()-rr[~pv].mean())
    nd=np.array(nd)
    print(f"{name}: pairs {len(prev)}, (made-p) after make minus after miss = {100*d:+.1f} pts; null mean {100*nd.mean():+.1f}, 95% {100*np.percentile(nd,2.5):+.1f} to {100*np.percentile(nd,97.5):+.1f}, share>=real {np.mean(nd>=d):.3f}")
test('jumpers, no blocks', lambda s: s['kind']=='jumper' and not blk(s))
test('all chance shots, no blocks', lambda s: not blk(s))
test('all chance shots', lambda s: True)
test('layups, no blocks', lambda s: s['kind']=='layup' and not blk(s))

# Output of this script on I12's nerve/shots.jsonl (run 21 Dec 2026):
# 5981 shots; 0 free throws; 3246 with a chance
# jumpers, no blocks: pairs 1209, (made-p) after make minus after miss = +1.1 pts; null mean -0.0, 95% -4.6 to +4.4, share>=real 0.321
# all chance shots, no blocks: pairs 1963, (made-p) after make minus after miss = +3.3 pts; null mean +0.0, 95% -3.6 to +3.6, share>=real 0.037
# all chance shots: pairs 2149, (made-p) after make minus after miss = +3.6 pts; null mean +0.0, 95% -3.5 to +3.6, share>=real 0.027
# layups, no blocks: pairs 238, (made-p) after make minus after miss = +6.5 pts; null mean -0.2, 95% -11.3 to +11.3, share>=real 0.116
# (663 shots carry 'block' in their 'how' text; kinds: dunk 2694, jumper 2264, layup 965, set 58)
