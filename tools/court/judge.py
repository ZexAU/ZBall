# THE MORNING AFTER (M120): does the learned team beat a team that plays like the night's bots, how does it play, and does it win through a hole in the court?
#   python judge.py [--device cuda] [--possessions 20000] [--folder stall-runs/court/learn-...]      writes report.txt and plays.html (twenty possessions, double-click to watch) beside what was learned
#   python judge.py --self-test                                                                      the judge on itself: a team against itself must come out level, against one that cannot play it must win
#   learn.py --copy calls make_copy here: the team to beat, and what the night's own possessions looked like, in copied.pt
# The learned team has a person's eyes and hands (react, hold), the copy the night's bots' own, which are quicker: at once. Every start is played twice, the sides changed over. The spread: the starts drawn again 200 times, the middle 95 of 100.
import argparse, glob, json, math, os, time
import numpy as np, torch
import court as K, learn as L
from court import Court, DT, HELD, PASS, SHOTUP, DEAD, THROW, RING, EV
from learn import REACT, HOLD
WORD = {'kind': 'which shot it is', 'jump': 'jump shot', 'layup': 'layup', 'dunk': 'dunk', 'passMid': 'pass', 'pass': 'pass', 'throwin': 'throw-in', 'dribble': 'holding the ball (a second of it)'}; FEW = 100
AXIS = {'rimDist': 'from {} m', 'rimAngle': '{} degrees off straight in front', 'defDist': 'nearest opponent {} m', 'oppDist': 'nearest opponent {} m', 'passDist': '{} m long', 'midOpp': 'nearest man in the way {} m off the line', 'laneOpp': 'nearest man to the line {} m', 'catcherOpp': '{} m from the receiver to his man', 'speed': 'at {} m/s', 'rimSpeed': 'at {} m/s to the ring', 'shotClock': '{} s left'}

