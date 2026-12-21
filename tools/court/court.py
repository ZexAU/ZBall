# THE FAST COURT (M119): ten discs and a ball, seen from above. Every game is a row of one big tensor, so a step is the same sums for
# thousands of games at once, on a graphics card or a plain CPU. Nothing of the game's code is in here, and nothing here goes into the game.
#
#   a player may:  run anywhere, at any speed up to his own; with the ball also let it go towards any point at a chosen pace, or shoot.
#   what comes of a pass, a shot, a dribble near a man and a loose ball is drawn from tables read off the real game: numbers.json (M118), or the
#   made-up numbers.example.json until that is there. The form, and the tables' names, are at the top of example.py.
#
#   what the simple court leaves out: dribble moves (he who has the ball may run with it, and stop and go again, until the bounce gets away from him), a body leaning on
#   a body, screens as contact, fouls, tiredness, most ratings (men may differ in height, reach, jump and speed, and in nothing else). A habit found here can be a hole in this court.
#
# THE DOOR (for players and learners, M120). B games, ten men: seats 0 to 4 home, 5 to 9 away. Metres, seconds. Every man sees and acts in HIS OWN VIEW:
# the court is turned so that he attacks +x (his ring is at 12.42, 0); the others are listed nearest first, so no seat number shows.
#
# M135, each can be turned off in the file (class Court, below LEGS) to see what it does: LEGS how hard a man can brake and bend, by his speed; SHOT_TIME a shot takes time: from its start the ball is
# "a shot in the air" to every eye, but still in his hands (begun), he goes on as the game's shooter does, and everything is drawn where and when it leaves them; GETS_AWAY the bounce can get away from a dribbler: he takes
# the ball in both hands, stops, and may only pass or shoot (stuck; in see() his "has the ball" is 2 and not 1); CATCH a throw may go as slowly as the game's bounce passes do (asked for under pace), and a good one is taken by whichever team-mate it comes to; LINES out is where the game whistles it.
# M138, height.py: HEIGHT men jump, the ball flies, and hands decide a throw, a miss, a loose ball, a contest and a block; False: the flat court of before, for the comparison. Still off tables: which shot (kind), how long it takes and where it ends, a poke at a dribble
# and the bounce that gets away, whether a shot nobody blocked goes in, what becomes of a dunk near a hand, the waits before a throw-in. men: (10, 3) or (games, 10, 3), each man's height, standing reach and jump in metres (a fourth: his top speed); without it ten alike.
# M150: CHANGES a shot begun need not be let go: as often as in the games, and from where, he passes out of it (then, and from the height, as a real one did; to the man a real one would pick: pass_out()), or it is poked away as he begins. Nobody is
# asked: the door is as it was. Numbers that hold no height are refused, unless HEIGHT is False (or they are the made-up ones).
#   c = Court(4096, device='cuda', seed=1)                         c.reset() starts every game again
#   eyes = c.see()                                                 a dict of tensors, below; c.flat(eyes) makes one row of numbers a man
#   points, done = c.step(run, what, to, pace, jump)               points (B, 2): home's and away's in this step; done (B): the game ended, a new one has begun
#     run  (B, 10, 2) m/s, the way he wants to run    what (B, 10) 0 go on, 1 let the ball go, 2 shoot (only the man with the ball is asked)
#     to   (B, 10, 2) m, where he throws it           pace (B, 10) m/s
#     jump (B, 10) 0 no, 1 he leaves the floor now (0.4: when 0.4 of this step is left). May be left out: nobody jumps. The man with the ball cannot, and who is in the air can do nothing until he is down, but throw the ball if he has it (M150)
import json, math, os, torch
import height as H
HERE = os.path.dirname(os.path.abspath(__file__))
DT = 0.1                                                          # ten decisions a second
LX, LZ, WX, WZ = 14.0, 7.5, 16.0, 9.5                             # the lines and the walls behind them (src/scene.js)
RING, BOARD, BOARD_HALF = 14 - 1.2 - 0.151 - 0.2255, 14 - 1.2, 0.9   # src/hoop.js
THREE, THREE_SIDE = 6.75, 6.6                                     # src/shooting.js isThreeSpot
SHOT, SHOT_AGAIN, GAME, THROW_S, SPOT_OUT = 24.0, 14.0, 600.0, 5.0, 0.35   # src/rules.js: shot clock, after an attacker's rebound, the night's game, time to throw in, the spot outside the line
EDGE = 0.12                                                       # a man with the ball is out this far inside the line: a foot is on it (src/rules.js isOut)
HELD, PASS, SHOTUP, MISSED, LOOSE, DEAD, THROW = range(7)         # the ball is in exactly one of these; it has an owner in HELD and THROW only
MODES = ['held', 'pass', 'shot in the air', 'off the ring', 'loose', 'dead', 'throw-in']
EVENTS = ['', 'throw-in ready', 'picked up', 'caught', 'pass taken by the other side', 'stolen off the dribble', 'lost on the dribble', 'pass knocked loose', 'nobody there for the pass', 'out of bounds',
          'missed', 'blocked', 'two points', 'three points', 'shot clock', '5 seconds on the throw-in', 'lets it go', 'jump shot', 'layup', 'dunk', 'new game', 'has to pick it up']
EV = {e: i for i, e in enumerate(EVENTS)}
# The opening, home with the ball: where the real game's ten stand at its first throw-in (night of 18 December, seed 1, first row), home 1 to 5, away 1 to 5
OPENING = [(-11.33, .95), (7.42, -5.0), (11.4, 6.61), (12.08, -6.55), (4.82, 0), (-10.71, 1.26), (8.15, -3.79), (-10.9, 6.36), (-10.9, -6.35), (-4.2, 0)]

# THE FACTS a table's axes may be. Of the man with the ball: the first group, always. Of a pass and of a loose ball: the groups after it.
MAN = {'rimDist': 'm from his middle to the ring', 'rimAngle': 'degrees off the long middle line, seen from the ring: 0 straight in front, 90 level with the ring, more is behind it',
       'rimSpeed': 'm/s of his run towards the ring, under 0 when away from it', 'speed': 'm/s', 'oppDist': 'm to the nearest opponent', 'defDist': 'the same as oppDist',
       'defFront': '1 when that opponent is within 60 degrees of the line from him to the ring, else 0', 'shotClock': 's left', 'closing': 'm/s at which he and the nearest opponent come together, under 0 when apart'}
OF_PASS = {'passDist': 'm from him to the point', 'laneOpp': 'm from the line of the pass to the nearest opponent, at the release', 'midOpp': 'the same, only of the opponents really in the way: 0.35 m or more past the passer along the line and 1 m or more short of the point; 8 when there is none',
           'catcherOpp': 'm from the receiver to his nearest opponent, at the release', 'pace': 'm/s', 'passTime': 's in the air'}
OF_LOOSE = {'ballDist': 'm from the man to the ball', 'ballSpeed': 'm/s', 'rivalDist': 'm from the ball to the nearest man of the other side', 'looseTime': 's since it came loose'}
# The tables it must have, with their outcomes; and, at the end, two it uses when they are there (M118): passMid in place of pass, which takes a man at the passer's side for one in the way; throwin for a throw-in.
NEEDS = {'pass': (['caught', 'stolen', 'loose', 'out'], {**MAN, **OF_PASS}), 'kind': (['jump', 'layup', 'dunk'], MAN), 'jump': (['in', 'blocked', 'missed'], MAN), 'layup': (['in', 'blocked', 'missed'], MAN),
         'dunk': (['in', 'blocked', 'missed'], MAN), 'rimTime': (None, MAN), 'missTime': (None, MAN), 'missDist': (None, MAN), 'missAngle': (None, MAN), 'dribble': (['kept', 'stolen', 'loose'], MAN),
         'take': (['no', 'yes'], OF_LOOSE), 'waitBasket': (None, {}), 'waitOut': (None, {})}
EXTRA = {k: NEEDS['pass'] for k in ('passMid', 'throwin')}
SHOTS = ('jump', 'layup', 'dunk')
EXTRA.update({'pickup': (['dribbles on', 'has to pick it up'], MAN), **{k + 'Time': (None, MAN) for k in SHOTS}, 'layupEnd': (None, MAN), 'dunkEnd': (None, MAN), 'jumpRim': (None, MAN), 'layupRim': (None, MAN), 'dunkRim': (None, MAN), 'missFall': (None, {}), 'outFall': (None, {})})   # M135
EXTRA.update({k + 'Ends': (['shoots', 'passes', 'loses it'], MAN) for k in SHOTS})   # M150


