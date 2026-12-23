# sum.py DIR: tables from play.js output. Spread = lowest and highest game.
import json,glob,sys,collections as C,statistics as S
D=sys.argv[1]; G=C.defaultdict(list)
for f in sorted(glob.glob(D+'/[125]-*-*.json')):
    sz,seed,sw=f.split('/')[-1][:-5].split('-'); G[(sz,sw)].append(json.load(open(f)))
N={'0':'off','1':'on','b':'before','c':'coin'}
med=lambda v:S.median(v) if v else float('nan'); q=lambda v,p:sorted(v)[min(len(v)-1,int(p*len(v)))] if v else float('nan')
def band(v): return 'standing (<1)' if v<1 else 'slow (1-2.5)' if v<=2.5 else 'run (>2.5)'
def rows(evs):
    n=len(evs); L=[e for e in evs if e['looks'] is not None]
    if not L: return '%d | - '%n
    pc=lambda k:100*sum(1 for e in L if e.get(k))/len(L)
    pts=[e['pts'] for e in evs if 'pts' in e]; act=C.Counter(e['act'] or 'none' for e in evs); fc=C.Counter(e['first'] for e in L)
    return ' | '.join(['%d'%n,'%.2f / %.2f / %.2f'%(med([e['went'] for e in L]),q([e['went'] for e in L],.9),max(e['went'] for e in L)),'%.2f'%med([e['looks'] for e in L]),'%.0f to %.0f'%(med([e['off0'] for e in L]),med([e['off1'] for e in L])),
      '%.0f%% / %.0f%%'%(pc('touch'),pc('contact')),'%.0f%%'%(pc('touch1')),'%.2f / %.2f'%(med([e['still'] for e in evs]),S.mean([e['still'] for e in evs])),'%.2f'%med([e['actT'] for e in evs if e['actT'] is not None]),
      ' '.join('%s %d'%x for x in act.most_common()),' '.join('%s %d'%x for x in fc.most_common(6)),'%.2f'%S.mean(pts) if pts else '-'])
H='| game | switch | got it | how fast | n | goes before he chooses, m: middle / 90% / most | looks, s | off the rim, deg | near enough to touch / pushing, while he looks | near in 1 s | stands still, s: middle / mean | first act after, s | first act | first choice | points |\n|'+'---|'*15
print(H)
look=lambda e:e['looks'] is not None and e['looks']>0.05
for sz in '125':
    for kind in ('check','catch','other'):
        for b in ('standing (<1)','slow (1-2.5)','run (>2.5)'):
            for sw in '01bc':
                ev=[e for g in G[(sz,sw)] for e in g['ev'] if e['kind']==kind and band(e['v'])==b and look(e) and e['t']>0]
                if ev: print('| %sv%s | %s | %s | %s | %s |'%(sz,sz,N[sw],kind,b,rows(ev)))
print('\nCaught standing or slow and looks, by whether his man is within 4 m:\n'+H)
for sz in '125':
    for s in (True,False):
        for sw in '01c':
            ev=[e for g in G[(sz,sw)] for e in g['ev'] if e['kind']!='check' and e['v']<=2.5 and look(e) and e['t']>0 and e['square']==s]
            if ev: print('| %sv%s | %s | %s | <=2.5 | %s |'%(sz,sz,N[sw],'man within 4 m' if s else 'nobody',rows(ev)))
print('\n| game | switch | games | points a game (spread) | possessions | points each | shots | made | threes | off reb | turnovers | violations | travels | travels after a look |\n|'+'---|'*14)
for sz in '125':
    for sw in '01bc':
        g=G[(sz,sw)]
        if not g: continue
        t=lambda k:sum(x['box'][s][k] for x in g for s in ('home','away')); p=[x['box']['home']['pts']+x['box']['away']['pts'] for x in g]
        tr=[v for x in g for v in x['trav'] if v['k']=='travelling']; vk=C.Counter(v['k'] for x in g for v in x['trav'])
        print('| %sv%s | %s | %d | %.0f (%d-%d) | %d | %.2f | %d | %.1f%% | %d | %d | %d | %s | %d | %d |'%(sz,sz,N[sw],len(g),S.mean(p),min(p),max(p),t('poss'),t('pts')/t('poss'),t('fga'),100*t('fgm')/t('fga'),t('tpa'),t('oreb'),t('tov'),' '.join('%s %d'%x for x in vk.items()) or '0',len(tr),sum(1 for v in tr if v['since'] is not None and v['since']<3)))
        if '-g' in sys.argv: print('   ',[ (x['seed'],q) for x,q in zip(g,p)],[x['over'] for x in g].count(False),'unfinished')
