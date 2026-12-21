# I4: sums the game-count.js outputs. Usage: python3 summarise.py <folder of g<size>-<seed>.json>
import json, glob, sys, os, statistics as st
from collections import defaultdict
F = sys.argv[1]
for size in (5, 2):
    G = []
    for f in sorted(glob.glob(os.path.join(F, f'g{size}-*.json'))):
        if os.path.getsize(f) == 0: continue
        G.append(json.load(open(f)))
    if not G: continue
    n = len(G); S = [s for g in G for s in g['sh']]; R = [r for g in G for r in g['REB']]
    print(f'\n## {size}v{size}: {n} games (seeds {",".join(str(g["seed"]) for g in G)}), 10 game minutes each; wall {st.mean(g["wallMs"] for g in G)/1000:.0f} s a game')
    box = defaultdict(int)
    for g in G:
        for t in g['box'].values():
            for k, v in t.items():
                if isinstance(v, (int, float)): box[k] += v
    print(f'box: poss {box["poss"]}, pts {box["pts"]} ({box["pts"]/max(1,box["poss"]):.2f} a possession), FGA {box["fga"]} FGM {box["fgm"]} ({box["fgm"]/max(1,box["fga"])*100:.0f}%), 3PA {box["tpa"]} 3PM {box["tpm"]} ({box["tpm"]/max(1,box["tpa"])*100:.0f}%), OREB {box["oreb"]} DREB {box["dreb"]} (OREB% {box["oreb"]/max(1,box["oreb"]+box["dreb"])*100:.0f}%), FTA {box["fta"]}, PF {box["pf"]}')
    kinds = defaultdict(lambda: [0, 0])
    for s in S:
        k = s['k'] + (' three' if s['three'] else '')
        kinds[k][0] += 1; kinds[k][1] += s['made']
    print('shots a game by kind (made %):', ', '.join(f'{k} {v[0]/n:.1f} ({v[1]/v[0]*100:.0f}%)' for k, v in sorted(kinds.items(), key=lambda x: -x[1][0])))
    blk = [s for s in S if s['blk']]
    print(f'blocked: {len(blk)} of {len(S)} shots ({len(blk)/len(S)*100:.1f}%), {len(blk)/n:.1f} a game; by kind:', dict((k, sum(1 for s in blk if s["k"] == k)) for k in set(s['k'] for s in blk)))
    print(f'fouled shots: {sum(s["fouled"] for s in S)}')
    # jump shots by the bound defender's distance (feet bands as NBA tracking)
    J = [s for s in S if s['k'] in ('jumper', 'set') and s['dd'] is not None]
    bands = [(0, .61, '0-2 ft'), (.61, 1.22, '2-4 ft'), (1.22, 1.83, '4-6 ft'), (1.83, 99, '6+ ft')]
    for lab, sel in (('threes', lambda s: s['three']), ('jump twos', lambda s: not s['three'])):
        row = []
        for a, b, name in bands:
            q = [s for s in J if sel(s) and a <= s['dd'] < b]
            if q: row.append(f'{name}: {len(q)} shots {sum(x["made"] for x in q)/len(q)*100:.0f}% (contest {st.mean(x["c"] for x in q):.2f}, model {st.mean(x["p"] for x in q if x["p"] is not None)*100:.0f}%)')
        print(f'{lab} by the guard\'s distance at the shot:', '; '.join(row))
    # meter grades
    mg = defaultdict(lambda: [0, 0])
    for s in J: mg[s['m']][0] += 1; mg[s['m']][1] += s['made']
    print('jump shots by meter grade:', ', '.join(f'{k} {v[0]} ({v[1]/v[0]*100:.0f}%)' for k, v in mg.items()))
    # calibration: rolled chance vs result
    P = [s for s in S if s['p'] is not None]
    if P: print(f'rolled shots: {len(P)}, mean chance {st.mean(s["p"] for s in P)*100:.1f}%, made {sum(s["made"] for s in P)/len(P)*100:.1f}%')
    D = [s for s in S if s['k'] == 'dunk']
    if D: print(f'dunks (no roll, physics): {len(D)}, made {sum(s["made"] for s in D)/len(D)*100:.0f}%, mean contest {st.mean(s["c"] for s in D):.2f}, contest>=0.45 made {sum(s["made"] for s in D if s["c"]>=.45)}/{sum(1 for s in D if s["c"]>=.45)}')
    # contest histogram for jump shots
    h = defaultdict(int)
    for s in J: h[min(9, int(s['c'] * 10))] += 1
    print('jump-shot contest spread (tenths):', dict(sorted(h.items())))
    # rebounds
    if R:
        o = sum(1 for r in R if r['key'] == 'oreb')
        print(f'rebounds recorded: {len(R)} ({len(R)/n:.1f} a game), offensive {o} ({o/len(R)*100:.0f}%)')
        print(f'  where taken: median {st.median(r["dist"] for r in R):.2f} m from the rim, within 2.44 m (8 ft) {sum(r["dist"]<=2.44 for r in R)/len(R)*100:.0f}%, height median {st.median(r["bh"] for r in R):.2f} m, above 2.44 m {sum(r["bh"]>2.44 for r in R)/len(R)*100:.0f}%')
        print(f'  time from the shot ending (miss) to the rebound: median {st.median(r["dt"] for r in R):.2f} s')
        for a, b, name in ((0, 3, 'shot < 3 m'), (3, 6.6, 'shot 3 m to the arc'), (6.6, 99, 'three')):
            q = [r for r in R if a <= r['shotD'] < b]
            if q: print(f'  {name}: {len(q)} rebounds, median {st.median(r["dist"] for r in q):.2f} m out, mean {st.mean(r["dist"] for r in q):.2f} m, OREB {sum(r["key"]=="oreb" for r in q)/len(q)*100:.0f}%')
        side = [r for r in R if r['sx'] is not None and abs(r['sx']) > 2 and abs(r['bx']) > 0.5]
        if side: print(f'  shots from a side (|x|>2 m): rebound on the far side {sum((r["sx"]>0)!=(r["bx"]>0) for r in side)/len(side)*100:.0f}% of {len(side)}')
        hs = [r['h'] for r in R if r['h']]
        if hs: print(f'  rebounder height: mean {st.mean(hs):.2f} m')
