# TWO MEN UNDER A MISS (M138, pass line 2): a short man (1.85 m) half a metre nearer to where it comes down against a tall one (2.10 m); neither, either or both jump, early, on time or late. Who has it, on the fast court and in the game itself.
#   python tools/court/staged.py [--numbers FILE] [--n 10000] [--game 100: so many of each in the real game too, headless; 0 for none]
# The misses are real ones (numbers.json, high) that are in the air for 0.5 s or more. Both stand still; on time: he is at the top of his jump when the ball comes down to where his hands are then; early and late: 0.25 s before and after that.
import argparse, json, math, os, subprocess, tempfile, torch
import court as K, height as H
from court import Court
SHORT, TALL, NEARER, VERT = (1.85, 1.93), (2.10, 2.22), 0.5, 0.665   # height, wingspan (about the typical for it: 0.08 to 0.12 m more)
reach = lambda m: 0.5 * m[0] + 0.79 * m[1]
WAYS = [('neither', None, None)] + [(w + ', ' + t, a, b) for w, i in (('the short man', 0), ('the tall man', 1), ('both', 2)) for t, d in (('early', -0.25), ('on time', 0.0), ('late', 0.25)) for a, b in ((d if i != 1 else None, d if i != 0 else None),)]


def cases(c, n, seed):
    g = torch.Generator().manual_seed(seed); q = c.cases; t = H.comes_down(q[:, 2], q[:, 5]); q, t = q[t >= 0.5], t[t >= 0.5]; i = torch.randint(len(q), (n,), generator=g); q, t = q[i], t[i]; spot = torch.stack([K.RING + q[:, 1] + q[:, 4] * t, q[:, 3] + q[:, 6] * t], -1)
    a = torch.rand(n, generator=g) * 2 * math.pi; e = a + (0.5 + torch.rand(n, generator=g)) * math.pi; near = 0.2 + 0.4 * torch.rand(n, generator=g); u = lambda a, r: spot + torch.stack([a.cos(), a.sin()], -1) * r.unsqueeze(-1); v0 = math.sqrt(2 * H.G * VERT)
    best = [H.comes_down(q[:, 2], q[:, 5], reach(m) + VERT - 0.1) - v0 / H.G for m in (SHORT, TALL)]; return q, u(a, near), u(e, near + NEARER), best   # the ball's case; where the two stand; when each should leave the floor


def play(c, q, A, B, ups, jitter=True):   # ups: (n, 2) s until each leaves the floor, nan: he does not. Back: 0 the short man has it, 1 the tall one, -1 nobody before it is on the floor
    n = c.B; on = torch.ones(n, dtype=torch.bool); far = torch.stack([torch.arange(10) * 1.4 - 12, torch.where(torch.arange(10) % 2 == 0, 6.0, -6.0)], -1); c.p = far.expand(n, -1, -1).clone(); c.p[:, 0], c.p[:, 5] = A, B; c.v = c.v * 0; c.since[:] = H.NOT; c.lock[:] = 0
    c._set(on, mode=K.MISSED, owner=-1, poss=0, last=0, rim=True, iron=0.0, timer=0.5, ball=torch.stack([K.RING + q[:, 1], q[:, 3]], -1), bv=q[:, [4, 6]], y=q[:, 2], vy=q[:, 5], shot=24.0, runs=True, stuck=False, begun=False, age=0); who = torch.full((n,), -1); done = torch.zeros(n, dtype=torch.bool); z = torch.zeros(n, 10)
    for s in range(20):
        hop = z.clone(); hop[:, [0, 5]] = torch.where((ups >= s * K.DT - 1e-6) & (ups < (s + 1) * K.DT - 1e-6), ((s + 1) * K.DT - ups) / K.DT, 0.0).nan_to_num(0); first = s == 0
        if first: hop[:, [0, 5]] = torch.where(ups < 0, 1.0, hop[:, [0, 5]])
        c.p[:, 0], c.p[:, 5], c.v = A, B, c.v * 0; c.step(torch.zeros(n, 10, 2), torch.zeros(n, 10, dtype=torch.long), torch.zeros(n, 10, 2), torch.full((n, 10), 13.0), hop); has = ~done & (c.mode == K.HELD) & (c.event == K.EV['picked up']); who = torch.where(has, (c.owner >= 5).long(), who); done |= has | (c.mode != K.MISSED)
        if done.all(): break
    return who


if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('--numbers'); a.add_argument('--n', type=int, default=10000); a.add_argument('--game', type=int, default=100); a = a.parse_args(); men = torch.tensor([[1.98, 2.64, VERT]] * 10); men[0] = torch.tensor([SHORT[0], reach(SHORT), VERT]); men[5] = torch.tensor([TALL[0], reach(TALL), VERT])
    mk = lambda n: Court(n, seed=3, numbers=a.numbers, starts=False, men=men); print(f'the short man 1.85 m, reach {reach(SHORT):.2f}; the tall man 2.10 m, reach {reach(TALL):.2f}; both jump {VERT:.2f} m; {a.n:,} misses each on the court' + (f', {a.game} in the game (and the same ones on the court)' if a.game else ''))
    rows, C, S = [], [], []
    for k, (name, x, y) in enumerate(WAYS):
        c = mk(a.n); q, A, B, best = cases(c, a.n, 7 + k); ups = torch.stack([b + d if d is not None else torch.full_like(b, math.nan) for b, d in zip(best, (x, y))], -1); ups = torch.where(ups < 0, 0.0, ups); w = play(c, q, A, B, ups); rows.append((name, [(w == v).float().mean().item() for v in (0, 1, -1)])); m = a.game
        S.append(w[:m]); C += [dict(off=[K.RING + q[i, 1].item(), *q[i, 2:7].tolist()], men=[dict(h=s[0], ws=s[1], vert=VERT, x=P[i, 0].item(), z=P[i, 1].item(), up=None if math.isnan(ups[i, j]) else ups[i, j].item()) for j, (s, P) in enumerate(((SHORT, A), (TALL, B)))]) for i in range(m)]
    if a.game:
        d = tempfile.mkdtemp(); f, g = os.path.join(d, 'cases.json'), os.path.join(d, 'answers.json'); json.dump(C, open(f, 'w')); subprocess.run(['node', os.path.join(K.HERE, 'staged.js'), f, g], check=True); R = torch.tensor([r[0] for r in json.load(open(g))]).view(len(WAYS), a.game); R = torch.where(R > 1, -1, R)
    print(f'{"who jumps":26} {"the court: short / tall / nobody":>34}' + (f'   {"the game: short / tall / nobody":>32}   the same man, of the same misses' if a.game else '')); p = lambda v: ' / '.join(f'{100 * x:4.0f}%' for x in v)
    for k, (name, v) in enumerate(rows): print(f'{name:26} {p(v):>34}' + (f'   {p([(R[k] == x).float().mean().item() for x in (0, 1, -1)]):>32}   {100 * (R[k] == S[k]).float().mean().item():.0f}%' if a.game else ''))
    if a.game: print(f'the same man in {100 * (R == torch.stack(S)).float().mean().item():.1f}% of {R.numel()} misses')
