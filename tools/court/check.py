# Checks of the fast court (M119).   python check.py                     the rules of the court, on the CPU: 256 games, 1,000 steps, and each check shown to fail on a court broken on purpose
#                                    python check.py --draws [--numbers numbers.json]   are the tables drawn as they say: 100,000 draws a table, and in play (M119 line 4)
import argparse, json, math, sys, time, torch
import court as K, height as H
from court import Court, Random, Chase, EV, RING, size

def rules(make, players, steps):
    """plays and returns what was found wrong, a number each: 0 is right"""
    c = make(); pl = players(c); worst = dict(speed=0.0, overlap=0.0, **(dict(jump=0.0, reach=0.0) if c.high else {})); bad = 0; got = torch.zeros(2, dtype=torch.long); told = 0; n = 0
    top = max(c.free['top'], c.withball['top'])
    for _ in range(steps):
        p0, g0 = c.p.clone(), c.gameN.clone(); points, done = c.step(*pl.act(c.see())); same = c.gameN == g0
        worst['speed'] = max(worst['speed'], (size(c.p - p0)[same] / K.DT).max().item() - top)
        if c.high: worst['jump'], worst['reach'] = max(worst['jump'], above(c)), max(worst['reach'], beyond(c, g0, c.gameN))
        r = (c.p.unsqueeze(2) - c.p.unsqueeze(1)).square().sum(-1).sqrt().masked_fill(torch.eye(10, dtype=torch.bool), 9); worst['overlap'] = max(worst['overlap'], c.D - r.min().item())
        has = (c.mode == K.HELD) | (c.mode == K.THROW); at = (c.ball - c.p[c.row, c.owner.clamp(min=0)]).norm(dim=-1) < 1e-3
        hand = (c.ball - c.p[c.row, c.man]).norm(dim=-1) < 1e-3   # a shot that is still in his hands (M135): the ball is where he is
        ok = (c.mode >= 0) & (c.mode <= 6) & torch.where(has, (c.owner >= 0) & (c.owner <= 9) & at, c.owner == -1) & (~c.begun | ((c.mode == K.SHOTUP) & hand)) & (~c.stuck | (c.mode == K.HELD)); bad += (~ok).sum().item()
        got += points.sum(0); told += 2 * (c.event == EV['two points']).sum().item() + 3 * (c.event == EV['three points']).sum().item(); n += 1
    book = (c.baskets * torch.tensor([2, 3])).sum(-1)
    return dict(**worst, state=bad, points=abs(got.sum().item() - told) + (book - c.score).abs().sum().item()), c, dict(points=got.sum().item(), possessions=c.possN.sum().item())

def above(c):   # M138: the highest anybody's feet are over what his own legs can do (a jump shot: over what the game's shooter does), m
    shot = ((c.v0.unsqueeze(-1) - c.up_[:, 1]).abs() < 1e-3).any(-1); most = torch.where(shot, c.v0 ** 2 / 2 / 9.81, c.vert); return (H.feet(c) - most).max().item()
def beyond(c, g0, g1):   # and the farthest a ball was from where the hands of the man who has just taken it can be, worked out again here: 0.65 m of him (0.75 a ball that is nobody's) under 2.3 m over his feet, or, in the air, an arm and the ball from his nearer shoulder
    got = ((c.event == EV['caught']) | (c.event == EV['picked up']) | (c.event == EV['pass taken by the other side'])) & (g0 == g1) & (c.mode == K.HELD)
    if not got.any(): return 0.0
    m, w = c.met[got], c.owner[got]; b, y, p, feet = m[:, :2], m[:, 2], m[:, 3:5], m[:, 5]; tall, stand = c.tall[got].gather(1, w[:, None])[:, 0], c.stand[got].gather(1, w[:, None])[:, 0]; d = (b - p).norm(dim=-1); man = (p - c.p[got].gather(1, w[:, None, None].expand(-1, 1, 2))[:, 0]).norm(dim=-1)   # he is where he is said to have been, but for this step's run
    low = torch.where(y - feet < 2.3, d - torch.where(c.event[got] == EV['picked up'], 0.75, 0.65), 9.0); arm = ((d ** 2 + (0.12 * tall) ** 2 + (y - feet - 0.82 * tall) ** 2).sqrt() - (stand - 0.82 * tall + 0.12)); two = c.pair[got]; up = (two == w[:, None]).any(1) & (c.event[got] == EV['picked up']) if c.h['hands'].get('two') else feet < 0   # M150: who had the ball last, and his guard, have their hands up on their feet too
    high = torch.where((feet > 0) | up, arm, 9.0); return max(torch.minimum(low, high).max().item(), (man - c.top * K.DT).max().item(), (feet - c.vert[got].gather(1, w[:, None])[:, 0].clamp(min=1.0)).max().item())

