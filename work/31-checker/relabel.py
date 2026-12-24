# python3 relabel.py : the researcher's own rows of the fake (five-*.json) with the round each was really played as. five.js writes the number before it counts on, so its "fake 5" is the first of the next five, with an empty memory
import json, statistics as st
for nm, t in (('L', 'old'), ('M', 'most'), ('T', 'no memory'), ('O', 'all')):
    for how in ('turn', 'back'):
        g = {k: [] for k in range(5)}
        for s in (1, 2):
            for r in json.load(open(f'../31-researcher/rows/five-{nm}-{how}-{s}.json')):
                if 'Rr' in r and r.get('flew'): g[(r['ix'] + 1) % 5].append(r['Rr'])
        print(t, how, '1 to 5:', ' '.join('%.2f' % st.median(g[k]) for k in range(5)), '| free', ' '.join('%.0f%%' % (100 * sum(x > 1.8 for x in g[k]) / len(g[k])) for k in range(5)), '| shots', ' '.join(str(len(g[k])) for k in range(5)))
