# mine3.py: when does the arm jerk, and how often is the ball held far out on a long arm? From mine.js's runs.
import json, glob, collections
import numpy as np
DT = 1/120; c = collections.Counter(); tot = collections.Counter(); far = collections.defaultdict(list); longest = collections.defaultdict(list)
for f in sorted(glob.glob('/tmp/t/mine-*.json')):
    for r in json.load(open(f)):
        N = {n: i for i, n in enumerate(r['names'])}; X = r['rows']; K = np.array([x['k'] for x in X]).reshape(len(X), -1, 3); own = np.array([x['own'] for x in X]) == 'hand'; h = np.array([x['h'] for x in X])
        A = [N[a+s] for a in ('elbow', 'wrist') for s in 'LR']; Q = K[:, A]; dv = np.zeros(len(X)); dv[2:] = np.linalg.norm(Q[2:]-2*Q[1:-1]+Q[:-2], axis=2).max(1)/DT
        go = np.where(own[:-1] & ~own[1:])[0]+1; met = np.where(~own[:-1] & own[1:])[0]+1
        for i in range(61, len(X)):
            k = 'within 0.025 s of letting go' if len(go) and abs(go-i).min() <= 3 else 'within 0.025 s of meeting' if len(met) and abs(met-i).min() <= 3 else 'else, in the hand' if own[i] else 'else, in the air'
            tot[k] += 1; c[k] += dv[i] > 4
        s = np.where((h > 0)[:, None], K[:, N['shL']], K[:, N['shR']]); w = np.where((h > 0)[:, None], K[:, N['wristL']], K[:, N['wristR']]); out = (np.linalg.norm((w-s)[:, [0, 2]], axis=1) > .45) & (s[:, 1]-w[:, 1] < .3) & own
        far[r['name']] += list(out[61:]); m = n = 0
        for o in out[61:]: n = n+1 if o else 0; m = max(m, n)
        longest[r['name']].append(m*DT)
print('arm joint changes speed by more than 4 m/s in one picture:'); [print(' ', k, f'{100*c[k]/tot[k]:.1f}% of those moments, {100*c[k]/sum(c.values()):.0f}% of all such jerks') for k in tot]
print('ball in the hand, wrist more than 45 cm out from the shoulder and less than 30 cm under it: % of the time | runs in which it lasts over 0.15 s | longest s'); [print(' ', k, f'{100*np.mean(far[k]):.1f} | {sum(x > .15 for x in longest[k])} of {len(longest[k])} | {max(longest[k]):.2f}') for k in far]