def same(make, players, steps=1000):   # how many of the 256 games differ between two runs of one seed
    end = []
    for _ in range(2):
        c = make(); pl = players(c)
        for _ in range(steps): c.step(*pl.act(c.see()))
        end.append(torch.cat([c.p.flatten(1), c.ball, c.score.float(), c.possN.unsqueeze(1).float()], 1))
    return (end[0] != end[1]).any(1).sum().item()

class Fast(Court):      # a man gets a metre for nothing now and then
    def _bodies(s, run): super()._bodies(run); s.p = s.p.clone(); s.p[0, 3, 0] += 1.0 if s.steps % 100 == 0 else 0
class Through(Court):   # bodies pass through each other
    def _bodies(s, run): D = s.D; s.D = 0.0; super()._bodies(run); s.D = D
class Twice(Court):     # the passer keeps the ball he has thrown
    def _pass(s, m, f, to, pace): o = s.owner; super()._pass(m, f, to, pace); s.owner = torch.where(m, o, s.owner)
class Extra(Court):     # a basket counts one too many
    def _goal(s, m, u): super()._goal(m, u); s.score = s.score + m.unsqueeze(-1).long()
class Dice(Court):      # the dice are not the seed's
    def rand(s, *sh): return torch.rand(s.B, *sh)
class High(Court):      # everybody jumps a tenth harder than he can
    def step(s, *a): r = super().step(*a); s.v0 = torch.where((s.v0 - s.leap).abs() < 1e-3, s.leap * 1.1, s.v0) if s.high else s.v0; return r
class Long(Court):      # everybody's hands are 10 cm further out
    def __init__(s, *a, **k): super().__init__(*a, **k); s.h = {**s.h, 'hands': {**s.h['hands'], 'near': s.h['hands']['near'] + 0.1, 'free': s.h['hands']['free'] + 0.1}}; s.arm = s.arm + 0.1
LIMIT = dict(jump=1e-3, reach=1e-3, speed=1e-3, overlap=0.05, state=0, points=0, seed=0)

def seats(numbers=None):   # what a man sees does not depend on which seat he sits in, nor on which end his side attacks
    men = torch.tensor([1.98, 2.64, 0.665, 6.9]) * (0.9 + 0.2 * torch.rand(64, 10, 4, generator=torch.Generator().manual_seed(2))); men[..., 3] = men[..., 3].clamp(max=7.2); c = Court(64, seed=5, numbers=numbers, men=men if Court(1, numbers=numbers).high else None); pl = Random(c)
    for _ in range(200): c.step(*pl.act(c.see()))
    a = c.flat(c.see()); order = torch.tensor([7, 5, 9, 6, 8, 3, 0, 4, 2, 1]); back = torch.argsort(order)   # seat k now holds the man of seat order[k], the sides changed over, the court turned round
    c.p, c.v, c.ball, c.bv = -c.p[:, order], -c.v[:, order], -c.ball, -c.bv; c.owner = torch.where(c.owner >= 0, back[c.owner.clamp(min=0)], c.owner); c.man = torch.where(c.man >= 0, back[c.man.clamp(min=0)], c.man)
    if c.high: c.since, c.v0, c.build = (x[:, order] for x in (c.since, c.v0, c.build))
    c.poss, c.last, c.score = 1 - c.poss, 1 - c.last, c.score.flip(1)
    return (c.flat(c.see()) - a[:, order]).abs().max().item()

