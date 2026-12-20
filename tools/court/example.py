# Writes numbers.example.json: MADE-UP odds, in the form court.py reads (M119). M118 writes numbers.json, the real ones, in the same form.
#   python example.py
#
# THE FORM
#   madeUp   true for this file only. games: how many games the odds were read from.
#   body     {free, ball}: {top, accel, decel, turn}: m/s, then m/s2 (speeding up, braking, bending the run sideways); ball = with the ball.
#            brake, bend (if there, M135): {free, ball, held}: {edges, v}: how hard he can brake and bend sideways, by his speed, in place of decel and turn.
#            radius: the disc, m. reach: how far from his middle he can take a ball that comes to him, m.
#   way      (if there, M135) layup, dunk: what share of his way to where the ball leaves his hand he has done, at 0, 0.1 ... 1 of that time
#   high     (if there, M138; not in this file) all that height needs: the usual man, the hands, the contest's formula, how high and how long a shot goes, and whole cases of misses, pokes and blocks. Its form is in height.js; without it the court is flat.
#   ball     pace [least, most] of a pass, m/s; bounce (if there): of a bounce pass, which may go slower; range: the longest pass, m; roll: how fast a loose ball slows, m/s2; tip [least, most]: speed of a ball knocked loose, m/s.
#   tables   one entry a table: {name, outcomes, axes: [{name, unit, edges}], p, n}. Flat lists, the last axis fastest; in p the outcomes come last and add up to 1;
#            n has one count a cell. An axis with k+1 edges has k cells; a value outside the edges takes the end cell. axes: [] is a table of one cell.
#            per: seconds the odds are for (the dribble and the loose ball are chances a second); without it, the odds are for one event.
#            outcomeEdges: for an outcome that is a number (a time, a distance, an angle): k+1 edges for k outcomes; the court draws evenly inside the cell drawn.
#   starts   real positions: {team: home or away (who has it), has: home1..5, away1..5, or null for a ball nobody has, shot: s left on the shot clock, ball: [x, z],
#            men: ten of [x, z, vx, vz], home1 to home5 then away1 to away5}. Metres as in the track files: home attacks +x. May be empty: every game opens at the opening.
#
# THE TABLES the court asks for, and their outcomes (the names must be these; any of court.py's FACTS may be an axis of any table that can know it):
#   pass       caught, stolen, loose, out
#   passMid, throwin   (if there) as pass: used in its place; for throw-ins. Other tables are not read.
#   (if there, M135; not in this file) pickup: dribbles on, has to pick it up (a second). jumpTime, layupTime, dunkTime: s from the start of a shot until the ball leaves the hand; layupEnd, dunkEnd: m before the ring he is then;
#            jumpRim, layupRim, dunkRim: rimTime, by kind (with these the odds of a shot are looked up where and when the ball leaves the hand). missFall, outFall: s until a miss that has come down, a loose ball over a line, is on the floor
#   (if there, M150; not in this file) jumpEnds, layupEnds, dunkEnds: shoots, passes, loses it: what becomes of a shot once begun; when, from how high and to whom he passes: "high", turn
#   kind       jump, layup, dunk: which shot it becomes, from the place and the run alone
#   jump, layup, dunk   in, blocked, missed
#   rimTime    s from the release to the ring
#   missTime   s from the ring until somebody can have the ball; missDist: m from the ring it comes down; missAngle: degrees off the line from the ring to the shooter
#   dribble    kept, stolen, loose (a second)
#   take       no, yes: one man takes a loose ball (a second), by how far he is from it
#   waitBasket, waitOut   s from the basket, or from the whistle (out, clock), until the throw-in may leave the thrower's hands
import json, itertools, os, math
T = []
def table(name, outcomes, axes, f, **more):
    mids = [[(a + b) / 2 for a, b in zip(e, e[1:])] for _, _, e in axes]
    p = []
    for c in itertools.product(*mids):
        q = [max(0.0, x) for x in f(*c)]; s = sum(q); q = [round(x / s, 4) for x in q]; q[q.index(max(q))] = round(q[q.index(max(q))] + 1 - sum(q), 4); p += q
    T.append({'name': name, 'outcomes': outcomes, 'axes': [{'name': n, 'unit': u, 'edges': e} for n, u, e in axes], **more, 'p': p, 'n': [0] * (len(p) // len(outcomes))})
def number(name, unit, edges, axes, f):   # an outcome that is a number
    table(name, [f'{a}-{b} {unit}' for a, b in zip(edges, edges[1:])], axes, lambda *c: [f(*c, (a + b) / 2) for a, b in zip(edges, edges[1:])], outcomeEdges=edges)
near = lambda x, s: math.exp(-(x / s) ** 2)
bell = lambda x, m, s: math.exp(-((x - m) / s) ** 2 / 2)

def f_pass(d, lane, cat):
    steal = min(0.8, 0.6 * near(lane, 0.7) + 0.2 * near(cat, 0.8) + 0.004 * d); loose = 0.08 * near(lane, 1.2) + 0.03; out = 0.01 + 0.002 * d
    return [1 - steal - loose - out, steal, loose, out]
table('pass', ['caught', 'stolen', 'loose', 'out'], [('passDist', 'm', [0, 3, 6, 9, 12, 16]), ('laneOpp', 'm', [0, 0.4, 0.8, 1.2, 2, 4]), ('catcherOpp', 'm', [0, 0.75, 1.5, 3, 6])], f_pass)
table('kind', ['jump', 'layup', 'dunk'], [('rimDist', 'm', [0, 1.5, 2.5, 3.5, 5]), ('rimSpeed', 'm/s', [-7, 1.5, 3, 5, 7])],
      lambda d, v: [1, 0, 0] if v < 1.5 or d > 3.5 else [0, 0.6, 0.4] if v > 3 and d < 2.5 else [0.1, 0.9, 0])
def f_jump(d, a, opp, front):
    g = max(0.02, 0.72 - 0.045 * d - (0.25 if front > 0.5 else 0.1) * near(opp, 1.4)); b = (0.18 if front > 0.5 else 0.05) * near(opp, 1.0)
    return [g, b, 1 - g - b]
table('jump', ['in', 'blocked', 'missed'], [('rimDist', 'm', [0, 1.5, 3, 5, 6.75, 8, 10, 15]), ('rimAngle', 'deg', [0, 30, 60, 90]), ('defDist', 'm', [0, 0.8, 1.2, 1.8, 3]), ('defFront', '1 = in front', [0, 0.5, 1])], f_jump)
for name, g0, b0 in (('layup', 0.75, 0.3), ('dunk', 0.95, 0.2)):
    table(name, ['in', 'blocked', 'missed'], [('rimDist', 'm', [0, 1.5, 2.5, 4]), ('defDist', 'm', [0, 0.8, 1.5, 3]), ('defFront', '1 = in front', [0, 0.5, 1])],
          lambda d, opp, fr: (lambda b, g: [g, b, 1 - g - b])(b0 * near(opp, 1) * (1 if fr > 0.5 else 0.4), (g0 - 0.05 * d) * (1 - b0 * near(opp, 1))))
number('rimTime', 's', [0.2, 0.5, 0.8, 1.1, 1.4, 1.8], [('rimDist', 'm', [0, 2, 4, 7, 10, 15])], lambda d, t: bell(t, 0.4 + 0.1 * d, 0.15))
number('missTime', 's', [0.3, 0.6, 0.9, 1.2, 1.6], [('rimDist', 'm', [0, 3, 7, 15])], lambda d, t: bell(t, 0.6 + 0.03 * d, 0.25))
number('missDist', 'm', [0, 1, 2, 3, 4, 6, 8], [('rimDist', 'm', [0, 3, 7, 15])], lambda d, x: bell(x, 1 + 0.2 * d, 1.2))
number('missAngle', 'deg', [0, 30, 60, 90, 120, 150, 180], [], lambda a: 1 + (a > 120))
table('dribble', ['kept', 'stolen', 'loose'], [('oppDist', 'm', [0, 0.7, 1, 1.5, 2.5, 5]), ('speed', 'm/s', [0, 2, 4, 7])],
      lambda d, v: (lambda s: [1 - s - s / 3 - 0.003, s, s / 3 + 0.003])(0.12 * near(d, 1) * (0.7 + 0.1 * v)), per=1)
table('take', ['no', 'yes'], [('ballDist', 'm', [0, 0.5, 1, 1.5, 2, 3])], lambda d: (lambda q: [1 - q, q])([0.999, 0.97, 0.7, 0.2, 0][min(4, int(d * 2) if d < 2 else 4)]), per=1)
number('waitBasket', 's', [0.5, 1, 1.5, 2, 3, 4], [], lambda t: bell(t, 1.6, 0.8))
number('waitOut', 's', [0.5, 1, 1.5, 2, 3, 4], [], lambda t: bell(t, 1.8, 0.8))
out = {'madeUp': True, 'about': 'MADE-UP odds, only to build and test the fast court with (M119). The form is explained at the top of tools/court/example.py. The real odds are numbers.json (M118).', 'games': 0,
       'body': {'radius': 0.3, 'reach': 1.0, 'free': {'top': 6.9, 'accel': 8, 'decel': 9, 'turn': 9}, 'ball': {'top': 6.07, 'accel': 7, 'decel': 8, 'turn': 8}},
       'ball': {'pace': [8, 13], 'range': 16, 'roll': 1.5, 'tip': [1, 5]}, 'tables': T, 'starts': []}
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'numbers.example.json'), 'w', newline='\n').write(
    json.dumps({k: v for k, v in out.items() if k not in ('tables', 'starts')}, indent=1)[:-2] + ',\n "tables": [\n  ' + ',\n  '.join(json.dumps(t) for t in T) + '\n ],\n "starts": []\n}\n')
