# WHAT LAST NIGHT'S BOTS DID, in the fast court's own words (M120): reads recorded 5v5 games (track and log of tools/stall-hunt.cmd, the form is in tools/stall-find.js "Track files")
# into the same facts the court keeps of itself, ten times a second, and the moments a man let the ball go: to which point, or at the ring. learn.py --copy makes a team out of it, judge.py
# compares with it. Nothing of the game's code is used; the bots' own choices (the CHOICE lines) are not read, only where men ran and what they did with the ball.
import glob, gzip, os, re
import numpy as np, torch
from court import HELD, PASS, SHOTUP, MISSED, LOOSE, DEAD, THROW, DT, RING
KEYS = ('p', 'v', 'ball', 'bv', 'mode', 'owner', 'man', 'poss', 'shot', 'clock', 'lead', 'down', 'runs', 'age')    # one moment of a court; learn.py's eyes are made of these
NAME = {'you': 0, 'teammate': 1, 'your teammate': 1, 'the teammate': 1, 'defender': 5, 'the defender': 5, 'defender 2': 6}
CAUGHT = re.compile(r'^((?:red|blue) \d|defender 2|the defender|defender|the teammate|your teammate|teammate|you) (?:caught|took) it', re.I)
LINE = re.compile(r'^ *([\d.]+)s (HANDLE|PASS|FINISH|RIM|BOARD|MAKE|MISS) +(.*)$'); TURN = re.compile(r'^(\w+) -> (held|dribble|free) \((.*)\)$')
FOR = re.compile(r'the (pass|throw-in)(?: \(\w+\))? is for (\w+)$'); MEET = re.compile(r'they move ([\d.]+) m during the ([\d.]+) s flight, meeting point ([\d.]+) m away')
seat = lambda s: {'home': 0, 'away': 5}[s[:4]] + int(s[4:]) - 1
def seat_named(s): s = s.lower(); return (5 if s[0] == 'r' else 0) + int(s[-1]) - 1 if s[:3] == 'red' or s[:4] == 'blue' else NAME[s]
read = lambda f: (gzip.open(f, 'rt', encoding='utf8') if f.endswith('.gz') else open(f, encoding='utf8')).read()

