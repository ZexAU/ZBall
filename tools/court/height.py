# HEIGHT ON THE FAST COURT (M138): men who jump, hands that reach, a ball that flies. court.py calls it when Court.HEIGHT is True and the numbers hold "high" (tools/court/height.js reads those off the recorded games); else the court is the flat one it was.
#
# THE MAN has a height, a standing reach, a vertical jump and a top speed, each his own (Court(..., men=...)). He jumps when he likes (step's fifth word): up and down as the game's jump (jumpStep and hopStep, src/help.js: his own take-off
# speed, 1.6 times the fall), going on as he was going; he can do nothing else until he is down. since: s since he left the floor; under 0 but over NOT: he is about to; NOT: he stands.
# THE BALL in the air is played SUB times a step (60 a second): a throw on the game's arc, a miss off the ring as a real one left it (a whole case, drawn from those of shots from about there), a ball knocked away as real ones were.
# THE HANDS decide who has it, as the game does (src/five.js fiveTake, src/help.js airHands, src/reach.js reachEnvelope): within near m of him (a ball that is nobody's: free m) and under high m over his feet, whatever he does; or, in the air, hands raised for up s, inside his
# arms' length from the shoulder. Two at once: the nearer. A ball that meets raised hands at more than hold m/s is knocked away. For grace s after a throw only the man it is for may touch it; who lost it, or knocked it loose, has to wait (again, lost, poker), and until then it comes back off his body.
# A SHOT is bothered by the best placed hand, by the game's own formula (defContestModel), and blocked when a hand meets its path (defBlockModel), both from where the hands are as it is let go.
import math, torch
SUB, NOT, G, FALL, R = 6, -9.0, 9.81, 1.6, 0.12
BOUNCE, SKID, DRAG = 0.8, 0.78, 0.0147 / 0.62      # off the floor: up (src/tuning.js restitution) and along (the middle one of 78 first bounces of real loose balls); the air (airDrag)
BODY = 0.3 + R                                     # m from his middle: the ball is against his body (src/player.js PR)
RIM_Y, DOWN, SHOULDER = 3.05, 2.6, 0.82            # the ring; a raised hand, where a miss counts as down; shoulders, as a share of height
HOLD, HOLD_OUT = 0.45, 0.35                        # m: and so far in front of him, as the throw goes; a throw-in (3,191 throws: 0.46; 729 throw-ins: 0.41, a quarter of them under 0.18)
THROWN = 13.0                                      # m/s: every chest pass, whatever pace was asked for (src/tuning.js passSpeed); a slower one is a bounce pass, which comes as asked
RUNS = 1.0                                         # m/s: above it a man faces the way he runs, not the ball (of 843 defenders within 1.3 m of a shot: 29 degrees off in the middle, 54 when all were taken to face the ball)
TURNED = ((0.0, 0.1, 0.25, 0.5, 0.75, 0.9, 1.0), (0.0, 2, 9, 29, 75, 134, 180))   # and how far off that they really were, degrees, by share of them: the court has no facing, so it is drawn
CHEST = 1.27                                       # m: a throw leaves the hands there and is aimed there (the middle one of 500 throws: 1.27 and 1.28)
size = lambda a: (a * a).sum(-1).clamp(min=1e-12).sqrt()


def rise(t, v0):   # feet, t s after leaving the floor at v0 m/s
    up = v0 / G; return torch.where(t <= 0, 0.0, torch.where(t <= up, v0 * t - G / 2 * t * t, v0 * up / 2 - G * FALL / 2 * (t - up) ** 2)).clamp(min=0)
def lasts(v0): return v0 / G * (1 + 1 / math.sqrt(FALL))


