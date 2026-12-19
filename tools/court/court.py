# THE FAST COURT (M119): ten discs and a ball, seen from above. Every game is a row of one big tensor, so a step is the same sums for
# thousands of games at once, on a graphics card or a plain CPU. Nothing of the game's code is in here, and nothing here goes into the game.
#
#   a player may:  run anywhere, at any speed up to his own; with the ball also let it go towards any point at a chosen pace, or shoot.
#   what comes of a pass, a shot, a dribble near a man and a loose ball is drawn from tables read off the real game: numbers.json (M118), or the
#   made-up numbers.example.json until that is there. The form, and the tables' names, are at the top of example.py.
#
#   what the simple court leaves out: jumps and arms, dribble moves (he who has the ball may always run with it, and stop and go again), a body leaning on
#   a body, screens as contact, fouls, tiredness, ratings (all ten are the same man). A habit found here can be a hole in this court.
#
# THE DOOR (for players and learners, M120). B games, ten men: seats 0 to 4 home, 5 to 9 away. Metres, seconds. Every man sees and acts in HIS OWN VIEW:
# the court is turned so that he attacks +x (his ring is at 12.42, 0); the others are listed nearest first, so no seat number shows.
#   c = Court(4096, device='cuda', seed=1)                         c.reset() starts every game again
#   eyes = c.see()                                                 a dict of tensors, below; c.flat(eyes) makes one row of numbers a man
#   points, done = c.step(run, what, to, pace)                     points (B, 2): home's and away's in this step; done (B): the game ended, a new one has begun
#     run  (B, 10, 2) m/s, the way he wants to run    what (B, 10) 0 go on, 1 let the ball go, 2 shoot (only the man with the ball is asked)
#     to   (B, 10, 2) m, where he throws it           pace (B, 10) m/s
import json, math, os, torch
HERE = os.path.dirname(os.path.abspath(__file__))
DT = 0.1                                                          # ten decisions a second
LX, LZ, WX, WZ = 14.0, 7.5, 16.0, 9.5                             # the lines and the walls behind them (src/scene.js)
RING, BOARD, BOARD_HALF = 14 - 1.2 - 0.151 - 0.2255, 14 - 1.2, 0.9   # src/hoop.js
THREE, THREE_SIDE = 6.75, 6.6                                     # src/shooting.js isThreeSpot
SHOT, SHOT_AGAIN, GAME, THROW_S, SPOT_OUT = 24.0, 14.0, 600.0, 5.0, 0.35   # src/rules.js: shot clock, after an attacker's rebound, the night's game, time to throw in, the spot outside the line
HELD, PASS, SHOTUP, MISSED, LOOSE, DEAD, THROW = range(7)         # the ball is in exactly one of these; it has an owner in HELD and THROW only
MODES = ['held', 'pass', 'shot in the air', 'off the ring', 'loose', 'dead', 'throw-in']
EVENTS = ['', 'throw-in ready', 'picked up', 'caught', 'pass taken by the other side', 'stolen off the dribble', 'lost on the dribble', 'pass knocked loose', 'nobody there for the pass', 'out of bounds',
          'missed', 'blocked', 'two points', 'three points', 'shot clock', '5 seconds on the throw-in', 'lets it go', 'jump shot', 'layup', 'dunk', 'new game']
EV = {e: i for i, e in enumerate(EVENTS)}
# The opening, home with the ball: where the real game's ten stand at its first throw-in (night of 18 December, seed 1, first row), home 1 to 5, away 1 to 5
OPENING = [(-11.33, .95), (7.42, -5.0), (11.4, 6.61), (12.08, -6.55), (4.82, 0), (-10.71, 1.26), (8.15, -3.79), (-10.9, 6.36), (-10.9, -6.35), (-4.2, 0)]

# THE FACTS a table's axes may be. Of the man with the ball: the first group, always. Of a pass and of a loose ball: the groups after it.
MAN = {'rimDist': 'm from his middle to the ring', 'rimAngle': 'degrees off the long middle line, seen from the ring: 0 straight in front, 90 level with the ring, more is behind it',
       'rimSpeed': 'm/s of his run towards the ring, under 0 when away from it', 'speed': 'm/s', 'oppDist': 'm to the nearest opponent', 'defDist': 'the same as oppDist',
       'defFront': '1 when that opponent is within 60 degrees of the line from him to the ring, else 0', 'shotClock': 's left'}