# ---- one possession as 37 numbers, the same way from the real game's tracks and from the fast court: seen from the side that has the ball, and turned over so that it ends on the same side of the long middle line ----
def one(p, ball, mode, owner, team, acts):
    """p (n, 10, 2), ball (n, 2); acts: (moment, seat, 1 let go or 2 shot, as a throw-in). Where the ball is at 8 moments, the ten men at the end of it, how long, how many passes, how spread out, how fast; and the plain facts beside it"""
    live = np.where((mode == HELD) & (owner >= 0) & (owner // 5 == team))[0]
    if len(live) < 2: return None
    a = live[0]; shots = [x for x in acts if x[2] == 2 and x[1] // 5 == team and x[0] >= a]; b = max(shots[-1][0] if shots else live[-1], a + 1); sg = 1 - 2 * team; passes = [x for x in acts if x[2] == 1 and not x[3] and x[1] // 5 == team and x[0] >= a]
    B = ball[a:b + 1] * sg; Q = p[a:b + 1] * sg; us, they = (Q[:, :5], Q[:, 5:]) if team == 0 else (Q[:, 5:], Q[:, :5]); up = -1.0 if B[-1, 1] < 0 else 1.0; f = np.array([1, up]); B, us, they = B * f, us * f, they * f; ring = np.array([RING, 0])
    rank = lambda m: m[np.argsort(np.hypot(*(m - ring).T))].ravel(); i = np.linspace(0, len(B) - 1, 8).round().astype(int); gap = np.hypot(*(us[-1][:, None] - us[-1][None]).transpose(2, 0, 1)).sum() / 20; v = np.hypot(*np.diff(us, axis=0).transpose(2, 0, 1)).mean() / DT
    far = [float(np.hypot(*(p[x[0], x[1]] * sg - ring))) for x in shots]
    return np.concatenate([B[i].ravel(), rank(us[-1]), rank(they[-1])[:8], [len(B) * DT, len(passes), gap * 2]]), dict(sec=len(B) * DT, passes=len(passes), shots=far, speed=v)
WEIGHT = np.array([1.0] * 16 + [0.8] * 10 + [0.5] * 8 + [2.0, 2.0, 1.0])

def night_possessions(d):
    S = {k: d['S'][k].numpy() for k in ('p', 'ball', 'mode', 'owner')}; acts = d['acts'].numpy(); at = acts[:, 0]; X, facts, never = [], [], []
    for a, b, team, pts in d['poss']:
        if b - a < 3: continue
        i, j = np.searchsorted(at, [a, b]); r = one(*[S[k][a:b] for k in ('p', 'ball', 'mode', 'owner')], team, [(int(x[0]) - a, int(x[1]), int(x[2]), S['mode'][int(x[0])] == THROW) for x in acts[i:j]])
        if r: X.append(r[0]); facts.append({**r[1], 'pts': pts})
        else: never.append(pts)
    return np.array(X), facts, never

def summary(f, never=()):   # never: the points of possessions in which the ball never came into play (a throw-in that failed, mostly)
    n = max(len(f), 1); f = f or [dict(sec=0, passes=0, shots=[], speed=0, pts=0)]; s = np.array([x for y in f for x in y['shots']]); q = lambda a, b: float(((s >= a) & (s < b)).sum() / max(len(s), 1))
    return dict(possessions=n, never=len(never) / (n + len(never)), points=(sum(y['pts'] for y in f) + sum(never)) / (n + len(never)), seconds=float(np.median([y['sec'] for y in f])), passes=float(np.mean([y['passes'] for y in f])), none=float(np.mean([y['passes'] == 0 for y in f])), shots=len(s) / n, under3=q(0, 3), mid=q(3, 6.75), three=q(6.75, 8.5), far=q(8.5, 99), speed=float(np.mean([y['speed'] for y in f])))

def make_copy(a):
    net, d, how = L.copy_night(a); X, facts, never = night_possessions(d); s = summary(facts, never); rng = np.random.default_rng(1); keep = np.sort(rng.permutation(len(X))[:6000]); out = a.out if a.out.endswith('.pt') else L.COPIED
    m = L.match(net, net, 1024 if a.device.startswith('cuda') else 256, 90, a.device, 11, L.COPY_REACT, L.COPY_HOLD, (True, True), a.numbers); level = (m['made'] + m['let']) / 2; print(f"The copy against itself on the fast court: {level:.3f} points a possession; the night's bots in the real game {s['points']:.3f}")
    L.put(dict(level=level, net=net.state_dict(), like=torch.from_numpy(X[keep]).half(), like_points=float(np.mean([facts[i]['pts'] for i in keep])), night=s, made=dict(seeds=[min(d['seeds']), max(d['seeds']), len(d['seeds'])], how=how, react=L.COPY_REACT, hold=L.COPY_HOLD)), out); print('The night\'s own possessions:', {k: round(v, 3) for k, v in s.items()}); print('Written to', out)

# ---- playing it, and writing down everything ----
class Watch:
    """counts, for each side, which row of which table its shots, throws and dribbles were drawn from; and notes the possessions that went through a row with few real cases"""
    def __init__(s, c, home):   # home (B): the learned team sits at home
        s.c, s.home = c, home; nums = {t['name']: t for t in json.load(open(c.file, encoding='utf8'))['tables']}; s.few = torch.zeros(c.B, dtype=torch.bool, device=c.dev); s.use, s.raw = {}, nums
        for n, t in c.t.items():
            if n not in WORD: continue
            real = torch.tensor(nums[n]['n'], device=c.dev); s.use[n] = torch.zeros(2, t.cells, device=c.dev); t.draw = s.hook(t, t.draw, real, n)
    def hook(s, t, was, real, n):
        def draw(facts, u, where=None):
            cell = torch.zeros_like(u, dtype=torch.long)
            for ax, inner, k in t.axes: cell = cell * k + (torch.bucketize(facts[ax].contiguous(), inner, right=True) if k > 1 else 0)
            w = torch.ones_like(u, dtype=torch.bool) if where is None else where; mine = (facts['_team'] == 0) == s.home
            for side, m in ((0, w & mine), (1, w & ~mine)): s.use[n][side] += torch.bincount(cell, weights=m.float(), minlength=t.cells)
            if n != 'kind': s.few = s.few | (w & (real[cell] < FEW))
            return was(facts, u, where)
        return draw
    def words(s, n, i):
        out = []
        for ax in reversed(s.raw[n]['axes']): e = ax['edges']; k = len(e) - 1; j = i % k; i //= k; out.append(('opponent in front of him' if j else 'nobody in front of him') if ax['name'] == 'defFront' else 'nobody in the way' if ax['name'] == 'midOpp' and j == k - 1 else AXIS[ax['name']].format(f'{e[j]:g} to {e[j + 1]:g}' if j < k - 1 else f'{e[j]:g} or more'))
        return WORD[n] + ': ' + ', '.join(reversed(out))

def play(a, b, want, device, react=REACT, hold=HOLD, seed=77, numbers=None, games=None, seconds=90, keep=20000, say=print):
    """a against b, whole possessions until each side has `want` each way round. Returns the sums, the possessions and what they were drawn from"""
    cuda = device.startswith('cuda'); B = (games or (4096 if cuda else 1024)) // 2 * 2; h = B // 2; books, poss, facts, uses, go = [], [], [], None, 0; never = ([], []); t0 = time.time(); had = np.zeros(4)
    while had.min() < want:
        c = Court(B, device, seed + go, numbers); L.same_starts(c); who = torch.zeros(B, 2, dtype=torch.long, device=c.dev); who[:h, 1] = 1; who[h:, 0] = 1; P = L.Player(c, [a, b], who, (react, L.COPY_REACT), (hold, L.COPY_HOLD), L.CALM); k = L.Book(c); W = Watch(c, who[:, 0] == 0); rows = []; few = torch.zeros(2, 2, 2, device=c.dev); film = len(poss) < keep
        for _ in range(int(seconds / DT)):
            e = P.act(); own = c.owner.clamp(min=0); did = e[1][c.row, own]; did = torch.where((did == 1) & (c.mode != HELD) & (c.mode != THROW) | (did == 2) & (c.mode != HELD), 0, did)
            if film: rows.append(torch.cat([c.p.flatten(1), c.ball, torch.stack([c.mode, c.owner, c.poss, c.possN, c.gameN, c.event, did, c.shot], 1).float(), c.score.float(), *([c.seen_y().unsqueeze(1), K.H.feet(c)] if c.high else [])], 1).to('cpu', torch.float32))
            was, n0, open_ = c.poss, c.possN, k.open; pts = c.step(*e)[0]; P.tick(); over = c.possN != n0; got = (open_ + pts)[c.row, was]; side = torch.where(W.home, was, 1 - was); k.tick(pts)            # side 0: the learned team's
            for s in (0, 1):
                for f in (0, 1): m = over & (side == s) & (W.few == bool(f)); few[s, f] += torch.stack([m.sum().float(), (got * m).sum()])
            W.few = W.few & ~over
        n = k.n.cpu().numpy(); had += [n[:h, 0].sum(), n[:h, 1].sum(), n[h:, 0].sum(), n[h:, 1].sum()]; books.append(k); uses = W if uses is None else uses
        if uses is not W:
            for n_ in W.use: uses.use[n_] += W.use[n_]
            uses.total = uses.total + few
        else: uses.total = few
        if film: cut(torch.stack(rows).numpy(), h, go, poss, facts, never)
        go += 1; say(f'  {int(had.min()):,} of {want:,} possessions each way, {(time.time() - t0) / 60:.1f} min', flush=True)
    uses.never = never; al = type('All', (), {})(); al.n = torch.cat([b.n[:h] for b in books] + [b.n[h:] for b in books]); al.pts = torch.cat([b.pts[:h] for b in books] + [b.pts[h:] for b in books]); r = L.sums(al, h * len(books)); return r, poss, facts, uses

def cut(R, h, go, poss, facts, never):   # the learned team's and the other's possessions out of one go: frames for the viewer, 37 numbers, the facts
    T, B = R.shape[:2]
    for g in range(B):
        r = R[:, g]; ch = np.where(np.diff(r[:, 25]) != 0)[0] + 1
        for a, b in zip(ch[:-1], ch[1:]):
            if r[b, 26] != r[a, 26] or b - a < 3: continue
            team = int(r[a, 24]); f = r[a:b]; did = np.where(f[:, 28] > 0)[0]; x = one(f[:, :20].reshape(-1, 10, 2), f[:, 20:22], f[:, 22].astype(int), f[:, 23].astype(int), team, [(i, int(f[i, 23]), int(f[i, 28]), f[i, 22] == THROW) for i in did])
            learned = (team == 0) == (g < h); got = float(r[b, 30 + team] - r[a, 30 + team])
            if not x: never[0 if learned else 1].append(got)
            else: poss.append((learned, x[0], r[a:b + 1].copy() if learned else None)); facts.append({**x[1], 'pts': got, 'learned': learned})

# ---- what it found ----
def near(a, b, k, self_=False):   # mean distance to the k nearest of b, and who they are
    D, I = [], []
    for x in torch.from_numpy(a).float().split(2000): d, i = torch.cdist(x, torch.from_numpy(b).float()).topk(k + self_, largest=False); D.append(d[:, self_:].mean(1)); I.append(i[:, self_:])
    return torch.cat(D).numpy(), torch.cat(I).numpy()

def strangest(poss, facts, like, floor, want=20):
    """possessions that scored, of a kind that scores well (the 50 most like it bring at least as much as the copied team's do), furthest from anything in the night's tracks, and not twenty times the same"""
    mine = [i for i, p in enumerate(poss) if p[0]]; X = np.array([poss[i][1] for i in mine]); y = np.array([facts[i]['pts'] for i in mine]); m, s = like.mean(0), like.std(0) + 1e-6; z = lambda x: (x - m) / s * WEIGHT
    Z, N = z(X), z(like); far, _ = near(Z, N, 5); usual, _ = near(N, N, 5, True); _, ii = near(Z, Z, 50, True); worth = y[ii].mean(1); ok = (y >= 2) & (worth >= floor); order = [i for i in np.argsort(-far) if ok[i]]; out = []; apart = float(np.median(usual)) * 1.5
    for i in order:
        if all(np.linalg.norm(Z[i] - Z[j]) > apart for j in out): out.append(i)
        if len(out) == want: break
    return [(mine[i], far[i], worth[i]) for i in out], far, usual

def page(rows, file, title):
    full = []
    for f, learned_home in rows:   # the learned team is always blue
        f = f.copy(); P = f[:, :20].reshape(-1, 10, 2); own = f[:, 23].astype(int); team = int(f[0, 24])
        if team == 1: P = -np.concatenate([P[:, 5:], P[:, :5]], 1); own = np.where(own >= 0, (own + 5) % 10, own); f[:, 20:22] *= -1
        high = f[:, 32:]; high = np.concatenate([high[:, :1], high[:, 6:], high[:, 1:6]], 1) if team == 1 and high.shape[1] else high      # how high the ball and the men are (M138)
        fr = [[int(f[i, 22]), int(own[i]), round(float(f[i, 29]), 1), int(f[i, 27]), *[round(float(x), 2) for x in f[i, 20:22]], *[round(float(x), 2) for x in P[i].ravel()], *[round(float(x), 2) for x in high[i]]] for i in range(len(f))]
        full.append(dict(game=len(full), team=0, points=int(f[-1, 30 + team] - f[0, 30 + team]), end=K.EVENTS[int(f[-1, 27])] or 'the other side has it', frames=fr))
    data = dict(title=title, madeUp=False, dt=DT, events=K.EVENTS, modes=K.MODES, radius=0.31, possessions=full); s = open(os.path.join(K.HERE, 'view.html'), encoding='utf8').read(); a, b = '<script id="data" type="application/json">', '</script>'; i = s.index(a) + len(a); j = s.index(b, i)
    open(file, 'w', encoding='utf8', newline='\n').write(s[:i] + json.dumps(data, separators=(',', ':')) + s[j:])

def holes(W, info, learned_poss, night_poss):
    """the three rows of the odds it lives on most that the night's bots never came to: never is a row with under 100 real cases, or one the night's bots came to less than a twentieth as often a possession"""
    out = []
    for n, u in W.use.items():
        if n == 'kind': continue
        t = W.raw[n]; real = np.array(t['n'], dtype=float); pooled = t.get('pooled') or [0] * len(real); per = (DT / 0.2) if n == 'dribble' else 1.0; mine = u[0].cpu().numpy() * per / learned_poss; night = real / night_poss
        for i in np.where(mine > 0)[0]:
            if real[i] < FEW or night[i] < mine[i] / 20: p = t['p'][i * len(t['outcomes']):(i + 1) * len(t['outcomes'])]; out.append((mine[i], n, int(i), int(real[i]), int(pooled[i]), ', '.join(f'{o} {100 * q:.0f}%' for o, q in zip(t['outcomes'], p)), night[i]))
    return sorted(out, reverse=True)[:3]

def main(a):
    d = a.folder or L.folder(a); f = os.path.join(d, 'last.pt'); lines = []
    if not os.path.exists(f): raise SystemExit(f'nothing learned yet in {os.path.abspath(d)}')
    x = torch.load(f, map_location=a.device, weights_only=True); net = L.Net('hop.weight' in x['net']).to(a.device); net.load_state_dict(x['net']); net.eval(); team, info = L.copied(a.device)
    def say(t=''): print(t, flush=True); lines.append(t)
    say(f"{time.strftime('%Y-%m-%d %H:%M')}  Learned for {x['seconds'] / 3600:.2f} hours against a copy of the night's bots. Sees {a.react:g} s late, holds the ball {a.hold:g} s or more; the copy sees and lets go at once.")
    r, poss, facts, W = play(net, team, a.possessions, a.device, a.react, a.hold, numbers=a.numbers, games=a.games); s = f"{r['made']:.3f} points a possession for, {r['let']:.3f} against: {r['lead']:+.3f}, 95% spread {r['lo']:+.3f} to {r['hi']:+.3f}"
    beat = r['lo'] > 0; say(f"\n1. LEARNED AGAINST COPIED: {'it wins' if beat else 'it loses' if r['hi'] < 0 else 'no difference to be sure of'}. {s} ({r['n']:,} and {r['n_let']:,} possessions)")
    for w, q in zip(('learned at home', 'learned away'), r['ways']): say(f"   {w}: {q[0]:.3f} for ({q[2]:,}), {q[1]:.3f} against ({q[3]:,})")
    say(f"   How hard is that? The copy against itself makes {info['level']:.2f} a possession here; the bots it copies made {info['night']['points']:.2f} in the real game. {'The copy plays well short of them, so beating it is not yet beating them.' if info['level'] < 0.85 * info['night']['points'] else ''}")
    old = [c for c in L.copies(d, a.device) if c[0] <= x['seconds'] - 7200 + 60]
    if old: q = L.match(net, old[-1][1], 4096 if a.device.startswith('cuda') else 512, 90, a.device, 4321, a.react, a.hold, (False, False), a.numbers); say(f"\n2. AGAINST ITSELF TWO HOURS BEFORE (the copy at {old[-1][0] / 3600:.2f} hours): {q['lead']:+.3f}, 95% spread {q['lo']:+.3f} to {q['hi']:+.3f}. {'Still getting better.' if q['lo'] > 0 else 'No longer getting better that can be told.'}  The whole curve: log.txt")
    else: say('\n2. AGAINST ITSELF TWO HOURS BEFORE: it has not learned for two hours yet.')
    me, him, night = summary([y for y in facts if y['learned']], W.never[0]), summary([y for y in facts if not y['learned']], W.never[1]), info['night']
    say('\n3. HOW IT PLAYS'); say(f"   {'':34}{'learned':>10}{'the copy':>10}{'the night itself':>18}")
    for k, t, pc in (('points', 'points a possession', 0), ('never', 'the ball never came into play', 1), ('seconds', 'of the rest: seconds, half the time', 0), ('passes', 'passes a possession', 0), ('none', 'possessions without a pass', 1), ('shots', 'shots a possession', 0), ('under3', 'shots from under 3 m', 1), ('mid', 'from 3 to 6.75 m', 1), ('three', 'from 6.75 to 8.5 m', 1), ('far', 'from further', 1), ('speed', 'how fast its men run, m/s', 0)): say(f'   {t:34}' + ''.join(f'{(f"{100 * q[k]:.0f}%" if pc else f"{q[k]:.2f}"):>{w}}' for q, w in ((me, 10), (him, 10), (night, 18))))
    t = W.total.cpu().numpy(); n, p = t[0, :, 0], t[0, :, 1]; o = t[1]; whole = p.sum(); rest = p[0] / max(n[0], 1) - o[0, 1] / max(o[0, 0], 1)
    say('\n4. HOLES. A row of the odds with under 100 real cases is a guess. Of its possessions ' + f"{100 * n[1] / max(n.sum(), 1):.0f}% went through such a row, and {100 * p[1] / max(whole, 1):.0f}% of its points came from those (the copy: {100 * o[1, 0] / max(o[:, 0].sum(), 1):.0f}% and {100 * o[1, 1] / max(o[:, 1].sum(), 1):.0f}%).")
    say(f"   In the possessions that touched none: {p[0] / max(n[0], 1):.3f} for, {o[0, 1] / max(o[0, 0], 1):.3f} against. {'' if rest > 0 and beat else 'It does not win there: ' if beat else ''}{'' if rest > 0 or not beat else 'STOP: mend the court first (the task, reading rule).'}")
    raw = json.load(open(K.numbers_file(a.numbers), encoding='utf8')); gm = raw.get('games') or 0; gm = len(gm) if isinstance(gm, list) else gm; H = holes(W, info, n.sum(), max(1, gm * info['night']['possessions'] / info['made']['seeds'][2])); say('   What it does most that the night\'s bots never did (or 20 times less often):')
    for m, nme, i, real, pooled, od, nt in H: say(f"   - {W.words(nme, i)}. {m:.3f} a possession, the night {nt:.4f}. Table {nme}, row {i}: {real} real cases{f', its odds from {pooled} with its neighbours' if pooled else ''}. {od}")
    if not H: say('   - nothing of the kind.')
    best, far, usual = strangest(poss, facts, info['like'].double().numpy(), r['let']); page([(poss[i][2], 0) for i, _, _ in best], os.path.join(d, 'plays.html'), 'The learned team (blue) against the copy of the night\'s bots: possessions that scored, the least like anything the night\'s bots did first')
    say(f"\n5. PLAYS: {len(best)} possessions in plays.html (double-click), the strangest first. How far each is from the nearest of the night's 6,000, where the night's own are {np.median(usual):.1f} from each other (95 of 100 under {np.quantile(usual, .95):.1f}): " + ', '.join(f'{q:.1f}' for _, q, _ in best)); say(f'   Of all its possessions {100 * np.mean(far > np.quantile(usual, .95)):.0f}% are further off than that.')
    open(os.path.join(d, 'report.txt'), 'w', encoding='utf8').write('\n'.join(lines) + '\n'); print(f"\n{'It learned: ' if beat else 'Not yet: '}{s}. Report and plays: {os.path.abspath(d)}")
    if a.copy_to: import shutil; [shutil.copy(os.path.join(d, q), a.copy_to) for q in ('report.txt', 'plays.html')]

def self_test(a):
    team, _ = L.copied(a.device); r = L.match(team, team, 512, 60, a.device, 3, L.COPY_REACT, L.COPY_HOLD, (True, True)); ok = r['lo'] <= 0 <= r['hi']; print(f"the copy against itself: {r['lead']:+.3f} ({r['lo']:+.3f} to {r['hi']:+.3f})", 'ok' if ok else 'WRONG')
    torch.manual_seed(1); none = L.Net().to(a.device); q = L.match(team, none, 512, 60, a.device, 4, L.COPY_REACT, L.COPY_HOLD, (True, False)); w = q['lo'] > 0; print(f"the copy against a net that has learned nothing: {q['made']:.3f} to {q['let']:.3f}, {q['lead']:+.3f} ({q['lo']:+.3f} to {q['hi']:+.3f})", 'ok' if w else 'WRONG'); return ok and w

if __name__ == '__main__':
    p = argparse.ArgumentParser(); A = p.add_argument; A('--device'); A('--possessions', type=int, default=20000); A('--folder'); A('--out', default=L.OUT); A('--react', type=float, default=REACT); A('--hold', type=float, default=HOLD); A('--numbers'); A('--games', type=int); A('--self-test', action='store_true'); A('--copy-to')
    a = p.parse_args(); a.device = a.device or ('cuda' if torch.cuda.is_available() else 'cpu')
    if a.self_test: raise SystemExit(0 if self_test(a) else 1)
    main(a)
