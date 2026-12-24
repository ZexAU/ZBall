# python3 sum31.py : the whole rounds (run.js) put together, and the staged runs over both seeds
import json, glob, re, collections, statistics as st
G = collections.OrderedDict()
for f in sorted(glob.glob('rows/q4-*.json') + glob.glob('rows/off-*.json')): G.setdefault(re.sub(r'-\d+\.json$', '', f[5:]), []).append(json.load(open(f))['rows'])
for n, S in G.items():
    R = sum(S, []); p = lambda k: 100 * sum(map(k, R)) / len(R); sh = [r['shot']['R'] for r in R if r.get('shot')]
    print(f"{n:18} rounds {len(R):4} | by him {p(lambda r: r['by']):3.0f}% for 0.25 s {p(lambda r: r['by25']):3.0f}% (a seed: {' '.join('%.0f' % (100 * sum(r['by25'] for r in s) / len(s)) for s in S)}) | lost {p(lambda r: r['loose']>0):3.0f}% taken {p(lambda r: r['end']=='taken'):3.0f}% made {p(lambda r: r['end']=='made'):3.0f}% | gap at shot {st.median(sh):.2f}, under 0.7 m {100*sum(x<0.7 for x in sh)/len(sh):.0f}%")
md = lambda a: st.median(a) if a else float('nan')
for w in ('old', 'most', 'nomem', 'all'):
    for d in ('across', 'back'):
        R = [r for f in sorted(glob.glob(f'rows/fake-{w}-*.json')) for x in json.load(open(f)) if x['dir'] == d for r in x['r'] if r.get('let')]
        print('fake', w, d, len(R), 'free %.0f%%' % (100 * sum(r['let'] > 1.8 for r in R) / len(R)), 'gap %.2f' % md([r['let'] for r in R]), 'in %.0f%%' % (100 * sum(r['end'] == 'made' for r in R) / len(R)), 'by try', ' '.join('%.2f' % md([r['let'] for r in R if r['k'] == k]) for k in range(5)))
for w in ('old', 'most'):
    C = collections.OrderedDict()
    for f in sorted(glob.glob(f'rows/chase-{w}-*.json')):
        for x in json.load(open(f)): C.setdefault((x['d'], x['s']), collections.OrderedDict()).setdefault(x['j'], []).extend(x['r'])
    for k, v in C.items(): print('chase', w, k, ' | '.join(f"{j} s {sum(r['hit'] > 0 for r in q)}/{len(q)} ({md([r['R'] for r in q if r.get('R')]):.2f} m)" for j, q in v.items()))
for w in ('old', 'most', 'all', 'sq'):
    for a in ('straight', 'wide', 'weave', 'taps', 'slowwalk'):
        R = [r for f in glob.glob(f'rows/back-{w}-*.json') for x in json.load(open(f)) if x['at'] == a for r in x['r']]; T = [r for r in R if r['T'] > 5.9]
        print('back', w, a, len(R), 'turned %.0f%%' % (100 * st.mean(r['turn'] / r['k'] for r in R)), 'touch %.0f%%' % (100 * st.mean(r['on'] / r['k'] for r in R)), 'start %.1f end %.1f' % (md([r['d'][0] for r in T]), md([r['last'] for r in T])), 'end from', '%.1f to %.1f' % (min([r['last'] for r in T] or [0]), max([r['last'] for r in T] or [0])), 'by', sum(r['by'] >= 0 for r in R), 'lost', sum(r['loose'] >= 0 for r in R))
for w in ('old', 'most', 'all'):
    for a in ('place', 'still', 'leans', 'runs'):
        R = [r for f in glob.glob(f'rows/pback-{w}-*.json') for x in json.load(open(f)) if x['df'] == a for r in x['r']]
        print('person', w, a, len(R), 'to rim at the end %.1f' % md([r['last'] for r in R]), 'by', sum(r['by'] >= 0 for r in R), 'at', '%.1f s' % md([r['by'] for r in R if r['by'] >= 0]))
