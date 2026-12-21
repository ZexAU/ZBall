# THE MIRROR (M137): the same real moments in the game and on the fast court (court.py), side by side. It says what the court gets right and what wrong, and by how much; it changes nothing.
#
#   python tools/court/mirror.py <folder of games> [...]        the report, and <out>/mirror.html: the ten worst moments drawn from above, and every line with its splits
#       [--games 40] [--copies 50] [--seeds 1-400] [--out stall-runs/mirror] [--numbers numbers.json] [--device cpu|cuda] [--jobs 0: every core] [--all] (prints the splits that are close enough too)
#   ... --check                                                 the mirror itself checked: the game held against itself (half the games against the other half), the court against
#                                                               itself, and the court broken on purpose three ways, each to be caught on its own line. Exit code 1 if not.
#
# The folders are a night of tools/stall-hunt.js (track and logs). tools/court/mirror.js reads the moments out of them (what each is stands at its top).
#
# HOW A MOMENT IS PLAYED. The court is set to the start: where the ten were, how each moved, where the ball was. Then every man is made to run as he really did (drive(), below: he
# asks for the run that would bring him to where he really was two tenths of a second later; whether he can is up to the court's bodies), and what follows is the court's own. --copies times, with
# other dice. Each mechanic starts where the court's own piece of it starts, so that a fault shows on its own line and not on the next one's:
#   the shot        at the start of the shot or the gather. Where a miss comes down: of the shots missed in both.
#                   With height (M138) which shot it is and when it leaves his hand are the real ones, as the others jumped at that very shot; which one the court would have drawn, and how long it would have taken, have lines of their own.
#   the rebound     at the ring, with the real miss: where and when it came down is given (the men ran there because it did), who gets it and when is the court's.
#   the loose ball  as it comes loose, with its real speed; the pass at the release, with its real aim and pace; the dribble a second at a time.
# "on their spots" is the same with every man put exactly where he really was: when that is right and the plain one wrong, the bodies are what is wrong, not the ball.
#
# CLOSE ENOUGH (the Mediator's rule, M137): within 2 points over all moments of a mechanic, and within 5 in every split with 200 moments or more.
#   ok         within the rule                    ok?  within it, but too few moments to be sure: chance alone could move it by 2 points
#   WRONG      outside it, and by more than chance (beyond())         more?  outside it, but chance could do that: more moments are needed, not a wider rule
# The spread is that of the difference, game by game. A moment counts once however many copies of it are played.
#
# HEIGHT (M138). On a court with height every man also leaves the floor when he really did, as high as he really went (jumps(), below), a miss leaves the ring as the real one did, a loose ball has its real height; who has it is then the hands' alone. Nothing is drawn in
# these moments, so each is played once; --flat plays the court without height, as it was.
# --chase: a rebound or loose ball that the court's man just missed lies there, as the others ran on as they really did, when somebody already had it. With this the nearest man of each side then goes for it: how much of "nobody" is that.
#
# WHEN THE COURT LEARNS SOMETHING (M138, M135): drive() is the one place where the men get their orders: feet[k] there is how high each man's feet really were, for the jump. NOT_IN_SIM lists what the
# court has no word for yet: take a line out of it, and give it one in lines(), when it does.
import argparse, json, math, os, subprocess, sys, time
os.environ.setdefault('OMP_WAIT_POLICY', 'PASSIVE')   # beside other work on the same machine, threads that wait by spinning stop everything
from statistics import NormalDist
import numpy as np, torch
import court as K, height as H
from court import Court, EV, EVENTS, DT, RING, HELD, PASS, MISSED, LOOSE, THROW
if os.environ.get('ZBALL_FLAT'): Court.HEIGHT = False   # --flat, in the processes that do the work
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
ENDS = {   # which of the court's events ends a moment, and what it is called
    'pass': {'caught': 'caught', 'picked up': 'loose', 'pass taken by the other side': 'stolen', 'pass knocked loose': 'loose', 'nobody there for the pass': 'loose', 'out of bounds': 'out'},
    'shot': {'two points': 'in', 'three points': 'in', 'blocked': 'blocked', 'missed': 'missed', 'picked up': 'blocked', 'out of bounds': 'blocked', 'lets it go': 'passed', 'lost on the dribble': 'poked'},   # a blocked ball can be picked up in the step it is blocked, and only the last thing of a step is told
    'rebound': {'picked up': 'has', 'out of bounds': 'out'}, 'loose': {'picked up': 'has', 'out of bounds': 'out'},
    'dribble': {'stolen off the dribble': 'lost', 'lost on the dribble': 'lost', 'out of bounds': 'out', 'has to pick it up': 'picked'}, 'body': {}}
ENDS['throwin'] = ENDS['pass']
NAMES = ['', 'caught', 'stolen', 'loose', 'out', 'in', 'blocked', 'missed', 'has', 'lost', 'picked', 'passed', 'poked']
LENGTH = {'pass': 20, 'throwin': 20, 'shot': 35, 'rebound': 35, 'loose': 35, 'dribble': 10, 'body': 20}   # tenths of a second


# ---- the men's orders ----
CHASE = bool(os.environ.get('ZBALL_CHASE'))
AHEAD = 2
def drive(c, at, k):
    """The run each man asks for in step k (1, 2, ...), in the court's own door (his own view): the straight run that brings him, in AHEAD steps, to where he really was then. at: (B, 10, STEPS + 1, 3) x, z, feet.
    Two steps ahead, not one: he knows where he is going, as the real man did, and so can begin to brake and bend in time. Of 1, 2, 3 and 4 the one that keeps most men within 0.3 m at 0.5 s (85, 89, 86, 76%); with
    legs as strong as they like, the men are on their spots nearly all the time (M137 Results), so what is missing is the court's bodies and not this line."""
    j = min(k + AHEAD - 1, at.shape[2] - 1); return (at[:, :, j, :2] - c.p) / (AHEAD * DT) * c.sgn.view(1, 10, 1)



def jumps(c, at):
    """when each man really left the floor and how fast, for step's fifth word: (B, 10, STEPS) the share of that step left when he did (0: he did not), and his take-off speed, read off how high he came. at as in drive(). Who is in the air at the start is put there."""
    f = at[..., 2]; n = f.shape[2]; g = H.G; up = f > 0.02; peak = f.clone()
    for i in range(n - 2, -1, -1): peak[:, :, i] = torch.where(up[:, :, i], torch.maximum(f[:, :, i], torch.where(up[:, :, i + 1], peak[:, :, i + 1], f[:, :, i])), f[:, :, i])   # the highest he is from here until he lands
    v0 = (2 * g * (peak + 0.005).clamp(min=0.05)).sqrt(); t = (v0 - (v0 * v0 - 2 * g * f).clamp(min=0).sqrt()) / g; go = up[:, :, 1:] & ~up[:, :, :-1]
    first = up[:, :, 0]; rising = f[:, :, 1] > f[:, :, 0]; v = torch.where(rising, v0[:, :, 0], torch.maximum(v0[:, :, 0], c.leap)); top = v / g; down = top + ((v * v / 2 / g - f[:, :, 0]).clamp(min=0) * 2 / (g * H.FALL)).sqrt()
    c.since = torch.where(first, torch.where(rising, t[:, :, 0], down), c.since); c.v0 = torch.where(first, v, c.v0); return torch.where(go, (t[:, :, 1:] / DT).clamp(0.01, 1), 0.0), v0[:, :, 1:]


