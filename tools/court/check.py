# Checks of the fast court (M119).   python check.py                     the rules of the court, on the CPU: 256 games, 1,000 steps, and each check shown to fail on a court broken on purpose
#                                    python check.py --draws [--numbers numbers.json]   are the tables drawn as they say: 100,000 draws a table, and in play (M119 line 4)
import argparse, math, sys, time, torch
import court as K
from court import Court, Random, Chase, EV, size

def rules(make, players, steps):
    """plays and returns what was found wrong, a number each: 0 is right"""
    c = make(); pl = players(c); worst = dict(speed=0.0, overlap=0.0); bad = 0; got = torch.zeros(2, dtype=torch.long); told = 0; n = 0
    top = max(c.free['top'], c.withball['top'])
    for _ in range(steps):
        p0, g0 = c.p.clone(), c.gameN.clone(); points, done = c.step(*pl.act(c.see())); same = c.gameN == g0
        worst['speed'] = max(worst['speed'], (size(c.p - p0)[same] / K.DT).max().item() - top)
        r = (c.p.unsqueeze(2) - c.p.unsqueeze(1)).square().sum(-1).sqrt().masked_fill(torch.eye(10, dtype=torch.bool), 9); worst['overlap'] = max(worst['overlap'], c.D - r.min().item())
        has = (c.mode == K.HELD) | (c.mode == K.THROW); at = (c.ball - c.p[c.row, c.owner.clamp(min=0)]).norm(dim=-1) < 1e-3
        ok = (c.mode >= 0) & (c.mode <= 6) & torch.where(has, (c.owner >= 0) & (c.owner <= 9) & at, c.owner == -1); bad += (~ok).sum().item()
        got += points.sum(0); told += 2 * (c.event == EV['two points']).sum().item() + 3 * (c.event == EV['three points']).sum().item(); n += 1
    book = (c.baskets * torch.tensor([2, 3])).sum(-1)
    return dict(speed=worst['speed'], overlap=worst['overlap'], state=bad, points=abs(got.sum().item() - told) + (book - c.score).abs().sum().item()), c, dict(points=got.sum().item(), possessions=c.possN.sum().item())

def same(make, players, steps=1000):   # how many of the 256 games differ between two runs of one seed
    end = []
    for _ in range(2):
        c = make(); pl = players(c)
        for _ in range(steps): c.step(*pl.act(c.see()))
        end.append(torch.cat([c.p.flatten(1), c.ball, c.score.float(), c.possN.unsqueeze(1).float()], 1))
    return (end[0] != end[1]).any(1).sum().item()

class Fast(Court):      # a man gets half a metre for nothing now and then
    def _bodies(s, run): super()._bodies(run); s.p = s.p.clone(); s.p[0, 3, 0] += 0.5 if s.steps % 100 == 0 else 0
class Through(Court):   # bodies pass through each other
    def _bodies(s, run): D = s.D; s.D = 0.0; super()._bodies(run); s.D = D
class Twice(Court):     # the passer keeps the ball he has thrown
    def _pass(s, m, f, to, pace): o = s.owner; super()._pass(m, f, to, pace); s.owner = torch.where(m, o, s.owner)
class Extra(Court):     # a basket counts one too many
    def _goal(s, m, u): super()._goal(m, u); s.score = s.score + m.unsqueeze(-1).long()
class Dice(Court):      # the dice are not the seed's
    def rand(s, *sh): return torch.rand(s.B, *sh)
LIMIT = dict(speed=1e-3, overlap=0.05, state=0, points=0, seed=0)