OF_PASS = {'passDist': 'm from him to the point', 'laneOpp': 'm from the line of the pass to the nearest opponent, at the release', 'midOpp': 'the same, only of the opponents really in the way: 0.35 m or more past the passer along the line and 1 m or more short of the point; 8 when there is none',
           'catcherOpp': 'm from the receiver to his nearest opponent, at the release', 'pace': 'm/s', 'passTime': 's in the air'}
OF_LOOSE = {'ballDist': 'm from the man to the ball', 'ballSpeed': 'm/s', 'rivalDist': 'm from the ball to the nearest man of the other side', 'looseTime': 's since it came loose'}
# The tables it must have, with their outcomes; and, at the end, two it uses when they are there (M118): passMid in place of pass, which takes a man at the passer's side for one in the way; throwin for a throw-in.
NEEDS = {'pass': (['caught', 'stolen', 'loose', 'out'], {**MAN, **OF_PASS}), 'kind': (['jump', 'layup', 'dunk'], MAN), 'jump': (['in', 'blocked', 'missed'], MAN), 'layup': (['in', 'blocked', 'missed'], MAN),
         'dunk': (['in', 'blocked', 'missed'], MAN), 'rimTime': (None, MAN), 'missTime': (None, MAN), 'missDist': (None, MAN), 'missAngle': (None, MAN), 'dribble': (['kept', 'stolen', 'loose'], MAN),
         'take': (['no', 'yes'], OF_LOOSE), 'waitBasket': (None, {}), 'waitOut': (None, {})}