def pushed():   # nine men run at one who stands with the ball in his hands: how far he is moved, m
    c = Court(256, seed=6); pl = Chase(c); c._set(torch.ones(256, dtype=torch.bool), mode=K.HELD, owner=2, poss=0, last=0); c.v[:, 2] = 0; p0 = c.p[:, 2].clone(); worst = 0.0; still = torch.ones(256, dtype=torch.bool); near = 0
    for _ in range(60):
        run, what, to, pace, hop = pl.act(c.see()); run[:, 2] = 0; what[:, 2] = 0; c.step(run, what, to, pace, hop); still &= (c.mode == K.HELD) & (c.owner == 2); near = max(near, ((c.p - p0.unsqueeze(1)).norm(dim=-1) < 0.8).sum(1).float().max().item() - 1)
        if still.any(): worst = max(worst, (c.p[:, 2] - p0)[still].norm(dim=-1).max().item())
    return worst, near

# ---- M135: what stopping, turning, shooting, a bounce that gets away, a throw and a line cost ----
def stage(cls, n, numbers, seed=1):   # man 0 alone in the middle, the others along a wall
    c = cls(n, seed=seed, numbers=numbers, starts=False); c.p = torch.stack([torch.arange(10) * 2.5 - 12, torch.full((10,), 6.6)], -1).expand(n, -1, -1).clone(); c.p[:, 0] = torch.tensor([0.0, -2]); c.v = c.v * 0
    c._set(torch.ones(n, dtype=torch.bool), mode=K.HELD, owner=0, poss=0, last=0, shot=24.0, runs=True, stuck=False, begun=False, ball=c.p[:, 0]); return c
still = lambda c: (torch.zeros(c.B, 10, 2), torch.zeros(c.B, 10, dtype=torch.long), torch.zeros(c.B, 10, 2), torch.full((c.B, 10), 13.0))

def stop(cls, numbers):   # s from a sprint until he stands, without the ball
    c = stage(cls, 1, numbers); c.v[:, 0, 0] = c.free['top']; c._set(c.row == 0, owner=1); k = 0
    while size(c.v[0, 0]) > 0.5 and k < 50: c._bodies(still(c)[0]); k += 1
    return k * K.DT

def turn(cls, numbers, n=1500):   # a sprint turned by 70 to 110 and by 110 to 150 degrees within 0.6 s, 1,500 ways of doing it: the most of his speed anybody kept, less what the game's best tenth keep (numbers.json, bodies)
    c = stage(cls, n, numbers); c._set(c.row >= 0, owner=1); v0 = c.free['top']; c.v[:, 0, 0] = v0; g = torch.Generator().manual_seed(3); r = lambda: torch.rand(n, generator=g); goal, rate, want, slow, brake, S = r() * math.pi, r() * 4, 1 + r() * (v0 - 1), r() < 0.5, (r() * 4).long(), [torch.full((n,), v0)]
    for k in range(6):
        h = torch.atan2(c.v[:, 0, 1], c.v[:, 0, 0]); a = torch.where(slow, torch.minimum(h + rate, goal), goal); run = still(c)[0]; run[:, 0] = torch.stack([a.cos(), a.sin()], -1) * torch.where(k < brake, 0.0, want).unsqueeze(-1); c._bodies(run); S.append(size(c.v[:, 0]))
    e = torch.atan2(c.v[:, 0, 1], c.v[:, 0, 0]).abs() * 180 / math.pi; kept = torch.stack(S[::2]).min(0).values / v0; real = next(x for k, x in json.load(open(c.file, encoding='utf8'))['bodies']['free'].items() if k.startswith('the lowest share'))
    return max((kept[(e >= lo) & (e < hi)].max().item() if ((e >= lo) & (e < hi)).any() else 0) - next(x['the best tenth'] for x in real if x['from'] == '6 or more' and x['degrees'] == f'{lo}-{hi}') for lo, hi in ((70, 110), (110, 150)))

