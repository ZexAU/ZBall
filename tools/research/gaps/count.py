# gaps/count.py: counts for I11 from the games gaps/play.js saved.
# python3 -I gaps/count.py <runs folder> <5|2>
import json, re, sys, glob, os, collections as C
run, size = sys.argv[1], sys.argv[2]
games = sorted(glob.glob(os.path.join(run, f'game-{size}v{size}-s*.json')))
start = C.defaultdict(lambda: [0, 0, 0, 0, 0, 0.0])  # n, pts, n with an FGA, n first FGA <8 s, pts of those, sum s to first FGA
choice, moves, rules_c, misc = C.Counter(), C.Counter(), C.Counter(), C.Counter()
blocks = []
mins = 0
for gp in games:
    d = json.load(open(gp)); seed = re.search(r's(\d+)\.json', gp).group(1)
    L = open(os.path.join(run, f'log-{size}v{size}-s{seed}.txt')).read().split('\n')
    P, S = d['poss'], [s for s in d['shots'] if s.get('fga')]
    mins += (P[0]['game'] - P[-1]['game']) / 60
    for i, p in enumerate(P):
        t0 = p['t']; t1 = P[i + 1]['t'] if i + 1 < len(P) else 1e9
        if i + 1 < len(P): pts = (P[i + 1][p['team']] - p[p['team']])
        else: pts = d['box'][p['team']]['pts'] - p[p['team']]
        how = re.sub(r'[0-9.]+', '#', p['how'])[:40]
        mine = [s for s in S if s['team'] == p['team'] and t0 <= s['t'] < t1]
        r = start[how]; r[0] += 1; r[1] += pts
        if mine:
            dt = mine[0]['t'] - t0; r[2] += 1; r[5] += dt
            if dt < 8: r[3] += 1; r[4] += pts
    oreb_t = []; apex_after_release = False
    for l in L:
        m = re.match(r'\s*([0-9.]+)s (\w+)\s+(.*)', l)
        if not m: continue
        t, k, x = float(m.group(1)), m.group(2), m.group(3)
        if k == 'CHOICE':
            c = x.split()
            if len(c) > 2: choice[(c[1], c[2])] += 1
        elif k == 'MOVE':
            mm = re.match(r'(crossover|between the legs|behind the back|in-and-out|hesitation|body-turn hand change|body turn[a-z ]*) \(', x)
            if mm: moves[mm.group(1)] += 1
        elif k == 'RULES':
            v = re.search(r': (.+?) violation \(', x)
            if v: rules_c['violation: ' + v.group(1)] += 1
            for key, pat in [('throw-in pass', r'^Throw-in pass'), ('steal', r'Steal by'), ('rebound secured in the hands', r'secured a rebound')]:
                if re.search(pat, x): rules_c[key] += 1
        if k == 'SHOT' and (x.startswith('Shot from') or x.startswith('Released')): apex_after_release = False
        if k == 'SHOT' and x.startswith('Apex'): apex_after_release = True
        if k == 'DEFEND' and x.startswith('BLOCK:') and apex_after_release: misc['hand on a shot after its apex (would-be goaltend if above the ring)'] += 1
        if k == 'PASS' and 'lob' in x: misc['PASS lines naming a lob'] += 1
        if re.search(r'\boop\b|alley', x, re.I): misc['lines naming an oop/alley'] += 1
        if k == 'BOT' and 'sprints (transition)' in x: misc['bot sprints (transition)'] += 1
        if k == 'BOT' and 'sprints (a loose ball)' in x: misc['bot sprints (loose ball)'] += 1
        if k == 'DEFEND' and x.startswith('BLOCK:'):
            h = re.search(r'met the ball ([0-9.]+) m high', x); a = re.search(r'([0-9]+) ms after release', x)
            blocks.append((float(h.group(1)) if h else None, int(a.group(1)) if a else None, 'down' in x.split('now')[-1]))
    # putbacks: an FGA by the team within 3 s of its own offensive rebound (box oreb counted from shots: a shot whose previous shot was its own team's miss)
    prev = None
    for s in S:
        if prev and prev['team'] == s['team'] and not prev.get('made') and s['t'] - prev['t'] < prev.get('flight', 1) + 3.5: misc['FGA within 3.5 s of own miss landing (putback-like)'] += 1; misc['  of those made'] += bool(s.get('made'))
        prev = s
print(f'{len(games)} games, {size}v{size}, {mins:.1f} game minutes')
print('possession start | n | pts/poss | with FGA | first FGA <8 s | pts/poss of those | mean s to first FGA')
for k, r in sorted(start.items(), key=lambda a: -a[1][0]):
    print(f'{k:40s} {r[0]:4d} {r[1]/max(1,r[0]):.2f} {r[2]:4d} {r[3]:4d} {r[4]/max(1,r[3]):.2f} {r[5]/max(1,r[2]):.1f}')
print('defender/attacker choices (logged choice changes):')
tot = C.Counter()
for (side, kind), n in choice.items(): tot[side] += n
for (side, kind), n in sorted(choice.items(), key=lambda a: -a[1])[:24]: print(f'  {side:5s} {kind:8s} {n:5d} {n/tot[side]*100:5.1f}%')
print('dribble moves started:', dict(moves))
print('rules:', dict(rules_c))
print('misc:', dict(misc))
print('blocks (height m, ms after release, moving down after):', len(blocks), 'over 3.05 m:', sum(1 for b in blocks if b[0] and b[0] > 3.05), 'later than 300 ms:', sum(1 for b in blocks if b[1] and b[1] > 300))
print('  ', sorted(blocks)[-8:])
