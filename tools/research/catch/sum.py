#!/usr/bin/env python3
# sum.py (brief H1): the tables from the games run.js wrote (one JSON a game).   python3 sum.py FOLDER [--md]
# Spread: games drawn again 400 times (95% of the draws). A difference from A is drawn over the same seeds, pair by pair.
import sys, glob, json, collections, random, re
from statistics import median
random.seed(1)
G = collections.defaultdict(dict)
for f in glob.glob(sys.argv[1] + '/*.json'):
    m = re.search(r'([ABCD])-(\d)-iq(\d+)-r(\d)-(\d+)\.json', f)
    if not m: continue
    try: g = json.loads(open(f).readline())
    except Exception: continue
    G[(int(m[2]), m[1] + ('' if m[4] == '1' else ' stops') + ('' if m[3] == '100' else ' IQ ' + m[3]))][int(m[5])] = g
ORD = ['A', 'B', 'B stops', 'C', 'C stops', 'D', 'C IQ 50']
med = lambda v: median(v) if v else float('nan')
def game(g):
    """counts of one game: name -> (top, bottom)"""
    S = [s for s in g['spells'] if s['how'] != 'fetch' and s.get('end')]; b = g['box']; c = {}
    pos = len(g['poss']) or 1; both = lambda k: b['home'][k] + b['away'][k]
    c['points a possession'] = (both('pts'), pos); c['possession length, s'] = (sum(min(60, y['t'] - x['t']) for x, y in zip(g['poss'], g['poss'][1:])), pos - 1)
    c['possessions a game'] = (pos, 1); c['spells on the ball a possession'] = (len(S), pos)
    T = collections.Counter(s.get('tov') for s in g['spells'] if s.get('tov'))
    c['turnovers, % of possessions'] = (100 * both('tov'), pos)
    for k in ('carried out', 'poked', 'pass taken', 'pass out', 'ball out', 'shot clock', 'violation'): c['  ' + k + ', %'] = (100 * T[k], pos)
    c['carried out within 1 s of getting it, %'] = (100 * sum(s.get('tov') == 'carried out' and s['end'] - s['t'] < 1 for s in S), pos)
    c['poked loose within 1 s of getting it, % of spells'] = (100 * sum('knocked loose' in (s.get('why') or '') and s['end'] - s['t'] < 1 for s in S), len(S))
    c['  within 0.4 s, %'] = (100 * sum('knocked loose' in (s.get('why') or '') and s['end'] - s['t'] < .4 for s in S), len(S))
    sh = [s for s in g['shots'] if not s['ft']]; c['shots a possession'] = (len(sh), pos)
    Q = []
    for x in sh:
        sp = [s for s in g['spells'] if s['t'] <= x['t'] + .02 and s['id'] == x['player']]; Q.append((x, x['t'] - sp[-1]['t'] if sp else 99, sp[-1] if sp else None))
    soon = [q for q in Q if q[1] < 1.5]
    c['shots within 1.5 s of a catch, % of shots'] = (100 * len(soon), len(sh)); c['  of them blocked, %'] = (100 * sum(bool(q[0]['blocked']) for q in soon), len(soon))
    c['shots blocked, %'] = (100 * sum(bool(x['blocked']) for x in sh), len(sh)); c['shots made, %'] = (100 * sum(x['made'] for x in sh), len(sh))
    c['contest on a shot (0 to 1)'] = (sum(x['contest'] or 0 for x in sh), len(sh)); c['dunks, % of shots'] = (100 * sum(x['kind'] == 'dunk' for x in sh), len(sh)); c['threes, % of shots'] = (100 * sum(bool(x['three']) for x in sh), len(sh))
    P = [(s, n) for s, n in zip(S, S[1:]) if re.search('pass|lob', s.get('why') or '')]
    c['passes a possession'] = (len(P), pos); c['passes caught by a team-mate, %'] = (100 * sum(n['id'][:4] == s['id'][:4] for s, n in P), len(P))
    W = [(s, n) for s, n in P if s['how'] in ('pass', 'throw-in') and s.get('from')]; c['passes straight back, % of passes after a catch'] = (100 * sum(n['id'] == s['from'] for s, n in W), len(W))
    c['  straight back within 0.5 s, %'] = (100 * sum(n['id'] == s['from'] and s['end'] - s['t'] < .5 for s, n in W), len(W))
    c['had it under 0.3 s, % of spells'] = (100 * sum(s['end'] - s['t'] < .3 for s in S), len(S)); c['had it under 0.5 s, %'] = (100 * sum(s['end'] - s['t'] < .5 for s in S), len(S))
    c['seconds a spell'] = (sum(s['end'] - s['t'] for s in S), len(S))
    ch = 0
    for i, s in enumerate(S): ch += len({x['id'] for x in S[max(0, i - 2):i + 1] if s['t'] - x['t'] <= 1}) >= 3
    c['third man on the ball within 1 s, a game'] = (ch, 1)
    f = [s for s in S if s.get('first') is not None and s['gap'] < 90]; c['nearest defender as he gets it, m'] = (sum(s['gap'] for s in f), len(f)); c['nearest defender as he first acts, m'] = (sum(s['gap1'] for s in f), len(f))
    c['bot kept a pass at the release, a game'] = (sum(s.get('kept') or 0 for s in S), 1)
    c['game seconds (sim)'] = (g['sim'], 1)
    return c