def shot(cls, numbers, n=2000):   # a jump shot from 5 m with a man who runs at him from 3 m away: s until it is let go, and how far the man it is judged by is from where he is at that moment, m
    c = stage(cls, n, numbers); c.p[:, 0] = torch.tensor([RING - 5, 0.0]); c.p[:, 5] = torch.tensor([RING - 2, 0.0]); k = c.t['kind']; k.p = torch.zeros_like(k.p); k.p[:, 0] = 1; k.cum = k.p.cumsum(1); t = c.t['jump']; old, seen = t.draw, []
    t.draw = lambda f, u, where=None: (seen.append((where.clone(), f['defDist'].clone())), old(f, u, where))[1]; was = H.bothers
    def spy(c, i, ball, y, start, ring, man, reacted, at, dt): r = was(c, i, ball, y, start, ring, man, reacted, at, dt); w = torch.zeros(n, dtype=torch.bool); w[i] = True; x = torch.zeros(n); x[i] = size(r[2][:, 0] - c.p[i, 0]) + size(c.p[i, 5] - c.was[i, 5]) * (at / dt - 1); seen.append((w, x)); return r   # with height it is the hands that are read there
    H.bothers = spy; when = torch.zeros(n); off = torch.zeros(n)
    for s in range(1, 9):
        run, what, to, pace = still(c); run[:, 5, 0] = 6.9; what[:, 0] = 2 * (s == 1); seen.clear(); c.step(run, what, to, pace); d = size(c.p[:, 5] - c.p[:, 0])          # run is in his own view: he attacks the other ring, so forward is towards the shooter
        for w, x in seen: when = torch.where(w, s * K.DT, when); off = torch.where(w, (x - d).abs(), off)
    H.bothers = was
    return when.mean().item(), off.max().item()

def away(cls, numbers, n=400):   # the bounce gets away from everybody at once, at a run: how far he still comes in the second after the next, m; and whether he can still pass
    c = stage(cls, n, numbers); c.v[:, 0, 0] = 5; go = lambda: still(c)[0].index_fill(1, torch.tensor([0]), 5.0)
    if 'pickup' in c.t: q = c.t['pickup']; q.p = torch.zeros_like(q.p); q.p[:, 1] = 1; q.cum = q.p.cumsum(1)
    d = c.t['dribble']; d.p = torch.zeros_like(d.p); d.p[:, 0] = 1; d.cum = d.p.cumsum(1)
    for _ in range(5): c.step(go(), *still(c)[1:])
    p = c.p[:, 0].clone()
    for _ in range(5): c.step(go(), *still(c)[1:])
    far = size(c.p[:, 0] - p).max().item(); run, what, to, pace = still(c); what[:, 0] = 1; c.step(run, what, to, pace); return far, (c.mode == K.HELD).float().mean().item()

def throw(cls, numbers, n=2000):   # a slow bounce pass to where a man will be when it comes down, 0.75 s later: how often nobody has it though the odds said caught
    c = stage(cls, n, numbers); c.p[:, 1] = torch.tensor([4.5, 1.75]); c.v[:, 1, 1] = -5.0; miss = torch.zeros(n, dtype=torch.bool)
    for k in ('pass', 'passMid'):
        if k in c.t: q = c.t[k]; q.p = torch.zeros_like(q.p); q.p[:, 0] = 1; q.cum = q.p.cumsum(1)
    for s in range(12): run, what, to, pace = still(c); run[:, 1, 1] = -5; what[:, 0] = s == 0; to[:, 0] = torch.tensor([4.5, -2.0]); pace[:] = 6; c.step(run, what, to, pace); miss |= c.event == EV['nobody there for the pass']
    return miss.float().mean().item()

def line(cls, numbers, n=2000):   # a miss that comes down over the line: how often it is whistled at once; a man with the ball 5 cm inside the line: how often he is not
    c = stage(cls, n, numbers); c._set(c.row >= 0, mode=K.MISSED, owner=-1, timer=0.05, off=torch.tensor([13.0, -7.9]), rim=True); c.step(*still(c)); c.step(*still(c)); a = (c.mode == K.DEAD).float().mean().item()
    c = stage(cls, n, numbers); c.p[:, 0] = torch.tensor([0.0, -7.45]); c.step(*still(c)); return a, (c.mode != K.DEAD).float().mean().item()

