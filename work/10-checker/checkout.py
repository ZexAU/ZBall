import json,glob,sys,collections as C,statistics as S
d=sys.argv[1]
for sz in (1,2):
    R=[r for f in sorted(glob.glob(d+'/c%d-*.json'%sz)) for r in json.load(open(f))['out']]
    for act in (None,'shot','dribble','pass'):
        for team in (None,'home','away'):
            for sw in (0,1):
                E=[r for r in R if r['sw']==sw and (act is None or r['act']==act) and (team is None or r['team']==team)]
                if len(E)<15: continue
                m=lambda v:S.mean(v) if v else float('nan'); sh=[r['shot'] for r in E if r.get('shot')]; n=len(E); se=S.stdev([r['pts'] for r in E])/n**.5
                print('%dv%d %-8s %-5s %s n %4d pts %.2f+-%.2f | tov %.0f%% steals %.0f%% clean-loss %s | first shot %d: made %.0f%% blocked %.0f%% three %.0f%% dist %.2f near %.2f contest %.2f chance %.2f at %.1fs | choose: near %.2f d %.2f v %.2f'%(sz,sz,act or 'all',{None:'both','home':'Blue','away':'Red'}[team],'on ' if sw else 'off',n,m([r['pts'] for r in E]),1.96*se,100*m([r['tov'] for r in E]),100*m([r['stl'] for r in E]),dict(C.Counter(r['lost']['why'][:32] for r in E if r['lost'] and not r['lost']['shot']).most_common(3)),len(sh),100*m([s['made'] for s in sh]),100*m([s['blocked'] for s in sh]),100*m([bool(s.get('three')) for s in sh]),m([s['d'] for s in sh]),m([s['near'] for s in sh]),m([s.get('contest') or 0 for s in sh]),m([s.get('chance') or 0 for s in sh]),m([s['dt'] for s in sh]),m([r['near1'] for r in E if r['first']]),m([r['d1'] for r in E if r['first']]),m([r['v1'] for r in E if r['first']])))