def ratio(L, k): t = sum(x[k][0] for x in L); n = sum(x[k][1] for x in L); return t / n if n else float('nan')
def spread(D, A, k, N=400):
    s = [x for x in D if A is None or x in A]; v = []
    for _ in range(N):
        d = [random.choice(s) for _ in s]; v.append(ratio([D[x] for x in d], k) - (ratio([A[x] for x in d], k) if A else 0))
    v.sort(); return v[int(.025 * N)], v[int(.975 * N) - 1], len(s)
def qs(v): v = sorted(v); q = lambda p: v[min(len(v) - 1, int(p * len(v)))]; return f"{len(v)} | {q(.05):.2f} | {q(.25):.2f} | {q(.5):.2f} | {q(.75):.2f} | {q(.95):.2f} | {100*sum(x<.1 for x in v)/len(v):.0f} | {100*sum(x<.195 for x in v)/len(v):.0f} | {100*sum(x<.3 for x in v)/len(v):.0f} | {100*sum(x<.5 for x in v)/len(v):.0f} | {100*sum(x<1 for x in v)/len(v):.0f}" if v else '0'
for size in (5, 2):
    M = [m for m in ORD if (size, m) in G]
    if not M: continue
    C = {m: {s: game(g) for s, g in G[(size, m)].items()} for m in M}
    print(f'\n### {size}v{size}: ' + ', '.join(f'{m} {len(C[m])} games' for m in M))
    print('\n| | ' + ' | '.join(M) + ' |\n|---|' + '---|' * len(M))
    for k in next(iter(C['A'].values())):
        row = []
        for m in M:
            v = ratio(list(C[m].values()), k)
            if m == 'A': a, b, n = spread(C[m], None, k); row.append(f'{v:.2f} ({a:.2f} to {b:.2f})')
            else:
                a, b, n = spread(C[m], C['A'], k); star = '**' if n > 4 and (a > 0 or b < 0) else ''; row.append(f'{star}{v:.2f}{star} ({a:+.2f} to {b:+.2f})')
        print(f'| {k} | ' + ' | '.join(row) + ' |')
    print('\nFrom the ball in hand to the first act one can see (pass, shot, a new direction or a start), s\n\n| | n | 5% | 25% | middle | 75% | 95% | % under 0.1 | under 0.2 | under 0.3 | under 0.5 | under 1 |\n|---|---|---|---|---|---|---|---|---|---|---|---|')
    for m in M:
        S = [s for g in G[(size, m)].values() for s in g['spells'] if s['how'] != 'fetch']; F = [s for s in S if s.get('first') is not None]; fi = lambda L: qs([s['first'] - s['t'] for s in L])
        print(f'| **{m}**, all | {fi(F)} |')
        for h in ('pass', 'throw-in', 'rebound', 'steal', 'loose', 'regained'): print(f'| {m}, {h} | {fi([s for s in F if s["how"] == h])} |')
        for lo, hi in ((0, .1), (.1, .2), (.2, .3), (.3, .5), (.5, 9)): print(f'| {m}, pass that flew {lo} to {hi if hi < 9 else "more"} s | {fi([s for s in F if s["how"] == "pass" and lo <= s["air"] < hi])} |')
        print(f'| {m}, catch to pass gone, no dribble | {qs([s["end"] - s["t"] for s in S if s.get("end") and s["how"] == "pass" and s.get("dr") is None and re.search("pass|lob", s.get("why") or "")])} |')
        print(f'| {m}, catch to shot gone, no dribble | {qs([s["end"] - s["t"] for s in S if s.get("end") and s["how"] == "pass" and s.get("dr") is None and s.get("why") == "shot"])} |')
        print(f'| {m}, kept the ball after a pass | {qs([s["end"] - s["t"] for s in S if s.get("end") and s["how"] == "pass"])} |')
    print('\nflight of the passes caught, s: ' + '; '.join(f'{m}: ' + qs([s['air'] for g in G[(size, m)].values() for s in g['spells'] if s['how'] == 'pass']) for m in M))
    print('speed at the catch over 2.5 m/s, %: ' + '; '.join(f'{m}: ' + '%.0f' % (100 * (lambda L: sum(s['v'] > 2.5 for s in L) / len(L))([s for g in G[(size, m)].values() for s in g['spells'] if s['how'] == 'pass'])) for m in M))
    print('what he does first, %: ' + '; '.join(f'{m}: ' + ', '.join(f'{k} {100*n/t:.0f}' for k, n in c.most_common(6)) for m in M for c in [collections.Counter(s.get('firstK') for g in G[(size, m)].values() for s in g['spells'] if s['how'] != 'fetch')] for t in [sum(c.values())]))
    for m in M:   # the wait itself
        S = [s for g in G[(size, m)].values() for s in g['spells'] if s['how'] != 'fetch' and s.get('end')]; L = [s for s in S if s.get('need')]; n = len(S)
        lost = lambda q: f"{100*sum(s.get('tov') == 'carried out' and s['end'] - s['t'] < 1 for s in q)/max(1,len(q)):.1f}% carried out, {100*sum('knocked loose' in (s.get('why') or '') and s['end'] - s['t'] < 1 for s in q)/max(1,len(q)):.1f}% poked loose within 1 s (n {len(q)})"
        print(f"{m}: over 2.5 m/s as he gets it: {lost([s for s in S if s['v'] > 2.5])}; slower: {lost([s for s in S if s['v'] <= 2.5])}; a dribble starts under 0.1 s: {100*sum(s.get('dr') is not None and s['dr'] - s['t'] < .1 for s in S)/n:.0f}%; no first act for over 1 s: {100*sum((s['first'] if s.get('first') else s['end']) - s['t'] > 1 for s in S)/n:.1f}%"
              + (f"; the flight alone covered the whole need in {100*sum(s['air'] >= s['need'] for s in L if s['how'] == 'pass')/max(1,sum(s['how'] == 'pass' for s in L)):.0f}% of passes, all but the hands' 0.2 s in {100*sum(s['air'] >= s['need'] - .2 for s in L if s['how'] == 'pass')/max(1,sum(s['how'] == 'pass' for s in L)):.0f}%; ball gone or lost before the wait was over {100*sum(s['end'] < s['ready'] for s in L)/len(L):.1f}%" if L else ''))
    for m in M:   # what becomes of the first choice, by kind
        R = collections.defaultdict(list)
        for g in G[(size, m)].values():
            for s in g['spells']:
                if s.get('firstK') and s.get('end'): R[s['firstK']].append(s)
        print(m + ', lost (any turnover) by first act: ' + ', '.join(f'{k} {100*sum(bool(s.get("tov")) for s in v)/len(v):.0f}% of {len(v)}' for k, v in sorted(R.items(), key=lambda z: -len(z[1]))[:5]))