def m135(numbers):
    off = lambda k: type('No' + k, (Court,), {k: False}); bad = 0; print('M135, each against what the game does, and against a court with that piece turned off (which must fail)')
    if Court(1, numbers=numbers).made_up: print('   the made-up numbers hold none of it: nothing to check'); return 0
    for name, f, ok, k in (('a sprint is stopped in 0.2 to 0.3 s: {:.1f} s', lambda c: (stop(c, numbers),), lambda a: 0.15 < a < 0.35, 'LEGS'), ('a sprint turned sharply keeps no more than the game\'s best tenth, or 0.1 more: {:+.2f}', lambda c: (turn(c, numbers),), lambda a: a <= 0.1, 'LEGS'),
                           ('a jump shot leaves the hand after 0.3 to 0.5 s ({:.2f}), judged by where his man is then (off by {:.2f} m)', lambda c: shot(c, numbers), lambda a, b: 0.3 <= a <= 0.5 and b < 0.02, 'SHOT_TIME'), ('a bounce that got away: he comes {:.2f} m further, and cannot pass: {:.0%}', lambda c: away(c, numbers), lambda a, b: a < 0.01 and b == 0, 'GETS_AWAY'),
                           ('a good slow throw to where a man will be falls: {:.1%}', lambda c: (throw(c, numbers),), lambda a: a < 0.01, 'CATCH'), ('over the line: a miss whistled in the air {:.0%}, a man with a foot on it let go {:.0%}', lambda c: line(c, numbers), lambda a, b: a < 0.5 and b == 0, 'LINES')):
        x, y = f(Court), f(off(k)); good, caught = ok(*x), not ok(*y); bad += (not good) + (not caught); print('   ' + ('ok   ' if good else 'WRONG'), name.format(*x), '| without it:', name.split(':', 1)[-1].strip().format(*y) if ':' in name and name.count('{') == name.split(':', 1)[-1].count('{') else ', '.join(f'{v:.2f}' for v in y), '(as it should be)' if caught else '(THE CHECK MISSED IT)')
    return bad

# ---- M138: jumping, reaching, a ball that flies ----
def flies(numbers, n=400, broken=False):   # a man at full speed who jumps and at once asks to run the other way: how far off his line he lands, m
    c = stage(Court, n, numbers); c._set(c.row >= 0, owner=1); c.v[:, 0, 0] = 6; was = H.legs; H.legs = (lambda c, dt: torch.ones_like(c.since)) if broken else was; run, what, to, pace = still(c); run[:, 0, 0] = -6; hop = torch.zeros(n, 10); hop[:, 0] = 1; p = c.p[:, 0].clone(); t = 0
    while t == 0 or H.aloft(c, 0.0)[0, 0]: c.step(run, what, to, pace, hop if t == 0 else None); t += 1
    H.legs = was; return (c.p[:, 0] - p - torch.tensor([6.0 * t * K.DT, 0])).norm(dim=-1).max().item()
def lane(numbers, off, far=0.0, n=200):   # a throw over 7 m past a man who stands `off` m beside its line, half way: how often he has it
    c = stage(Court, n, numbers); c.h = {**c.h, 'hands': {**c.h['hands'], 'near': c.h['hands']['near'] + far}}; c.p[:, 0] = torch.tensor([-3.5, 0.0]); c.p[:, 1] = torch.tensor([3.5, 0.0]); c.p[:, 5] = torch.tensor([0.0, off]); got = torch.zeros(n, dtype=torch.bool)
    for s in range(12): run, what, to, pace = still(c); what[:, 0] = s == 0; to[:, 0] = torch.tensor([3.5, 0.0]); c.step(run, what, to, pace); got |= c.event == EV['pass taken by the other side']
    return got.float().mean().item()
def stopped(numbers, up, n=1000, deaf=False):   # a jump shot from 5 m, a man 0.8 m in front of it who leaves the floor `up` s after it begins (None: never): how much he bothers it, and how often he blocks it
    c = stage(Court, n, numbers); c.p[:, 0] = torch.tensor([RING - 5, 0.0]); c.p[:, 5] = torch.tensor([RING - 4.2, 0.0]); k = c.t['kind']; k.p = torch.zeros_like(k.p); k.p[:, 0] = 1; k.cum = k.p.cumsum(1); bl = torch.zeros(n, dtype=torch.bool)
    for s in range(12): run, what, to, pace = still(c); what[:, 0] = 2 * (s == 0); hop = torch.zeros(n, 10); hop[:, 5] = float(up is not None and s == round(up / K.DT) and not deaf); c.step(run, what, to, pace, hop); bl |= c.event == EV['blocked']
    return c.contest.mean().item(), bl.float().mean().item()