def game(track, log):
    H, R, P, G = {}, [], [], None
    for l in track.split('\n'):
        c = l.split('\t')
        if c[0] == 'H': H[c[1]] = {k: i + 1 for i, k in enumerate(c[2:])}
        elif c[0] == 'R': R.append(c)
        elif c[0] == 'P': P.append(c)
        elif c[0] == 'G': G = c
    h, seats = H['R'], G[H['G']['seats']].split(','); order = [seats.index(f'{t}{i}') for t in ('home', 'away') for i in range(1, 6)]
    num = lambda k: np.array([r[h[k]] for r in R], dtype=np.float64); word = lambda k: [r[h[k]] for r in R]
    t5 = num('t'); n = int((t5[-1] - t5[0]) / DT + 1e-6); t = t5[0] + DT * np.arange(n); row = np.clip(np.searchsorted(t5, t + 1e-6, 'right') - 1, 0, len(t5) - 1)
    L = lambda a: np.interp(t, t5, a); both = lambda a, b: np.stack([np.stack([L(num(f'{seats[j]}_{k}')) for k in (a, b)], -1) for j in order], 1)
    p, v = both('x', 'z'), both('vx', 'vz'); ball, by = np.stack([L(num('bx')), L(num('bz'))], -1), L(num('by')); has5 = np.array([seat(s) if s != '-' else -1 for s in word('has')]); inb = np.array(word('inbound'))
    drawn = np.stack([np.array(word(f'{seats[j]}_drawn')) == '1' for j in order], 1)[row]
    # the log: who has it from when, and how it left him
    E, aim, meet, gather, touch = [], None, None, None, []
    for l in log.split('\n'):
        m = LINE.match(l)
        if not m: continue
        at, tag, s = float(m[1]), m[2], m[3]
        if tag == 'PASS':
            x = FOR.search(s); y = None if x else MEET.search(s)
            if x: aim = (at, seat(x[2]))
            if y: meet = (at, float(y[1]), float(y[2]), float(y[3]))
        elif tag == 'FINISH':
            if s.startswith('Gather for a '): gather = at
        elif tag in ('RIM', 'BOARD', 'MAKE', 'MISS'): touch.append(at)
        else:
            x = TURN.match(s)
            if not x: continue
            if x[2] == 'free':
                why = x[3]; e = dict(t=at, k='pass' if why in ('chest pass', 'bounce pass') else 'shot' if why == 'shot' else 'loose')
                if e['k'] == 'pass' and aim and at - aim[0] < 1: e['to'] = aim[1]; e['meet'] = meet if meet and at - meet[0] < .3 else None
                if e['k'] == 'shot' and gather is not None and at - gather < 1.6: e['gather'] = gather
                E.append(e); aim = meet = gather = None
            elif x[1] == 'free': w = CAUGHT.match(x[3]); E.append(dict(t=at, k='got', who=seat_named(w[1]) if w else -1)); gather = None
    pos = lambda j, at: np.array([np.interp(at, t, p[:, j, 0]), np.interp(at, t, p[:, j, 1])])
    for i, e in enumerate(E):                                       # whoever the log does not name: the track's next row that names one before he lets it go again, or the nearest man
        if e['k'] != 'got' or e['who'] >= 0: continue
        end = E[i + 1]['t'] if i + 1 < len(E) else t[-1]; r = np.searchsorted(t5, e['t'] - 1e-6); near = [int(has5[q]) for q in range(r, min(len(t5), r + 4)) if t5[q] <= end + 1e-6 and has5[q] >= 0]
        e['who'] = near[0] if near else int(np.argmin([np.hypot(*(pos(j, e['t']) - [np.interp(e['t'], t, ball[:, 0]), np.interp(e['t'], t, ball[:, 1])])) for j in range(10)]))
    # ten times a second: what the ball is
    ts = np.array([e['t'] for e in E]); last = np.searchsorted(ts, t + 1e-6, 'right') - 1; mode = np.full(n, LOOSE); owner = np.full(n, -1); got = np.zeros(n); down = np.zeros(n); touch = np.array(sorted(touch) + [1e9]); state5 = np.array(word('bstate'))[row]
    for k in range(n):
        e = E[last[k]] if last[k] >= 0 else None; i = inb[row[k]]
        if e is None or (e['k'] == 'got' and state5[k] in ('held', 'dribble', 'mate', 'opp')) or (e['k'] == 'got' and t[k] - e['t'] < .2): mode[k] = HELD; owner[k] = e['who'] if e else max(has5[row[k]], 0); got[k] = t[k] - (e['t'] if e else 0)
        elif e['k'] == 'pass': mode[k] = PASS
        elif e['k'] == 'shot':
            off = touch[np.searchsorted(touch, e['t'])]; mode[k] = SHOTUP if t[k] < min(off, e['t'] + 2.5) else MISSED if by[k] > 2.6 and t[k] < off + 2 else LOOSE
            if mode[k] == SHOTUP: down[k] = min(off - t[k], 2.5)
        if i == 'fetch': mode[k], owner[k] = DEAD, -1
        elif i == 'hold': mode[k] = THROW; owner[k] = owner[k] if owner[k] >= 0 else max(has5[row[k]], 0)
    for k in range(n - 2, -1, -1):
        if mode[k] == MISSED: down[k] = down[k + 1] + DT if mode[k + 1] == MISSED else DT
    for e in E:                                                    # a layup or a dunk is under way from the gather on, as on the court, where the shot leaves at once
        if 'gather' in e: a, b = np.searchsorted(t, [e['gather'], e['t']]); mode[a:b], owner[a:b] = SHOTUP, -1; down[a:b] = e['t'] - t[a:b] + .2
    man = np.zeros(n, int); w = 0
    for k in range(n - 1, -1, -1):
        if mode[k] == THROW: w = owner[k]
        man[k] = w
    start = np.where(mode == THROW)[0]; run = 0                    # a throw-in: he has had it since it was his
    for k in range(n): run = run + 1 if mode[k] == THROW else 0; got[k] = run * DT - DT if run else got[k]
    bv = np.diff(ball, axis=0, append=ball[-1:]) / DT; bv *= np.minimum(1, 20 / np.maximum(np.hypot(bv[:, 0], bv[:, 1]), 1e-6))[:, None]
    for k in np.where(owner >= 0)[0]: ball[k], bv[k] = p[k, owner[k]], v[k, owner[k]]
    poss = np.array([0 if s == 'home' else 1 for s in word('team')])[row]; q = {k: np.array([c[H['P'][k]] for c in P]) for k in ('team', 'pts', 'ptsOther', 't0', 't1')}
    own = np.where(q['team'] == 'home', 1, -1) * (q['pts'].astype(float) - q['ptsOther'].astype(float)); lead = np.concatenate([[0], own.cumsum()])[np.searchsorted(q['t1'].astype(float), t, 'right')]
    S = dict(p=p, v=v, ball=ball, bv=bv, mode=mode, owner=owner, man=man, poss=poss, shot=L(num('shot')), clock=L(num('game')), lead=lead, down=down, runs=~np.isin(mode, (DEAD, THROW)), age=got)
    # what he did with it
    acts, who = [], -1
    for e in E:
        if e['k'] == 'got': who = e['who']; continue
        if who < 0 or e['k'] == 'loose': continue
        at = e.get('gather', e['t']); k = int((at - t[0]) / DT + 1e-6)
        if k < 3 or k >= n - 3: continue
        if e['k'] == 'shot': acts.append((k, who, 2, 0, 0, 0, 13.0, 0.0)); continue
        if 'to' not in e or e['to'] == who or e['to'] // 5 != who // 5: continue
        a, b = pos(who, at), pos(e['to'], at); s = np.array([np.interp(at, t, v[:, e['to'], i]) for i in (0, 1)]); m = e['meet']
        if m and np.hypot(*s) > .1: b = b + s / np.hypot(*s) * m[1]
        acts.append((k, who, 1, e['to'], b[0], b[1], np.hypot(*(b - a)) / m[2] if m and m[2] > .05 else 13.0, 0.0))
    made = [(float(c[H['P']['t0']]), float(c[H['P']['t1']]), 0 if c[H['P']['team']] == 'home' else 1, int(c[H['P']['pts']])) for c in P if c[H['P']['skipped']] != '1']
    return S, drawn, np.array(acts).reshape(-1, 8), [(int((a - t[0]) / DT), int((b - t[0]) / DT), w, x) for a, b, w, x in made]

