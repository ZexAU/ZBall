# writes the list of runs, one command a line
import json, subprocess
W = json.loads(subprocess.check_output(['node', '-e', "console.log(JSON.stringify(require('./ways')))"])); G = '/home/user/g31'; o = []
for s in (901, 902):
    for w in ('old', 'most', 'all'): o.append(f'node mine31.js {G} back {w} {s} 8')
    for w in ('old', 'all', 'most'): o.append(f'node mine31.js {G} pback {w} {s} 8')
    for w in ('old', 'tr', 'all', 'sq'): o.append(f'node mine31.js {G} start {w} {s} 8')
o.append(f'node mine31.js {G} back sq 901 6')
pre = open('persons.js').read()
for s in (911, 912, 913):
    for off in (None, 'mix'):
        for df in ('no', 'late', 'chases', 'lazy'):
            for run in (0, 0.5, 1):
                if run == 0.5 and df in ('late', 'chases'): continue
                d = {**W['all'], 'run': run}; cfg = {'way': 't', 'seed': s, 'secs': 240, 'def': df, 'pre': pre, 'duel': d, **({'off': off} if off else {})}
                n = f"rows/q4-{off or 'bot'}-{df}-{run}-{s}.json"; json.dump(cfg, open(n.replace('.json', '.cfg'), 'w')); o.append(f'node run.js {G} {n} "$(cat {n[:-5]}.cfg)" | tail -c 170')
    for w in ('old', 'most', 'all'):
        cfg = {'way': 't', 'seed': s, 'secs': 300, 'off': 'mix', 'duel': W[w]}; n = f"rows/off-{w}-{s}.json"; json.dump(cfg, open(n.replace('.json', '.cfg'), 'w')); o.append(f'node run.js {G} {n} "$(cat {n[:-5]}.cfg)" | tail -c 170')
open('jobs.txt', 'w').write('\n'.join(o) + '\n'); print(len(o))