def m138(numbers):
    c = Court(1, numbers=numbers); bad = 0; print('M138, each against what it should be, and broken on purpose (which must fail)')
    if not c.high: print('   no height here: nothing to check'); return 0
    x = c.h['contest, against the log']; print(f"   the contest worked out from the recorded tracks against what the game's own log says, {x['n']} shots: {x['middle difference']} off in the middle, one in ten by {x['one in ten over']} or more", 'ok' if x['one in ten over'] <= 0.1 else 'WRONG'); bad += x['one in ten over'] > 0.1
    for name, f, ok in (('who is in the air cannot turn: {:.3f} m off his line when he lands', lambda b: (flies(numbers, broken=b),), lambda a: a < 0.01), ('a man 0.6 m beside a throw has it {:.0%}, one 0.75 m beside it {:.0%}', lambda b: (lane(numbers, 0.6, 0.15 * b), lane(numbers, 0.75, 0.15 * b)), lambda a, b: a == 1 and b == 0),
                        ('in front of a jump shot: he stays down, bothers it {:.2f}, blocks {:.0%}; up with it {:.2f}, {:.0%}', lambda b: (*stopped(numbers, None), *stopped(numbers, 0.1, deaf=b)), lambda a, b, c, d: c > a + 0.1 and d > b)):
        x, y = f(False), f(True); good, caught = ok(*x), not ok(*y); bad += (not good) + (not caught); print('   ' + ('ok   ' if good else 'WRONG'), name.format(*x), '| broken:', ', '.join(f'{v:.2f}' for v in y), '(as it should be)' if caught else '(THE CHECK MISSED IT)')
    return bad

class Keeps(Court): CHANGES = False    # a shot begun is always let go
class Grounded(Court):                 # who is up in the air keeps the ball, as before M150
    def step(s, run, what, to, pace, jump=None): return super().step(run, torch.where(H.aloft(s, 0.0), 0, what), to, pace, jump)
def turned(cls, numbers, n=20000):     # he shoots from 2.5 m, a man 1 m off him: how often he passes out of it, against what the tables say; how far from his own place the ball sets out; how often it is caught
    c = stage(cls, n, numbers); c.p[:, 0] = torch.tensor([RING - 2.5, 0.0]); c.p[:, 5] = torch.tensor([RING - 3.5, 0.0]); c.p[:, 1] = torch.tensor([6.0, 2.0]); c.p[:, 2] = torch.tensor([7.0, -5.0]); c.ball = c.p[:, 0].clone(); f = c.facts(c.owner); kind = torch.zeros(n, dtype=torch.long); none = lambda x: torch.full((n,), x)
    out = torch.zeros(n, dtype=torch.bool); got = out.clone(); far = 0.0; want = 0.0
    for s in range(25):
        run, what, to, pace = still(c); what[:, 0] = 2 * (s == 0); c.step(run, what, to, pace)
        if s == 0: kind = c.kind.clone()
        go = (c.event == EV['lets it go']) & ~out
        if go.any(): far = max(far, (c.ball - c.p[:, 0])[go].norm(dim=-1).max().item())
        out |= go; got |= out & (c.event == EV['caught'])
    for i, k in enumerate(K.SHOTS):
        t = c.t[k + 'Ends']; u = (torch.arange(2000) + 0.5) / 2000; want += (t.draw({q: v[:1].expand(2000) for q, v in f.items() if not q.startswith('_')}, u) == 1).float().mean().item() * (kind == i).float().mean().item()
    return out.float().mean().item(), want, far, got.sum().item() / max(1, out.sum().item())