class Table:
    def __init__(s, t, device):
        name, (want, facts) = t['name'], {**NEEDS, **EXTRA}[t['name']]
        k, cells = len(t['outcomes']), 1
        if want and t['outcomes'] != want: raise ValueError(f"table {name}: outcomes are {t['outcomes']}, the court needs {want}")
        s.axes = []
        for a in t['axes']:
            e = a['edges']
            if a['name'] not in facts: raise ValueError(f"table {name}: the court does not know the fact '{a['name']}' there; it knows {list(facts)}")
            if len(e) < 2 or any(y <= x for x, y in zip(e, e[1:])): raise ValueError(f"table {name}, axis {a['name']}: edges must rise")
            s.axes.append((a['name'], torch.tensor(e[1:-1], dtype=torch.float32, device=device), len(e) - 1)); cells *= len(e) - 1
        if len(t['p']) != cells * k: raise ValueError(f"table {name}: {cells} cells of {k} outcomes need {cells * k} odds, it has {len(t['p'])}")
        p = torch.tensor(t['p'], dtype=torch.float64).view(cells, k)
        if (p < 0).any() or ((p.sum(1) - 1).abs() > 1e-3).any(): raise ValueError(f'table {name}: odds under 0, or not adding up to 1')
        p = p / p.sum(1, keepdim=True)
        if t.get('per'):   # chances a second (or a time), the first outcome is "nothing happens": made into chances a step
            stay = p[:, :1] ** (DT / t['per']); rest = p[:, 1:]; p = torch.cat([stay, rest * (1 - stay) / rest.sum(1, keepdim=True).clamp(min=1e-12)], 1)
        elif name in ('dribble', 'take', 'pickup'): raise ValueError(f'table {name}: needs "per", the seconds its odds are for')
        c = p.cumsum(1); c[c > 1 - 1e-9] = 1
        s.name, s.k, s.cells, s.p, s.cum = name, k, cells, p.float().to(device), c.float().to(device)
        e = t.get('outcomeEdges')
        if want is None and (not e or len(e) != k + 1): raise ValueError(f'table {name}: needs outcomeEdges, one more than its outcomes')
        s.edges = torch.tensor(e, dtype=torch.float32, device=device) if e else None
        s.tally = None

    def draw(s, facts, u, where=None):   # u: evenly drawn 0 to 1, any shape; facts: tensors of that shape
        cell = torch.zeros_like(u, dtype=torch.long)
        for name, inner, n in s.axes: cell = cell * n + (torch.bucketize(facts[name].contiguous(), inner, right=True) if n > 1 else 0)
        cum = s.cum[cell]
        o = (u.unsqueeze(-1) >= cum).sum(-1).clamp(max=s.k - 1)
        if s.tally is not None:          # tools/court/check.py counts what was really drawn in play
            m = torch.ones_like(u, dtype=torch.bool) if where is None else where.expand_as(u)
            s.tally += torch.bincount((cell * s.k + o)[m], minlength=s.cells * s.k).view(s.cells, s.k)
        if s.edges is None: return o
        lo = torch.where(o > 0, cum.gather(-1, (o - 1).clamp(min=0).unsqueeze(-1)).squeeze(-1), torch.zeros_like(u)); hi = cum.gather(-1, o.unsqueeze(-1)).squeeze(-1)
        f = ((u - lo) / (hi - lo).clamp(min=1e-9)).clamp(0, 1)     # the same draw, how far into its cell
        return s.edges[o] + f * (s.edges[o + 1] - s.edges[o])


def numbers_file(path=None):
    real = os.path.join(HERE, 'numbers.json')
    return path or (real if os.path.exists(real) else os.path.join(HERE, 'numbers.example.json'))


dot = lambda a, b: (a * b).sum(-1)
hot = lambda i, n: i.unsqueeze(-1) == torch.arange(n, device=i.device)   # which of n, as booleans
size = lambda a: (a * a).sum(-1).clamp(min=1e-12).sqrt()