EXTRA = {k: NEEDS['pass'] for k in ('passMid', 'throwin')}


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
        elif name in ('dribble', 'take'): raise ValueError(f'table {name}: needs "per", the seconds its odds are for')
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
    def __init__(s, games, device='cpu', seed=0, numbers=None, game_seconds=GAME, starts=True):
        s.B, s.dev, s.game_seconds = games, torch.device(device), game_seconds
        s.file = numbers_file(numbers); n = json.load(open(s.file, encoding='utf8')); s.made_up = bool(n.get('madeUp'))
        s.t = {t['name']: Table(t, s.dev) for t in n['tables'] if t['name'] in NEEDS or t['name'] in EXTRA}
        if set(NEEDS) - set(s.t): raise ValueError(f'{s.file}: no table for {sorted(set(NEEDS) - set(s.t))}')
        b = n['body']; s.free, s.withball, s.D, s.reach = b['free'], b['ball'], 2 * b['radius'], b['reach']; s.tol = 0.03
        s.pace, s.range, s.roll, s.tip = n['ball']['pace'], n['ball']['range'], n['ball']['roll'], n['ball']['tip']
        s.top = max(s.free['top'], s.withball['top'])
        if s.pace[0] <= s.top: raise ValueError('the slowest pass must be faster than a man')
        s.gen = torch.Generator(device=s.dev); s.gen.manual_seed(seed)
        s.row = torch.arange(games, device=s.dev)
        T = lambda x, **k: torch.tensor(x, device=s.dev, **k)
        s.team = T([0] * 5 + [1] * 5); s.sgn = T([1.0] * 5 + [-1.0] * 5); s.side = T([1.0, -1.0])
        s.mates = T([[j for j in range(10) if j // 5 == i // 5 and j != i] for i in range(10)]); s.opps = T([[j for j in range(10) if j // 5 != i // 5] for i in range(10)])
        s.eye = torch.eye(10, dtype=torch.bool, device=s.dev); s.walls = T([WX, WZ]); s.lines = T([LX, LZ])
        s._starts(n.get('starts') or [] if starts else [])
        s.reset()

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
        s.shot, s.clock = z(), z()                                       # the shot clock and the game clock
        s.runs, s.after, s.rim = z(t=torch.bool), z(t=torch.bool), z(t=torch.bool)   # the clocks run; this throw-in follows a basket; the ball has hit the ring since anyone had it
        s.score, s.baskets = z(2, t=L), z(2, 2, t=L)                     # points; baskets by side, worth two and three
        s.possN, s.gameN, s.event, s.fromthrow = z(t=L), z(t=L), z(t=L), z(t=torch.bool)
        s.count = {k: torch.zeros((), device=d, dtype=torch.long) for k in ('late', 'squeezed')}   # throw-ins begun away from their spot; steps a crowd was held back as a whole
        s.steps = 0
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
               timer=THROW_S, age=0, shot=g['shot'], clock=s.game_seconds, runs=~outside, after=False, rim=False, score=0, baskets=0, possN=s.possN + 1, gameN=s.gameN + 1, event=EV['new game'], fromthrow=False)

    # ---- the facts ----
    def facts(s, h):   # of the man h
        p, v, team = s.at(s.p, h), s.at(s.v, h), s.team[h.clamp(min=0)]; sg = s.side[team]
        x, z = p[:, 0] * sg - RING, p[:, 1] * sg; d = (x * x + z * z).clamp(min=1e-8).sqrt()
        vx, vz = v[:, 0] * sg, v[:, 1] * sg; opp = s.opps[h.clamp(min=0)]; q = s.p.gather(1, opp.unsqueeze(-1).expand(-1, -1, 2)) - p.unsqueeze(1); r = size(q); near, k = r.min(1)
        q = q[s.row, k]; front = -(q[:, 0] * sg * x + q[:, 1] * sg * z) / (near * d) > 0.5
        return dict(rimDist=d, rimAngle=torch.atan2(z.abs(), -x) * (180 / math.pi), rimSpeed=-(vx * x + vz * z) / d, speed=size(v), oppDist=near, defDist=near, defFront=front.float(), shotClock=s.shot,
                    _opp=opp[s.row, k], _x=x, _z=z, _team=team, _p=p)

    # ---- one tenth of a second ----
    @torch.no_grad()
    def step(s, run, what, to, pace):
        s.steps += 1; s.event = torch.zeros_like(s.event); points = torch.zeros_like(s.score); before = s.score
        sg = s.sgn.view(1, 10, 1); run = run * sg
        held0 = s.mode == HELD; f = s.facts(s.owner); w = s.at(what, s.owner); hs = s.side[f['_team']].unsqueeze(-1)
        s._pass((held0 | (s.mode == THROW)) & (w == 1), f, s.at(to, s.owner) * hs, s.at(pace, s.owner))
        s._shoot(held0 & (w == 2), f)
        s._bodies(run)
        s.age = s.age + DT
        s._ball(f, held0 & (s.mode == HELD))
        s._clocks()
        points = s.score - before
        done = (s.clock <= 0) & (s.mode != SHOTUP)
        s.final = torch.where(done.unsqueeze(-1), s.score, torch.zeros_like(s.score))
        told = s.event; s._new(done); s.event = torch.where((told == EV['two points']) | (told == EV['three points']), told, s.event)   # a basket on the horn is still told
        return points, done

    def _pass(s, m, f, to, pace):
        team, p = f['_team'], f['_p']; pace = pace.clamp(*s.pace); way = to - p; d = size(way); way = way / d.unsqueeze(-1); d = d.clamp(max=s.range)
        to = torch.maximum(torch.minimum(p + way * d.unsqueeze(-1), s.walls), -s.walls); way = to - p; d = size(way); way = way / d.unsqueeze(-1); t = d / pace
        i = s.owner.clamp(min=0); mi = s.mates[i]; P = lambda ix, a: a.gather(1, ix.unsqueeze(-1).expand(-1, -1, 2))
        mp, mv = P(mi, s.p), P(mi, s.v); far = size(mp - to.unsqueeze(1)); ahead = size(mp + mv * t.view(-1, 1, 1) - to.unsqueeze(1))
        k = torch.minimum(far, ahead).min(1).indices; r = mi[s.row, k]; there = far[s.row, k] <= s.reach + s.free['top'] * t   # the receiver: the team-mate who is, or will be, nearest the point, if he can be there at all
        op = P(s.opps[i], s.p); raw = dot(op - p.unsqueeze(1), way.unsqueeze(1)); along = torch.minimum(raw.clamp(min=0), d.unsqueeze(1)); foot = p.unsqueeze(1) + way.unsqueeze(1) * along.unsqueeze(-1)
        off = size(op - foot); lane, j = off.min(1); mid = (raw >= 0.35) & (raw <= d.unsqueeze(1) - 1); clear, jm = torch.where(mid, off, torch.full_like(off, 8.0)).min(1); j = torch.where(clear < 8, jm, j)   # who would take it: the nearest of those in the way, or of all
        thief = s.opps[i][s.row, j]; foot = foot[s.row, j]
        rp = torch.where(there.unsqueeze(-1), mp[s.row, k], to); cat = size(op - rp.unsqueeze(1)).min(1).values
        F = {**f, 'passDist': d, 'laneOpp': lane, 'midOpp': clear.clamp(max=8), 'catcherOpp': cat, 'pace': pace, 'passTime': t}; u, thrown = s.rand(), s.mode == THROW
        o = s.t.get('passMid', s.t['pass']).draw(F, u, m & ~thrown if 'throwin' in s.t else m)   # 0 caught, 1 stolen, 2 loose, 3 out
        if 'throwin' in s.t: o = torch.where(thrown, s.t['throwin'].draw(F, u, m & thrown), o)
        aim = torch.where((o == 2).unsqueeze(-1), foot, torch.where((o == 3).unsqueeze(-1), p + way * 60, to))
        s._set(m, fromthrow=s.mode == THROW); s._say(m, 'lets it go')
        s._set(m, mode=PASS, owner=-1, last=team, plan=o, man=torch.where(o == 1, thief, torch.where((o == 0) & there, r, torch.full_like(r, -1))), aim=aim, came=p, ball=p, bv=way * pace.unsqueeze(-1), age=0)

    def _shoot(s, m, f):
        u = s.rand(8); T = s.t; kind = T['kind'].draw(f, u[:, 0], m); n = torch.zeros_like(kind)
        for i, name in enumerate(('jump', 'layup', 'dunk')): n = torch.where(kind == i, T[name].draw(f, u[:, 1], m & (kind == i)), n)   # 0 in, 1 blocked, 2 missed
        x, z = f['_x'], f['_z']; cut = z * (BOARD - RING) / x.clamp(min=1e-6)                                                         # over the board from behind it (M111's, not read off yet): never in here
        n = torch.where((n == 0) & (x > BOARD - RING) & (cut.abs() < BOARD_HALF), 2, n)
        x3 = ((f['rimDist'] >= THREE) | (z.abs() >= THREE_SIDE)); ang = T['missAngle'].draw(f, u[:, 4], m & (n == 2)) * (math.pi / 180) * torch.where(u[:, 5] < 0.5, 1.0, -1.0)
        out = T['missDist'].draw(f, u[:, 3], m & (n == 2)); a = torch.atan2(z, x) + ang; sd = s.side[f['_team']]
        off = torch.stack([(RING + out * a.cos()) * sd, out * a.sin() * sd], -1); off = torch.maximum(torch.minimum(off, s.walls), -s.walls)
        ring = torch.stack([RING * sd, torch.zeros_like(sd)], -1); blocked = m & (n == 1); m2 = m & (n != 1)
        s._say(m, 'jump shot'); s._say(m & (kind == 1), 'layup'); s._say(m & (kind == 2), 'dunk'); s._say(blocked, 'blocked')
        s._set(m, owner=-1, last=f['_team'], age=0, came=f['_p'], ball=f['_p'])
        s._set(m2, mode=SHOTUP, aim=ring, good=n == 0, worth=torch.where(x3, 3, 2), off=off, timer=T['rimTime'].draw(f, u[:, 2], m2), timer2=T['missTime'].draw(f, u[:, 6], m2 & (n == 2)))
        s._set(m2, bv=(ring - f['_p']) / s.timer.clamp(min=DT).unsqueeze(-1))
        s._loosen(blocked, s.team[f['_opp']], u[:, 7])

    def _loosen(s, m, last, u):   # knocked loose, any way, at any of the speeds it may have
        a = u * 2 * math.pi; sp = s.tip[0] + (s.tip[1] - s.tip[0]) * s.rand()
        s._set(m, mode=LOOSE, owner=-1, last=last, bv=torch.stack([a.cos(), a.sin()], -1) * sp.unsqueeze(-1), age=0, runs=True)

    def _bodies(s, run):
        dead, thrown = s.mode == DEAD, s.mode == THROW; f, b = s.free, s.withball; s._set(dead, man=s._nearest(s.aim, s.poss))   # whoever of the side is nearest the spot now takes it
        isman = hot(s.man.clamp(min=0), 10); thr = isman & (dead | thrown).unsqueeze(1); has = hot(s.owner.clamp(min=0), 10) & (s.mode == HELD).unsqueeze(1)
        go = s.aim.unsqueeze(1) - s.p; gd = size(go); go = go / gd.unsqueeze(-1) * torch.minimum((2 * f['decel'] * 0.7 * gd).sqrt(), gd / DT).unsqueeze(-1)   # the thrower walks to his spot by himself, then stands
        run = torch.where(thr.unsqueeze(-1), torch.where(dead.view(-1, 1, 1), go, torch.zeros_like(go)), run)
        pick = lambda k: torch.where(has, b[k], f[k]); top = pick('top'); run = run * (top / size(run)).clamp(max=1).unsqueeze(-1)
        v, sp = s.v, (s.v * s.v).sum(-1).sqrt(); e = torch.where((sp > 0.05).unsqueeze(-1), v, run); e = e / size(e).unsqueeze(-1)
        dv = run - v; al = dot(dv, e); at = dv - al.unsqueeze(-1) * e; al = torch.maximum(torch.minimum(al, pick('accel') * DT), -pick('decel') * DT)   # along his run: speed up, brake
        at = at * (pick('turn') * DT / size(at)).clamp(max=1).unsqueeze(-1); v = v + al.unsqueeze(-1) * e + at                                        # across it: bend the run
        cap = torch.maximum(top, sp - pick('decel') * DT).clamp(max=s.top); v = v * (cap / size(v)).clamp(max=1).unsqueeze(-1)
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
    tries = 8                                                         # rounds of making room; what is left is cut off above

    def _ball(s, f, had):
        u = s.rand(6); mode = s.mode; is_ = lambda k: mode == k
        # in a man's hands: it goes where he goes; a dribble near an opponent can be lost
        hp = s.at(s.p, s.owner); held = is_(HELD) | is_(THROW); s._set(held, ball=hp, bv=s.at(s.v, s.owner))
        over = is_(HELD) & (hp.abs() > s.lines).any(-1)
        o = s.t['dribble'].draw(f, u[:, 0], had & ~over); lost = had & ~over & (o > 0)
        # a pass on its way
        ps = is_(PASS); go = torch.where((s.plan == 1).unsqueeze(-1), s.at(s.p, s.man), s.aim); way = go - s.ball; left = size(way); way = way / left.unsqueeze(-1); dist = size(s.bv) * DT; st = torch.minimum(dist, left); new = s.ball + way * st.unsqueeze(-1)
        mp = s.at(s.p, s.man) - s.ball; k = torch.minimum(dot(mp, way).clamp(min=0), st); near = size(mp - way * k.unsqueeze(-1)) <= s.reach; there = left <= dist + 1e-4
        got = ps & near & (s.man >= 0) & (s.plan <= 1); outp = ps & ~got & (((new.abs() > s.lines) & (new * way > 0)).any(-1)) & (s.plan == 3); land = ps & ~got & there & (s.plan != 3)
        s._set(ps, ball=new)
        tip = land & (s.plan == 2); s._set(land & ~tip, mode=LOOSE, age=0, runs=True, bv=way * (dist / DT * 0.5).unsqueeze(-1)); s._say(land & ~tip, 'nobody there for the pass')
        s._say(tip, 'pass knocked loose'); s._loosen(tip, 1 - s.last, u[:, 1])
        # a shot on its way, and a miss coming down
        up = is_(SHOTUP) | is_(MISSED); s._set(up, timer=s.timer - DT, ball=s.ball + s.bv * torch.minimum(s.timer, torch.full_like(s.timer, DT)).clamp(min=0).unsqueeze(-1))
        end = up & (s.timer <= 1e-4); goal = end & is_(SHOTUP) & s.good; miss = end & is_(SHOTUP) & ~s.good; down = end & is_(MISSED)
        s._set(miss, mode=MISSED, ball=s.aim, came=s.aim, timer=s.timer2, rim=True, age=0, bv=(s.off - s.aim) / s.timer2.clamp(min=DT).unsqueeze(-1)); s._say(miss, 'missed')
        s._set(down, mode=LOOSE, ball=s.off, bv=s.bv * 0.3, age=0)
        # loose: it rolls on; whoever has a hand on it first has it
        lo = is_(LOOSE); bs = size(s.bv); s._set(lo, ball=torch.maximum(torch.minimum(s.ball + s.bv * DT, s.walls), -s.walls), bv=s.bv * ((bs - s.roll * DT) / bs).clamp(min=0).unsqueeze(-1))
        lo = s.mode == LOOSE; outl = lo & (s.ball.abs() > s.lines).any(-1); lo = lo & ~outl & is_(LOOSE)
        bd = size(s.p - s.ball.unsqueeze(1)); riv = torch.stack([bd[:, 5:].min(1).values, bd[:, :5].min(1).values], 1)[:, s.team]; ex = lambda a: a.unsqueeze(1).expand(-1, 10)
        tk = s.t['take'].draw({'ballDist': bd, 'ballSpeed': ex(size(s.bv)), 'rivalDist': riv, 'looseTime': ex(s.age)}, s.rand(10), lo.unsqueeze(1)) == 1
        best = torch.where(tk, bd, torch.full_like(bd, 1e6)).min(1); took = lo & (best.values < 1e5)
        # who has it now
        fum = lost & (o == 2); s._say(fum, 'lost on the dribble'); s._loosen(fum, torch.where(f['oppDist'] < 1.5, 1 - f['_team'], f['_team']), u[:, 2])
        rip = lost & (o == 1); now = got | took | rip; who = torch.where(got, s.man, torch.where(took, best.indices, f['_opp']))
        s._say(got, 'caught'); s._say(got & (s.plan == 1), 'pass taken by the other side'); s._say(took, 'picked up'); s._say(rip, 'stolen off the dribble')
        team = s.team[who.clamp(min=0)]; change = team != s.poss
        s._set(now, mode=HELD, owner=who, last=team, ball=s.at(s.p, who), bv=s.at(s.v, who), age=0, runs=True, after=False, shot=torch.where(change, SHOT, torch.where(s.rim, s.shot.clamp(min=SHOT_AGAIN), s.shot)), rim=False, possN=s.possN + change, poss=team)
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
        s._set(m, mode=DEAD, owner=-1, man=s._nearest(spot, team), aim=spot, ball=spot, bv=0, timer=s.t[wait].draw({}, u, m), age=0, shot=SHOT, runs=False, after=wait == 'waitBasket', rim=False, possN=s.possN + (team != s.poss), poss=team)

    def _clocks(s):
        s._set(s.runs & (s.mode != DEAD) & (s.mode != THROW), shot=(s.shot - DT).clamp(min=0))
        s._set(s.runs | (s.after & (s.clock > 120)), clock=s.clock - DT)                                  # it runs on after a basket, but for the last two minutes
        late = s.runs & (s.shot <= 1e-4) & ~s.rim & ((s.mode == HELD) | (s.mode == PASS) | (s.mode == LOOSE))
        s._say(late, 'shot clock'); s._dead(late, 1 - s.poss, s.rand())

    # ---- what each man sees ----
    def see(s):
        """men's positions and speeds in his own view, m and m/s: me (B,10,4) x z vx vz; mates (B,10,4,5) and opps (B,10,5,5): x z vx vz and 1 if he has the ball, nearest to him first; ball (B,10,4);
        has (B,10,8): I have it, a mate, an opponent, pass in the air, shot in the air, off the ring, loose, dead or a throw-in; more (B,10,7): it is my side's ball, I throw it in, the clocks run, shot clock, game clock, my side's lead, s until a shot or a miss comes down (0 else)"""
        sg = s.sgn.view(1, 10, 1); B = s.B; all_ = torch.cat([s.p, s.v, hot(s.owner + 1, 11)[:, 1:].to(s.p.dtype).unsqueeze(-1)], -1)
        def others(ix):
            o = all_[:, ix]; o = torch.cat([o[..., :4] * sg.unsqueeze(-1), o[..., 4:]], -1); me = (s.p * sg).unsqueeze(2); k = size(o[..., :2] - me).argsort(-1); return o.gather(2, k.unsqueeze(-1).expand(-1, -1, -1, 5))
        mates, opps = others(s.mates), others(s.opps); held = (s.mode == HELD) | (s.mode == THROW); e = lambda a: a.unsqueeze(1).expand(-1, 10)
        mine = all_[..., 4] > 0; us = s.team.unsqueeze(0) == e(s.team[s.owner.clamp(min=0)]); ours = s.team.unsqueeze(0) == e(s.poss)
        has = torch.stack([mine, us & ~mine & e(held), ~us & e(held), *[e(s.mode == k) for k in (PASS, SHOTUP, MISSED, LOOSE)], e((s.mode == DEAD) | (s.mode == THROW))], -1).float()
        throw = hot(s.man.clamp(min=0), 10) & e((s.mode == DEAD) | (s.mode == THROW)); lead = (s.score[:, 0] - s.score[:, 1]).float().unsqueeze(1) * s.sgn
        down = torch.where(s.mode == MISSED, s.timer, torch.where(s.mode == SHOTUP, s.timer, torch.zeros_like(s.timer)))
        return dict(me=all_[..., :4] * sg, mates=mates, opps=opps, ball=torch.cat([s.ball, s.bv], -1).unsqueeze(1) * sg, has=has, more=torch.stack([ours.float(), throw.float(), e(s.runs).float(), e(s.shot), e(s.clock), lead, e(down)], -1))

    def flat(s, e): return torch.cat([e['me'], e['mates'].flatten(2), e['opps'].flatten(2), e['ball'], e['has'], e['more']], -1)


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
        u = c.rand(10, 3); throwin = e['more'][..., 1] > 0; p = torch.where(throwin, 0.2, s.throw); what = torch.where(u[..., 0] < p, 1, torch.where((u[..., 0] < p + s.shoot) & ~throwin, 2, 0))
        mate = e['mates'][..., :2].gather(2, (u[..., 1] * 4).long().clamp(max=3)[..., None, None].expand(-1, -1, 1, 2)).squeeze(2)
        return run, what, torch.where((u[..., 2] < 0.2).unsqueeze(-1), s.point(), mate), c.pace[0] + c.rand(10) * (c.pace[1] - c.pace[0])


class Chase:
    """Everybody runs at the ball; the man with it runs at the ring and shoots when he is near."""
    def __init__(s, c): s.c = c
    def act(s, e):
        c, me = s.c, e['me'][..., :2]; mine = e['has'][..., 0] > 0; ring = me.new_tensor([RING, 0.0]); aim = torch.where(mine.unsqueeze(-1), ring, e['ball'][..., :2]); way = aim - me; d = size(way).unsqueeze(-1)
        what = torch.where(mine & (d.squeeze(-1) < 1.6), 2, 0); what = torch.where(e['more'][..., 1] > 0, 1, what)
        k = (e['opps'][..., None, :, :2] - e['mates'][..., :, None, :2]); free = size(k).min(-1).values.argmax(-1)           # the throw-in: to the mate with the most room
        return way / d * c.free['top'], what, e['mates'][..., :2].gather(2, free[..., None, None].expand(-1, -1, 1, 2)).squeeze(2), torch.full_like(way[..., 0], c.pace[1])


# ---- possessions for the viewer ----
def film(c, players, want=10, file=None, seconds=600, title='', only=None):
    """Plays game 0 and up of the court until `want` whole possessions are there, and writes them to the viewer page. only(possession) -> True keeps one."""
    full, live = [], [None] * c.B; R = lambda t: [round(x, 2) for x in t.flatten().tolist()]
    for k in range(int(seconds / DT)):
        pn = c.possN.tolist(); gn = c.gameN.tolist(); poss = c.poss.tolist(); score = c.score.tolist()
        now = [[m, o, round(sh, 1), ev, *R(b), *R(p)] for m, o, sh, ev, b, p in zip(c.mode.tolist(), c.owner.tolist(), c.shot.tolist(), c.event.tolist(), c.ball, c.p)]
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