def aloft(cls, numbers):               # up in the air with the ball in his hands he throws it to a man 5 m off: how often it gets there
    c = stage(cls, 500, numbers); c.p[:, 1] = torch.tensor([5.0, -2.0]); c.since[:, 0] = 0.2; c.v0[:, 0] = c.leap[:, 0]; run, what, to, pace = still(c); what[:, 0] = 1; to[:, 0] = c.p[:, 1]; got = torch.zeros(500, dtype=torch.bool)
    for s in range(12): c.step(run, what if s == 0 else what * 0, to, pace); got |= c.event == EV['caught']
    return got.float().mean().item()

def m150(numbers):
    c = Court(1, numbers=numbers); bad = 0; print('M150')
    if not c.high: print('   no height here: nothing to check'); return 0
    import os, tempfile; q = json.load(open(c.file, encoding='utf8')); q.pop('high'); q['madeUp'] = False; file = os.path.join(tempfile.mkdtemp(), 'no-height.json'); json.dump(q, open(file, 'w')); said = {}
    for high in (True, False):
        C = type('C', (Court,), {'HEIGHT': high})
        try: C(1, numbers=file); said[high] = 'taken'
        except ValueError as e: said[high] = 'refused' if 'holds no height' in str(e) else str(e)
    os.remove(file); ok = said == {True: 'refused', False: 'taken'}; bad += not ok; print('   ' + ('ok   ' if ok else 'WRONG'), f"numbers without height: {said[True]}; asked for flat on purpose (HEIGHT = False): {said[False]}")
    if not c.changes: print('   the numbers do not say how often a shot is passed out of: no more to check'); return bad
    good = lambda a, w, far, got: abs(a - w) < 0.015 and 0.05 < w and far < 0.5 and got > 0.8; x, y = turned(Court, numbers), turned(Keeps, numbers); ok, caught = good(*x), not good(*y); bad += (not ok) + (not caught); print('   ' + ('ok   ' if ok else 'WRONG'), f'a shot begun with a man on him: passed out of {x[0]:.1%}, the tables say {x[1]:.1%}; it sets out {x[2]:.2f} m from him at most; caught {x[3]:.0%} | broken: {y[0]:.1%}', '(as it should be)' if caught else '(THE CHECK MISSED IT)')
    x, y = aloft(Court, numbers), aloft(Grounded, numbers); ok, caught = x > 0.95, y < 0.5; bad += (not ok) + (not caught); print('   ' + ('ok   ' if ok else 'WRONG'), f'up in the air he throws it to a man 5 m off: there {x:.0%} | broken: {y:.0%}', '(as it should be)' if caught else '(THE CHECK MISSED IT)'); return bad