def play(make, k, M, at, v, copies, device, seed, pin=False):
    """Plays the moments M (all of kind k), copies times each. Back: what ended each (a place in NAMES, 0: nothing did), in which tenth, who had the ball then, and what else a kind asks for."""
    n, res = len(M), []; most = max(1, 60000 // copies)
    for a in range(0, n, most):
        m = M[a:a + most]; b = len(m); B = b * copies; rep = lambda x, t=torch.float32: torch.as_tensor(np.asarray(x), dtype=t, device=device).repeat_interleave(copies, 0)
        c = make(B, seed + a); on = torch.ones(B, dtype=torch.bool, device=device); A = rep(at[a:a + most].astype(np.float32) / 100); V = rep(v[a:a + most]); by, side = rep([x['by'] for x in m], torch.long), rep([x['side'] for x in m], torch.long); ball = rep([x['b'] for x in m])
        c.p, c.v = A[:, :, 0, :2].clone(), V.clone()
        base = dict(poss=side, last=side, shot=24.0, clock=1e6, runs=False, after=False, rim=False, event=0, age=0.0, timer=0.0, timer2=0.0, man=by, plan=0, fromthrow=False)
        what = torch.zeros(B, 10, dtype=torch.long, device=device); to = torch.zeros(B, 10, 2, device=device); pace = torch.zeros(B, 10, device=device)
        if k in ('pass', 'throwin', 'shot', 'dribble'):
            c._set(on, **base, mode=THROW if k == 'throwin' else HELD, owner=by, ball=c.at(c.p, by), bv=0.0)
            if k == 'throwin': c._set(on, timer=5.0)
            if k == 'shot': what[c.row, by] = 2
            if k in ('pass', 'throwin'): what[c.row, by] = 1; to[:] = (rep([x['to'] for x in m]) * c.side[side].unsqueeze(-1)).unsqueeze(1); pace[:] = rep([x['pace'] for x in m]).unsqueeze(1)
        elif k == 'rebound':
            off, fall = rep([x['to'] for x in m]), rep([max(x['fall'], 1e-3) for x in m]); ring = ball[:, :2]
            c._set(on, **{**base, 'rim': True, 'timer': fall}, mode=MISSED, owner=-1, ball=ring, came=ring, aim=ring, off=off, bv=(off - ring) / fall.clamp(min=DT).unsqueeze(-1))
        elif k == 'loose': c._set(on, **base, mode=LOOSE, owner=-1, ball=ball[:, :2], bv=ball[:, 2:4])
        else: c._set(on, **base, mode=torch.where(by >= 0, HELD, K.DEAD), owner=by, ball=c.p[:, 0], bv=0.0)
        if c.high:
            leave, fast = jumps(c, A); c.lock = c.lock * 0; hands = c.h['hands']
            if k == 'shot': c.since = torch.where(K.hot(by, 10), H.NOT, c.since)   # the shot itself takes him up
            if k == 'shot':
                real, know, kd, rel = rep(['rel' in m for m in m], torch.bool), torch.ones(B, dtype=torch.bool, device=device), rep([['jump', 'layup', 'dunk'].index(m['kind']) for m in m], torch.long), rep([m.get('rel', 0) for m in m]); own = {}
                def which(f, u, w=None, old=c.t['kind'].draw): own['kind'] = old(f, u, w); own['time'] = torch.zeros(B, device=device); return torch.where(know, kd, own['kind'])
                c.t['kind'].draw = which
                for i_, q in enumerate(K.SHOTS):
                    def last(f, u, w=None, old=c.t[q + 'Time'].draw, i_=i_): x = old(f, u, None); own['time'] = torch.where(own['kind'] == i_, x, own['time']); return torch.where(real, rel, x)
                    c.t[q + 'Time'].draw = last
            if k == 'rebound': x = rep([m.get('off') or [0, m['b'][0], H.RIM_Y, 0, (m['to'][0] - m['b'][0]) / max(m['fall'], 0.1), 4.9 * m['fall'] - 4.5, m['to'][1] / max(m['fall'], 0.1)] for m in m]); c._set(on, iron=x[:, 0], ball=x[:, [1, 3]], y=x[:, 2], bv=x[:, [4, 6]], vy=x[:, 5])
            if k == 'pass' and c.changes:   # M150: a pass out of a shot: he is in one, and throws it now, from as high as he did and to where he did
                q = rep(['arms' in m for m in m], torch.bool); c._set(q, mode=K.SHOTUP, begun=True, man=by, owner=-1, timer=9.0, long=9.0, turn=0.0, turn_y=rep([m.get('arms', 1.25) for m in m]), came=c.at(c.p, by), aim=c.at(c.p, by)); c.turn_to = torch.where(q.unsqueeze(1), to[:, 0] * c.side[side].unsqueeze(-1), c.turn_to); c._out_of(q)
            if k in ('rebound', 'loose'): opp = c.opps[by]; c.pair = torch.stack([by, torch.where(rep([m.get('g', -1) for m in m], torch.long) >= 0, rep([m.get('g', -1) for m in m], torch.long), opp[c.row, K.size(c.p.gather(1, opp.unsqueeze(-1).expand(-1, -1, 2)) - c.at(c.p, by).unsqueeze(1)).argmin(1)])], 1)
            if k in ('rebound', 'loose'): c.lock = torch.where(K.hot(by, 10), (hands['again'] - rep([m.get('let', 9.0) for m in m])).clamp(min=0).unsqueeze(1), c.lock)   # M150: who let it go may not touch it again for a while; without this the shooter under the basket took 12 in 100 rebounds that are his guard's
            if k == 'loose':
                c._set(on, y=ball[:, 4].clamp(min=H.R), vy=ball[:, 5]); how, hit = (rep([m['how'] == w for m in m], torch.bool) for w in ('poked', 'blocked')); H.wait(c, how, by, hands['lost']); H.wait(c, hit, by, hands['again'] - 0.2); opp = c.opps[by]; w = K.size(c.p.gather(1, opp.unsqueeze(-1).expand(-1, -1, 2)) - ball[:, :2].unsqueeze(1)).argmin(1); H.wait(c, how, opp[c.row, w], hands['poker']); H.wait(c, hit, opp[c.row, w], hands['poker'] - 0.2)   # a blocked ball is looked at from 0.2 s on
        code = torch.zeros(len(EVENTS), dtype=torch.long, device=device)
        for e, o in ENDS[k].items(): code[EV[e]] = NAMES.index(o)
        then = torch.zeros_like(code)
        for e, o in ENDS['pass'].items(): then[EV[e]] = NAMES.index(o)
        end, when, who = (torch.zeros(B, dtype=torch.long, device=device) for _ in range(3)); who -= 1; more = {}; far = []
        if k == 'shot': more = {'land': torch.zeros(B, device=device), 'fall': torch.zeros(B, device=device), 'peak': torch.zeros(B, device=device), 'con': torch.zeros(B, device=device) - 1}
        small = make(b, seed) if copies > 1 else None; first = torch.arange(b, device=device) * copies
        def together(run):   # the copies of a moment run alike until it ends (the court's bodies have no dice), and bodies are nine tenths of its work: the court's own _bodies, once a moment, for all its copies
            live = (end == 0).view(b, copies); i = first + live.float().argmax(1); same = torch.where(live, c.owner.view(b, copies), c.owner[i].unsqueeze(1)) == c.owner[i].unsqueeze(1); assert same.all(), k + ': copies of one moment differ in who has the ball before it has ended: play each on its own (together)'
            for q in ('mode', 'owner', 'man', 'aim', 'poss', 'age', 'timer', *(('since', 'v0') if c.high else ())): setattr(small, q, getattr(c, q)[i].clone())
            small._bodies(run[first]); c.p, c.v = small.p.repeat_interleave(copies, 0), small.v.repeat_interleave(copies, 0)
        if pin: c._bodies = (lambda run: None) if not c.high else lambda run: (setattr(c, 'was', A[:, :, now[0] - 1, :2]), setattr(c, 'p', A[:, :, now[0], :2].clone()))
        elif k == 'shot' and small is not None:   # M135: which shot it is, how long it takes and so where he goes is drawn for each copy: each is played on its own
            small.p = c.p[first].clone(); apart(small); c.p = small.p.repeat_interleave(copies, 0)
        elif small is not None: small.p, small.v = c.p[first].clone(), c.v[first].clone(); apart(small); c.p = small.p.repeat_interleave(copies, 0); c._bodies = together
        else: apart(c)   # bodies, and whatever is played once
        now = [0]
        for s in range(1, LENGTH[k] + 1):
            now[0] = s
            if pin and c.high: c.p, c.v = A[:, :, s - 1, :2].clone(), (A[:, :, s, :2] - A[:, :, s - 1, :2]) / DT; run = c.v
            elif pin: c.p, c.v = A[:, :, s, :2].clone(), (A[:, :, s, :2] - A[:, :, s - 1, :2]) / DT; run = c.v
            else: run = drive(c, A, s)
            if k == 'body': c.mode = torch.where(by >= 0, HELD, K.PASS); c.owner = by.clone(); c.man = by * 0 - 1; c.aim = c.ball * 0 + 99; c.plan = by * 0; c.stuck = c.stuck & False   # nothing happens to the ball: only the bodies are looked at
            up = ()
            if c.high: off = leave[:, :, s - 1]; run = torch.where((off > 0).unsqueeze(-1), (A[:, :, min(s + 1, A.shape[2] - 1), :2] - A[:, :, min(s, A.shape[2] - 2), :2]) / DT * c.sgn.view(1, 10, 1), run); up = (off,); c.leap = torch.where(leave[:, :, s - 1] > 0, fast[:, :, s - 1], c.leap)
            if k == 'shot' and c.changes:   # M150: a pass the court makes of a shot is not the real one, so the men ran for something else: the man it is for goes to where it was thrown, as a receiver does (M146)
                way = c.aim - c.at(c.p, c.man); go = way / ((K.size(c.aim - c.ball) / c.h['turn']['speed']).clamp(min=0.2)).unsqueeze(-1); run = torch.where((K.hot(c.man.clamp(min=0), 10) & ((c.mode == PASS) & (c.man >= 0)).unsqueeze(1)).unsqueeze(-1), go.unsqueeze(1) * c.sgn.view(1, 10, 1), run)
            if CHASE and c.high and k in ('rebound', 'loose'):   # --chase: from the moment it was over in the game, the nearest man of each side goes for a ball that is still free here
                over = rep([tenth(m['ot'] if m['ot'] is not None else 9) for m in m]) < s; to_ = c.ball + c.bv * 0.2; d = K.size(c.p - to_.unsqueeze(1)); near = torch.cat([K.hot(d[:, :5].argmin(1), 5), K.hot(d[:, 5:].argmin(1), 5)], 1); way = to_.unsqueeze(1) - c.p
                run = torch.where((near & over.unsqueeze(1)).unsqueeze(-1), way / K.size(way).unsqueeze(-1) * torch.minimum(K.size(way) / 0.2, torch.full_like(d, c.free['top'])).unsqueeze(-1) * c.sgn.view(1, 10, 1), run)
            c.step(run, what if s == 1 else what * 0, to, pace, *up); e = code[c.event]; new = (end == 0) & (e > 0)
            end = torch.where(new, e, end); when = torch.where(new, s, when); who = torch.where(new & (c.owner >= 0), c.owner, who)
            if k == 'shot':
                if c.high and s == 1: more['kind'], more['time'] = own['kind'], own['time']
                if c.high: more['con'] = torch.where(new & ((e == 5) | (e == 6) | (e == 7)), c.contest, more['con'])   # in, blocked, missed: of one never let go there is none
                w = new & (e == NAMES.index('missed'))
                if w.any(): ring = torch.stack([RING * c.side[side], torch.zeros(B, device=device)], -1); more['land'] = torch.where(w, (c.off - ring).norm(dim=-1), more['land']); more['fall'] = torch.where(w, c.timer2, more['fall']); more['peak'] = torch.where(w, (c.case[:, 2] + c.case[:, 5].clamp(min=0) ** 2 / 2 / H.G) if c.high else 0.0, more['peak'])
            if k == 'shot': more.setdefault('after', torch.zeros(B, dtype=torch.long, device=device)); more['after'] = torch.where((end == NAMES.index('passed')) & ~new & (more['after'] == 0), then[c.event], more['after'])   # and what came of that pass
            if k == 'body' and s == 10: more['p1'] = c.p.clone()
            if k == 'body' and s in (5, 10, 20): far.append((c.p - A[:, :, s, :2]).norm(dim=-1))
            if k != 'body' and s % 5 == 0 and ((end > 0) & ((end != NAMES.index('passed')) | (more['after'] > 0 if k == 'shot' else True))).all(): break
        p1 = more.pop('p1', None); r = {'end': end, 'when': when, 'who': who, **more}; r = {q: x.view(b, copies).cpu().numpy() for q, x in r.items()}
        if far: r['far'] = torch.stack(far, -1).view(b, copies, 10, 3).float().mean(1).cpu().numpy()
        if p1 is not None: r['p1'] = p1.cpu().numpy()
        res.append(r)
    return {q: np.concatenate([r[q] for r in res]) for q in res[0]}


def apart(c):   # real bodies stand closer than two discs at times (they lean, they jump); moved apart as the court does with its own starts (Court._starts), or two such men would lock each other fast
    for _ in range(300):
        d = c.p.unsqueeze(2) - c.p.unsqueeze(1); r = K.size(d); push = (c.D - r).clamp(min=0).masked_fill(c.eye, 0)
        if push.max() < 1e-4: break
        c.p = c.p + (d / r.unsqueeze(-1) * push.unsqueeze(-1) * 0.5).sum(2)


# ---- what is compared ----
class Line:
    """One question about a mechanic. outs: its answers; game (n, outs) 0 or 1: what really came of each moment; sim (n, outs): how often on the court; ok (n): the moments it is asked of.
    splits: {name: (labels, which label each moment has)}"""
    def __init__(s, part, name, outs, game, sim, pin, ok, seeds, splits):
        s.part, s.name, s.outs, s.seeds, s.idx = part, name, outs, seeds[ok], np.flatnonzero(ok)
        s.game, s.sim, s.pin = (None if x is None else x[ok].astype(float) for x in (game, sim, pin)); s.splits = {k: (l, w[ok]) for k, (l, w) in splits.items()}


def spread(d, seeds):   # of the mean of d, the games being what is drawn (a moment's neighbours in one game may be alike)
    if len(d) < 2: return 1.0
    u, i = np.unique(seeds, return_inverse=True); x = d - d.mean()
    return float(np.sqrt((np.bincount(i, x) ** 2).sum() * len(u) / (len(u) - 1)) / len(d)) if len(u) >= 10 else float(d.std(ddof=1) / math.sqrt(len(d)))


def beyond(looks):   # how many spreads are more than chance when a line is looked at so many times (its answers, in all and in every split judged): so that a line with nothing wrong is called wrong 1 time in 100
    return NormalDist().inv_cdf(1 - 0.005 / looks)


def verdict(g, s, seeds, limit, looks):   # the worst of its answers: (word, points off, spread, which)
    best = None
    for o in range(g.shape[1]):
        d = s[:, o] - g[:, o]; off, sd = 100 * d.mean(), 100 * spread(d, seeds); sd = max(sd, 100 * 0.5 / max(1, len(d))); word = ('WRONG' if abs(off) > beyond(looks) * sd else 'more?') if abs(off) > limit + 1e-9 else 'ok' if 2 * sd <= limit else 'ok?'
        key = (['ok', 'ok?', 'more?', 'WRONG'].index(word), abs(off)); best = max(best, (key, (word, off, sd, o))) if best else (key, (word, off, sd, o))
    return best[1]


def bands(x, edges): return np.searchsorted(np.asarray(edges), np.asarray(x, dtype=float), side='right')
def over(edges, unit, lo=''): return [f'{lo}under {edges[0]} {unit}'] + [f'{a} to {b}' for a, b in zip(edges, edges[1:])] + [f'{edges[-1]} or more']
def split(x, edges, unit): return over(edges, unit), bands(x, edges)
def onehot(i, n): return np.eye(n)[np.asarray(i, dtype=int)]
def tenth(t): return np.ceil(np.asarray(t, dtype=float) / DT - 0.05).clip(1)   # the court's step in which a thing of the game, at time t, would be told


def share(c, n, where=None):   # c (moments, copies) whole numbers 0 to n-1: the share of the copies (of those in where) with each; a moment with none of them is all nan
    w = np.ones_like(c, dtype=bool) if where is None else where; k = w.sum(1, keepdims=True)
    with np.errstate(invalid='ignore', divide='ignore'): return np.stack([((c == i) & w).sum(1) for i in range(n)], 1) / k


NOT_IN_SIM = []   # filled in by lines(): (mechanic, what, how often in the game)


def lines(D, S, P):
    """D: {kind: {'M', 'at', 'v'}}, S and P: what play() gave for each kind (P: every man on his spot, or None)"""
    L = []; NOT_IN_SIM.clear(); high = 'shot' in S and 'kind' in S['shot']   # with height a throw that nobody catches is loose as it touches the floor, also when it then runs out
    col = lambda M, k, d=0.0: np.array([m.get(k, d) if m.get(k, d) is not None else d for m in M], dtype=float)
    def add(part, name, outs, M, game, f, ok=None, splits={}):
        g = onehot(game, len(outs)); s = f(S); p = f(P) if P else None; ok = np.ones(len(M), bool) if ok is None else ok.copy(); ok &= ~np.isnan(s).any(1) & (~np.isnan(p).any(1) if p is not None else True)
        if ok.sum() >= 2: L.append(Line(part, name, outs, g, s, p, ok, np.array([m['seed'] for m in M]), splits))
    def ends(k, outs, kinds): T = np.zeros(len(NAMES), int); [T.__setitem__(NAMES.index(n), outs.index(o)) for n, o in kinds.items()]; return lambda R: share(T[R[k]['end']], len(outs))
    def lead(k):   # who was nearest to the ball (a miss: to where it came down), and by how much: from where everybody really was
        M, at = D[k]['M'], D[k]['at']; n = len(M); now = np.array([int(min(LENGTH[k], round(m['fall'] / DT))) if k == 'rebound' else 0 for m in M]); spot = np.array([m['to'] if k == 'rebound' else m['b'][:2] for m in M])
        p = at[np.arange(n), :, now, :2] / 100.0; d = np.linalg.norm(p - spot[:, None], axis=2); near = d.argmin(1); side = near // 5; other = np.where(np.arange(10)[None] // 5 != side[:, None], d, 99).min(1); return d, near, other - d.min(1), now

    # rebounds first
    if 'rebound' in D:
        M, at = D['rebound']['M'], D['rebound']['at']; n = len(M); d, near, by, now = lead('rebound'); who = np.array([m['who'] for m in M]); side = np.array([m['side'] for m in M]); t = tenth([m['ot'] for m in M]); part = 'Rebounds'
        feet = at[..., 2] / 100.0; up = np.stack([(feet[i, :, :int(min(35, t[i])) + 1] > 0.05).any(1) for i in range(n)]); close = d < 2.0; nj = up[np.arange(n), near]; others = (up & close & (np.arange(10)[None] != near[:, None])).any(1)
        hand = np.stack([feet[i, :, max(0, now[i] - 1):int(min(35, max(now[i], t[i]))) + 1].max(1) for i in range(n)]); higher = np.where(close & (np.arange(10)[None] // 5 != (near // 5)[:, None]), hand, 0).max(1) - hand[np.arange(n), near]
        SP = {'the nearest man is nearer than the other side by': split(by, [0.5, 1, 2], 'm'), 'who jumped': (['nobody', 'only the nearest', 'only others', 'both'], nj * 1 + others * 2), 'the highest hand of the other side, against the nearest man\'s': (['lower or level', '0.1 m higher or more'], (higher >= 0.1) * 1),
              'shot from': split(col(M, 'dist'), [3, 6.75], 'm')}
        sd = lambda w: np.where(w < 0, 2, (w // 5 != side.reshape(-1, *[1] * (w.ndim - 1))) * 1); o3 = ['the shooting side', 'the other side', 'out or nobody']; none = lambda R: np.where(R['rebound']['end'] == NAMES.index('has'), R['rebound']['who'], -1)
        add(part, 'who gets it', o3, M, sd(who), lambda R: share(sd(none(R)), 3), None, SP)
        o2 = ['the nearest man', 'another man', 'out or nobody']; nr = lambda w: np.where(w < 0, 2, (w != near.reshape(-1, *[1] * (w.ndim - 1))) * 1); add(part, 'does the nearest man get it', o2, M, nr(who), lambda R: share(nr(none(R)), 3), None, SP)
        wj = lambda w: np.where(w < 0, 2, 1 - np.take_along_axis(up, np.maximum(w, 0).reshape(n, -1), 1).reshape(w.shape)); add(part, 'does a man who jumped get it', ['one who jumped', 'one who stayed down', 'out or nobody'], M, wj(who), lambda R: share(wj(none(R)), 3), up.any(1), {'who jumped': SP['who jumped']})
        e = [5, 8, 11, 15]; add(part, 'from the ring until somebody has it', over([x / 10 for x in e], 's'), M, bands(t, e), lambda R: share(np.where(R['rebound']['end'] > 0, bands(R['rebound']['when'], e), 4), 5), None, {'shot from': SP['shot from']})
    if 'loose' in D:
        M = D['loose']['M']; d, near, by, _ = lead('loose'); who = np.array([m['who'] for m in M]); side = np.array([m['side'] for m in M]); t = tenth([m['ot'] for m in M]); part = 'Loose balls'; how = ['poked', 'floored', 'blocked']
        SP = {'came loose': (['a poke', 'a pass on the floor', 'a blocked shot'], np.array([how.index(m['how']) for m in M])), 'the nearest man is nearer than the other side by': split(by, [0.5, 1, 2], 'm'), 'speed of the ball': split(col(M, 'speed'), [3, 8], 'm/s')}
        none = lambda R: np.where(R['loose']['end'] == NAMES.index('has'), R['loose']['who'], -1); sd = lambda w: np.where(w < 0, 2, (w // 5 != side.reshape(-1, *[1] * (w.ndim - 1))) * 1); nr = lambda w: np.where(w < 0, 2, (w != near.reshape(-1, *[1] * (w.ndim - 1))) * 1)
        add(part, 'who gets it', ['the side that had it', 'the other side', 'out or nobody'], M, sd(who), lambda R: share(sd(none(R)), 3), None, SP); add(part, 'does the nearest man get it', ['the nearest man', 'another man', 'out or nobody'], M, nr(who), lambda R: share(nr(none(R)), 3), None, SP)
        e = [3, 6, 11, 21]; add(part, 'until somebody has it', over([x / 10 for x in e], 's'), M, bands(t, e), lambda R: share(np.where(R['loose']['end'] > 0, bands(R['loose']['when'], e), 4), 5), None, {'came loose': SP['came loose']})
    for k, part in (('pass', 'Passes'), ('throwin', 'Throw-ins')):
        if k not in D: continue
        M = D[k]['M']; o = ['caught', 'stolen', 'loose', 'out']; SP = {'how far': split(col(M, 'dist'), [4, 7, 10], 'm'), 'nearest opponent in its way': (['under 0.5 m', '0.5 to 1', '1 to 2', '2 or more, or nobody'], bands(col(M, 'mid'), [0.5, 1, 2])), 'on the receiver': split(col(M, 'rec'), [1.25, 3], 'm'), 'thrown': (['as any pass', 'out of a shot'], np.array(['arms' in m for m in M]) * 1)}
        add(part, 'what becomes of it', o, M, [2 if k in S and high and m['o'] == 'out' and 'floor' in m else o.index(m['o']) for m in M], ends(k, o, {'': 'loose', 'caught': 'caught', 'stolen': 'stolen', 'loose': 'loose', 'out': 'out'}), None, SP)
        e = [3, 4, 5, 6, 8]; t = tenth(col(M, 'ot')); add(part, 'in the air until it is caught', over([x / 10 for x in e], 's'), M, bands(t, e), lambda R, k=k: share(bands(R[k]['when'], e), 6, R[k]['end'] == 1), np.array([m['o'] == 'caught' for m in M]), {'how far': SP['how far']})
    if 'shot' in D:
        M = D['shot']['M']; o = ['in', 'blocked', 'missed', 'never let go']; code = {'in': 0, 'blocked': 1, 'missed': 2, 'none': 3}; g = np.array([code[m['o']] for m in M]); kind = np.array([['jump', 'layup', 'dunk'].index(m['kind']) for m in M]); part = 'Shots'
        SP = {'the game\'s shot was': (['a jump shot', 'a layup', 'a dunk'], kind), 'from': split(col(M, 'dist'), [1.5, 3, 5, 6.75, 8.5], 'm'), 'nearest opponent': split(col(M, 'def'), [0.75, 1.25, 2, 3], 'm')}
        add(part, 'what becomes of it', o, M, g, ends('shot', o, {'': 'never let go', 'in': 'in', 'blocked': 'blocked', 'missed': 'missed', 'passed': 'never let go', 'poked': 'never let go'}), None, SP)
        if high: oh = ['passes', 'loses it']; add(part, 'of those never let go: how', oh, M, [0 if m.get('how') == 'passed' else 1 for m in M], lambda R: share(np.isin(R['shot']['end'], [NAMES.index('poked'), 0]) * 1, 2, np.isin(R['shot']['end'], [NAMES.index('passed'), NAMES.index('poked'), 0])), g == 3); e5 = [0.25, 0.35, 0.5, 0.7]; add(part, 'from its start until he passes out of it', over(e5, 's'), M, bands(tenth(col(M, 'ot', 9)) * DT - 0.05, e5), lambda R: share(bands(R['shot']['when'] * DT - 0.05, e5), 5, R['shot']['end'] == NAMES.index('passed')), np.array([m.get('how') == 'passed' for m in M]))
        if high and 'pass' in D:   # the man the court picked is its own choice, not the real one
            P_ = {(m['seed'], m['by'], round(m['t'], 2)): m for m in D['pass']['M'] if 'arms' in m}; pm = [({'o': m['after']} if m['after'] else None) if 'after' in m else next((P_[q] for q in ((m['seed'], m['by'], round(m['t'] + (m['ot'] or 0) + x, 2)) for x in (0, 0.01, -0.01)) if q in P_), None) if m.get('how') == 'passed' else None for m in M]; o4 = ['caught', 'stolen', 'loose or out']; w4 = np.array([0, 0, 1, 2, 2] + [0] * 8)
            add(part, 'and what becomes of that pass, to the man the sim picks', o4, M, [0 if m is None or m['o'] == 'caught' else 1 if m['o'] == 'stolen' else 2 for m in pm], lambda R: share(w4[R['shot']['after']], 3, (R['shot']['end'] == NAMES.index('passed')) & (R['shot']['after'] > 0)), np.array([m is not None for m in pm]))
        e = [6, 10, 14, 18]; add(part, 'from its start until it is in or at the ring', over([x / 10 for x in e], 's'), M, bands(tenth(col(M, 'ot', 9)), e), lambda R: share(bands(R['shot']['when'], e), 5, np.isin(R['shot']['end'], [5, 7])), (g == 0) | (g == 2), {"the game's shot was": SP['the game\'s shot was']})
        if 'kind' in S['shot']:
            add(part, 'which shot it is', ['a jump shot', 'a layup', 'a dunk'], M, kind, lambda R: share(R['shot']['kind'], 3), None, {'from': SP['from'], 'nearest opponent': SP['nearest opponent']})
            e4 = [0.35, 0.45, 0.65, 0.85]; add(part, 'from its start until it leaves his hand', over(e4, 's'), M, bands(col(M, 'rel'), e4), lambda R: share(bands(R['shot']['time'], e4), 5), np.array(['rel' in m for m in M]))
        if S['shot']['con'].max() >= 0: e0 = [0.05, 0.2, 0.4, 0.6]; add(part, 'how much the best placed hand bothers it, 0 to 1', over(e0, ''), M, bands(col(M, 'con'), e0), lambda R: share(bands(R['shot']['con'], e0), 5, R['shot']['con'] >= 0), g < 3, {"the game's shot was": SP['the game\'s shot was']})   # M138
        miss = np.array([m['o'] == 'missed' and 'land' in m for m in M]); w = lambda R: R['shot']['end'] == NAMES.index('missed'); ds = {'from': split(col(M, 'dist'), [3, 6.75], 'm')}; part = 'Misses'
        one = '1' if S['shot']['peak'].any() else ''; miss &= np.array(['land' + one in m for m in M])   # with height: where it comes down when nobody takes it higher up
        e1 = [0.75, 1.5, 2.5, 4]; add(part, 'how far from the ring it comes down', over(e1, 'm'), M, bands(col(M, 'land' + one), e1), lambda R: share(bands(R['shot']['land'], e1), 5, w(R)), miss, ds)
        e2 = [0.3, 0.6, 0.9, 1.2]; add(part, 'from the ring until it is down to a hand', over(e2, 's'), M, bands(col(M, 'fall' + one), e2), lambda R: share(bands(R['shot']['fall'], e2), 5, w(R)), miss, ds)
        e3 = [3.2, 3.4, 3.7, 4.1]
        if miss.any() and S['shot']['peak'].any(): add(part, 'how high it goes once it has left the ring', over(e3, 'm'), M, bands(col(M, 'peak' + one), e3), lambda R: share(bands(R['shot']['peak'], e3), 5, w(R)), miss, ds)
        elif miss.any(): pk = col(M, 'peak')[miss]; NOT_IN_SIM.append(('Misses', 'how high it goes after the ring', f'the middle one {np.median(pk):.2f} m, one in ten over {np.quantile(pk, 0.9):.2f} m ({miss.sum()} misses); the court\'s ball has no height'))
    if 'dribble' in D:
        M = D['dribble']['M']; long = col(M, 'long')[:, None]; o = ['keeps it', 'poked away', 'out of bounds', 'it gets away, both hands on it']; g = np.array([{'kept': 0, 'picked': 3, 'lost': 1, 'out': 2}[m['o']] for m in M]); SP = {'nearest opponent': split(col(M, 'def'), [0.8, 1.25, 2, 3], 'm'), 'his speed': split(col(M, 'speed'), [1, 3, 5], 'm/s')}
        f = lambda R: share(np.where(R['dribble']['when'] * DT <= long + 0.05, np.array([0] * 4 + [2] + [0] * 4 + [1, 3])[R['dribble']['end']], 0), 4); add('Dribbles', 'a second of it', o, M, g, f, None, SP)
    if 'body' in D:
        at = D['body']['at'] / 100.0; M = D['body']['M']; seeds = np.repeat([m['seed'] for m in M], 10); has = np.array([m['by'] for m in M])[:, None] == np.arange(10)[None]; p = at[..., :2]; step = np.linalg.norm(np.diff(p[:, :, :21], axis=2), axis=3); fast = step.max(2) / DT; jump = (at[:, :, :21, 2] > 0.05).any(2)
        a, b = p[:, :, 5] - p[:, :, 0], p[:, :, 20] - p[:, :, 15]; la, lb = np.linalg.norm(a, axis=2), np.linalg.norm(b, axis=2); turn = np.degrees(np.arccos(np.clip((a * b).sum(2) / np.maximum(la * lb, 1e-6), -1, 1))); crowd = np.sqrt(((p[:, :, None, 0] - p[:, None, :, 0]) ** 2).sum(-1)) + np.eye(10) * 9
        did = np.where(fast < 1, 0, np.where((la > 1) & (lb < 0.4), 2, np.where((la < 0.4) & (lb > 1), 3, np.where((la > 0.8) & (lb > 0.8) & (turn > 60), 4, 1)))); no_jump = ~jump
        SP = {'what he did': (['stood or shuffled', 'ran on', 'ran, then stopped', 'stood, then ran', 'turned by more than 60 degrees'], did.ravel()), 'his top speed': split(fast.ravel(), [2, 4, 6], 'm/s'), 'the ball': (['without it', 'with it'], has.ravel() * 1), 'nearest man, at the start': split(crowd.min(2).ravel(), [0.7, 1.2, 2], 'm'), 'in the air': (['both feet down', 'jumped'], jump.ravel() * 1)}
        for i, s in ((0, '0.5'), (1, '1'), (2, '2')): x = (S['body']['far'][..., i].ravel() < 0.3) * 1; L.append(Line('Bodies', f'asked to run where he ran: within 0.3 m of it after {s} s', ['there', 'not there'], onehot(np.zeros(x.size), 2), onehot(1 - x, 2), None, np.ones(x.size, bool), seeds, SP if i == 1 else {}))
    return L


def report(L, every=False, out=print, quiet=False):
    """prints it; back: {mechanic: question} judged, a list of rows"""
    rows, part = [], None
    for l in L:
        looks = len(l.outs) * (1 + sum(int((which == i).sum() >= 200) for labels, which in l.splits.values() for i in range(len(labels)))); w, off, sd, o = verdict(l.game, l.sim, l.seeds, 2, looks); R = []
        for name, (labels, which) in l.splits.items():
            for i, lab in enumerate(labels):
                q = which == i
                if q.sum() >= 1: R.append((name, lab, int(q.sum()), *(verdict(l.game[q], l.sim[q], l.seeds[q], 5, looks) if q.sum() >= 200 else ('few', 0, 0, 0)), l.game[q].mean(0), l.sim[q].mean(0)))
        bad = [r for r in R if r[3] == 'WRONG']; may = [r for r in R if r[3] == 'more?']; word = 'WRONG' if w == 'WRONG' or bad else 'more?' if w == 'more?' or may else w; pin = verdict(l.game, l.pin, l.seeds, 2, looks) if l.pin is not None else None
        rows.append(dict(line=l, word=word, all=(w, off, sd, o), splits=R, pin=pin))
        if quiet: continue
        if l.part != part: part = l.part; out(f'\n{part.upper()}')
        pc = lambda a: ' '.join(f'{100 * x:5.1f}' for x in a); tail = '' if pin is None else f'   on their spots {pc(l.pin.mean(0))} {pin[0]}'
        out(f'  {word:6} {l.name} ({len(l.seeds)} moments): {" / ".join(l.outs)}\n           game {pc(l.game.mean(0))}   sim {pc(l.sim.mean(0))}   {"the farthest off" if len(l.outs) > 2 else "off"}: {l.outs[o]} {off:+.1f} points (chance: {2 * sd:.1f}){tail}')
        for name, lab, n, v, f, s, k, g, m in R:
            if v in ('WRONG', 'more?') or every: out(f'           {v:6} {name}: {lab} ({n}): game {pc(g)}   sim {pc(m)}' + (f'   {l.outs[k]} {f:+.1f} (chance {2 * s:.1f})' if v != 'few' else '   under 200 moments: not judged'))
    return rows


# ---- the moments ----
def load(a):
    out = os.path.abspath(a.out); os.makedirs(out, exist_ok=True); cmd = ['node', os.path.join(HERE, 'mirror.js'), *a.folders, '--out', out, '--games', str(a.games), '--seeds', a.seeds]
    print(subprocess.run(cmd, check=True, capture_output=True, text=True).stdout.strip()); J = json.load(open(os.path.join(out, 'moments.json'), encoding='utf8')); T = np.fromfile(os.path.join(out, 'tracks.bin'), dtype=np.int16).reshape(len(J['moments']), 10, J['steps'] + 1, 3); D = {}
    for k in ('rebound', 'loose', 'pass', 'throwin', 'shot', 'dribble'):
        i = [q for q, m in enumerate(J['moments']) if m['k'] == k]
        if i: D[k] = {'M': [J['moments'][q] for q in i], 'at': T[i], 'v': np.array([J['moments'][q]['v'] for q in i], dtype=np.float32)}
    # bodies: two seconds from the start of dribbles that went on that long, all ten men; the ball stays with the man who has it
    if 'dribble' in D:
        X = D['dribble']; by = {}; go = []
        for q, m in enumerate(X['M']): by.setdefault((m['seed'], m['t']), q)
        for q, m in enumerate(X['M']):
            n = by.get((m['seed'], round(m['t'] + 1, 2)))
            if n is not None and m['o'] == 'kept' and X['M'][n]['o'] == 'kept' and X['M'][n]['by'] == m['by'] and m['long'] == X['M'][n]['long'] == 1 and (not go or X['M'][go[-1]]['seed'] != m['seed'] or m['t'] >= X['M'][go[-1]]['t'] + 2): go.append(q)
        if go: D['body'] = {'M': [X['M'][q] for q in go], 'at': X['at'][go], 'v': X['v'][go]}
    return J, D


ONCE = ('rebound', 'loose', 'pass', 'throwin')   # with height nothing is drawn in these
def job(x):   # one piece of the work, in a process of its own
    cls, numbers, device, k, M, at, v, copies, seed, pin, alone = x
    if not alone: torch.set_num_threads(1)
    return play(maker(cls, numbers, device), k, M, at, v, copies, device, seed, pin)


def maker(cls, numbers, device): return lambda n, seed: globals()[cls](n, device=device, seed=seed, numbers=numbers, starts=False)


def run_all(cls, D, a, seed=1, pins=True):
    high = maker(cls, a.numbers, 'cpu')(1, 1).high; J = []; piece = 800 if a.device == 'cpu' else 10 ** 9
    for pin in ((False, True) if pins else (False,)):
        for k, x in D.items():
            if pin and k == 'body': continue
            for q in range(0, len(x['M']), piece): J.append((pin, k, q, (cls, a.numbers, a.device, k, x['M'][q:q + piece], x['at'][q:q + piece], x['v'][q:q + piece], 1 if k == 'body' or high and k in ONCE else a.copies, seed + q, pin, a.device != 'cpu')))
    if a.device == 'cpu' and a.jobs > 1: order = sorted(J, key=lambda j: -len(j[3][4]) * LENGTH[j[1]]); got = dict(zip([j[:3] for j in order], a.pool.map(job, [j[3] for j in order])))
    else: got = {j[:3]: job(j[3]) for j in J}
    R = {p: {k: {q: np.concatenate([got[j[:3]][q] for j in J if j[:2] == (p, k)]) for q in got[(p, k, 0)]} for k in D if not (p and k == 'body')} for p in ((False, True) if pins else (False,))}
    return R[False], R.get(True)


# ---- the court, broken on purpose ----
def wrap(c, name, f): t = c.t[name]; old = t.draw; t.draw = lambda facts, u, where=None: f(old, facts, u, where)
class LongArms(Court):   # every man's reach 30 cm longer
    def __init__(s, *a, **k): super().__init__(*a, **k); s.reach += 0.3; s.high and (setattr(s, 'h', {**s.h, 'hands': {**s.h['hands'], 'near': s.h['hands']['near'] + 0.3, 'free': s.h['hands']['free'] + 0.3, 'high': s.h['hands']['high'] + 0.3}}), setattr(s, 'arm', s.arm + 0.3)); wrap(s, 'take', lambda old, f, u, w: old({**f, 'ballDist': f['ballDist'] - 0.3}, u, w))
class FarMiss(Court):    # misses come down 1 m further from the ring
    def __init__(s, *a, **k): super().__init__(*a, **k); wrap(s, 'missDist', lambda old, f, u, w: old(f, u, w) + 1)
    def _release(s, m, f, u, late):
        super()._release(m, f, u, late)
        if not s.high: return
        ring = torch.stack([RING * s.side[f['_team']], torch.zeros(s.B, device=s.dev)], -1); d = s.off - ring; d = d / K.size(d).unsqueeze(-1); air = (s.timer2 - s.iron).clamp(min=0.2).unsqueeze(-1); s.off = torch.where(m.unsqueeze(-1), s.off + d, s.off); s.case = s.case.clone(); s.case[:, 3:5] += torch.where(m.unsqueeze(-1), d / air, 0.0)
class FastPass(Court):   # passes 20% faster
    def __init__(s, *a, **k): super().__init__(*a, **k); s.pace = [x * 1.2 for x in s.pace]; s.chest = H.THROWN * 1.2
    def _pass(s, m, f, to, pace): super()._pass(m, f, to, pace * 1.2)


def as_game(D, R, rnd):   # the court's own answer (one copy of each moment) written down as if the game had given it
    out = {}
    for k, x in D.items():
        M = []
        for i, m in enumerate(x['M']):
            m = dict(m); r = R.get(k)
            if r is not None and k != 'body':
                e = NAMES[r['end'][i, 0]]; t = float(r['when'][i, 0]) * DT; w = int(r['who'][i, 0]); m['ot'] = t if e else 9.0
                if k in ('rebound', 'loose'): m['who'] = w if e == 'has' else -1; m['o'] = 'out'
                elif k in ('pass', 'throwin'): m['o'] = e or 'loose'
                elif k == 'shot': m['o'] = e if e in ('in', 'blocked', 'missed') else 'none'; m['how'] = e if e in ('passed', 'poked') else 'out'; m['after'] = NAMES[r['after'][i, 0]] if 'after' in r else ''; m['con'] = float(max(0, r['con'][i, 0])); m.update(dict(kind=['jump', 'layup', 'dunk'][int(r['kind'][i, 0])], rel=float(r['time'][i, 0])) if 'kind' in r else {}); [m.pop(q, None) for q in ('land', 'land1', 'peak1')]; m.update(dict(land=float(r['land'][i, 0]), fall=float(r['fall'][i, 0]), land1=float(r['land'][i, 0]), fall1=float(r['fall'][i, 0]), peak=float(r['peak'][i, 0]), peak1=float(r['peak'][i, 0])) if e == 'missed' else {})
                elif k == 'dribble': m['o'] = (e or 'kept') if t <= m['long'] + 0.05 else 'kept'
            M.append(m)
        out[k] = {**x, 'M': M}
    return out


def check(D, a):
    fails = 0; t0 = time.time(); say = lambda r: [f"{x['line'].part}: {x['line'].name}" for x in r if x['word'] == 'WRONG']
    S, _ = run_all('Court', D, a, 1, False); L = lines(D, S, None)
    print('\n1. THE GAME AGAINST ITSELF: half the games against the other half, 200 times over. Wrong would be: more than 2 points apart, and by more than chance (beyond()).')
    print('   "needs": the moments in all for two halves to come within 2 points 19 times in 20. Fewer than that here: the line is sure only as far as the report\'s own "chance" says.'); rnd = np.random.default_rng(137); hits = 0; total = 0
    for l in L:
        if l.part == 'Bodies': continue   # asked of the court only: the game is where it was, always
        u = np.unique(l.seeds); off = []; bad = 0
        for _ in range(200):
            h = np.isin(l.seeds, rnd.permutation(u)[:len(u) // 2]); A, B = l.game[h], l.game[~h]
            if len(A) < 2 or len(B) < 2: continue
            d = 100 * (A.mean(0) - B.mean(0)); sd = 100 * np.array([math.hypot(spread(A[:, o], l.seeds[h]), spread(B[:, o], l.seeds[~h])) for o in range(A.shape[1])]); off.append(np.abs(d).max()); bad += ((np.abs(d) > 2) & (np.abs(d) > beyond(A.shape[1]) * np.maximum(sd, 50 / min(len(A), len(B))))).any()
        p = l.game.mean(0); need = int(4 * 1.96 ** 2 * (p * (1 - p)).max() / 0.02 ** 2); m = np.median(off); hits += bad; total += len(off); print(f'   {"ok " if bad / len(off) < 0.05 else "BAD"} {l.part}: {l.name}: the halves {m:.1f} points apart in the middle try, wrong in {bad} of {len(off)}; {len(l.seeds)} moments, needs {need}{"" if m <= 2 else ": MORE MOMENTS NEEDED for a half to say 2 points"}'); fails += bad / len(off) >= 0.05
    print(f'   called wrong in {hits} of {total} tries')
    print('\n2. THE COURT AGAINST ITSELF: one copy of each moment, with other dice, put down as what "the game" did. Every line should be close enough (or too few moments to tell), none wrong.'); one = argparse.Namespace(**{**vars(a), 'copies': 1}); R, _ = run_all('Court', D, one, 5000, False); G = as_game(D, R, rnd)
    r = report([l for l in lines(G, S, None) if l.part != 'Bodies'], quiet=True); w = say(r); print(f'   {sum(x["word"] in ("ok", "ok?") for x in r)} of {len(r)} lines close enough, {sum(x["word"] == "more?" for x in r)} too few to tell, wrong: {w or "none"}'); fails += len(w) > 0
    print('\n3. BROKEN ON PURPOSE, held against the whole court as "the game": caught where it should be, and nowhere that it cannot matter')
    for C, name, want, may in ((LongArms, 'every man\'s reach 30 cm longer', 'Rebounds: from the ring until somebody has it', ('Rebounds', 'Loose balls', 'Passes', 'Throw-ins', 'Shots: and what becomes of that pass')), (FarMiss, 'misses come down 1 m further', 'Misses: how far from the ring it comes down', ('Misses',)), (FastPass, 'passes 20% faster', 'Passes: in the air until it is caught', ('Passes', 'Throw-ins', 'Shots: and what becomes of that pass'))):
        B, _ = run_all(C.__name__, D, a, 1, False); r = report([l for l in lines(G, B, None) if l.part != 'Bodies'], quiet=True); w = say(r); x = next((y for y in r if f"{y['line'].part}: {y['line'].name}" == want), None); stray = [q for q in w if not q.startswith(may)]
        ok = want in w and not stray; fails += not ok; l = x and x['line']; print(f'   {"caught" if want in w else "MISSED"} {name}: {want}: ' + (f'{l.outs[x["all"][3]]} {x["all"][1]:+.1f} points (chance {2 * x["all"][2]:.1f})' if x else 'no such line') + f'\n          also wrong: {[q for q in w if q != want] or "nothing"}' + (f'   STRAY: {stray}' if stray else ''))
    print(f'\n{"ALL OK" if not fails else str(fails) + " WRONG"} ({time.time() - t0:.0f} s)'); return fails


# ---- the ten worst moments, from above ----
def worst(rows, D, S, n=10):
    """Of the lines that are wrong, each in turn gives its worst moment: the one whose real answer the court gave least often, most of all where it was surest of another. No moment twice, at most three a kind."""
    KIND = {'Rebounds': 'rebound', 'Loose balls': 'loose', 'Passes': 'pass', 'Throw-ins': 'throwin', 'Shots': 'shot', 'Misses': 'shot', 'Dribbles': 'dribble', 'Bodies': 'body'}; Q = []
    for r in sorted(rows, key=lambda r: (-['ok', 'ok?', 'more?', 'WRONG'].index(r['word']), -abs(r['all'][1]))):
        l = r['line']; k = KIND[l.part]
        if k == 'body': far = S['body']['far'][..., 1]; order = [(int(i), 0, 1, float(far[i].max())) for i in np.argsort(-far.max(1))[:40]]
        else:
            real = l.game.argmax(1); p = l.sim[np.arange(len(real)), real]; top = l.sim.max(1); o = r['all'][3]; way = (l.sim - l.game)[:, o] * np.sign(r['all'][1]); order = [(int(l.idx[i]), int(real[i]), int(l.sim[i].argmax()), float(l.sim[i].max())) for i in np.lexsort((l.sim[:, o] if r['all'][1] < 0 else -l.sim[:, o], -way, p - top))[:40]]
        Q.append((k, l, order))
    out, seen, count = [], set(), {}
    for turn in range(40):
        for k, l, order in Q:
            while order and (k, order[0][0]) in seen: order.pop(0)
            if not order or count.get(k, 0) >= 3 or len(out) >= n: continue
            i, g, s, p = order.pop(0); seen.add((k, i)); count[k] = count.get(k, 0) + 1; out.append((k, l, i, g, s, p))
    return out


def draw(x, D, make, a):
    k, l, i, g, s, p = x; m, at = D[k]['M'][i], D[k]['at'][i] / 100.0; n = min(LENGTH[k], int(tenth(m['ot'] or 1)) + 3) if k != 'body' else 10; R = play(make, k, D[k]['M'][i:i + 1], D[k]['at'][i:i + 1], D[k]['v'][i:i + 1], 1 if k == 'body' else a.copies, a.device, 1); w = int(R['far'][0][:, 1].argmax()) if k == 'body' else 0
    pts = [at[:, :n + 1, :2].reshape(-1, 2)] + [np.array([q]) for q in (m['b'][:2], m.get('to', m['b'][:2]))]; mid = at[w, :11, :2].mean(0) if k == 'body' else np.array(m['to'] if 'to' in m else m['b'][:2]); half = 5.5; x0, x1, z0, z1 = mid[0] - half, mid[0] + half, mid[1] - half * .8, mid[1] + half * .8; W = 520; f = W / (x1 - x0); X = lambda q: (f'{(q[0] - x0) * f:.1f}', f'{(q[1] - z0) * f:.1f}'); o = []
    line = lambda q, st: o.append(f'<polyline points="{" ".join(",".join(X(w)) for w in q)}" {st}/>'); dot = lambda q, r, st, t='': o.append(f'<circle cx="{X(q)[0]}" cy="{X(q)[1]}" r="{r}" {st}/>' + (f'<text x="{X(q)[0]}" y="{float(X(q)[1]) + 4:.1f}" class="n">{t}</text>' if t else ''))
    line([(-14, -7.5), (14, -7.5), (14, 7.5), (-14, 7.5), (-14, -7.5)], 'class="c"'); line([(0, -7.5), (0, 7.5)], 'class="c"')
    for sg in (1, -1): dot((sg * RING, 0), .2255 * f, 'class="ring"'); line([(sg * K.BOARD, -.9), (sg * K.BOARD, .9)], 'class="board"'); line([(sg * 14, -2.45), (sg * 8.2, -2.45), (sg * 8.2, 2.45), (sg * 14, 2.45)], 'class="c"')
    has = np.bincount(R['who'][0][R['who'][0] >= 0], minlength=10) / a.copies if k != 'body' else np.zeros(10); up = (at[:, :n + 1, 2] > 0.05).any(1)
    for j in range(10):
        c = 'h' if j < 5 else 'a'; line(at[j, :n + 1, :2], f'class="{c}t"'); dot(at[j, n, :2], .31 * f, f'class="{c}"', f'{j % 5 + 1}')
        if k in ('rebound', 'loose', 'pass', 'throwin') and m.get('who') == j: dot(at[j, n, :2], .31 * f + 6, 'class="won"')
        if has[j] >= .05 and k in ('rebound', 'loose', 'pass', 'throwin'): o.append(f'<text x="{X(at[j, n, :2])[0]}" y="{float(X(at[j, n, :2])[1]) - 22:.1f}" class="p">{100 * has[j]:.0f}%</text>')
        if up[j]: o.append(f'<text x="{float(X(at[j, n, :2])[0]) + 18:.1f}" y="{float(X(at[j, n, :2])[1]) + 18:.1f}" class="u">jumped {100 * at[j, :n + 1, 2].max():.0f} cm</text>')
    if 'to' in m: line([m['b'][:2], m['to']], 'class="ball"'); dot(m['to'], 5, 'class="spot"')
    elif k != 'body': dot(m['b'][:2], 5, 'class="spot"')
    if k == 'loose': line([m['b'][:2], [m['b'][0] + m['b'][2] * .3, m['b'][1] + m['b'][3] * .3]], 'class="ball"')
    if k == 'body': line(at[w, :11, :2], 'class="won"'); line([at[w, 10, :2], R['p1'][0][w]], 'class="ball"'); dot(R['p1'][0][w], .31 * f, 'class="won"')
    head = {'rebound': 'A rebound', 'loose': 'A loose ball', 'pass': 'A pass', 'throwin': 'A throw-in', 'shot': 'A shot', 'dribble': 'A second of dribbling', 'body': 'Ten men running'}[k]; say = f'In the game: <b>{l.outs[g]}</b>. In the sim: <b>{l.outs[s]}</b>, {100 * p:.0f} times in 100.' if k != 'body' else f'After 1 s the sim\'s man (the empty ring) is <b>{p:.2f} m</b> from where he really was.'
    return f'<figure><svg viewBox="0 0 {W} {(z1 - z0) * f:.0f}" role="img">{"".join(o)}</svg><figcaption><b>{head}</b>, game {m["seed"]}, {m["t"]:.2f} s. {l.name[0].upper() + l.name[1:]}. {say}</figcaption></figure>'


def page(rows, pics, file, about):
    c = {'ok': '#1a7f37', 'ok?': '#6b7a1e', 'more?': '#9a6700', 'WRONG': '#c62828', 'few': '#888'}; pc = lambda a: ' / '.join(f'{100 * x:.1f}' for x in a); T = []
    for r in rows:
        l = r['line']; w, off, sd, o = r['all']; T.append(f'<details><summary><b style="color:{c[r["word"]]}">{r["word"]}</b> {l.part}: {l.name} <small>({len(l.seeds)} moments; farthest off: {l.outs[o]} {off:+.1f} points, chance {2 * sd:.1f})</small></summary><div class="w"><table><tr><th></th><th>moments</th><th>{" / ".join(l.outs)}: game</th><th>sim</th><th></th></tr><tr><td>all</td><td>{len(l.seeds)}</td><td>{pc(l.game.mean(0))}</td><td>{pc(l.sim.mean(0))}</td><td>{w}</td></tr>' + ''.join(f'<tr><td>{n}: {lab}</td><td>{q}</td><td>{pc(g)}</td><td>{pc(m)}</td><td style="color:{c[v]}">{v}</td></tr>' for n, lab, q, v, _, _, _, g, m in r['splits']) + '</table></div></details>')
    css = 'body{font:15px/1.5 system-ui,sans-serif;max-width:1100px;margin:24px auto;padding:0 16px;color:#1c1c1c;background:#fff}svg{width:100%;background:#f3ece0;border-radius:6px}.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(420px,1fr));gap:20px}figure{margin:0}.w{overflow-x:auto}table{border-collapse:collapse;font-size:13px}td,th{padding:3px 10px;border-bottom:1px solid #ddd;text-align:left}summary{cursor:pointer;padding:4px 0}.c{fill:none;stroke:#b9a98c;stroke-width:1.5}.ring{fill:none;stroke:#d2691e;stroke-width:3}.board{stroke:#555;stroke-width:3}.h{fill:#1f5fbf}.a{fill:#c0392b}.ht{fill:none;stroke:#1f5fbf;stroke-width:2;opacity:.55}.at{fill:none;stroke:#c0392b;stroke-width:2;opacity:.55}.n{fill:#fff;font:bold 12px system-ui;text-anchor:middle}.p{font:bold 14px system-ui;text-anchor:middle}.u{font:11px system-ui;fill:#444}.won{fill:none;stroke:#111;stroke-width:3}.ball{fill:none;stroke:#e67e00;stroke-width:2.5;stroke-dasharray:6 4}.spot{fill:#e67e00}'
    open(file, 'w', encoding='utf8').write(f'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>The mirror: game and sim</title><style>{css}</style><h1>The mirror: the same moments in the game and in the sim</h1><p>{about}</p><h2>The ten worst moments</h2><p>Blue and red men at the end of the moment, their tracks behind them. Black ring: who really got the ball; the percentages: how often each man got it in the sim. Orange: the ball, and where it came down, came loose or was aimed.</p><div class="g">{"".join(pics)}</div><h2>Every line</h2>{"".join(T)}</html>')


if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('folders', nargs='+'); p.add_argument('--games', type=int, default=40); p.add_argument('--copies', type=int, default=50); p.add_argument('--seeds', default='1-999999'); p.add_argument('--out', default=os.path.join(ROOT, 'stall-runs', 'mirror')); p.add_argument('--numbers')
    p.add_argument('--device', default='cpu'); p.add_argument('--jobs', type=int, default=0); p.add_argument('--all', action='store_true'); p.add_argument('--check', action='store_true'); p.add_argument('--flat', action='store_true'); p.add_argument('--chase', action='store_true'); a = p.parse_args(); t0 = time.time(); a.jobs = a.jobs or os.cpu_count() or 1; os.environ.update(ZBALL_FLAT='1') if a.flat else None; os.environ.update(ZBALL_CHASE='1') if a.chase else None; K.Court.HEIGHT, CHASE = not a.flat, a.chase; make = maker('Court', a.numbers, a.device)
    if a.device == 'cpu' and a.jobs > 1: from concurrent.futures import ProcessPoolExecutor; import multiprocessing; a.pool = ProcessPoolExecutor(min(a.jobs, 16), mp_context=multiprocessing.get_context('spawn'))
    J, D = load(a); print(f'the game: {", ".join(J["commits"])}; {J["fine"] or 5} rows a second round the moments{"" if J["fine"] else " (an old recording: coarse)"}; {a.copies} copies a moment; read in {time.time() - t0:.0f} s')
    if a.check: sys.exit(1 if check(D, a) else 0)
    S, P = run_all('Court', D, a); rows = report(lines(D, S, P), a.all)
    print('\nNOT IN THE SIM AT ALL'); [print(f'  {q}: {w}: {t}') for q, w, t in NOT_IN_SIM]
    n = lambda w: sum(r['word'] == w for r in rows); bad = sorted((r for r in rows if r['word'] == 'WRONG'), key=lambda r: -abs(r['all'][1])); print(f'\n{n("ok") + n("ok?")} of {len(rows)} lines close enough ({n("ok?")} of them not sure), {n("more?")} too few moments to tell, {len(bad)} WRONG. The farthest off first:')
    for r in bad: print(f"  {r['line'].part}: {r['line'].name}: {r['line'].outs[r['all'][3]]} {r['all'][1]:+.1f}" + (' (over all it is close; a split is not)' if r['all'][0] != 'WRONG' else '') + (' (right with the men on their spots: the bodies)' if r['pin'] and r['pin'][0] in ('ok', 'ok?') and r['all'][0] == 'WRONG' else ''))
    pics = [draw(x, D, make, a) for x in worst(rows, D, S)]; f = os.path.join(os.path.abspath(a.out), 'mirror.html'); page(rows, pics, f, f'{J["games"]} games ({", ".join(J["commits"])}), each moment {a.copies} times in the sim. Close enough: within 2 points over all, within 5 in a split of 200 moments or more.')
    print(f'\nThe ten worst moments, drawn: {f}   ({time.time() - t0:.0f} s)')