def setup(c, h, men):   # c: the court; h: numbers.json "high"; men: None (the numbers' own man, ten times) or (10, 3 or 4) or (games, 10, 3 or 4): height, standing reach, vertical, and top speed if it is not the numbers'
    T = lambda x: torch.tensor(x, dtype=torch.float32, device=c.dev); c.h = h; B = c.B; m = h['man']
    men = T([[m['height'], m['reach'], m['vertical']]] * 10) if men is None else torch.as_tensor(men, dtype=torch.float32, device=c.dev); men = men.expand(B, 10, -1)
    c.tall, c.stand, c.vert = men[..., 0], men[..., 1], men[..., 2]; c.fast = men[..., 3] / c.free['top'] if men.shape[-1] > 3 else torch.ones_like(c.tall); c.top = c.top * max(1.0, c.fast.max().item())
    c.build = torch.stack([c.stand - m['reach'], c.vert - m['vertical'], (c.fast - 1) * c.free['top']], -1)   # what makes him another man than the usual one
    if c.pace[0] <= c.top: raise ValueError('the slowest pass must be faster than the fastest man')
    c.chest = THROWN; c.leap = (2 * G * c.vert).sqrt(); c.sho = SHOULDER * c.tall; c.arm = c.stand - c.sho + R; c.low = h['hands']['raised'] * c.tall / m['height']                     # his arm, with the ball's radius
    c.cases = T([q[3:] for q in h['miss']]); c.pokes, c.blocks = T(h['poke']), T(h['block'])
    q = T([q[:3] for q in h['miss']]); d, a = torch.arange(14, device=c.dev) + 0.5, torch.arange(6, device=c.dev) * 30.0 + 15                                          # the misses most like a shot: of its kind, from about as far and about as far to the side
    far = ((q[:, 0] - d.view(1, 14, 1, 1)) ** 2 + ((q[:, 1] - a.view(1, 1, 6, 1)) / 25) ** 2 + 1e3 * (q[:, 2] - torch.arange(2, device=c.dev).view(2, 1, 1, 1)).abs()); c.like = far.argsort(-1)[..., :min(max(30, len(q) // 40), len(q))]   # of 4,000 cases the 100 nearest: 30 of them were too few, and by chance came down too soon (M150)
    c.jumpIn = (T(h['jumpIn']['edges'][1:-1]), T(h['jumpIn']['open']), h['jumpIn']['hand']); c.layIn = (h['layupIn']['open'][0], h['layupIn']['hand']); c.dunkIn = (T(h['dunk']['edges'][1:-1]), T(h['dunk']['p']).cumsum(1))
    c.fly = [(T(h['fly'][k]['at']), T(h['fly'][k]['s'])) for k in ('jump', 'layup', 'dunk')]
    c.up_ = T([[h['shots'][k][q] for q in ('rise', 'up', 'y')] for k in ('jump', 'layup', 'dunk')])

    if 'turn' in h: c.turned = [T(h['turn'][k]) for k in ('jump', 'layup', 'dunk')]


def reset(c):
    z = lambda *s: torch.zeros(c.B, *s, device=c.dev); c.since = z(10) + NOT; c.v0 = z(10) + 1; c.lock = z(10); c.y, c.vy, c.iron = z(), z(), z(); c.case = z(6); c.was = c.p; c.contest = z(); c.met = z(7); c.pair = torch.full((c.B, 2), -1, dtype=torch.long, device=c.dev); c.turn, c.turn_y, c.turn_to = z() + 99, z(), z(2) + math.nan   # pair: who had the ball last, and his guard (M150); turn: s until he passes out of the shot he is in, from how high, and, in the mirror only, where to


def feet(c, later=0.0): return rise(c.since + later, c.v0)
aloft = lambda c, dt: (c.since > NOT / 2) & (c.since + dt > 1e-6)   # off the floor before this step is over


def legs(c, dt): return torch.where(c.since > NOT / 2, (-c.since / dt).clamp(1e-4, 1), torch.ones_like(c.since))   # what share of this step he has the floor under his feet


def jump(c, want, busy, dt):   # want (B, 10): 0 no; 1 now; in between: that share of the step is left when he leaves the floor. busy: they may not
    go = (want > 0) & (c.since < NOT / 2) & ~busy; c.since = torch.where(go, (want.float().clamp(0, 1) - 1) * dt, c.since); c.v0 = torch.where(go, c.leap, c.v0)
def after(c, dt):   # the step is over
    t = torch.where(c.since > NOT / 2, c.since + dt, c.since); c.since = torch.where(t >= lasts(c.v0) - 1e-6, NOT, t); c.lock = (c.lock - dt).clamp(min=0)
def wait(c, m, who, s): c.lock = c.lock.clone(); i = m.nonzero().squeeze(1); c.lock[i, who[i].clamp(min=0)] = s


def arc(c, kind, d):   # s from his hand to the ring, by how far: the game's arc
    out = torch.zeros_like(d)
    for i, (at, s) in enumerate(c.fly): j = torch.bucketize(d.contiguous(), at).clamp(1, max(1, len(at) - 1)); a, b = at[j - 1], at[j.clamp(max=len(at) - 1)]; w = ((d - a) / (b - a).clamp(min=1e-6)).clamp(0, 1); out = torch.where(kind == i, s[j - 1] + (s[j.clamp(max=len(at) - 1)] - s[j - 1]) * w, out)
    return out


def shot_begins(c, m, kind, long):   # he leaves the floor so that he is as high as real ones when the ball leaves his hand
    i = m.nonzero().squeeze(1); w = c.owner[i]; c.since, c.v0 = c.since.clone(), c.v0.clone(); c.since[i, w] = -(long[i] - c.up_[kind[i], 0]).clamp(min=0); c.v0[i, w] = c.up_[kind[i], 1]


def pair(c, m, man, guard): c.pair = torch.where(m.unsqueeze(1), torch.stack([man, guard], 1), c.pair)
def turns(c, kind, u):   # M150: when he passes out of it, and from how high: a real case of his kind of shot
    q = torch.zeros(c.B, 2, device=c.dev)
    for i, x in enumerate(c.turned): q = torch.where((kind == i).unsqueeze(1), x[(u * len(x)).long().clamp(max=len(x) - 1)], q) if len(x) else q
    return q
def pass_out(c):   # M150: where he throws it, to whom, how fast. To whom: by how clear the way is, how far and how open the man, how near the ring, as much as each counted for whom they really picked (height.js picks)
    w, pace, i = c.h['turn']['pick'], c.h['turn']['speed'], c.man.clamp(min=0); C = w['caps']; G = lambda a, ix: a.gather(1, ix.unsqueeze(-1).expand(-1, -1, 2)); p = c.at(c.p, i); mi = c.mates[i]; M, V, O = G(c.p, mi), G(c.v, mi), G(c.p, c.opps[i]); to = M - p.unsqueeze(1); d = size(to)
    q = O.unsqueeze(1) - p.view(-1, 1, 1, 2); u = ((q * to.unsqueeze(2)).sum(-1) / (d * d).unsqueeze(-1)).clamp(0, 1); lane = size(q - to.unsqueeze(2) * u.unsqueeze(-1)).min(-1).values; open_ = size(O.unsqueeze(1) - M.unsqueeze(2)).min(-1).values; ring = torch.stack([12.4235 * c.side[c.team[i]], torch.zeros_like(p[:, 0])], -1)
    v = w['lane'] * lane.clamp(max=C['lane']) + w['dist'] * d.clamp(max=C['dist']) + w['open'] * open_.clamp(max=C['open']) + w['rim'] * size(M - ring.unsqueeze(1)); v = v - torch.log(-torch.log(c.rand(4).clamp(1e-6, 1 - 1e-6))); k = v.argmax(1); r = c.row; m, sp = M[r, k], V[r, k]; aim = m
    for _ in range(3): aim = m + sp * (size(aim - p) / pace).unsqueeze(-1)   # led, as any pass is: he runs on
    aim = torch.maximum(torch.minimum(aim, c.lines - 0.2), 0.2 - c.lines); told = ~c.turn_to.isnan().any(1); aim = torch.where(told.unsqueeze(1), c.turn_to.nan_to_num(), aim)
    if told.any(): k = torch.where(told, size(M + V * (size(aim - p) / pace).view(-1, 1, 1) - aim.unsqueeze(1)).argmin(1), k)
    return aim, mi[r, k], pace


def throw(c, m, way, d, pace, high=None, up=None):   # in the games m a throw has just left the hands, d m to go at pace m/s
    out = torch.minimum(d * 0.5, torch.where(c.fromthrow, HOLD_OUT, HOLD)); l = d - out; bounce = pace < c.pace[0] - 1e-4; t = l / pace; tb = 0.6 * l / (l * (0.6 + 0.4 / SKID) / t); low = 0.5 * torch.asin((G * l / c.chest ** 2).clamp(max=1))   # in front of him; the flat way of the two
    if up is not None and (m & (up > 0.02)).any(): a = m & (up > 0.02); m = m & ~a; throw(c, a, way, d, torch.full_like(pace, c.chest), CHEST + up)   # M150: thrown in the air: from so much higher, at the speed of any chest pass
    if high is not None:   # M150: out of a shot: from where the hands are, as fast as arms alone throw (no bounce pass), by the lower of the two ways there
        v2 = pace * pace; l = l.clamp(min=0.05); s = (v2 * v2 - G * (G * l * l + 2 * (CHEST - high) * v2)); a = torch.where(s > 0, torch.atan((v2 - s.clamp(min=0).sqrt()) / (G * l)), torch.full_like(l, math.pi / 4))
        c._set(m, ball=c.ball + way * out.unsqueeze(-1), bv=way * (pace * a.cos()).unsqueeze(-1), y=high, vy=pace * a.sin(), plan=0); wait(c, m, c.by, c.h['hands']['again']); return
    c._set(m, ball=c.ball + way * out.unsqueeze(-1), bv=way * torch.where(bounce, l * (0.6 + 0.4 / SKID) / t, c.chest * low.cos()).unsqueeze(-1), y=CHEST, vy=torch.where(bounce, (R - CHEST) / tb + G * tb / 2, c.chest * low.sin()), plan=bounce.long()); wait(c, m, c.by, c.h['hands']['again'])


def bothers(c, i, ball, y, start, ring, man, reacted, at, dt):   # the contest (len(i), 5): the game's defContestModel for each of the other side. start: where the line to the ring starts; at: s into this step, as it leaves the hand: the men are where they are then
    C, o = c.h['contest'], c.opps[man]; g = lambda a: a[i].gather(1, o); two = o.unsqueeze(-1).expand(-1, -1, 2); P = c.was[i].gather(1, two); P = P + (c.p[i].gather(1, two) - P) * (at / dt).view(-1, 1, 1); V = c.v[i].gather(1, two); F = rise(g(c.since) + at.unsqueeze(1), g(c.v0)); lin = lambda x, full, none: ((none - x) / (none - full)).clamp(0, 1)
    to = ball.unsqueeze(1) - P; d = size(to); a, b = P - start.unsqueeze(1), (ring - start).unsqueeze(1); ang = torch.rad2deg(torch.acos(((a * b).sum(-1) / size(a) / size(b)).clamp(-1, 1))); gap = y.unsqueeze(1) - F - g(c.stand)
    c_ = lin((d - C['lean']).clamp(min=0), *C['near']) * lin(ang, *C['angle']) * (1 - (1 - C['lowHand']) * (gap / C['fade']).clamp(0, 1)) * torch.where(reacted.unsqueeze(1), torch.where(F > 0.01, 1.0, C['stand']), C['late']) * C['rate']
    return (c_ * (1 + C['closeout'] * ((V * to).sum(-1) / d / C['closeFull']).clamp(0, 1) * C['perim'])).clamp(max=1), o, P, V, F


def blocked(c, i, o, P, V, ball, y, v, vy, at, turned, n=72, dt=1 / 120):   # does a raised hand meet the ball in the 0.6 s after it is let go: the game's defBlockModel, all five at once. Back: which of the five (or -1), when, how high
    C = c.h['contest']; t = (torch.arange(n, device=c.dev) + 1) * dt; tt = t.view(1, 1, -1); g = lambda a: a[i].gather(1, o).unsqueeze(-1); S = g(c.since) + at.view(-1, 1, 1); up = S > 0; F = rise(torch.where(up, S + tt, torch.zeros_like(tt)), g(c.v0))
    sp = size(V).unsqueeze(-1); f = ball.unsqueeze(1) - P; f = torch.where(sp > RUNS, V / sp, f / size(f).unsqueeze(-1));   # the arm goes up before him: where he runs, or standing, towards the ball, and off it by as much as real ones were
    q, a = (torch.tensor(x, device=c.dev) for x in TURNED); j = torch.bucketize(turned.abs().contiguous(), q).clamp(1, len(q) - 1); a = torch.deg2rad(a[j - 1] + (a[j] - a[j - 1]) * (turned.abs() - q[j - 1]) / (q[j] - q[j - 1])) * turned.sign(); f = torch.stack([f[..., 0] * a.cos() - f[..., 1] * a.sin(), f[..., 0] * a.sin() + f[..., 1] * a.cos()], -1)
    pos = P.unsqueeze(2) + V.unsqueeze(2) * (torch.where(up, torch.minimum(tt, (lasts(g(c.v0)) - S).clamp(min=0)), torch.zeros_like(tt))).unsqueeze(-1); f = f.unsqueeze(2)
    b = torch.cat([ball.view(-1, 1, 1, 2) + v.view(-1, 1, 1, 2) * tt.unsqueeze(-1), (y.view(-1, 1, 1) + vy.view(-1, 1, 1) * tt - G / 2 * tt * tt).unsqueeze(-1)], -1)
    A, E = torch.cat([pos + f * 0.12, (F + g(c.sho)).unsqueeze(-1)], -1), torch.cat([pos + f * C['lean'], (F + g(c.stand)).unsqueeze(-1)], -1); ab = E - A; k = (((b - A) * ab).sum(-1) / (ab * ab).sum(-1)).clamp(0, 1); hit = size(b - A - ab * k.unsqueeze(-1)) <= R + C['palm']
    first = torch.where(hit.any(-1), hit.float().argmax(-1), n); s, w = first.min(1); w = torch.where(s < n, w, -1); s = s.clamp(max=n - 1); return w, t[s], (y + vy * t[s] - G / 2 * t[s] ** 2).clamp(min=R)


def let_go(c, m, f, u, fly, late, dt):   # the ball leaves the shooter's hands in the games m: blocked, in, or which miss. fly: s to the ring; late: 0 or less, how long before the end of this step of dt. Back: blocked, good (masks of the court)
    B = c.B; no = torch.zeros(B, dtype=torch.bool, device=c.dev); i = m.nonzero().squeeze(1)
    if not len(i): return no, no
    kind, man, sd = c.kind[i], c.man[i], c.side[f['_team'][i]]; ring = torch.stack([12.4235 * sd, torch.zeros_like(sd)], -1); at = (dt + late[i]).clamp(0, dt); p = c.at(c.was, c.man)[i]; p = p + (f['_p'][i] - p) * (at / dt).unsqueeze(-1); y = c.up_[kind, 2]; to = ring - p; d = size(to); fwd = torch.where(kind == 0, 0.33, torch.where(kind == 1, 0.48, 9.0)); ball = p + to / d.unsqueeze(-1) * torch.minimum(fwd, d).unsqueeze(-1)
    react = c.long[i] >= c.h['contest']['reaction']; C, o, P, V, F = bothers(c, i, ball, y, torch.where((kind == 0).unsqueeze(-1), ball, c.came[i]), ring, man, react, at, dt); k = C.max(1).values; T = fly[i].clamp(min=1 / 60); b = lambda e, x: torch.bucketize(x.contiguous(), e, right=True)
    w, t, hy = blocked(c, i, o, P, V, ball, y, (ring - ball) / T.unsqueeze(-1), (RIM_Y - y) / T + G * T / 2, at, c.rand(5)[i] * 2 - 1); w = torch.where((kind != 2) & (t <= T), w, -1); u0, u1 = u[i, 0], u[i, 1]; rd = f['rimDist'][i]
    good = torch.where(kind == 0, u0 < torch.sigmoid(c.jumpIn[1][b(c.jumpIn[0], rd)] + c.jumpIn[2] * k), u0 < torch.sigmoid(c.layIn[0] + c.layIn[1] * k))
    nw = C.max(1).indices; q = c.dunkIn[1][b(c.dunkIn[0], k)]; dunk = kind == 2; good = torch.where(dunk, u0 < q[:, 0], good); w = torch.where(dunk & (u0 >= q[:, 0]) & (u0 < q[:, 1]), nw, w); hy = torch.where(dunk, RIM_Y, hy)
    hit = w >= 0; good &= ~hit & ~c.behind[i]; no2 = no.clone(); no2[i] = good; bl = no.clone(); bl[i] = hit; c.contest = c.contest.clone(); c.contest[i] = k; who = o.gather(1, w.clamp(min=0).unsqueeze(1)).squeeze(1)
    # a block: knocked away as real ones were; a miss: the case it will follow from the ring on
    q = c.blocks[(u1 * len(c.blocks)).long().clamp(max=len(c.blocks) - 1)]; e = to / d.unsqueeze(-1); a = torch.deg2rad(q[:, 0]); v = torch.stack([e[:, 0] * a.cos() - e[:, 1] * a.sin(), e[:, 0] * a.sin() + e[:, 1] * a.cos()], -1) * q[:, 1:2]
    full = lambda x: torch.zeros(B, *x.shape[1:], device=c.dev, dtype=x.dtype).index_copy(0, i, x); wall = c.walls - 0.2
    c._set(bl, mode=c.LOOSE_, owner=-1, last=c.team[full(who)], ball=torch.maximum(torch.minimum(full(ball), wall), -wall), bv=full(v), y=full(hy), vy=full(q[:, 3]), age=0, runs=True, stuck=False); wait(c, bl, full(who), c.h['hands']['poker']); wait(c, m, c.man, c.h['hands']['again'])
    ang = f['rimAngle'][i]; j = c.like[(kind > 0).long(), rd.long().clamp(max=13), (ang / 30).long().clamp(max=5)]; j = j.gather(1, (u1 * j.shape[1]).long().clamp(max=j.shape[1] - 1).unsqueeze(1)).squeeze(1); z = torch.where(p[:, 1] < 0, -1.0, 1.0)
    x = c.cases[j]; c.case = c.case.clone(); c.iron = c.iron.clone(); c.iron[i] = x[:, 0]; c.case[i] = torch.stack([(12.4235 + x[:, 1]) * sd, x[:, 3] * z, x[:, 2], x[:, 4] * sd, x[:, 6] * z, x[:, 5]], -1)   # x, z, y and their speeds
    fall = x[:, 0] + comes_down(x[:, 2], x[:, 5]); s = c.case[i]; air = (fall - x[:, 0]).unsqueeze(-1); c.off = c.off.clone(); c.timer2 = c.timer2.clone(); c.off[i] = s[:, :2] + s[:, 3:5] * air; c.timer2[i] = fall
    return bl, no2


def comes_down(y, vy, to=DOWN): d = vy * vy + 2 * G * (y - to); return torch.where((y <= to) & (vy <= 0) | (d < 0), 0.0, (vy + d.clamp(min=0).sqrt()) / G)


def off_ring(c, m, rest):   # in the games m the shot has just met the iron: from now on it goes as its case went; rest is under 0 by as much as the step was longer
    s = c.case; c._set(m, ball=s[:, :2], bv=s[:, 3:5], y=s[:, 2], vy=s[:, 5], iron=c.iron + rest, timer=(c.timer2 + rest).clamp(min=0))


def poked(c, m, man, opp, u):   # in the games m the ball is knocked away from man by opp
    q = c.pokes[(u * len(c.pokes)).long().clamp(max=len(c.pokes) - 1)]; e = c.at(c.p, man) - c.at(c.p, opp); e = e / size(e).unsqueeze(-1); a = torch.deg2rad(q[:, 0]); v = torch.stack([e[:, 0] * a.cos() - e[:, 1] * a.sin(), e[:, 0] * a.sin() + e[:, 1] * a.cos()], -1) * q[:, 1:2]
    c._set(m, bv=v, y=q[:, 2], vy=q[:, 3]); wait(c, m, man, c.h['hands']['lost']); wait(c, m, opp, c.h['hands']['poker'])


def flight(c, modes, dt):
    """One step of every ball in the air or on the floor, against every hand. c.was, c.p: where the men were before the step and are now. Back: who has it (-1 nobody) in each game, and whether it is out."""
    PASS, MISSED, LOOSE = modes; H = c.h['hands']; B = c.B; none = torch.full((B,), -1, dtype=torch.long, device=c.dev); outs = torch.zeros(B, dtype=torch.bool, device=c.dev); i = ((c.mode == PASS) | (c.mode == MISSED) | (c.mode == LOOSE)).nonzero().squeeze(1)
    if not len(i): return none, outs, outs, outs
    b, v, y, vy, iron, mode, plan, age = c.ball[i], c.bv[i], c.y[i], c.vy[i], c.iron[i], c.mode[i], c.plan[i], c.age[i] - dt; iron = torch.where(mode == MISSED, iron, 0.0); p0, p1, mv, S, v0, lock = c.was[i], c.p[i], c.v[i], c.since[i], c.v0[i], c.lock[i]
    who = torch.full_like(mode, -1); out = torch.zeros_like(mode, dtype=torch.bool); floor, knocked = out.clone(), out.clone(); h = dt / SUB; me = torch.arange(10, device=c.dev) == c.man[i].unsqueeze(1); last = c.last[i]; met = torch.zeros(len(i), 7, device=c.dev); sho, arm, low = c.sho[i], c.arm[i], c.low[i]; side, tall = (0.12 * c.tall[i]) ** 2, c.tall[i]
    two = torch.arange(10, device=c.dev).view(1, 10, 1) == c.pair[i].unsqueeze(1); stands = two.any(-1) & (S <= NOT / 2) & (mode != PASS).unsqueeze(1) & bool(H.get('two'))   # M150: who had the ball last, and his guard, have their hands up for it on their feet too
    for k in range(SUB):
        go = (who < 0) & ~out; t = (h - iron.clamp(min=0)).clamp(0, h) * go; iron = iron - h; fly = y > R + 1e-3; drag = torch.where(fly, 1 - DRAG * (v.square().sum(-1) + vy * vy).sqrt() * t, 1.0); ny = y + vy * t - G / 2 * t * t; nvy = (vy - G * t) * drag; v = v * drag.unsqueeze(-1); nb = b + v * t.unsqueeze(-1)
        hit = (ny <= R) & go & (t > 0); up = (nvy.abs() * BOUNCE) * (nvy.abs() > 0.6); roll = hit & (up == 0); ny = torch.where(hit, R + (R - ny).clamp(min=0) * BOUNCE * (up > 0), ny); nvy = torch.where(hit, up, nvy); sp = size(v)
        v = torch.where((hit & ~roll).unsqueeze(-1), v * SKID, torch.where(roll.unsqueeze(-1), v * ((sp - 0.25 * t) / sp).clamp(min=0).unsqueeze(-1), v)); b, y, vy = nb, ny, nvy
        out = out | (go & ((hit & (b.abs() > c.lines).any(-1)) | (b.abs() > c.walls - R).any(-1)))                                                                   # out when it is on the floor over there, or at the wall
        first = hit & ((mode == MISSED) | ((mode == PASS) & (plan == 0))); floor = floor | (first & (mode == PASS) & ~out); mode = torch.where(first, LOOSE, mode); plan = torch.where(hit, 0, plan)     # a bounce pass may touch the floor once
        # the hands
        P = p0 + (p1 - p0) * ((k + 1) / SUB); T = S + (k + 1) * h; F = rise(T, v0); air = (S > NOT / 2) & (F > 0); d2 = (P - b.unsqueeze(1)).square().sum(-1); dy = y.unsqueeze(1) - F; can = (lock <= (k + 1) * h) & (go & ~out & (iron <= 1e-6)).unsqueeze(1) & (me | ((mode != PASS) | (age + (k + 1) * h >= H['grace'])).unsqueeze(1))
        near = (d2 <= torch.where(mode == PASS, H['near'], H['free']).unsqueeze(1) ** 2) & (dy < H['high']); rim = ((b[:, 0].abs() - 12.4235) ** 2 + b[:, 1] ** 2 < 0.3455 ** 2) & (y > 2.5) & (y < 3.17)
        high = (air & (T >= H['up']) | stands) & (dy >= low) & (d2 + side + (dy - sho) ** 2 <= arm * arm) & ~rim.unsqueeze(1); rel = ((mv - v.unsqueeze(1)).square().sum(-1) + (vy.unsqueeze(1) - torch.where(T <= 0, 0.0, torch.where(T <= v0 / G, v0 - G * T, -G * FALL * (T - v0 / G)))) ** 2).sqrt()
        hot = can & high & ~near & (rel > H['hold']); got = can & (near | high) & ~hot; q = torch.where(got, d2, 1e6).min(1); new = q.values < 1e5; who = torch.where(new, q.indices, who); w = q.indices; r = torch.arange(len(i), device=c.dev); met = torch.where(new.unsqueeze(-1), torch.stack([b[:, 0], b[:, 1], y, P[r, w, 0], P[r, w, 1], F[r, w], T[r, w]], -1), met)
        if hot.any():   # too hot to hold: it comes back off his hands
            x = hot.any(1) & (who < 0); w = hot.float().argmax(1); r = torch.arange(len(i), device=c.dev); v = torch.where(x.unsqueeze(-1), mv[r, w] + 0.35 * (mv[r, w] - v), v); vy = torch.where(x, -0.35 * vy, vy); last = torch.where(x, c.team[w], last); knocked = knocked | x; mode = torch.where(x, LOOSE, mode); lock = torch.where(x.unsqueeze(1) & (torch.arange(10, device=c.dev) == w.unsqueeze(1)), H['poker'], lock)
        # a body in its way, of a man whose hands may not have it yet: it comes back off him (src/five.js fiveBounce: bumpBounce)
        bump = torch.where(~can & ~got & (go & (iron <= 1e-6)).unsqueeze(1) & (dy < tall) & (dy > -R), d2, 9.0).min(1); x = (bump.values < BODY * BODY) & (who < 0)
        if x.any(): r = torch.arange(len(i), device=c.dev); w = bump.indices; d = bump.values.clamp(min=1e-6).sqrt().unsqueeze(-1); n = (b - P[r, w]) / d; s = ((v - mv[r, w]) * n).sum(-1, keepdim=True).clamp(max=0); x = x.unsqueeze(-1); v = torch.where(x, v - 1.35 * s * n, v); b = torch.where(x, P[r, w] + n * BODY, b)
    put = lambda a, x: a.index_copy(0, i, x.to(a.dtype)); c.ball, c.bv, c.y, c.vy, c.iron, c.plan, c.last, c.lock = put(c.ball, torch.maximum(torch.minimum(b, c.walls), -c.walls)), put(c.bv, v), put(c.y, y), put(c.vy, vy), put(c.iron, iron), put(c.plan, plan), put(c.last, last), put(c.lock, lock)
    c.met = c.met.index_copy(0, i, met)   # where ball, man and feet were when he had it, for check.py and for who wants to know how
    new = put(c.mode, mode); c.age = torch.where(new != c.mode, 0.0, c.age); c.mode = new; c.timer = put(c.timer, torch.where(mode == MISSED, iron.clamp(min=0) + comes_down(y, vy), c.timer[i])); return put(none, who), put(outs, out & (who < 0)), put(outs, floor), put(outs, knocked)