class Court:
    LEGS = SHOT_TIME = GETS_AWAY = CATCH = LINES = True               # M135: what each is stands at the top
    HEIGHT = True                                                     # M138
    CHANGES = True                                                    # M150
    LOOSE_ = LOOSE
    def __init__(s, games, device='cpu', seed=0, numbers=None, game_seconds=GAME, starts=True, men=None):
        s.B, s.dev, s.game_seconds = games, torch.device(device), game_seconds
        s.file = numbers_file(numbers); n = json.load(open(s.file, encoding='utf8')); s.made_up = bool(n.get('madeUp'))
        s.t = {t['name']: Table(t, s.dev) for t in n['tables'] if t['name'] in NEEDS or t['name'] in EXTRA}
        if set(NEEDS) - set(s.t): raise ValueError(f'{s.file}: no table for {sorted(set(NEEDS) - set(s.t))}')
        b = n['body']; s.free, s.withball, s.D, s.reach = b['free'], b['ball'], 2 * b['radius'], b['reach']; s.tol = 0.03
        s.pace, s.range, s.roll, s.tip = n['ball']['pace'], n['ball']['range'], n['ball']['roll'], n['ball']['tip']; s.slow = n['ball']['bounce'][0] if s.CATCH and 'bounce' in n['ball'] else s.pace[0]   # M135: a bounce pass goes slower than the slowest of pace, down to this
        s.top = max(s.free['top'], s.withball['top'])
        if s.pace[0] <= s.top: raise ValueError('the slowest pass must be faster than a man')
        s.gen = torch.Generator(device=s.dev); s.gen.manual_seed(seed)
        s.row = torch.arange(games, device=s.dev)
        T = lambda x, **k: torch.tensor(x, device=s.dev, **k)
        s.team = T([0] * 5 + [1] * 5); s.sgn = T([1.0] * 5 + [-1.0] * 5); s.side = T([1.0, -1.0])
        s.mates = T([[j for j in range(10) if j // 5 == i // 5 and j != i] for i in range(10)]); s.opps = T([[j for j in range(10) if j // 5 != i // 5] for i in range(10)])
        s.eye = torch.eye(10, dtype=torch.bool, device=s.dev); s.walls = T([WX, WZ]); s.lines = T([LX, LZ])
        # M135, each only if the numbers hold it: the made-up ones do not
        legs = s.LEGS and 'brake' in b; by = lambda q: None if not legs or q is None else (T([float(x) for x in q['edges'][1:-1]]), T([float(x) for x in q['v']]))
        s.legs = {k: by(b['brake'][k]) for k in ('free', 'ball', 'held')} | {'bend ' + k: by(b['bend'][k]) for k in ('free', 'ball')} if legs else None
        s.cost = {k: T(s._turns(n['bodies'][k])) for k in ('free', 'ball')} if legs and 'bodies' in n else None
        s.shot_time = s.SHOT_TIME and all(k in s.t for k in ('jumpTime', 'layupTime', 'dunkTime', 'layupEnd', 'dunkEnd', 'jumpRim', 'layupRim', 'dunkRim')); s.gets_away = s.GETS_AWAY and 'pickup' in s.t; s.lines_real = s.LINES and 'missFall' in s.t and 'outFall' in s.t
        if s.shot_time: s.way = T([[i / 10 for i in range(11)], n['way']['layup'], n['way']['dunk']])                                                # how much of his way he has done, by tenths of the time
        s.high = s.HEIGHT and 'high' in n and s.shot_time and s.lines_real
        lacks = ['"high"'] * ('high' not in n) + [k for k in ('jumpTime', 'layupTime', 'dunkTime', 'layupEnd', 'dunkEnd', 'jumpRim', 'layupRim', 'dunkRim', 'missFall', 'outFall') if k not in s.t]
        if s.HEIGHT and lacks and not s.made_up:   # M150: it used to play flat without a word
            raise ValueError(f'{s.file} holds no height (it lacks {", ".join(lacks)}): men would not jump and the ball would not fly. measure.js --out leaves it out: use  node tools/court/measure.js <games> --into <a copy of numbers.json>.  For the flat court on purpose: Court.HEIGHT = False')
        s.changes = s.CHANGES and s.high and 'turn' in n['high'] and all(k + 'Ends' in s.t for k in SHOTS)
        if s.high: H.setup(s, n['high'], men)
        elif men is not None: raise ValueError('men who differ need HEIGHT, and numbers that hold it')
        s._starts(n.get('starts') or [] if starts else [])
        s.reset()

    FREE_TURN = 45 * DT / 0.6   # degrees a step: up to 45 in 0.6 s the game's best tenth keep all their speed, at any speed
    def _turns(s, rows):   # M135: what a degree beyond that costs, by his speed (m/s: under 2, 2 to 3 ... 6 or more), as a share of it: fitted to the game's best tenth of turns, each done evenly over the 0.6 s it was read over (numbers.json, bodies)
        s.turn_speeds = torch.tensor([2.0, 3, 4, 5, 6], device=s.dev); out = [0.0]
        for r in (q for k, q in rows.items() if k.startswith('the lowest share')):
            for lab in ('2 to 3', '3 to 4', '4 to 5', '5 to 6', '6 or more'):
                P = [((sum(map(float, x['degrees'].split('-'))) / 2 - 45) , -math.log(max(x['the best tenth'], 0.05))) for x in r if x['from'] == lab and float(x['degrees'].split('-')[0]) >= 45]; out.append(sum(a * b for a, b in P) / sum(a * a for a, b in P))
        return out

    # ---- starting ----
    def _starts(s, rows):
        seat = {f'{t}{i + 1}': k * 5 + i for k, t in enumerate(('home', 'away')) for i in range(5)}
        if not rows: rows = [{'team': 'home', 'has': 'home1', 'shot': SHOT, 'ball': OPENING[0], 'men': [[x, z, 0, 0] for x, z in OPENING]}]
        T = lambda x, **k: torch.tensor(x, device=s.dev, **k)
        men = T([r['men'] for r in rows], dtype=torch.float32); p, v = men[..., :2], men[..., 2:]
        p = torch.maximum(torch.minimum(p, s.walls), -s.walls); v = v * (s.free['top'] / size(v)).clamp(max=1).unsqueeze(-1)
        for _ in range(300):   # real bodies stand closer than two discs at times (they lean, they jump): moved apart once, here
            d = p.unsqueeze(2) - p.unsqueeze(1); r = size(d); push = (s.D - r).clamp(min=0).masked_fill(s.eye, 0)
            p = p + (d / r.unsqueeze(-1) * push.unsqueeze(-1) * 0.5).sum(2); p = torch.maximum(torch.minimum(p, s.walls), -s.walls)
        team = T([0 if r['team'] == 'home' else 1 for r in rows]); has = T([seat[r['has']] if r['has'] else -1 for r in rows])
        s.st = dict(p=p, v=v, poss=team, owner=has, shot=T([float(r['shot']) for r in rows]), ball=T([list(r['ball']) for r in rows], dtype=torch.float32))

    def reset(s):
        B, d = s.B, s.dev; z = lambda *sh, t=torch.float32: torch.zeros(B, *sh, device=d, dtype=t); L = torch.long
        s.p, s.v, s.ball, s.bv = z(10, 2), z(10, 2), z(2), z(2)          # men, their speed, the ball, its speed
        s.mode, s.owner, s.last, s.poss = z(t=L), z(t=L) - 1, z(t=L), z(t=L)   # what the ball is; who has it; the side that touched it last; the side whose possession it is
        s.man, s.plan, s.aim = z(t=L), z(t=L), z(2)                      # the thrower, receiver or thief meant; what the tables drew for a pass; where the ball is going
        s.timer, s.timer2, s.age, s.came = z(), z(), z(), z(2)           # s until the ball's next event; how long after the ring; s in this state; where the ball set out from
        s.worth, s.good, s.off = z(t=L), z(t=torch.bool), z(2)           # the shot in the air: its points, whether it goes in, where a miss comes down
        s.begun, s.stuck, s.behind = z(t=torch.bool), z(t=torch.bool), z(t=torch.bool)   # a shot that is still in his hands (man); a dribble that got away: he may only pass or shoot; that shot began from behind the board
        s.kind, s.long, s.by, s.air = z(t=L), z(), z(t=L), z() - 1       # which shot; how long until it leaves his hands; who let the ball go last; s until a loose ball is on the floor (-1: not known, it rolls or bounces)
        s.shot, s.clock = z(), z()                                       # the shot clock and the game clock
        s.runs, s.after, s.rim = z(t=torch.bool), z(t=torch.bool), z(t=torch.bool)   # the clocks run; this throw-in follows a basket; the ball has hit the ring since anyone had it
        s.score, s.baskets = z(2, t=L), z(2, 2, t=L)                     # points; baskets by side, worth two and three
        s.possN, s.gameN, s.event, s.fromthrow = z(t=L), z(t=L), z(t=L), z(t=torch.bool)
        s.count = {k: torch.zeros((), device=d, dtype=torch.long) for k in ('late', 'squeezed')}   # throw-ins begun away from their spot; steps a crowd was held back as a whole
        s.steps = 0
        if s.high: H.reset(s)
        s._new(torch.ones(B, dtype=torch.bool, device=d)); s.gameN.zero_()

    def rand(s, *sh): return torch.rand(s.B, *sh, device=s.dev, generator=s.gen)
    def at(s, t, i): return t[s.row, i.clamp(min=0)]

    def _set(s, m, **kw):   # in the games of the mask m
        for k, x in kw.items():
            t = getattr(s, k); x = x if torch.is_tensor(x) else torch.full((), x, dtype=t.dtype, device=s.dev)
            setattr(s, k, torch.where(m.view(-1, *[1] * (t.dim() - 1)), x.to(t.dtype), t))

    def _say(s, m, e): s._set(m, event=EV[e])

    def _new(s, m):   # a new game in these rows: from a real position, or the opening; turned round half the time, so neither side has it better
        i = (s.rand() * len(s.st['poss'])).long().clamp(max=len(s.st['poss']) - 1); flip = s.rand() < 0.5; g = {k: x[i] for k, x in s.st.items()}
        sw = lambda x: torch.where(flip.view(-1, 1, 1), -torch.cat([x[:, 5:], x[:, :5]], 1), x)
        team = torch.where(flip, 1 - g['poss'], g['poss']); has = torch.where(flip & (g['owner'] >= 0), (g['owner'] + 5) % 10, g['owner']); p = sw(g['p'])
        ball = torch.where(flip.view(-1, 1), -g['ball'], g['ball']); own = has >= 0; hp = s.at(p, has); outside = own & (hp.abs() > s.lines).any(-1)
        s._set(m, p=p, v=sw(g['v']), ball=torch.where(own.unsqueeze(-1), hp, ball), bv=0, mode=torch.where(outside, THROW, torch.where(own, HELD, LOOSE)), owner=has, last=team, poss=team, man=has.clamp(min=0),
               timer=THROW_S, age=0, shot=g['shot'], clock=s.game_seconds, runs=~outside, after=False, rim=False, score=0, baskets=0, possN=s.possN + 1, gameN=s.gameN + 1, event=EV['new game'], fromthrow=False, begun=False, stuck=False, air=-1.0)
        if s.high: s._set(m, since=H.NOT, lock=0.0, y=torch.where(own, 1.0, H.R), vy=0.0, iron=0.0)

    # ---- the facts ----
    def facts(s, h):   # of the man h
        p, v, team = s.at(s.p, h), s.at(s.v, h), s.team[h.clamp(min=0)]; sg = s.side[team]
        x, z = p[:, 0] * sg - RING, p[:, 1] * sg; d = (x * x + z * z).clamp(min=1e-8).sqrt()
        vx, vz = v[:, 0] * sg, v[:, 1] * sg; opp = s.opps[h.clamp(min=0)]; q = s.p.gather(1, opp.unsqueeze(-1).expand(-1, -1, 2)) - p.unsqueeze(1); r = size(q); near, k = r.min(1)
        q = q[s.row, k]; front = -(q[:, 0] * sg * x + q[:, 1] * sg * z) / (near * d) > 0.5
        return dict(rimDist=d, rimAngle=torch.atan2(z.abs(), -x) * (180 / math.pi), rimSpeed=-(vx * x + vz * z) / d, speed=size(v), oppDist=near, defDist=near, defFront=front.float(), shotClock=s.shot, closing=dot(v - s.at(s.v, opp[s.row, k]), q) / near,
                    _opp=opp[s.row, k], _x=x, _z=z, _team=team, _p=p)

    # ---- one tenth of a second ----
    @torch.no_grad()
    def step(s, run, what, to, pace, jump=None):
        s.steps += 1; s.event = torch.zeros_like(s.event); points = torch.zeros_like(s.score); before = s.score
        sg = s.sgn.view(1, 10, 1); run = run * sg
        held0 = s.mode == HELD; f = s.facts(s.owner); w = s.at(what, s.owner); hs = s.side[f['_team']].unsqueeze(-1)
        if s.high:
            up = H.aloft(s, 0.0); w = torch.where(s.at(up, s.owner) & (w != 1), 0, w);   # up in the air he can still throw it (M150: 1 in 100 real passes), and nothing else
            still = hot(s.man.clamp(min=0), 10) & ((s.mode == DEAD) | (s.mode == THROW) | s.begun).unsqueeze(1) | hot(s.owner.clamp(min=0), 10) & held0.unsqueeze(1)
            if jump is not None: H.jump(s, jump, still, DT)
            s.was = s.p
        if s.high: H.pair(s, held0, s.owner, f['_opp'])
        s._pass((held0 | (s.mode == THROW)) & (w == 1), f, s.at(to, s.owner) * hs, s.at(pace, s.owner))
        s._shoot(held0 & (w == 2), f)
        s._bodies(run)
        s.age = s.age + DT
        s._ball(f, held0 & (s.mode == HELD))
        s._clocks()
        if s.high: H.after(s, DT); s.since = torch.where((s.since > H.NOT / 2) & (s.since <= 0) & ~s.begun.unsqueeze(1), H.NOT, s.since)   # a shot that never came: he stays down
        points = s.score - before
        done = (s.clock <= 0) & ((s.mode != SHOTUP) | s.begun)
        s.final = torch.where(done.unsqueeze(-1), s.score, torch.zeros_like(s.score))
        told = s.event; s._new(done); s.event = torch.where((told == EV['two points']) | (told == EV['three points']), told, s.event)   # a basket on the horn is still told
        return points, done

    def _pass(s, m, f, to, pace):
        team, p = f['_team'], f['_p']; pace = pace.clamp(s.slow, s.pace[1]); way = to - p; d = size(way); way = way / d.unsqueeze(-1); d = d.clamp(max=s.range)
        to = torch.maximum(torch.minimum(p + way * d.unsqueeze(-1), s.walls), -s.walls); way = to - p; d = size(way); way = way / d.unsqueeze(-1); t = d / pace
        i = s.owner.clamp(min=0); mi = s.mates[i]; P = lambda ix, a: a.gather(1, ix.unsqueeze(-1).expand(-1, -1, 2))
        mp, mv = P(mi, s.p), P(mi, s.v); far = size(mp - to.unsqueeze(1)); ahead = size(mp + mv * t.view(-1, 1, 1) - to.unsqueeze(1))
        k = torch.minimum(far, ahead).min(1).indices; r = mi[s.row, k]; there = far[s.row, k] <= s.reach + s.free['top'] * t   # the receiver: the team-mate who is, or will be, nearest the point, if he can be there at all
        op = P(s.opps[i], s.p); raw = dot(op - p.unsqueeze(1), way.unsqueeze(1)); along = torch.minimum(raw.clamp(min=0), d.unsqueeze(1)); foot = p.unsqueeze(1) + way.unsqueeze(1) * along.unsqueeze(-1)
        off = size(op - foot); lane, j = off.min(1); mid = (raw >= 0.35) & (raw <= d.unsqueeze(1) - 1); clear, jm = torch.where(mid, off, torch.full_like(off, 8.0)).min(1); j = torch.where(clear < 8, jm, j)   # who would take it: the nearest of those in the way, or of all
        thief = s.opps[i][s.row, j]; foot = foot[s.row, j]
        rp = torch.where(there.unsqueeze(-1), mp[s.row, k], to); cat = size(op - rp.unsqueeze(1)).min(1).values
        if s.high:   # who has it is for the hands to say (height.py): it is only let go, towards the point
            s._set(m, fromthrow=s.mode == THROW, by=s.owner, stuck=False, air=-1.0); s._say(m, 'lets it go'); s._set(m, mode=PASS, owner=-1, last=team, man=torch.where(there, r, torch.full_like(r, -1)), aim=to, came=p, ball=p, bv=way * pace.unsqueeze(-1), age=0); H.throw(s, m, way, d, pace, up=s.at(H.feet(s), s.by)); return
        F = {**f, 'passDist': d, 'laneOpp': lane, 'midOpp': clear.clamp(max=8), 'catcherOpp': cat, 'pace': pace, 'passTime': t}; u, thrown = s.rand(), s.mode == THROW
        o = s.t.get('passMid', s.t['pass']).draw(F, u, m & ~thrown if 'throwin' in s.t else m)   # 0 caught, 1 stolen, 2 loose, 3 out
        if 'throwin' in s.t: o = torch.where(thrown, s.t['throwin'].draw(F, u, m & thrown), o)
        aim = torch.where((o == 2).unsqueeze(-1), foot, torch.where((o == 3).unsqueeze(-1), p + way * 60, to))
        s._set(m, fromthrow=s.mode == THROW, by=s.owner, stuck=False, air=-1.0); s._say(m, 'lets it go')
        s._set(m, mode=PASS, owner=-1, last=team, plan=o, man=torch.where(o == 1, thief, torch.where((o == 0) & there, r, torch.full_like(r, -1))), aim=aim, came=p, ball=p, bv=way * pace.unsqueeze(-1), age=0)

    def _shoot(s, m, f):   # he begins a shot: which one, and (M135) when the ball will leave his hands and where he will be then
        u = s.rand(8); T = s.t; kind = T['kind'].draw(f, u[:, 0], m); x, z = f['_x'], f['_z']; s._say(m, 'jump shot'); s._say(m & (kind == 1), 'layup'); s._say(m & (kind == 2), 'dunk'); sd = s.side[f['_team']]
        cut = z * (BOARD - RING) / x.clamp(min=1e-6); s._set(m, kind=kind, behind=(x > BOARD - RING) & (cut.abs() < BOARD_HALF))      # over the board from behind it (M111's, not read off yet): never in here
        if not s.shot_time: return s._release(m, f, u[:, 1:], torch.zeros_like(s.timer))
        w = s.rand(2); t = torch.zeros_like(s.timer)
        for i, name in enumerate(SHOTS): t = torch.where(kind == i, T[name + 'Time'].draw(f, w[:, 0], m & (kind == i)), t)
        end = torch.where(kind == 2, T['dunkEnd'].draw(f, w[:, 1], m & (kind == 2)), T['layupEnd'].draw(f, w[:, 1], m & (kind == 1))); d = f['rimDist'].unsqueeze(-1)   # so far before the ring, on his line to it
        ring = torch.stack([RING * sd, torch.zeros_like(sd)], -1); spot = ring + (f['_p'] - ring) / d * end.unsqueeze(-1)
        if s.changes:   # what will become of it: let go, passed out of, or poked away at once
            o, e, j = torch.zeros_like(kind), s.rand(), s.rand()
            for i, name in enumerate(SHOTS): o = torch.where(kind == i, T[name + 'Ends'].draw(f, e, m & (kind == i)), o)
            q = H.turns(s, kind, j); turns = m & (o == 1); lost = m & (o == 2); s._set(m, turn=torch.where(turns, q[:, 0], torch.full_like(t, 99.0)), turn_y=q[:, 1]); t = torch.where(turns, torch.maximum(t, q[:, 0] + DT), t)
        s._set(m, mode=SHOTUP, begun=True, stuck=False, man=s.owner, by=s.owner, owner=-1, last=f['_team'], age=0, came=f['_p'], aim=spot, timer=t, timer2=0.0, long=t, good=False, worth=torch.where((f['rimDist'] >= THREE) | (z.abs() >= THREE_SIDE), 3, 2))
        if s.high: s.owner = torch.where(m, s.man, s.owner); H.shot_begins(s, m, kind, s.long); s.owner = torch.where(m, -1, s.owner)
        if s.changes and lost.any(): s._say(lost, 'lost on the dribble'); s._loosen(lost, 1 - f['_team'], s.rand()); s._set(lost, begun=False); H.poked(s, lost, s.man, f['_opp'], s.rand())

    def _out_of(s, m):   # M150: in the games m he throws it out of the shot he is in
        if not m.any(): return
        to, man, pace = H.pass_out(s); p = s.at(s.p, s.man); way = to - p; d = size(way); way = way / d.unsqueeze(-1); s._say(m, 'lets it go')
        s._set(m, mode=PASS, owner=-1, begun=False, fromthrow=False, last=s.team[s.man.clamp(min=0)], by=s.man, aim=to, came=p, ball=p, bv=way * pace, timer=0.0, age=0, worth=0); H.throw(s, m, way, d, torch.full_like(d, pace), s.turn_y); s._set(m, man=man)

    def _release(s, m, f, u, late):   # the ball leaves his hands: what becomes of it, from where everybody is now. late: s since it left (the step it left in is not over yet), 0 or less
        T, kind = s.t, s.kind; n = torch.zeros_like(kind); x, z = f['_x'], f['_z']
        if s.high:
            H.pair(s, m, s.man, f['_opp']); fly, sd = H.arc(s, kind, f['rimDist']), s.side[f['_team']]; ring = torch.stack([RING * sd, torch.zeros_like(sd)], -1)
            s._set(m, owner=-1, last=f['_team'], age=0, came=torch.where((kind > 0).unsqueeze(-1), s.came, f['_p']), ball=f['_p'], begun=False, stuck=False, air=-1.0); bl, good = H.let_go(s, m, f, u[:, [0, 2]], fly, late, DT); s._say(bl, 'blocked'); go = m & ~bl
            s._set(go, mode=SHOTUP, aim=ring, good=good, worth=torch.where((f['rimDist'] >= THREE) | (z.abs() >= THREE_SIDE), 3, 2), timer=fly + late, bv=(ring - f['_p']) / fly.clamp(min=DT).unsqueeze(-1)); return
        for i, name in enumerate(SHOTS): n = torch.where(kind == i, T[name].draw(f, u[:, 0], m & (kind == i)), n)   # 0 in, 1 blocked, 2 missed
        n = torch.where((n == 0) & s.behind, 2, n)
        x3 = ((f['rimDist'] >= THREE) | (z.abs() >= THREE_SIDE)); ang = T['missAngle'].draw(f, u[:, 3], m & (n == 2)) * (math.pi / 180) * torch.where(u[:, 4] < 0.5, 1.0, -1.0)
        out = T['missDist'].draw(f, u[:, 2], m & (n == 2)); a = torch.atan2(z, x) + ang; sd = s.side[f['_team']]
        off = torch.stack([(RING + out * a.cos()) * sd, out * a.sin() * sd], -1); off = torch.maximum(torch.minimum(off, s.walls), -s.walls)
        ring = torch.stack([RING * sd, torch.zeros_like(sd)], -1); blocked = m & (n == 1); m2 = m & (n != 1); fly = torch.zeros_like(s.timer)
        for i, name in enumerate(SHOTS): fly = torch.where(kind == i, T[name + 'Rim' if s.shot_time else 'rimTime'].draw(f, u[:, 1], m2 & (kind == i)), fly)
        s._say(blocked, 'blocked'); s._set(m, owner=-1, last=f['_team'], by=torch.where(s.begun, s.by, s.owner), age=0, came=f['_p'], ball=f['_p'], begun=False, stuck=False, air=-1.0)
        s._set(m2, mode=SHOTUP, aim=ring, good=n == 0, worth=torch.where(x3, 3, 2), off=off, timer=fly + late, timer2=T['missTime'].draw(f, u[:, 5], m2 & (n == 2)), bv=(ring - f['_p']) / fly.clamp(min=DT).unsqueeze(-1))
        s._loosen(blocked, s.team[f['_opp']], u[:, 6])

    def _loosen(s, m, last, u):   # knocked loose, any way, at any of the speeds it may have
        a = u * 2 * math.pi; sp = s.tip[0] + (s.tip[1] - s.tip[0]) * s.rand()
        s._set(m, mode=LOOSE, owner=-1, last=last, bv=torch.stack([a.cos(), a.sin()], -1) * sp.unsqueeze(-1), age=0, runs=True, stuck=False, air=-1.0)

    def _bodies(s, run):
        dead, thrown = s.mode == DEAD, s.mode == THROW; f, b = s.free, s.withball; s._set(dead, man=s._nearest(s.aim, s.poss))   # whoever of the side is nearest the spot now takes it
        isman = hot(s.man.clamp(min=0), 10); thr = isman & (dead | thrown).unsqueeze(1); has = hot(s.owner.clamp(min=0), 10) & (s.mode == HELD).unsqueeze(1)
        go = s.aim.unsqueeze(1) - s.p; gd = size(go); go = go / gd.unsqueeze(-1) * torch.minimum((2 * f['decel'] * 0.7 * gd).sqrt(), gd / DT).unsqueeze(-1)   # the thrower walks to his spot by himself, then stands
        run = torch.where(thr.unsqueeze(-1), torch.where(dead.view(-1, 1, 1), go, torch.zeros_like(go)), run)
        run = s._orders(run, isman, has); pick = lambda k: torch.where(has, b[k], f[k]); top, push = pick('top') * s.fast if s.high else pick('top'), pick('accel'); run = run * (top / size(run)).clamp(max=1).unsqueeze(-1)
        v, sp = s.v, (s.v * s.v).sum(-1).sqrt(); brake, bend = s._legs(sp, has) if s.legs else (pick('decel'), pick('turn')); e = torch.where((sp > 0.05).unsqueeze(-1), v, run); e = e / size(e).unsqueeze(-1)
        if s.high: down = H.legs(s, DT); brake, bend, push = brake * down, bend * down, push * down   # legs need a floor: in the air he goes on as he was going
        dv = run - v; al = dot(dv, e); at = dv - al.unsqueeze(-1) * e; al = torch.maximum(torch.minimum(al, push * DT), -brake * DT)   # along his run: speed up, brake
        at = at * (bend * DT / size(at)).clamp(max=1).unsqueeze(-1)
        if s.legs: k = ((al / torch.where(al < 0, brake, push) / DT).square() + (size(at) / bend / DT).square()).sqrt().clamp(min=1); al, at = al / k, at / k.unsqueeze(-1)   # one pair of legs does both: who bends hard has less left to brake with
        v = v + al.unsqueeze(-1) * e + at                                        # across it: bend the run
        if s.cost:   # a sharp turn costs speed
            now = size(v); bent = torch.acos((dot(v, e) / now).clamp(-1, 1)) * (180 / math.pi); i = torch.bucketize(sp.contiguous(), s.turn_speeds, right=True); c = torch.where(has, s.cost['ball'][i], s.cost['free'][i]); more = (bent - s.FREE_TURN).clamp(min=0); keep = sp * (-c * more).exp() + push * DT * (1 - more / s.FREE_TURN).clamp(min=0)   # and who bends hard does not speed up in the same step
            v = v * torch.where((sp > 0.05) & (c > 0), keep / now, 1.0).clamp(max=1).unsqueeze(-1)
        cap = torch.maximum(top, sp - brake * DT).clamp(max=s.top); v = v * (cap / size(v)).clamp(max=1).unsqueeze(-1)
        # bodies cannot overlap: every pair keeps two radii apart along the line between them; who runs into a man is stopped, who stands stays
        d = v * DT; far = cap * DT
        keep = ((dead | thrown).unsqueeze(1) & ~thr).unsqueeze(-1); lim = torch.maximum(torch.where(keep, s.lines - SPOT_OUT, s.walls), s.p.abs())              # nobody but the thrower comes near a line while the ball is dead
        inside = lambda d: torch.maximum(torch.minimum(s.p + d * (far / size(d)).clamp(max=1).unsqueeze(-1), lim), -lim) - s.p
        q = s.p.unsqueeze(2) - s.p.unsqueeze(1); r = size(q); n = q / r.unsqueeze(-1); gap = (r - s.D).masked_fill(s.eye, 1e6)
        for _ in range(s.tries):
            go_ = -dot(n, d.unsqueeze(2)); come = go_.clamp(min=0); other = dot(n, d.unsqueeze(1)).clamp(min=0); over = (go_ + dot(n, d.unsqueeze(1)) - gap).clamp(min=0)   # each gives up his own part of the way in, and no more: a man can be stopped, never pushed
            share = torch.where(thr.unsqueeze(2), 0.0, torch.where(thr.unsqueeze(1), 1.0, come / (come + other).clamp(min=1e-6)))                  # but everybody makes way for the man who throws in, or a crowd could keep him from his spot
            d = inside(d + ((over * share).unsqueeze(-1) * n).sum(2))
        d = inside(d)
        room = r - torch.minimum(r, torch.full_like(r, s.D - s.tol))                                    # what is still too close in a crowd: the men in it step shorter, and if that is not enough the whole game does
        def fits(d): near = dot(n, d.unsqueeze(2) - d.unsqueeze(1)); return torch.where((near < -1e-7) & ~s.eye, room / (-near).clamp(min=1e-7), 1.0).clamp(max=1)
        for _ in range(4): d = d * fits(d).min(2).values.unsqueeze(-1)
        cut = fits(d).flatten(1).min(1).values
        s.count['squeezed'] += (cut < 1).sum(); d = d * cut.view(-1, 1, 1)
        s.p = s.p + d; s.v = d / DT
    def _orders(s, run, isman, has):   # M135: who may not run as he likes. A dribble that got away: he stops. A shot that is in his hands: up for a jump shot he goes on as he was going; into a layup or a dunk he goes his way to where it ends
        if s.gets_away: run = torch.where((has & s.stuck.unsqueeze(1)).unsqueeze(-1), 0.0, run)
        if not s.shot_time: return run
        me = isman & s.begun.unsqueeze(1); u = (1 - (s.timer - DT) / s.long.clamp(min=DT)).clamp(0, 1) * 10; i = u.long().clamp(max=9); w = s.way[s.kind]; share = w[s.row, i] + (w[s.row, i + 1] - w[s.row, i]) * (u - i)
        go = (s.came + (s.aim - s.came) * share.unsqueeze(-1)).unsqueeze(1) - s.p; go = go / torch.minimum(s.timer, torch.full_like(s.timer, DT)).clamp(min=DT / 4).view(-1, 1, 1)
        return torch.where(me.unsqueeze(-1), torch.where((s.kind == 0).view(-1, 1, 1), s.v, go), run)
    def _legs(s, sp, has):   # how hard a man can brake and bend at this speed, m/s each s
        at = lambda q: q[1][torch.bucketize(sp.contiguous(), q[0], right=True)]; L = s.legs
        return torch.where(has, torch.where(s.stuck.unsqueeze(1), at(L['held']), at(L['ball'])), at(L['free'])), torch.where(has, at(L['bend ball']), at(L['bend free']))
    tries = 8                                                         # rounds of making room; what is left is cut off above

    def _ball(s, f, had):
        u = s.rand(6); mode = s.mode; s.by_ = s.owner; is_ = lambda k: mode == k
        # in a man's hands: it goes where he goes; a dribble near an opponent can be lost
        hp = s.at(s.p, s.owner); held = is_(HELD) | is_(THROW); s._set(held, ball=hp, bv=s.at(s.v, s.owner))
        over = is_(HELD) & (hp.abs() > s.lines - (EDGE if s.lines_real else 0)).any(-1)
        drib = had & ~over & ~s.stuck & (~s.at(H.aloft(s, 0.0), s.owner) if s.high else True); o = s.t['dribble'].draw(f, u[:, 0], drib); lost = drib & (o > 0)                                   # a ball held in both hands is not poked away: never in the games it was read from
        if s.gets_away: pick = drib & (s.t['pickup'].draw(f, s.rand(), drib) == 1) & ~lost; s._say(pick, 'has to pick it up'); s._set(pick, stuck=True)
        # a pass on its way
        ps = is_(PASS)
        if not s.high:
            go = torch.where((s.plan == 1).unsqueeze(-1), s.at(s.p, s.man), s.aim); way = go - s.ball; left = size(way); way = way / left.unsqueeze(-1); dist = torch.where(s.plan == 1, size(s.bv).clamp(min=s.pace[0]), size(s.bv)) * DT; st = torch.minimum(dist, left); new = s.ball + way * st.unsqueeze(-1)
            mp = s.at(s.p, s.man) - s.ball; k = torch.minimum(dot(mp, way).clamp(min=0), st); near = size(mp - way * k.unsqueeze(-1)) <= s.reach; there = left <= dist + 1e-4
            got = ps & near & (s.man >= 0) & (s.plan <= 1)
            if s.CATCH:   # a good throw is taken by any team-mate it comes to in the second half of its way, the nearest first: the man it was thought for may be another, or run through its way and be gone when it comes down
                q = s.p - (new - way * st.unsqueeze(-1)).unsqueeze(1); kk = torch.minimum(dot(q, way.unsqueeze(1)).clamp(min=0), st.unsqueeze(1)); md = size(q - way.unsqueeze(1) * kk.unsqueeze(-1)).masked_fill((s.team.unsqueeze(0) != s.last.unsqueeze(1)) | hot(s.by, 10), 1e6).min(1)
                got2 = ps & ~got & (s.plan == 0) & (md.values <= s.reach) & (size(new - s.came) >= 0.5 * size(s.aim - s.came)); s._set(got2, man=md.indices); got = got | got2
            outp = ps & ~got & (((new.abs() > s.lines) & (new * way > 0)).any(-1)) & (s.plan == 3); land = ps & ~got & there & (s.plan != 3)
            s._set(ps, ball=new)
            tip = land & (s.plan == 2); s._set(land & ~tip, mode=LOOSE, age=0, runs=True, bv=way * (dist / DT * 0.5).unsqueeze(-1)); s._say(land & ~tip, 'nobody there for the pass')
            s._say(tip, 'pass knocked loose'); s._loosen(tip, 1 - s.last, u[:, 1])
        # a shot on its way, and a miss coming down
        hand = is_(SHOTUP) & s.begun; up = (is_(SHOTUP) | is_(MISSED) & (not s.high)) & ~hand; s._set(up, timer=s.timer - DT, ball=s.ball + s.bv * torch.minimum(s.timer, torch.full_like(s.timer, DT)).clamp(min=0).unsqueeze(-1))
        if s.shot_time:
            s._set(hand, timer=s.timer - DT, ball=s.at(s.p, s.man), bv=s.at(s.v, s.man))
            if s.changes: s._set(hand, turn=s.turn - DT); out = hand & (s.turn <= 1e-4); s._out_of(out); hand = hand & ~out; up = up & ~out
            off_ = hand & (s.timer <= 1e-4); s._release(off_, s.facts(s.man), s.rand(7), s.timer); up = up | (off_ & (s.mode == SHOTUP))
        end = up & (s.timer <= 1e-4); goal = end & is_(SHOTUP) & s.good; miss = end & is_(SHOTUP) & ~s.good; down = end & is_(MISSED)
        rest = s.timer; s._set(miss, mode=MISSED, ball=s.aim, came=s.aim, timer=s.timer2, rim=True, age=0, bv=(s.off - s.aim) / s.timer2.clamp(min=DT).unsqueeze(-1)); s._say(miss, 'missed')
        s._set(down, mode=LOOSE, ball=s.off, bv=s.bv * 0.3, age=0, air=s.t['missFall'].draw({}, s.rand(), down) if s.lines_real else -1.0)
        if s.high:
            H.off_ring(s, miss, rest); new_ = s.mode != mode; keep = torch.where(new_, s.mode, -1); s.mode = torch.where(new_, HELD, s.mode); who, out_, flo, kno = H.flight(s, (PASS, MISSED, LOOSE), DT); s.mode = torch.where(keep >= 0, keep, s.mode)   # a ball that came loose, or met the ring, in this very step flies from the next one on
            s._say(flo, 'nobody there for the pass'); s._say(kno, 'pass knocked loose'); s._set(flo, runs=True); air_ = ps & (s.mode == PASS); got = (who >= 0) & air_; took = (who >= 0) & ~air_; outp, outl = out_ & ps, out_ & ~ps; stole = got & (s.team[who.clamp(min=0)] != s.last)
        else:
            # loose: it rolls on; whoever has a hand on it first has it
            lo = is_(LOOSE); bs = size(s.bv); s._set(lo, ball=torch.maximum(torch.minimum(s.ball + s.bv * DT, s.walls), -s.walls), bv=s.bv * ((bs - s.roll * DT) / bs).clamp(min=0).unsqueeze(-1))
            lo = s.mode == LOOSE; outl = lo & (s.ball.abs() > s.lines).any(-1)
            if s.lines_real:   # out when it is on the floor over there, or at the wall; until then anybody may save it
                fly = torch.where(s.air > 0, (s.air - DT).clamp(min=0), s.air); fly = torch.where(outl & (fly < 0), s.t['outFall'].draw({}, s.rand(), outl & (fly < 0)), torch.where(~outl & (fly == 0), -1.0, fly)); s._set(lo & is_(LOOSE), air=fly)
                outl = outl & ((s.air <= 1e-4) | (s.ball.abs() > s.walls - EDGE).any(-1))
            lo = lo & ~outl & is_(LOOSE)
            bd = size(s.p - s.ball.unsqueeze(1)); riv = torch.stack([bd[:, 5:].min(1).values, bd[:, :5].min(1).values], 1)[:, s.team]; ex = lambda a: a.unsqueeze(1).expand(-1, 10)
            tk = s.t['take'].draw({'ballDist': bd, 'ballSpeed': ex(size(s.bv)), 'rivalDist': riv, 'looseTime': ex(s.age)}, s.rand(10), lo.unsqueeze(1)) == 1
            best = torch.where(tk, bd, torch.full_like(bd, 1e6)).min(1); took = lo & (best.values < 1e5)
        # who has it now
        fum = lost & (o == 2); s._say(fum, 'lost on the dribble'); s._loosen(fum, torch.where(f['oppDist'] < 1.5, 1 - f['_team'], f['_team']), u[:, 2])
        if s.high: H.poked(s, fum, s.by_, f['_opp'], s.rand())
        rip = lost & (o == 1); now = got | took | rip; who = torch.where(got | took, who, f['_opp']) if s.high else torch.where(got, s.man, torch.where(took, best.indices, f['_opp']))
        s._say(got, 'caught'); s._say(stole if s.high else got & (s.plan == 1), 'pass taken by the other side'); s._say(took, 'picked up'); s._say(rip, 'stolen off the dribble')
        team = s.team[who.clamp(min=0)]; change = team != s.poss
        s._set(now, mode=HELD, owner=who, last=team, ball=s.at(s.p, who), bv=s.at(s.v, who), age=0, runs=True, after=False, shot=torch.where(change, SHOT, torch.where(s.rim, s.shot.clamp(min=SHOT_AGAIN), s.shot)), rim=False, possN=s.possN + change, poss=team, stuck=False, air=-1.0)
        # the whistle
        s._goal(goal, u[:, 3:5])
        out = over | outp | outl; s._say(out, 'out of bounds'); s._dead(out, 1 - s.last, u[:, 5])
        # the throw-in: the side's nearest man goes to the spot and takes it
        dd = s.mode == DEAD; s._set(dd & is_(DEAD), timer=s.timer - DT, ball=s.aim); gone = size(s.at(s.p, s.man) - s.aim); near = gone < 0.5; late = dd & ~near & ((s.age > 10) | ((s.age > 3) & (gone < 1.5)))   # kept from the spot by a crowd: he takes it from where he is
        ready = dd & is_(DEAD) & (s.timer <= 0) & (near | late)
        s.count['late'] += (ready & late).sum(); s._set(ready, mode=THROW, owner=s.man, ball=s.at(s.p, s.man), timer=THROW_S, age=0); s._say(ready, 'throw-in ready')
        wait = is_(THROW) & (s.mode == THROW); s._set(wait, timer=s.timer - DT); slow = wait & (s.timer <= 1e-4); s._say(slow, '5 seconds on the throw-in'); s._dead(slow, 1 - s.poss, u[:, 5])

    def _goal(s, m, u):
        team = s.last; add = hot(team, 2) * s.worth.unsqueeze(-1); s._set(m, score=s.score + add)
        s._set(m, baskets=s.baskets + hot(team * 2 + s.worth - 2, 4).view(-1, 2, 2))
        s._say(m, 'two points'); s._say(m & (s.worth == 3), 'three points')
        sd = s.side[team]; s._dead(m, 1 - team, u[:, 0], torch.stack([sd * (LX + SPOT_OUT), (u[:, 1] - 0.5) * 2.4], -1), 'waitBasket')   # behind the ring, where they take it out of the net

    def _nearest(s, spot, team): return size(s.p - spot.unsqueeze(1)).masked_fill(s.team.unsqueeze(0) != team.unsqueeze(1), 1e6).min(1).indices

    def _dead(s, m, team, u, spot=None, wait='waitOut'):   # the ball is dead; the side `team` throws it in, from the nearest place outside the nearest line, never behind the board (src/rules.js rulesInboundSpot)
        if spot is None:
            x, z = s.ball[:, 0], s.ball[:, 1]; sx, sz = torch.where(x < 0, -1.0, 1.0), torch.where(z < 0, -1.0, 1.0); side = LZ - z.abs() <= LX - x.abs()
            spot = torch.where(side.unsqueeze(-1), torch.stack([x.clamp(-LX + 0.3, LX - 0.3), sz * (LZ + SPOT_OUT)], -1), torch.stack([sx * (LX + SPOT_OUT), torch.where(z.abs() < 1.1, sz * 1.1, z.clamp(-LZ + 0.3, LZ - 0.3))], -1))
        s._set(m, mode=DEAD, owner=-1, man=s._nearest(spot, team), aim=spot, ball=spot, bv=0, timer=s.t[wait].draw({}, u, m), age=0, shot=SHOT, runs=False, after=wait == 'waitBasket', rim=False, possN=s.possN + (team != s.poss), poss=team, begun=False, stuck=False, air=-1.0)

    def _clocks(s):
        s._set(s.runs & (s.mode != DEAD) & (s.mode != THROW), shot=(s.shot - DT).clamp(min=0))
        s._set(s.runs | (s.after & (s.clock > 120)), clock=s.clock - DT)                                  # it runs on after a basket, but for the last two minutes
        late = s.runs & (s.shot <= 1e-4) & ~s.rim & ((s.mode == HELD) | (s.mode == PASS) | (s.mode == LOOSE) | s.begun)
        s._say(late, 'shot clock'); s._dead(late, 1 - s.poss, s.rand())

    # ---- what each man sees ----
    def see(s):
        """men's positions and speeds in his own view, m and m/s: me (B,10,4) x z vx vz; mates (B,10,4,5) and opps (B,10,5,5): x z vx vz and 1 if he has the ball (2: and may not dribble any more), nearest to him first; ball (B,10,4);
        has (B,10,8): I have it, a mate, an opponent, pass in the air, shot in the air, off the ring, loose, dead or a throw-in; more (B,10,7): it is my side's ball, I throw it in, the clocks run, shot clock, game clock, my side's lead, s until a shot or a miss comes down (0 else).
        With HEIGHT also high (B,10,52): of himself, then of the nine others in the order above, five each: how high his feet are, m; 1 when he is in the air (he can do nothing until he is down); by how much his standing reach and his jump are over the usual man's, m, and his top speed, m/s. Then the ball's height, and its speed up"""
        sg = s.sgn.view(1, 10, 1); B = s.B; all_ = torch.cat([s.p, s.v, (hot(s.owner + 1, 11)[:, 1:] * (1.0 + s.stuck.unsqueeze(1))).unsqueeze(-1)], -1)
        def others(ix):
            o = all_[:, ix]; o = torch.cat([o[..., :4] * sg.unsqueeze(-1), o[..., 4:]], -1); me = (s.p * sg).unsqueeze(2); k = size(o[..., :2] - me).argsort(-1); return o.gather(2, k.unsqueeze(-1).expand(-1, -1, -1, 5))
        mates, opps = others(s.mates), others(s.opps); held = (s.mode == HELD) | (s.mode == THROW); e = lambda a: a.unsqueeze(1).expand(-1, 10)
        mine = all_[..., 4] > 0; us = s.team.unsqueeze(0) == e(s.team[s.owner.clamp(min=0)]); ours = s.team.unsqueeze(0) == e(s.poss)
        has = torch.stack([mine, us & ~mine & e(held), ~us & e(held), *[e(s.mode == k) for k in (PASS, SHOTUP, MISSED, LOOSE)], e((s.mode == DEAD) | (s.mode == THROW))], -1).float()
        throw = hot(s.man.clamp(min=0), 10) & e((s.mode == DEAD) | (s.mode == THROW)); lead = (s.score[:, 0] - s.score[:, 1]).float().unsqueeze(1) * s.sgn
        down = torch.where(s.mode == MISSED, s.timer, torch.where(s.mode == SHOTUP, s.timer, torch.zeros_like(s.timer)))
        tall = {}
        if s.high:
            b = torch.cat([torch.stack([H.feet(s), (H.aloft(s, 0.0)).float()], -1), s.build], -1)
            def same(ix): o = s.p[:, ix]; k = size(o - s.p.unsqueeze(2)).argsort(-1); return b[:, ix].gather(2, k.unsqueeze(-1).expand(-1, -1, -1, 5))
            air = ((s.mode == PASS) | (s.mode == MISSED) | (s.mode == LOOSE)).float(); tall['high'] = torch.cat([b, same(s.mates).flatten(2), same(s.opps).flatten(2), e(torch.where(air > 0, s.y, H.CHEST)).unsqueeze(-1), e(s.vy * air).unsqueeze(-1)], -1)
        return dict(**tall, me=all_[..., :4] * sg, mates=mates, opps=opps, ball=torch.cat([s.ball, s.bv], -1).unsqueeze(1) * sg, has=has, more=torch.stack([ours.float(), throw.float(), e(s.runs).float(), e(s.shot), e(s.clock), lead, e(down)], -1))

    def seen_y(s):   # how high the ball is, whatever it is doing: in hands, on its way to the ring (the game's arc), off it, on the floor
        hand = (s.mode == HELD) | (s.mode == THROW) | (s.mode == DEAD); up = (s.mode == SHOTUP) & ~s.begun; t = s.timer.clamp(min=0); y0 = s.up_[s.kind, 2]; T = t + s.age; d = H.RIM_Y * s.age / T.clamp(min=0.05) + y0 * t / T.clamp(min=0.05) + H.G / 2 * t * s.age
        return torch.where(hand | s.begun, H.CHEST * 0.8 + s.at(H.feet(s), torch.where(s.begun, s.man, s.owner)) * (s.begun | (s.owner >= 0)), torch.where(up, d, s.y))

    def flat(s, e): return torch.cat([e['me'], e['mates'].flatten(2), e['opps'].flatten(2), e['ball'], e['has'], e['more'], *([e['high']] if 'high' in e else [])], -1)


# ---- players with no sense, to measure and look at the court with ----
class Random:
    """Anybody runs anywhere, at any speed; the man with the ball lets it go to any point, or to where a team-mate stands, or shoots from where he is, all by the dice."""
    def __init__(s, c, shoot=0.01, throw=0.02):
        s.c, s.shoot, s.throw = c, shoot, throw; s.to = s.point(); s.how = c.rand(10)
    def point(s): return (s.c.rand(10, 2) * 2 - 1) * s.c.lines
    def act(s, e):
        c = s.c; new = c.rand(10) < 0.05; s.to = torch.where(new.unsqueeze(-1), s.point(), s.to); s.how = torch.where(new, c.rand(10), s.how)
        loose = e['has'][..., 5:7].sum(-1) > 0; chase = loose & (s.how < 0.5); aim = torch.where(chase.unsqueeze(-1), e['ball'][..., :2], s.to)
        way = aim - e['me'][..., :2]; d = size(way).unsqueeze(-1); run = way / d * torch.minimum(d * 3, torch.where(chase, torch.ones_like(s.how), s.how).unsqueeze(-1) * c.free['top'])
        u = c.rand(10, 3); throwin = e['more'][..., 1] > 0; hop = torch.where(c.rand(10) < 0.03, c.rand(10), 0.0) if c.high else None; p = torch.where(throwin, 0.2, s.throw); what = torch.where(u[..., 0] < p, 1, torch.where((u[..., 0] < p + s.shoot) & ~throwin, 2, 0))
        mate = e['mates'][..., :2].gather(2, (u[..., 1] * 4).long().clamp(max=3)[..., None, None].expand(-1, -1, 1, 2)).squeeze(2)
        return run, what, torch.where((u[..., 2] < 0.2).unsqueeze(-1), s.point(), mate), c.slow + c.rand(10) * (c.pace[1] - c.slow) if c.high else c.pace[0] + c.rand(10) * (c.pace[1] - c.pace[0]), hop


class Chase:
    """Everybody runs at the ball, and goes up for it when it is high over him; the man with it runs at the ring and shoots when he is near."""
    def __init__(s, c): s.c = c
    def act(s, e):
        c, me = s.c, e['me'][..., :2]; mine = e['has'][..., 0] > 0; ring = me.new_tensor([RING, 0.0]); aim = torch.where(mine.unsqueeze(-1), ring, e['ball'][..., :2]); way = aim - me; d = size(way).unsqueeze(-1)
        what = torch.where(mine & (d.squeeze(-1) < 1.6), 2, 0); what = torch.where(e['more'][..., 1] > 0, 1, what)
        k = (e['opps'][..., None, :, :2] - e['mates'][..., :, None, :2]); free = size(k).min(-1).values.argmax(-1)           # the throw-in: to the mate with the most room
        return way / d * c.free['top'], what, e['mates'][..., :2].gather(2, free[..., None, None].expand(-1, -1, 1, 2)).squeeze(2), torch.full_like(way[..., 0], c.pace[1]), ((e['has'][..., 5:7].sum(-1) > 0) & (d.squeeze(-1) < 1.2) & (e['high'][..., 50] > 2.5)).float() if c.high else None


# ---- possessions for the viewer ----
def film(c, players, want=10, file=None, seconds=600, title='', only=None):
    """Plays game 0 and up of the court until `want` whole possessions are there, and writes them to the viewer page. only(possession) -> True keeps one."""
    full, live = [], [None] * c.B; R = lambda t: [round(x, 2) for x in t.flatten().tolist()]
    for k in range(int(seconds / DT)):
        pn = c.possN.tolist(); gn = c.gameN.tolist(); poss = c.poss.tolist(); score = c.score.tolist()
        now = [[m, o, round(sh, 1), ev, *R(b), *R(p), *([] if q is None else R(q))] for m, o, sh, ev, b, p, q in zip(c.mode.tolist(), c.owner.tolist(), c.shot.tolist(), c.event.tolist(), c.ball, c.p, torch.cat([c.seen_y().unsqueeze(1), H.feet(c)], 1) if c.high else [None] * c.B)]
        for g in range(c.B):
            L = live[g]
            if L is None or L['n'] != pn[g] or L['g'] != gn[g]:
                if L and L['whole'] and L['g'] == gn[g]:
                    L['frames'].append(now[g]); L['points'] = score[g][L['team']] - L['from']; L['end'] = EVENTS[now[g][3]] or 'the other side has it'
                    if not only or only(L): full.append(L)
                live[g] = L = dict(n=pn[g], g=gn[g], game=g, team=poss[g], whole=L is not None, frames=[], **{'from': score[g][poss[g]]})
            L['frames'].append(now[g])
        if len(full) >= want: break
        c.step(*players.act(c.see()))
    data = dict(title=title, madeUp=c.made_up, dt=DT, events=EVENTS, modes=MODES, radius=c.D / 2, possessions=[{k: L[k] for k in ('game', 'team', 'points', 'end', 'frames')} for L in full[:want]])
    if file:
        page = open(os.path.join(HERE, 'view.html'), encoding='utf8').read(); a, b = '<script id="data" type="application/json">', '</script>'; i = page.index(a) + len(a); j = page.index(b, i)
        open(file, 'w', encoding='utf8', newline='\n').write(page[:i] + json.dumps(data, separators=(',', ':')) + page[j:])
    return data


if __name__ == '__main__':
    import argparse
    a = argparse.ArgumentParser(description='Writes a page with possessions to watch from above (view.html with them in it)'); a.add_argument('--film', required=True); a.add_argument('--players', default='chase', choices=['chase', 'random']); a.add_argument('--want', type=int, default=10)
    a.add_argument('--seed', type=int, default=1); a.add_argument('--numbers'); a = a.parse_args(); c = Court(a.want, seed=a.seed, numbers=a.numbers)
    d = film(c, Chase(c) if a.players == 'chase' else Random(c), a.want, a.film, title={'chase': 'Everybody runs at the ball; the man with it shoots near the ring', 'random': 'Players who run, throw and shoot by the dice'}[a.players])
    for i, p in enumerate(d['possessions']): print(f"{i + 1}: {['blue', 'red'][p['team']]}, {len(p['frames']) * DT:.1f} s, {p['points']} points, ended: {p['end']}")