def seats():   # what a man sees does not depend on which seat he sits in, nor on which end his side attacks
    c = Court(64, seed=5); pl = Random(c)
    for _ in range(200): c.step(*pl.act(c.see()))
    a = c.flat(c.see()); order = torch.tensor([7, 5, 9, 6, 8, 3, 0, 4, 2, 1]); back = torch.argsort(order)   # seat k now holds the man of seat order[k], the sides changed over, the court turned round
    c.p, c.v, c.ball, c.bv = -c.p[:, order], -c.v[:, order], -c.ball, -c.bv; c.owner = torch.where(c.owner >= 0, back[c.owner.clamp(min=0)], c.owner); c.man = torch.where(c.man >= 0, back[c.man.clamp(min=0)], c.man)
    c.poss, c.last, c.score = 1 - c.poss, 1 - c.last, c.score.flip(1)
    return (c.flat(c.see()) - a[:, order]).abs().max().item()

def pushed():   # nine men run at one who stands with the ball in his hands: how far he is moved, m
    c = Court(256, seed=6); pl = Chase(c); c._set(torch.ones(256, dtype=torch.bool), mode=K.HELD, owner=2, poss=0, last=0); c.v[:, 2] = 0; p0 = c.p[:, 2].clone(); worst = 0.0; still = torch.ones(256, dtype=torch.bool); near = 0
    for _ in range(60):
        run, what, to, pace = pl.act(c.see()); run[:, 2] = 0; what[:, 2] = 0; c.step(run, what, to, pace); still &= (c.mode == K.HELD) & (c.owner == 2); near = max(near, ((c.p - p0.unsqueeze(1)).norm(dim=-1) < 0.8).sum(1).float().max().item() - 1)
        if still.any(): worst = max(worst, (c.p[:, 2] - p0)[still].norm(dim=-1).max().item())
    return worst, near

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
    a = argparse.ArgumentParser(); a.add_argument('--draws', action='store_true'); a.add_argument('--numbers'); a.add_argument('--seed', type=int, default=7); a.add_argument('--games', type=int, default=256); a.add_argument('--steps', type=int, default=1000); a = a.parse_args(); t0 = time.time(); fails = 0
    if a.draws: fails = draws(a.numbers, seed=a.seed)
    else:
        def line(name, f, want): ok = all(f[k] <= LIMIT[k] for k in f); print(f'{name:34}', '  '.join(f'{k} {v:.4f}' if isinstance(v, float) else f'{k} {v}' for k, v in f.items()), ' ', 'ok' if ok else 'WRONG', '' if want is None else '(as it should be)' if not ok and f[want] > LIMIT[want] else '(THE CHECK MISSED IT)'); return ok if want is None else (not ok and f[want] > LIMIT[want])
        print(f'{a.games} games, {a.steps} steps. speed: m/s over the top speed; overlap: m; state: balls in a wrong state or with a wrong owner; points: not matched by a basket; seed: games that differ between two runs')
        for P in (Random, Chase):
            mk = lambda: Court(a.games, seed=11, numbers=a.numbers); f, c, info = rules(mk, P, a.steps); f['seed'] = same(mk, P, a.steps); fails += not line('the court, ' + P.__name__, f, None)
            print('   ', info, {k: int(v) for k, v in c.count.items()})
        for B, k in ((Fast, 'speed'), (Through, 'overlap'), (Twice, 'state'), (Extra, 'points')): fails += not line('broken on purpose: ' + k, rules(lambda: B(a.games, seed=11, numbers=a.numbers), Random, 300)[0], k)
        fails += not line('broken on purpose: seed', dict(seed=same(lambda: Dice(a.games, seed=11, numbers=a.numbers), Random, 100)), 'seed')
        fails += not line('short games, so that many end', rules(lambda: Court(a.games, seed=12, numbers=a.numbers, game_seconds=15), Random, 500)[0], None)
        d = seats(); print(f'the same eyes from every seat and either end: largest difference {d:.6f}', 'ok' if d < 1e-3 else 'WRONG'); fails += d >= 1e-3
        w, k = pushed(); print(f'a man who stands with {k:.0f} others up against him is moved {w:.4f} m', 'ok' if w < 0.01 else 'WRONG'); fails += w >= 0.01
    print('ALL OK' if not fails else f'{fails} WRONG', f'({time.time() - t0:.0f} s)'); sys.exit(1 if fails else 0)
