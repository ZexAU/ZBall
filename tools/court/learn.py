# A NIGHT OF LEARNING ON THE FAST COURT (M120): one small net, shared by all ten men, plays itself and earlier copies of itself, and is told one thing: points scored less points let in.
#   python learn.py --hours 8 [--device cuda]      learns, stops by itself, goes on where it was the next time; safe to close at any time   (tools\court-night.cmd does this, then judge.py)
#   python learn.py --toy [--shuffled]             the check that it learns at all: one man, one ring, nobody else; with the reward dealt to the wrong games it must learn nothing
#   python learn.py --copy <folder of tracks> [<folder of logs>]    makes the team to beat, copied.pt: a net of the same build taught to do what the night's bots did (night.py reads them)
#
# WHAT IS OURS IN IT, all of it: the form of what a man may do (below), that he runs on as he was running unless he wants otherwise, that he holds on to the ball unless he has a reason (one time in 25 a tenth of a second he lets go by chance, at the start), and the sums of the
# learning itself (PPO). No named play, no list of spots, no reward but points. How far ahead he looks: a point in 20 s counts half (--far). While he learns, play begins anew from one of the 2,000 real positions about every 30 s (--stretch); a match is never cut.
#   run: any way, any speed.   jump (M138): when he likes; he is out of it until he lands.   the ball: go on, let it go, shoot.   let it go to: a point, told as so many metres from one of the ten men he sees, himself and opponents included; any point can be told so. The pace.
# HE IS NO QUICKER THAN A PERSON: he sees the others, the ball and the clocks as they were --react 0.18 s ago (only his own body as it is now), and cannot let the ball go before he has had it --hold 0.2 s and has seen that he has it.
# He is told nothing that eyes on the floor could not see: no one's plans, whom a pass is for, or whether a shot in the air will go in (see look()).
import argparse, collections, hashlib, json, math, os, sys, time
import torch, torch.nn as nn, torch.nn.functional as F
import court as K, height as H
from court import Court, DT, HELD, PASS, SHOTUP, MISSED, LOOSE, DEAD, THROW, RING, hot, size
from night import KEYS
REACT, HOLD = 0.18, 0.2
HERE = K.HERE; OUT = os.path.join(HERE, '..', '..', 'stall-runs', 'court'); COPIED = os.path.join(HERE, 'copied.pt')
TEAM = [0] * 5 + [1] * 5; MATES = [[j for j in range(10) if j // 5 == i // 5 and j != i] for i in range(10)]; OPPS = [[j for j in range(10) if j // 5 != i // 5] for i in range(10)]

# ---- the eyes ----
def look(p, v, o, body=None):
    """what each of the ten sees, (N, 10, 69), in his own view (he attacks +x): his own body now (p, v, and body: how high his feet are), everything else from the moment o, a dict of KEYS.
    me 4 | mates 4 x 5, opponents 5 x 5 (x z vx vz, has the ball), nearest first | ball 4 | I have it, a mate, an opponent, pass, shot in the air, off the ring, loose, dead or a throw-in | my side's ball, I throw it in, the clocks run, shot clock,
    game clock, our lead, s until a shot or a miss in the air comes down | s I have had it.
    On a court with height (M138) 53 more: five of himself, as he is now, and of the nine others in the same order: how high his feet are, whether he is in the air, his standing reach, his jump and his top speed over the usual man's | how high the ball is and its speed up | the man who has it may not dribble any more. Also who sits where in the list, (N, 10, 9), for the point of a pass."""
    d = p.device; N = p.shape[0]; sg = torch.tensor([1.0] * 5 + [-1.0] * 5, device=d).view(1, 10, 1); team = torch.tensor(TEAM, device=d); e = lambda a: a.unsqueeze(1).expand(-1, 10)
    al = torch.cat([o['p'], o['v'], hot(o['owner'] + 1, 11)[:, 1:].float().unsqueeze(-1)], -1); me = (p * sg).unsqueeze(2); rows, seats = [], []
    for ix in (torch.tensor(MATES, device=d), torch.tensor(OPPS, device=d)):
        a = al[:, ix]; a = torch.cat([a[..., :4] * sg.unsqueeze(-1), a[..., 4:]], -1); k = (a[..., :2] - me).square().sum(-1).argsort(-1)
        rows.append(a.gather(2, k.unsqueeze(-1).expand(-1, -1, -1, 5)).flatten(2)); seats.append(ix.unsqueeze(0).expand(N, -1, -1).gather(2, k))
    m = o['mode']; inhand = (m == HELD) | (m == THROW); still = (m == DEAD) | (m == THROW); mine = al[..., 4] > 0; us = team.unsqueeze(0) == e(team[o['owner'].clamp(min=0)]); lead = e(o['lead']) * sg.squeeze(-1)
    has = torch.stack([mine, us & ~mine & e(inhand), ~us & e(inhand), *[e(m == k) for k in (PASS, SHOTUP, MISSED, LOOSE)], e(still)], -1).float()
    more = torch.stack([(team.unsqueeze(0) == e(o['poss'])).float(), (hot(o['man'].clamp(min=0), 10) & e(still)).float(), e(o['runs']).float(), e(o['shot']), e(o['clock']), lead, e(o['down']), torch.where(mine, e(o['age']), torch.zeros_like(lead))], -1)
    who = torch.cat(seats, -1); tall = []
    if 'feet' in o:
        build = o['build']; b = torch.cat([torch.stack([o['feet'], (o['feet'] > 0).float()], -1), build], -1); mine_ = torch.cat([torch.stack([body, (body > 0).float()], -1) if body is not None else b[..., :2], build], -1)
        tall = [mine_, b.unsqueeze(1).expand(-1, 10, -1, -1).gather(2, who.unsqueeze(-1).expand(-1, -1, -1, 5)).flatten(2), e(o['y']).unsqueeze(-1), e(o['vy']).unsqueeze(-1), e(o['stuck'].float()).unsqueeze(-1)]
    return torch.cat([p * sg, v * sg, *rows, torch.cat([o['ball'], o['bv']], -1).unsqueeze(1) * sg, has, more, *tall], -1), who

def now(c):
    down = torch.where((c.mode == MISSED) | (c.mode == SHOTUP), c.timer, torch.zeros_like(c.timer))
    return dict(p=c.p, v=c.v, ball=c.ball, bv=c.bv, mode=c.mode, owner=c.owner, man=c.man, poss=c.poss, shot=c.shot, clock=c.clock, lead=(c.score[:, 0] - c.score[:, 1]).float(), down=down, runs=c.runs, age=c.age,
        **(dict(feet=H.feet(c), y=torch.where((c.mode == PASS) | (c.mode == MISSED) | (c.mode == LOOSE), c.y, H.CHEST), vy=torch.where((c.mode == PASS) | (c.mode == MISSED) | (c.mode == LOOSE), c.vy, 0.0), stuck=c.stuck, build=c.build) if c.high else {}))

def ago(a, b, part):
    """between a moment a and the one before it, b (part 1 = b): bodies in between, the ball too unless something happened to it; what a thing is, as it was at b, so never early"""
    if part >= 1: return b
    o = dict(b); w = lambda x, y: x + (y - x) * part
    o['p'], o['v'] = w(a['p'], b['p']), w(a['v'], b['v']); same = ((a['mode'] == b['mode']) & (a['owner'] == b['owner'])).unsqueeze(-1); o['ball'] = torch.where(same, w(a['ball'], b['ball']), b['ball']); return o

class Eyes:
    """remembers the last moments of a court, and shows each man the one his eyes have got to"""
    def __init__(s, c, react=REACT, hold=HOLD):
        s.c, s.react, s.hold = c, react, hold; s.back = max(0, math.ceil(react / DT - 1e-6)); s.part = react / DT - s.back + 1; s.wait = max(hold, s.back * DT); s.fresh()
    def fresh(s): s.mem = collections.deque([now(s.c)] * (s.back + 1), maxlen=s.back + 1); s.n = s.c.gameN
    def tick(s):   # after every step
        a = now(s.c); new = s.c.gameN != s.n; s.n = s.c.gameN                                                   # a new game has no past
        s.mem = collections.deque([{k: torch.where(new.view(-1, *[1] * (x.dim() - 1)), a[k], x) for k, x in m.items()} for m in s.mem], maxlen=s.back + 1); s.mem.append(a)
    def see(s):
        m = s.mem; o = m[-1] if not s.back else ago(m[-s.back], m[-s.back - 1], s.part); return look(s.c.p, s.c.v, o, H.feet(s.c) if s.c.high else None)
    def may(s):   # who may let the ball go now, and whether he may shoot
        c = s.c; own = (c.mode == HELD) | (c.mode == THROW); own = own & ~c.at(H.aloft(c, 0.0), c.owner) if c.high else own; return own & (c.age >= s.wait - 1e-4), c.mode == HELD

# ---- the net ----
class Net(nn.Module):
    """what one man does with what he sees. 9 others, each read by the same small net; then he himself; a choice of the ball only for the one man a game who has it"""
    def __init__(s, high=False, wide=256, small=64):   # high: he sees heights and can jump; without it he is a net from before M138, and plays on either court as he did
        super().__init__(); s.high, s.wide, s.small = high, wide, small
        s.one = nn.Sequential(nn.Linear(15 + 5 * high, small), nn.ReLU(), nn.Linear(small, small), nn.ReLU()); s.body = nn.Sequential(nn.Linear(small * 4 + 33 + 8 * high, wide), nn.ReLU(), nn.Linear(wide, wide), nn.ReLU())
        s.run = nn.Linear(wide, 2); s.what = nn.Linear(wide, 3); s.throw = nn.Sequential(nn.Linear(wide + small + 1, small), nn.ReLU(), nn.Linear(small, 4)); s.me = nn.Linear(wide, small)
        s.loose = nn.Parameter(torch.tensor([math.log(2.5)] * 2)); s.aim = nn.Parameter(torch.tensor([0.0, 0.0, math.log(0.6)]))      # how much he tries: m/s of his run; m and pace of a throw
        if high: s.hop = nn.Linear(wide, 1)
        with torch.no_grad():
            if high: s.hop.weight *= 0.01; s.hop.bias.fill_(-4.0)                                                  # off the floor by chance: one tenth of a second in 55
            for l in (s.run, s.what, s.throw[2]): l.weight *= 0.01; l.bias.zero_()
            s.what.bias[0] = math.log(24 * 2)                                                                  # let go or shoot: one tenth of a second in 25, half each
    def read(s, e):
        me, oth, ball, has, more = e[..., :4], e[..., 4:49].unflatten(-1, (9, 5)), e[..., 49:53], e[..., 53:61], e[..., 61:]; P, V = 0.1, 0.15
        rel = oth[..., :2] - me[..., None, :2]; m = me.unsqueeze(-2).expand(*oth.shape[:-1], 4); mate = torch.zeros_like(oth[..., :1]); mate[..., :4, :] = 1; ring = oth.new_tensor([RING, 0.0]); b = oth[..., :2] - ball[..., None, :2]
        t = e[..., 69:] if s.high else None; o5 = [t[..., 5:50].unflatten(-1, (9, 5))] if s.high else []
        h = s.one(torch.cat([rel * P, size(rel).unsqueeze(-1) * P, oth[..., 2:4] * V, oth[..., 4:], (ring - oth[..., :2]) * P, size(ring - oth[..., :2]).unsqueeze(-1) * P, m[..., 2:] * V, b * P, size(b).unsqueeze(-1) * P, mate, *o5], -1))
        r, q = ring - me[..., :2], ball[..., :2] - me[..., :2]; a, o = h[..., :4, :], h[..., 4:, :]
        x = torch.cat([me[..., :2] * P, me[..., 2:] * V, r * P, size(r).unsqueeze(-1) * P, me[..., 1:2].abs() * P, q * P, size(q).unsqueeze(-1) * P, ball[..., :2] * P, ball[..., 2:] * 0.07, size(ring - ball[..., :2]).unsqueeze(-1) * P, has, more[..., :3],
                       more[..., 3:4] / 24, (more[..., 3:4] < 4).float(), (more[..., 4:5] / 600), more[..., 5:6].clamp(-20, 20) * 0.05, more[..., 6:7], more[..., 7:8].clamp(max=5) * 0.4, *([t[..., :5], t[..., 50:51] * 0.4, t[..., 51:52] * 0.15, t[..., 52:]] if s.high else [])], -1)
        return s.body(torch.cat([x, a.mean(-2), a.max(-2).values, o.mean(-2), o.max(-2).values], -1)), h
    def way(s, x, go): return go + 8 * torch.tanh(s.run(x))
    def jumps(s, x): return s.hop(x) if s.high else torch.full_like(x[..., :1], -1e9)      # how likely he is to leave the floor now
    def forward(s, e, own, men=None):
        """e (N, 10, 69 or, with height, 122), own (N) the seat that has the ball: the way he runs (N, 10, 3) m/s, and how likely he jumps; of that one man go on / let go / shoot (N, 3), and of the ten points he may tell a throw from (N, 10, 4): how likely, and how far from it, m, and the pace. men: only these seats' runs"""
        i = torch.arange(len(own), device=own.device)
        if men is None: x, h = s.read(e); x1, h1 = x[i, own], h[i, own]
        else: x, h = s.read(torch.cat([e[:, men], e[i, own].unsqueeze(1)], 1)); x, x1, h1 = x[:, :-1], x[:, -1], h[:, -1]
        mine = s.me(x1).unsqueeze(1); z = torch.zeros_like(h1[..., :1])
        go = e[..., 2:4] if men is None else e[:, men, 2:4]; return torch.cat([s.way(x, go), s.jumps(x)], -1), s.what(x1), s.throw(torch.cat([x1.unsqueeze(1).expand(-1, 10, -1), torch.cat([h1, mine], 1), torch.cat([z, z[:, :1] + 1], 1)], -1))

class Copy(Net):
    """the team to beat: the same net, but for the run. The bots go this way or that; the mean of the two is a man who hesitates. So it has eight ways to run on, each with its chance, and draws one of them every time"""
    WAYS = 8
    def __init__(s, *a): super().__init__(*a); s.ways = nn.Linear(s.wide, s.WAYS * 4); nn.init.normal_(s.ways.weight, std=0.01); nn.init.normal_(s.ways.bias, std=1.0)
    def spread(s, x): w = s.ways(x).unflatten(-1, (s.WAYS, 4)); return w[..., 0], w[..., 1:3] * 1.5, w[..., 3].clamp(-3, 1.5)      # how likely; how he changes his run, m/s; how exactly (log m/s)
    def way(s, x, go): l, m, e = s.spread(x); k = pick(l)[..., None, None]; m = m.gather(-2, k.expand(*m.shape[:-2], 1, 2)).squeeze(-2); return go + m + e.gather(-1, k.squeeze(-1)).exp() * torch.randn_like(m)
    def unlike(s, x, go, want): l, m, e = s.spread(x); d = (want - go).unsqueeze(-2) - m; return -torch.logsumexp(F.log_softmax(l, -1) - 0.5 * d.square().sum(-1) / (2 * e).exp() - 2 * e - 1.8378771, -1)

class Worth(nn.Module):
    """only for the learning: how many points ahead the home side will come out from here. It sees the court as it is; the men never see it. Turned round it says the opposite, by its build"""
    def __init__(s, high=False, wide=256, small=64):
        super().__init__(); s.high = high; s.one = nn.Sequential(nn.Linear(11 + 5 * high, small), nn.ReLU(), nn.Linear(small, small), nn.ReLU()); s.body = nn.Sequential(nn.Linear(small * 4 + 17 + 3 * high, wide), nn.ReLU(), nn.Linear(wide, wide), nn.ReLU(), nn.Linear(wide, 1))
        with torch.no_grad(): s.body[-1].weight *= 0.01
    def side(s, m, g):
        b, ring, own = m[..., :2] - g[:, None, :2], m.new_tensor([RING, 0.0]), m.new_tensor([-RING, 0.0]); d = lambda a: size(a).unsqueeze(-1) * 0.1
        h = s.one(torch.cat([m[..., :2] * 0.1, m[..., 1:2].abs() * 0.1, m[..., 2:4] * 0.15, m[..., 4:], b * 0.1, d(b), d(m[..., :2] - ring), d(m[..., :2] - own)], -1)); a, o = h[:, :5], h[:, 5:]
        return s.body(torch.cat([g[:, :2] * 0.1, g[:, 1:2].abs() * 0.1, g[:, 2:4] * 0.07, d(g[:, :2] - ring), g[:, 4:], a.mean(1), a.max(1).values, o.mean(1), o.max(1).values], -1)).squeeze(-1)
    def forward(s, t):
        n = 10 if s.high else 5; m, g = t[:, :10 * n].unflatten(1, (10, n)), t[:, 10 * n:]; return s.side(m, g) - s.side(torch.cat([m[:, 5:], m[:, :5]], 1) * m.new_tensor([-1.0, -1, -1, -1] + [1] * (n - 4)), torch.cat([-g[:, :4], 1 - g[:, 4:5], g[:, 5:]], 1))

def truth(c):   # the court as it is, one row a game, (N, 65), or with height (N, 118): ten men, with the ball or not; the ball; whose it is; what it is (7 kinds); the shot clock, the last half minute, and what the shot in the air is worth
    o = now(c) if c.high else None; tall = [torch.stack([o['feet'], (o['feet'] > 0).float()], -1), o['build']] if c.high else []; more = [torch.stack([o['y'] * 0.4, o['vy'] * 0.15, o['stuck'].float()], -1)] if c.high else []
    return torch.cat([torch.cat([c.p, c.v, hot(c.owner + 1, 11)[:, 1:].float().unsqueeze(-1), *tall], -1).flatten(1), c.ball, c.bv, c.poss.float().unsqueeze(1), hot(c.mode, 7).float(),
                      torch.stack([c.shot / 24, c.clock.clamp(max=30) / 30, torch.where(c.mode == SHOTUP, c.worth.float() / 3, torch.zeros_like(c.shot))], -1), *more], -1)

# ---- doing ----
def gather_at(e, own, k):   # where the k-th of the ten points is for the man who has the ball, in his view: the nine others as he sees them, and he himself
    i = torch.arange(len(own), device=own.device); m = e[i, own]; pts = torch.cat([m[:, 4:49].unflatten(-1, (9, 5))[..., :2], m[:, None, :2]], 1); return pts[i, k]
def pick(logits): return (logits - torch.log(-torch.log(torch.rand_like(logits).clamp(1e-9, 1 - 1e-7)))).argmax(-1)
def mask_what(w, may, shoot): return torch.where(torch.stack([torch.ones_like(may), may, may & shoot], -1), w, torch.full_like(w, -1e9))
normal = lambda x, m, ls: (-0.5 * ((x - m) / ls.exp()) ** 2 - ls - 0.9189385).sum(-1)

def choose(net, e, own, may, shoot, calm=False, men=None):
    """the choices of all ten: run (N, 10, 3), the third 1 when he jumps, what (N), k (N) and off (N, 3) of the man with the ball; and how likely he was to do just that (N, 10) and (N). calm: he runs as he means to, without trying; men: the others stand"""
    r, w, t = net(e, own, men)
    if men is not None: r = torch.cat([torch.zeros(len(own), 10, 2, device=own.device), torch.full((len(own), 10, 1), -1e9, device=own.device)], -1).index_copy(1, men, r)
    r, hop = r[..., :2], r[..., 2]; up = (torch.rand_like(hop) < torch.sigmoid(hop)).float(); run = torch.cat([r if calm else r + net.loose.exp() * torch.randn_like(r), up.unsqueeze(-1)], -1); w = mask_what(w, may, shoot); what = pick(w); k = pick(t[..., 0]); m = t[torch.arange(len(own), device=own.device), k, 1:]; off = m if calm else m + net.aim.exp() * torch.randn_like(m)
    return run, what, k, off, normal(run[..., :2], r, net.loose) + leaps(hop, up), ball_odds(net, w, t, what, k, off)[0]

leaps = lambda hop, up: -F.softplus(torch.where(up > 0, -hop, hop))      # how likely it was that he jumped, or did not

def ball_odds(net, w, t, what, k, off):
    lw, lk = F.log_softmax(w, -1), F.log_softmax(t[..., 0], -1); i = torch.arange(len(what), device=what.device)
    return lw[i, what] + torch.where(what == 1, lk[i, k] + normal(off, t[i, k, 1:], net.aim), torch.zeros_like(lw[:, 0])), -(lw.exp() * lw.clamp(min=-30)).sum(-1) + lw[:, 1].exp() * -(lk.exp() * lk).sum(-1)

def odds(net, e, own, may, shoot, run, what, k, off, men):   # the same for choices made before, of the seats men; and how much he still tries with the ball
    r, w, t = net(e, own, men); return normal(run[:, men, :2], r[..., :2], net.loose) + leaps(r[..., 2], run[:, men, 2]), *ball_odds(net, mask_what(w, may, shoot), t, what, k, off)

def put_in(c, own, run, what, to, pace):   # the choices as the court wants them
    i = c.row; mid, half = (c.pace[0] + c.pace[1]) / 2, (c.pace[1] - c.pace[0]) / 2
    return run[..., :2], torch.zeros(c.B, 10, dtype=torch.long, device=c.dev).index_put((i, own), what), torch.zeros(c.B, 10, 2, device=c.dev).index_put((i, own), to), torch.full((c.B, 10), mid, device=c.dev).index_put((i, own), mid + half * pace), run[..., 2]
def do(c, e, own, run, what, k, off): return put_in(c, own, run, what, gather_at(e, own, k) + off[:, :2], off[:, 2])

class Player:
    """nets that play the seats of a court: who (B, 2) says which net each side of each game has. react, hold, calm: one for all, or one a net"""
    def __init__(s, c, nets, who, react=REACT, hold=HOLD, calm=False):
        l = lambda x: list(x) if isinstance(x, (list, tuple)) else [x] * len(nets); s.c, s.nets, s.who, s.calm = c, nets, who, l(calm); s.eyes = [Eyes(c, a, b) for a, b in zip(l(react), l(hold))]
    @torch.no_grad()
    def act(s):
        c = s.c; own = c.owner.clamp(min=0); side = c.team[own]; out = None
        for n, (net, eyes) in enumerate(zip(s.nets, s.eyes)):
            e, _ = eyes.see(); may, shoot = eyes.may(); a = choose(net, e, own, may, shoot, s.calm[n]); k, go = a[2], torch.where(may, a[1], torch.zeros_like(own)); to = gather_at(e, own, k) + a[3][:, :2]; a = (a[0], go, to, a[3][:, 2])
            if out is None: out = a; continue
            men = (s.who == n)[:, c.team]; one = s.who[c.row, side] == n; out = (torch.where(men.unsqueeze(-1), a[0], out[0]), torch.where(one, a[1], out[1]), torch.where(one.unsqueeze(-1), a[2], out[2]), torch.where(one, a[3], out[3]))
        return put_in(c, own, *out)
    def tick(s): [e.tick() for e in s.eyes]
    def step(s): r = s.c.step(*s.act()); s.tick(); return r

# ---- learning ----
class Learner:
    def __init__(s, c, args, men=None):
        s.c, s.a = c, args; torch.manual_seed(args.seed); s.net, s.worth = Net(c.high).to(c.dev), Worth(c.high).to(c.dev); s.opt = torch.optim.Adam([*s.net.parameters(), *s.worth.parameters()], lr=args.rate, eps=1e-5)
        s.eyes = Eyes(c, args.react, args.hold); s.updates, s.seconds, s.steps = 0, 0.0, 0; s.old = []      # earlier copies of itself: (seconds learned, net)
        s.seats = torch.arange(10, device=c.dev) if men is None else torch.tensor(men, device=c.dev); s.past = 0 if args.alone else c.B // 4        # in a quarter of the games one side is an earlier copy
        n = s.past; s.mine = torch.ones(c.B, 2, dtype=torch.bool, device=c.dev)
        if n: s.mine[-n::2, 0] = False; s.mine[-n + 1::2, 1] = False
        s.said = collections.defaultdict(float)
    def save(s): return dict(net=s.net.state_dict(), worth=s.worth.state_dict(), opt=s.opt.state_dict(), updates=s.updates, seconds=s.seconds, steps=s.steps)
    def load(s, d): s.net.load_state_dict(d['net']); s.worth.load_state_dict(d['worth']); s.opt.load_state_dict(d['opt']); s.updates, s.seconds, s.steps = d['updates'], d['seconds'], d['steps']
    @torch.no_grad()
    def play(s):
        c, T, n = s.c, s.a.steps, s.past; B = collections.defaultdict(list); opp = None
        if n: opp = s.old[int(torch.randint(len(s.old), (1,)))][1] if s.old else s.net                        # this stretch's earlier copy, any of them alike
        for _ in range(T):
            e, _ = s.eyes.see(); may, shoot = s.eyes.may(); own = c.owner.clamp(min=0); a = choose(s.net, e, own, may, shoot, men=s.seats if len(s.seats) < 10 else None); side = c.team[own]
            if n and opp is not s.net:
                b = choose(opp, e[-n:], own[-n:], may[-n:], shoot[-n:]); men = s.mine[-n:][:, c.team]; one = s.mine[-n:].gather(1, side[-n:, None]).squeeze(1); a = list(a)
                a[0] = torch.cat([a[0][:-n], torch.where(men.unsqueeze(-1), a[0][-n:], b[0])])
                for i in (1, 2): a[i] = torch.cat([a[i][:-n], torch.where(one, a[i][-n:], b[i])])
                a[3] = torch.cat([a[3][:-n], torch.where(one.unsqueeze(-1), a[3][-n:], b[3])])
            B['e'].append(e); B['t'].append(truth(c)); B['own'].append(own); B['may'].append(may); B['shoot'].append(shoot); B['stands'].append(hot(c.man.clamp(min=0), 10) & ((c.mode == DEAD) | (c.mode == THROW)).unsqueeze(1) | (H.aloft(c, 0.0) if c.high else False))   # who is in the air has no say either
            for k, x in zip(('run', 'what', 'k', 'off', 'was_run', 'was_ball'), a): B[k].append(x)
            points, done = c.step(*do(c, e, own, *a[:4])); s.count(points, c); r = (points[:, 0] - points[:, 1]).float(); g = 0.5 ** (DT / s.a.far)
            if s.a.shuffled: r = r[torch.randperm(c.B, device=c.dev)]
            if s.a.stretch:                                                                                    # every half minute or so another real position, the clock anywhere: or it would mostly practise what follows its own mistakes. What the old one was worth is not lost
                cut = (c.rand() < DT / s.a.stretch) & ~done; r = torch.where(cut, r + g * s.worth(truth(c)), r); c._new(cut); c._set(cut, clock=c.rand() * c.game_seconds); done = done | cut
            s.eyes.tick(); B['r'].append(r); B['done'].append(done)
        B = {k: torch.stack(x) for k, x in B.items()}; w = torch.cat([s.worth(x) for x in torch.cat([B['t'], truth(c).unsqueeze(0)]).flatten(0, 1).split(65536)]).view(T + 1, c.B); g, lam = 0.5 ** (DT / s.a.far), 0.95; adv = torch.zeros_like(B['r']); last = 0
        for t in reversed(range(T)): go = (~B['done'][t]).float(); last = B['r'][t] + g * go * w[t + 1] - w[t] + g * lam * go * last; adv[t] = last
        B['adv'] = adv; B['aim'] = adv + w[:-1]; B['mine'] = s.mine.unsqueeze(0).expand(T, -1, -1); s.steps += T * c.B; return {k: x.flatten(0, 1) for k, x in B.items()}
    def count(s, points, c): s.said['points'] += points.sum(); s.said['passes'] += (c.event == K.EV['caught']).sum(); s.said['jump'] += (c.event == K.EV['jump shot']).sum(); s.said['layup'] += (c.event == K.EV['layup']).sum(); s.said['dunk'] += (c.event == K.EV['dunk']).sum()
    def learn(s, B):
        a, c = s.a, s.c; N = len(B['r']); tm = c.team; spread = B['adv'].std().clamp(min=1e-4); sign = c.side
        off = torch.zeros((), device=c.dev); n = 0
        for _ in range(a.rounds):
            for i in torch.randperm(N, device=c.dev).split(a.batch):
                if len(i) < a.batch // 2 and N >= a.batch: continue
                men = s.seats[torch.randperm(len(s.seats), device=c.dev)[:a.men]]; x = {k: B[k][i] for k in B}; run, ball, tries = odds(s.net, *[x[k] for k in ('e', 'own', 'may', 'shoot', 'run', 'what', 'k', 'off')], men); good = x['adv'] / spread; side = tm[x['own']]
                def gain(new, was, good, use): q = (new - was).clamp(-10, 10).exp(); return -(torch.minimum(q * good, q.clamp(1 - a.clip, 1 + a.clip) * good) * use).sum() / use.sum().clamp(min=1)
                use = (x['mine'][:, tm[men]] & ~x['stands'][:, men]).float(); one = (x['may'] & x['mine'].gather(1, side[:, None]).squeeze(1)).float()
                loss = gain(run, x['was_run'][:, men], good.unsqueeze(1) * sign[tm[men]], use) + gain(ball, x['was_ball'], good * sign[side], one) + 0.5 * F.smooth_l1_loss(s.worth(x['t']), x['aim']) - a.tries * ((tries * one).sum() / one.sum().clamp(min=1) + s.net.loose.sum())
                s.opt.zero_grad(set_to_none=True); loss.backward(); nn.utils.clip_grad_norm_(s.net.parameters(), 0.5); nn.utils.clip_grad_norm_(s.worth.parameters(), 1.0); s.opt.step()
                with torch.no_grad(): s.net.loose.clamp_(math.log(0.4), math.log(3)); s.net.aim.clamp_(math.log(0.15), math.log(2))
                off += ((x['was_ball'] - ball.detach()) * one).sum() / one.sum().clamp(min=1); n += 1
        s.updates += 1; s.said['moved'] = float(off) / max(n, 1)
    def copy(s): n = Net(s.net.high).to(s.c.dev); n.load_state_dict({k: x.clone() for k, x in s.net.state_dict().items()}); return n.eval()


# ---- two teams against each other ----
def same_starts(c):   # the second half of the games begins exactly as the first half does
    h = c.B // 2
    for k, x in vars(c).items():
        if torch.is_tensor(x) and x.dim() and x.shape[0] == c.B and k != 'row': setattr(c, k, torch.cat([x[:h], x[:h]]))

class Book:
    """points and possessions of each side, a row a game; a point belongs to the possession it was scored in, and one that is not over yet counts for nothing"""
    def __init__(s, c): s.c = c; s.n = torch.zeros(c.B, 2, device=c.dev); s.pts = torch.zeros_like(s.n); s.open = torch.zeros_like(s.n); s.was = (c.possN, c.poss)
    def tick(s, points):
        c = s.c; s.open = s.open + points; over = (c.possN != s.was[0]).unsqueeze(1); s.n += over & hot(s.was[1], 2); s.pts += torch.where(over, s.open, 0.0); s.open = torch.where(over, 0.0, s.open); s.was = (c.possN, c.poss)

def match(a, b, games=1024, seconds=90, device='cpu', seed=1, react=REACT, hold=HOLD, calm=(False, False), numbers=None):
    """a against b from the same real starts both ways round: points a possession for and against, and the 95% spread of the difference, starts drawn again 200 times"""
    c = Court(games // 2 * 2, device, seed, numbers); same_starts(c); h = c.B // 2; who = torch.zeros(c.B, 2, dtype=torch.long, device=c.dev); who[:h, 1] = 1; who[h:, 0] = 1
    p = Player(c, [a, b], who, react, hold, calm); k = Book(c)
    for _ in range(int(seconds / DT)): k.tick(p.step()[0])
    return sums(k, h)

def sums(k, h, times=200, seed=5):   # a is home in the first h games, away in the rest, game i and i + h from one start
    n, pts = k.n.cpu().double(), k.pts.cpu().double(); A = torch.stack([pts[:h, 0], n[:h, 0], pts[:h, 1], n[:h, 1]], 1), torch.stack([pts[h:, 1], n[h:, 1], pts[h:, 0], n[h:, 0]], 1); both = A[0] + A[1]
    rate = lambda t: (t[..., 0] / t[..., 1].clamp(min=1), t[..., 2] / t[..., 3].clamp(min=1)); g = torch.Generator().manual_seed(seed); i = torch.randint(h, (times, h), generator=g); f, o = rate(both[i].sum(1)); d = (f - o).sort().values; lo, hi = (d[int(times * q)].item() for q in (0.025, 0.975)); F_, O_ = rate(both.sum(0))
    return dict(made=F_.item(), let=O_.item(), lead=(F_ - O_).item(), lo=lo, hi=hi, n=int(both[:, 1].sum()), n_let=int(both[:, 3].sum()), ways=[(rate(x.sum(0))[0].item(), rate(x.sum(0))[1].item(), int(x[:, 1].sum()), int(x[:, 3].sum())) for x in A])

# ---- the check that it learns: one man, one ring ----
class Toy(Court):
    """a toy: one man with the ball somewhere in his half, the other nine stood behind the far wall. Every basket is worth 2, and the nearer the surer: 95 in 100 at the ring, 10 points less each metre. After his shot, or when the ball has left him, it begins again"""
    HEIGHT = False
    def __init__(s, *a, **k): s.ready = False; super().__init__(*a, **k); s.ready = True; s._toy()
    def _toy(s):
        t = s.t['jump']; n = [len(x[1]) + 1 for x in t.axes]; mid = torch.tensor([0.75, 2.25, 3.75, 5.25, 6.4, 7.1, 8, 9.25, 11.5, 16.5], device=s.dev); p = (0.95 - 0.1 * mid).clamp(min=0.02).view(-1, 1, 1, 1).expand(n); t.p = torch.stack([p, torch.zeros_like(p), 1 - p], -1).reshape(-1, 3); t.cum = t.p.cumsum(1); t.cum[:, -1] = 1
        k = s.t['kind']; k.p = torch.zeros_like(k.p); k.p[:, 0] = 1; k.cum = k.p.cumsum(1); s._new(torch.ones(s.B, dtype=torch.bool, device=s.dev))
    def _new(s, m):
        super()._new(m); B, d = s.B, s.dev; u = s.rand(2); far = torch.stack([torch.full((10,), -15.6, device=d), torch.arange(10, device=d) * 1.8 - 8], -1); p = far.unsqueeze(0).expand(B, -1, -1).clone(); p[:, 0] = torch.stack([u[:, 0] * 12, u[:, 1] * 13 - 6.5], -1)
        s._set(m, p=p, v=0, ball=p[:, 0], bv=0, mode=HELD, owner=0, last=0, poss=0, man=0, shot=K.SHOT, clock=60.0, runs=True, after=False, rim=False, age=0)
    def step(s, run, what, to, pace, jump=None):
        run = run * hot(torch.zeros(1, dtype=torch.long, device=s.dev), 10).unsqueeze(-1); points, done = super().step(run, what, to, pace); gone = ~done & (((s.mode != HELD) & (s.mode != SHOTUP)) | (s.owner > 0)); said = s.event; s._new(gone); s.event = said; return points, done | gone

def toy(a):
    """two minutes or so on a plain processor"""
    a.alone, a.far, a.stretch = True, 10.0, 0; c = Toy(a.games or 512, a.device, a.seed); L = Learner(c, a, [0]); t0 = time.time(); R = []
    print(f"one man, one ring{', THE REWARD DEALT TO THE WRONG GAMES' if a.shuffled else ''}: {c.B} games at once, seed {a.seed}", flush=True); print('  minutes  shots from (m)  go in  points a shot  points a minute of court', flush=True)
    def tell(n=200):
        with torch.no_grad():
            d = pts = shots = torch.zeros((), device=c.dev); P = Player(c, [L.net], torch.zeros(c.B, 2, dtype=torch.long, device=c.dev), a.react, a.hold); c.reset(); P.eyes[0].fresh()
            for _ in range(n): act = P.act(); far = size(c.p[:, 0] - c.p.new_tensor([RING, 0.0])); w = (act[1][:, 0] == 2) & (c.mode == HELD); d = d + (far * w).sum(); shots = shots + w.sum(); p = c.step(*act)[0]; P.tick(); pts = pts + p[:, 0].sum()
            c.reset(); L.eyes.fresh(); m = c.B * n * DT / 60; r = [x.item() for x in (d / shots.clamp(min=1), pts / 2 / shots.clamp(min=1), pts / shots.clamp(min=1), pts / m)]; R.append(r); print(f'  {(time.time() - t0) / 60:6.1f}  {r[0]:12.2f}  {100 * r[1]:8.0f}%  {r[2]:12.2f}  {r[3]:14.1f}', flush=True)
    tell(); ends = t0 + a.minutes * 60; k = 0
    while time.time() < ends:
        L.learn(L.play()); k += 1
        if k % 20 == 0: tell()
    tell(); print(f'  {L.updates} rounds of learning, {L.steps * DT / 3600:.0f} hours of court'); return R

# ---- the team to beat: a net that does what the night's bots did ----
def copy_night(a, d=None, say=print):
    """learns by heart what they did, from what each of them could see (COPY_REACT s before): where they ran, and when, whom to and how the ball left them. d: night.load's games"""
    import night
    a = argparse.Namespace(**{**vars(a), 'react': COPY_REACT, 'hold': COPY_HOLD}); d = d or night.load(a.copy, say=say); S = {k: x.to(a.device) for k, x in d['S'].items()}; dev = torch.device(a.device); torch.manual_seed(a.seed); g = d['g'].to(dev); games = len(d['seeds']); held_out = torch.arange(games, device=dev) % 10 == 9; first = torch.tensor(d['first'], device=dev)
    N = len(g); back = max(0, math.ceil(a.react / DT - 1e-6)); part = a.react / DT - back + 1; wait = max(a.hold, back * DT); place = torch.arange(N, device=dev) - first[g]; length = torch.tensor(d['size'], device=dev)[g]; fine = (place >= 4) & (place < length - 6)
    at = lambda k: {n: x[k] for n, x in S.items()}
    def seen(k, force=None, p=None, v=None):   # what they saw at the moments k. p, v: their own bodies, if not where they were. force: that man knows he has it, though it came to him a moment before he let it go
        o = ago(at(k - back + 1), at(k - back), part) if back else at(k)
        if force is not None: o['mode'], o['owner'], o['age'] = torch.where(S['mode'][k] == THROW, THROW, HELD), force, o['age'].clamp(min=0) * 0 + torch.maximum(S['age'][k] * (S['owner'][k] == force), torch.full_like(S['age'][k], wait)) - back * DT; o['ball'] = o['p'][torch.arange(len(k), device=dev), force]
        return look(S['p'][k] if p is None else p, S['v'][k] if v is None else v, o)
    sg = torch.tensor([1.0] * 5 + [-1.0] * 5, device=dev).view(1, 10, 1); still = lambda k: hot(S['man'][k], 10) & ((S['mode'][k] == DEAD) | (S['mode'][k] == THROW)).unsqueeze(1); drawn = d['drawn'].to(dev)
    A_ = d['acts'].to(dev); ak = A_[:, 0].long(); A_ = A_[fine[ak] & ~drawn[ak, A_[:, 1].long()]]; ak, aw, ax, ar, ato, apace = A_[:, 0].long(), A_[:, 1].long(), A_[:, 2].long(), A_[:, 3].long(), A_[:, 4:6].float(), A_[:, 6].float()
    did = torch.zeros(N, dtype=torch.bool, device=dev); did[ak] = True; goes = fine & ~did & (S['owner'] >= 0) & ((S['mode'] == HELD) | (S['mode'] == THROW)) & (S['age'] >= wait - 1e-4)       # moments he might have let it go and did not
    ps = torch.where(goes)[0]; often = len(ak) / max(len(ps), 1); tr = lambda x: x[~held_out[g[x]]]; te = lambda x: x[held_out[g[x]]]; moments = torch.where(fine)[0]; acts = torch.arange(len(ak), device=dev); atr, ate = acts[~held_out[g[ak]]], acts[held_out[g[ak]]]
    pace = json.load(open(K.numbers_file(a.numbers), encoding='utf8'))['ball']['pace']; mid, half = (pace[0] + pace[1]) / 2, (pace[1] - pace[0]) / 2
    say(f"{games} games ({d['bad']} not readable), {N * DT / 3600:.0f} hours; {len(ak):,} throws and shots, {len(ps):,} moments with the ball in hand and kept")
    net = Copy().to(dev); opt = torch.optim.Adam(net.parameters(), lr=1e-3); B = a.batch; steps = a.rounds_copy; plan = torch.optim.lr_scheduler.OneCycleLR(opt, 2e-3, steps)
    take = torch.full((N,), -1, dtype=torch.long, device=dev); flight = ((ato - S['p'][ak, aw]).norm(dim=1) / apace.clamp(min=8) / DT).round().long().clamp(1, 12)      # whom the pass in the air is for: he must learn best where to be
    for f in range(13): q = (ax == 1) & (f <= flight + 1); take[(ak[q] + f).clamp(max=N - 1)] = ar[q]
    def part_run(k, shove=True):   # his run a tenth of a second on. Half the men are set off a little from where they were, and then run back towards it, so that the copy does not drift away from what the bots did
        p, v = S['p'][k], S['v'][k]; want = S['v'][k + 1]; use = (~still(k) & ~drawn[k]).float()
        if shove: m = (torch.rand(len(k), 10, 1, device=dev) < 0.5).float(); dp, dv = m * 0.5 * torch.randn_like(p), m * 0.8 * torch.randn_like(v); p, v = p + dp, v + dv; want = want - dp * 1.5; use = use * torch.where(hot(take[k] + 1, 11)[:, 1:], 10.0, 1.0) * torch.where(hot(S['owner'][k].clamp(min=0), 10) & (S['mode'][k] == HELD).unsqueeze(1), 4.0, 1.0)
        e, _ = seen(k, None, p, v); x, _ = net.read(e); return (net.unlike(x, v * sg, want * sg) * use).sum() / use.sum()
    def part_keep(k): e, _ = seen(k); w = net(e, S['owner'][k], [0])[1]; return -F.log_softmax(mask_what(w, k >= 0, S['mode'][k] == HELD), -1)[:, 0].mean()
    def part_act(i):
        k, o = ak[i], aw[i]; e, who = seen(k, o); _, w, t = net(e, o, [0]); n = torch.arange(len(i), device=dev); lw = -F.log_softmax(mask_what(w, k >= 0, S['mode'][k] != THROW), -1)[n, ax[i]]; go = ax[i] == 1
        kk = (who[n, o] == ar[i].unsqueeze(1)).float().argmax(1); lk = F.cross_entropy(t[..., 0], kk, reduction='none'); want = torch.cat([ato[i] * sg[0, o] - gather_at(e, o, kk), ((apace[i] - mid) / half).clamp(-1, 1).unsqueeze(1)], 1); far = want[:, :2].norm(dim=1) < 6
        return lw, lk, -normal(want, t[n, kk, 1:], net.aim), go, go & far, t[..., 0].argmax(1) == kk, kk
    t0 = time.time(); mean = lambda x, m: (x * m).sum() / m.sum().clamp(min=1); Rn = lambda x, n: x[torch.randint(len(x), (n,), device=dev)]; A1, K1, M1 = atr, tr(ps), tr(moments)
    def report():
        with torch.no_grad():
            m = part_run(te(moments)[::97], False); lw, lk, ln, go, far, ok, kk = part_act(ate[:20000]); keep = part_keep(te(ps)[::11]); return f'how unlike his run {m.item():.3f}; the right team-mate {100 * mean(ok.float(), go):.0f}% (always the nearest: {100 * mean((kk == 0).float(), go):.0f}%); when and what {keep.item() + often * lw.mean().item():.4f}'
    for n in range(steps):
        q = part_run(Rn(M1, B)); lw, lk, ln, go, far, _, _ = part_act(Rn(A1, B // 4)); loss = q * 0.5 + part_keep(Rn(K1, B // 2)) * 5 + often * lw.mean() * 5 + mean(lk, go) * 0.5 + mean(ln, far) * 0.2
        opt.zero_grad(set_to_none=True); loss.backward(); nn.utils.clip_grad_norm_(net.parameters(), 1.0); opt.step(); plan.step()
        if n % 500 == 499 or n == 0: say(f'  {n + 1:5} of {steps}, {(time.time() - t0) / 60:.1f} min. Games it has not seen: {report()}', )
    return net.eval(), d, report()

# ---- the night ----
COPY_REACT, COPY_HOLD = 0.0, 0.0                                     # the copy sees at once and may let go at once. The night's bots did (they saw bodies 0.18 s late, but were told whom a pass was for and where it would come down, and let go as soon as they had it), and no net can copy that from late eyes
CALM = (False, True)                                                # in a match the learned team plays as it learned to; the copy runs as it means to, since its tries are only what it could not foretell
EARLY = [60 * m for m in (2, 5, 10, 20)]                            # copies of itself: a few early on, then one every half hour
name = lambda sec: f'copy-{int(sec // 60):05d}min.pt'

def put(d, f): torch.save(d, f + '.new'); os.replace(f + '.new', f)     # whole or not at all: the window may be closed at any moment

def folder(a):   # what it learned holds for these odds and these eyes only: other odds, another folder
    key = hashlib.sha256(open(K.numbers_file(a.numbers), 'rb').read()).hexdigest()[:8] + ('-high' if Court(1, numbers=a.numbers).high else '') + f'-{a.react:g}-{a.hold:g}'; return os.path.join(a.out, 'learn-' + key)

def copied(device='cpu', file=COPIED): d = torch.load(file, map_location=device, weights_only=True); n = Copy('hop.weight' in d['net']).to(device); n.load_state_dict(d['net']); return n.eval(), d

def copies(d, device, old=None):
    out = []
    for f in sorted(os.listdir(d)):
        if f.startswith('copy-') and f.endswith('.pt'): x = torch.load(os.path.join(d, f), map_location=device, weights_only=True); n = Net('hop.weight' in x['net']).to(device); n.load_state_dict(x['net']); out.append((x['seconds'], n.eval()))
    return out

def night_of_learning(a):
    cuda = a.device.startswith('cuda'); d = folder(a); os.makedirs(d, exist_ok=True); last = os.path.join(d, 'last.pt'); nums = json.load(open(K.numbers_file(a.numbers), encoding='utf8')); games = a.games or (8192 if cuda else 256); L = None
    say = lambda t: (print(t, flush=True), open(os.path.join(d, 'log.txt'), 'a', encoding='utf8').write(t + '\n'))
    if cuda: torch.backends.cuda.matmul.allow_tf32 = True
    team, info = copied(a.device)
    while True:                                                      # as many games at once as the card has room for
        try:
            c = Court(games, a.device, a.seed, a.numbers); c.clock = c.rand() * c.game_seconds; L = Learner(c, a); L.learn(L.play()); break
        except torch.cuda.OutOfMemoryError:
            L = c = None; torch.cuda.empty_cache(); games //= 2
            if games < 256: raise
    c = Court(games, a.device, a.seed, a.numbers); c.clock = c.rand() * c.game_seconds; L = Learner(c, a)      # from the start again, the try above forgotten
    if os.path.exists(last):
        L.load(torch.load(last, map_location=a.device, weights_only=True)); L.old = copies(d, a.device); torch.manual_seed(a.seed + 1 + L.updates); c.gen.manual_seed(a.seed + 1 + L.updates); say(f'Going on from {L.seconds / 3600:.2f} hours learned.')
    say(f"{time.strftime('%Y-%m-%d %H:%M')}  {torch.cuda.get_device_name() if cuda else 'plain processor'}, {games:,} games at once. Odds{' MADE UP' if nums.get('madeUp') else ''} from {nums.get('games')} real games. He sees {a.react:g} s late and holds the ball {a.hold:g} s or more. Learning for {a.hours:g} hours; close the window whenever you like, what it learned is kept.")
    say('   hours  possessions   a minute of court:                        |  against the copy of the night\'s bots   |  against itself two hours before')
    say('  learned  played so far  points  passes  jump shots layups dunks  |  points a possession: for, against, lead  |  lead')
    ends = time.time() + a.hours * 3600; t0 = time.time(); saved = told = t0; poss0 = c.possN.sum().item(); mark = L.steps; begun = L.seconds; due = lambda sec: len([x for x in EARLY if x <= sec]) + int(sec // 1800); kept = due(L.seconds)
    def show():
        n = (L.steps - mark) * DT / 60; q = {k: float(x) / max(n, 1e-9) for k, x in L.said.items() if k != 'moved'}; m = match(L.net, team, 2048 if cuda else 256, 90 if cuda else 60, a.device, 1000 + L.updates, (a.react, COPY_REACT), (a.hold, COPY_HOLD), CALM, a.numbers); before = [x for x in L.old if x[0] <= L.seconds - 7200 + 60]
        b = match(L.net, before[-1][1], 2048 if cuda else 256, 90 if cuda else 60, a.device, 2000 + L.updates, a.react, a.hold, (False, False), a.numbers) if before else None; L.said.clear()
        say(f"  {L.seconds / 3600:7.2f}  {c.possN.sum().item() - poss0:>12,.0f}  {q.get('points', 0):6.2f}  {q.get('passes', 0):6.1f}  {q.get('jump', 0):9.2f} {q.get('layup', 0):6.2f} {q.get('dunk', 0):5.2f}   |  {m['made']:.3f}, {m['let']:.3f}, {m['lead']:+.3f} ({m['lo']:+.3f} to {m['hi']:+.3f})  |  " + (f"{b['lead']:+.3f} ({b['lo']:+.3f} to {b['hi']:+.3f})" if b else '-'))
    try:
        while time.time() < ends:
            t = time.time(); B = L.play(); L.learn(B); del B
            if not all(torch.isfinite(x).all() for x in L.net.parameters()):                                      # should never happen; if it does, back to what was last kept
                say('  The sums went wrong (not a number): back to the last saved state.'); L.load(torch.load(last, map_location=a.device, weights_only=True)) if os.path.exists(last) else sys.exit(1); continue
            if cuda: torch.cuda.synchronize()
            L.seconds += time.time() - t
            if due(L.seconds) > kept: kept = due(L.seconds); put(dict(net=L.net.state_dict(), seconds=L.seconds), os.path.join(d, name(L.seconds))); L.old.append((L.seconds, L.copy()))
            if time.time() - saved > 120: saved = time.time(); put(L.save(), last)
            if time.time() - told > a.every * 60 or (told == t0 and time.time() - t0 > 60): told = time.time(); show(); mark = L.steps
    except KeyboardInterrupt: say('Stopped by hand.')
    put(L.save(), last); n = L.steps * DT; say(f"{time.strftime('%Y-%m-%d %H:%M')}  {L.seconds / 3600:.2f} hours learned in all, {L.updates:,} rounds, {n / 3600:,.0f} hours of court. {(L.seconds - begun) / max(1, time.time() - t0) * 100:.0f}% of the time went to learning. Kept in {os.path.abspath(d)}"); return d

# ---- is he really no quicker than a person, and told nothing he could not see? each check shown to fail on eyes broken on purpose ----
def check_eyes(a):
    def run(react, hold, say_late, say_hold, peek=False):   # what the eyes say they do (say_*) against what they do
        c = Court(128, a.device, 9, a.numbers); torch.manual_seed(3); net = Net(c.high).to(a.device); P = Player(c, [net], torch.zeros(c.B, 2, dtype=torch.long, device=c.dev), react, hold); past = []; late = torch.zeros(()); told = torch.zeros(()); quick = 9.0; had = torch.zeros(c.B); was = c.owner.clone(); seats = 0.0
        for k in range(300):
            past.append((c.p.clone(), c.gameN.clone())); e, _ = P.eyes[0].see(); n = say_late / DT; lo = int(n)
            if k > lo + 1:                                                        # where the nearest opponent is said to be, against where he was then
                then = past[-1 - lo][0] + (past[-2 - lo][0] - past[-1 - lo][0]) * (n - lo); same = past[-2 - lo][1] == c.gameN; o = then[:, c.opps] * c.sgn.view(1, 10, 1, 1); me = (c.p * c.sgn.view(1, 10, 1)).unsqueeze(2); j = (o - me).square().sum(-1).argmin(-1); w = o.gather(2, j[..., None, None].expand(-1, -1, 1, 2)).squeeze(2); late = torch.maximum(late, ((w - e[..., 24:26]).abs().amax((1, 2)) * same).max())
            secret = {q: getattr(c, q) for q in ('plan', 'good', 'off', 'aim', 'timer2', *(('case',) if c.high else ()))}; man = c.man; c.case = c.case + 1 if c.high else None; c.plan, c.good, c.off, c.aim, c.timer2 = c.plan + 1, ~c.good, c.off + 3, c.aim + 3, c.timer2 + 1; c.man = torch.where((c.mode == DEAD) | (c.mode == THROW), man, (man + 1) % 10)     # what the tables have already drawn, and whom a pass is for: nobody may notice
            told = torch.maximum(told, (P.eyes[0].see()[0] - e).abs().max()); c.man = man
            for q, x in secret.items(): setattr(c, q, x)
            own = c.owner.clamp(min=0); got = (c.owner != was) & (c.owner >= 0); had = torch.where(got, torch.zeros_like(had), had); act = P.act(); go = (act[1][c.row, own] > 0) & ((c.mode == HELD) | (c.mode == THROW)); was = c.owner.clone(); kind = c.mode.clone()
            if go.any(): quick = min(quick, had[go].min().item())
            c.step(*act); P.tick(); had = torch.where((c.owner == was) & (c.mode == kind), had + DT, torch.zeros_like(had)); was = torch.where(c.mode == kind, c.owner, -1)
        x, _ = look(c.p, c.v, now(c)); order = torch.tensor([7, 5, 9, 6, 8, 3, 0, 4, 2, 1]); back = torch.argsort(order); c.p, c.v, c.ball, c.bv = -c.p[:, order], -c.v[:, order], -c.ball, -c.bv; c.owner = torch.where(c.owner >= 0, back[c.owner.clamp(min=0)], c.owner); c.man = back[c.man.clamp(min=0)]; c.poss, c.score = 1 - c.poss, c.score.flip(1)
        if c.high: c.since, c.v0, c.build = c.since[:, order], c.v0[:, order], c.build[:, order]
        seats = (look(c.p, c.v, now(c))[0] - x[:, order]).abs().max().item()
        return late.item(), told.item(), quick, seats
    ok = True
    for title, r, h, good in (('his eyes and hands', a.react, a.hold, True), ('broken on purpose: he sees at once and lets go at once', 0.0, 0.0, False)):
        late, told, quick, seats = run(r, h, a.react, a.hold); fine = late < 1e-3 and told == 0 and quick >= max(a.hold, math.ceil(a.react / DT - 1e-6) * DT) - 1e-3 and seats < 1e-3; ok &= fine == good
        print(f"{title}: the others are shown within {late:.4f} m of where they were {a.react:g} s before; what is drawn already or meant changes what he sees by {told:g}; quickest ball let go {quick:.1f} s after he got it; same from every seat within {seats:.6f}:", 'ok' if fine else 'WRONG', '' if good else '(as it should be)' if not fine else '(THE CHECK MISSED IT)')
    return ok

if __name__ == '__main__':
    p = argparse.ArgumentParser(); A = p.add_argument
    A('--hours', type=float, default=8); A('--device'); A('--games', type=int); A('--seed', type=int, default=1); A('--react', type=float, default=REACT); A('--hold', type=float, default=HOLD); A('--out', default=OUT); A('--numbers')
    A('--steps', type=int, default=40); A('--batch', type=int); A('--rounds', type=int, default=3); A('--men', type=int, default=4); A('--rate', type=float, default=3e-4); A('--clip', type=float, default=0.2); A('--tries', type=float, default=0.002); A('--far', type=float, default=20); A('--stretch', type=float, default=30)
    A('--toy', action='store_true'); A('--shuffled', action='store_true'); A('--minutes', type=float, default=3); A('--every', type=float, default=15, help='minutes between two lines of the curve'); A('--alone', action='store_true'); A('--check-eyes', action='store_true'); A('--copy', nargs='+'); A('--rounds-copy', type=int, default=4000)
    a = p.parse_args(); a.device = a.device or ('cuda' if torch.cuda.is_available() else 'cpu'); a.batch = a.batch or (8192 if a.device.startswith('cuda') else 2048)
    if a.toy: toy(a)
    elif a.check_eyes: sys.exit(0 if check_eyes(a) else 1)
    elif a.copy: import judge; judge.make_copy(a)
    else: night_of_learning(a)