def draws(numbers, n=100000, seed=7):
    torch.manual_seed(seed); bad = 0; c = Court(1024, seed=seed, numbers=numbers); print('odds from', c.file, '(MADE UP)' if c.made_up else ''); Z = lambda x: math.sqrt(x)
    def compare(name, tally, p, what):
        N = tally.sum(1, keepdim=True).double(); use = N.squeeze(1) >= 100; q = p.double().cpu(); e = tally.double() / N.clamp(min=1); sd = (q * (1 - q) / N.clamp(min=1)).sqrt()
        z = ((e - q).abs() - 0.5 / N.clamp(min=1)) / sd.clamp(min=1e-9); z = torch.where(sd > 0, z, torch.where((e - q).abs() > 1e-6, 99.0, 0.0))
        lam = (N * q).clamp(min=1e-12); hits = tally.double(); rare = (lam < 25) & (hits > lam); chance = torch.special.gammainc(hits.clamp(min=1), lam)   # few expected: the bell curve does not hold, so the chance of this many or more, counted exactly (Poisson)
        z = torch.where(rare & (q > 0), torch.where(chance < 3.4e-6, 99.0, torch.minimum(z, torch.full_like(z, 4.4))), z)[use]; N0 = int(N.sum().item()); k = z.numel(); lim = 4.5   # some thousand odds are compared: 4.5 spreads is about 1 in 150,000
        w = (e - q).abs()[use].max().item() if k else 0; miss = int((z > lim).sum()); print(f'  {name:11} {what}: {N0:>9,} draws, {int(use.sum())} of {p.shape[0]} cells with 100 or more; worst {100 * w:.2f} points off, worst {z.max().item() if k else 0:.1f} spreads; too far off: {miss}'); return miss
    for t in c.t.values():
        t.tally = torch.zeros(t.cells, t.k, dtype=torch.long); f = {}; left = torch.randint(t.cells, (n,)); cells = left.clone()
        for name, inner, k in reversed(t.axes):   # a fact from the middle of each cell
            i = left % k; left = left // k; e = torch.cat([inner[:1] - 1, inner, inner[-1:] + 1]) if k > 1 else torch.tensor([0.0, 1.0]); f[name] = ((e[:-1] + e[1:]) / 2)[i]
        t.draw(f, torch.rand(n)); assert (t.tally.sum(1) == torch.bincount(cells, minlength=t.cells)).all(), t.name + ': a draw from the wrong cell'
        bad += compare(t.name, t.tally, t.p, 'by itself'); t.tally = torch.zeros(t.cells, t.k, dtype=torch.long)
    for P in (Random, Chase):
        pl = P(c)
        for _ in range(1000): c.step(*pl.act(c.see()))
    for t in c.t.values(): bad += compare(t.name, t.tally, t.p, 'in play  ')
    return bad

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('--draws', action='store_true'); a.add_argument('--m135', action='store_true', help='only what M135 added'); a.add_argument('--m138', action='store_true', help='only what M138 added'); a.add_argument('--m150', action='store_true', help='only what M150 added'); a.add_argument('--numbers'); a.add_argument('--seed', type=int, default=7); a.add_argument('--games', type=int, default=256); a.add_argument('--steps', type=int, default=1000); a = a.parse_args(); t0 = time.time(); fails = 0
    if a.draws: fails = draws(a.numbers, seed=a.seed)
    elif a.m135: fails = m135(a.numbers)
    elif a.m138: fails = m138(a.numbers)
    elif a.m150: fails = m150(a.numbers)
    else:
        def told(name, f, want): ok = all(f[k] <= LIMIT[k] for k in f); print(f'{name:34}', '  '.join(f'{k} {v:.4f}' if isinstance(v, float) else f'{k} {v}' for k, v in f.items()), ' ', 'ok' if ok else 'WRONG', '' if want is None else '(as it should be)' if not ok and f[want] > LIMIT[want] else '(THE CHECK MISSED IT)'); return ok if want is None else (not ok and f[want] > LIMIT[want])
        print(f'{a.games} games, {a.steps} steps. speed: m/s over the top speed; jump: m over his own jump; reach: m a ball was taken beyond the hands of him who took it; overlap: m; state: balls in a wrong state or with a wrong owner; points: not matched by a basket; seed: games that differ between two runs')
        for P in (Random, Chase):
            mk = lambda: Court(a.games, seed=11, numbers=a.numbers); f, c, info = rules(mk, P, a.steps); f['seed'] = same(mk, P, a.steps); fails += not told('the court, ' + P.__name__, f, None)
            print('   ', info, {k: int(v) for k, v in c.count.items()})
        for B, k in ((Fast, 'speed'), (Through, 'overlap'), (Twice, 'state'), (Extra, 'points'), *(((High, 'jump'), (Long, 'reach')) if Court(1, numbers=a.numbers).high else ())): fails += not told('broken on purpose: ' + k, rules(lambda: B(a.games, seed=11, numbers=a.numbers), Random, 300)[0], k)
        fails += not told('broken on purpose: seed', dict(seed=same(lambda: Dice(a.games, seed=11, numbers=a.numbers), Random, 100)), 'seed')
        fails += not told('short games, so that many end', rules(lambda: Court(a.games, seed=12, numbers=a.numbers, game_seconds=15), Random, 500)[0], None)
        d = seats(a.numbers); print(f'the same eyes from every seat and either end: largest difference {d:.6f}', 'ok' if d < 1e-3 else 'WRONG'); fails += d >= 1e-3
        w, k = pushed(); print(f'a man who stands with {k:.0f} others up against him is moved {w:.4f} m', 'ok' if w < 0.01 else 'WRONG'); fails += w >= 0.01
        fails += m135(a.numbers)
        fails += m138(a.numbers)
        fails += m150(a.numbers)
    print('ALL OK' if not fails else f'{fails} WRONG', f'({time.time() - t0:.0f} s)'); sys.exit(1 if fails else 0)