def pairs(folders):
    f = {}
    for d in folders:
        for x in glob.glob(os.path.join(d, '**', 'game-5v5-*'), recursive=True): m = re.search(r'game-5v5-(\d+)\.(tsv|txt)(\.gz)?$', x); m and f.setdefault(int(m[1]), {}).update({m[2]: x})
    return [(k, f[k]['tsv'], f[k]['txt']) for k in sorted(f) if len(f[k]) == 2]

def _one(a):
    try: return a[0], game(read(a[1]), read(a[2]))
    except Exception as e: return a[0], f'{type(e).__name__}: {e}'

def load(folders, most=400, jobs=None, say=print):
    """the games of the folders as one long row of moments (torch, float32); g: which game each belongs to"""
    import multiprocessing as mp
    todo = pairs(folders)[:most]
    if not todo: raise SystemExit('no games found (game-5v5-<seed>.tsv with its .txt) in ' + ', '.join(folders))
    with mp.Pool(jobs or max(1, (os.cpu_count() or 2) - 1)) as pool: got = pool.map(_one, todo, chunksize=2)
    bad = [(k, r) for k, r in got if isinstance(r, str)]; good = [(k, r) for k, r in got if not isinstance(r, str)]
    for k, r in bad[:5]: say(f'  game {k} could not be read: {r}')
    if not good: raise SystemExit('none of the games could be read')
    S = {k: torch.from_numpy(np.concatenate([r[0][k] for _, r in good])) for k in KEYS}; S = {k: x.float() if x.dtype == torch.float64 else x.long() if x.dtype != torch.bool else x for k, x in S.items()}
    size = np.array([len(r[1]) for _, r in good]); first = np.concatenate([[0], size.cumsum()[:-1]]); acts = np.concatenate([np.concatenate([r[2][:, :1] + f, r[2][:, 1:]], 1) for f, (_, r) in zip(first, good)])
    return dict(S=S, drawn=torch.from_numpy(np.concatenate([r[1] for _, r in good])), acts=torch.from_numpy(acts), g=torch.from_numpy(np.repeat(np.arange(len(good)), size)), first=first, size=size,
                poss=[(a + f, b + f, w, x) for f, (_, r) in zip(first, good) for a, b, w, x in r[3]], seeds=[k for k, _ in good], bad=len(bad))
