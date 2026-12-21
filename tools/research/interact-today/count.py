# count.py: how often each interaction happened in games saved by play.js, counted from the game's own log lines.
# usage: python3 -I count.py out/g5_1.json [more.json ...]   (prints one column per file)
# Each row is a regex on the log text (the time stamp taken off). A row only counts what the game wrote down;
# what a row means is said beside it. Steals are split by what touched the ball last before them (as mediator/checks/turnovers.js does).
import json, re, sys
ROWS = [
  ('Pass thrown (chest, bounce, lob; throw-ins included)', r'HANDLE\s+(held|dribble) -> free \((chest pass|bounce pass|lob)'),
  ('  of them throw-ins', r'RULES\s+Throw-in pass,'),
  ('  of them bounce passes', r'-> free \(bounce pass'),
  ('  of them lobs', r'-> free \(lob'),
  ('Pass caught by a team-mate', r'-> held \(.*(caught it at|took it at|caught pass)'),
  ('Pass kept at the last moment (M99, lane shut)', r'-> held \(kept the pass'),
  ('Shot or layup turned into a pass (M130)', r'PASS\s+Turns .* into a pass'),
  ('Steal (any)', r'-> held \(steal'),
  ('Dribble poked loose (any defender)', r'-> free \(knocked loose: defender poke'),
  ('  of them by a man not guarding the ball', r'DEFEND\s+Poke by .*not the man on the ball'),
  ('  bot reach-in tries that landed', r'reach for the ball landed a poke'),
  ('  bot reach-in tries that got nothing', r'reach for the ball got nothing'),
  ('Poke dodged or stopped (clock ran, no poke)', r'DEFEND\s+Poke (dodged|stopped)'),
  ('Dribble off a defender\'s body, lost', r'-> free \(knocked loose: off '),
  ('Dribble off a body, saved by his hand', r'DRIBBLE\s+Off .* he dribbles on'),
  ('Loose ball won by the first hand (M158)', r'-> held \(a hand on the loose ball'),
  ('Jump shot (rolled)', r'SHOT\s+Chance \('),
  ('  rolled MAKE', r'SHOT\s+Chance \(.*roll [0-9.]+: MAKE'),
  ('Contest read at a release (any shot)', r'DEFEND\s+Contest [0-9.]+:'),
  ('  contest above 0.3', r'DEFEND\s+Contest (0\.[3-9]|1\.)'),
  ('Defender jumps at a shot (man on the ball)', r'DEFEND\s+Jumped:'),
  ('Other defender goes up at a shot or finish', r'(sees the shot .* goes up|reads the (layup|dunk): goes up)'),
  ('Block (shot path met a hand, or a dunk stopped)', r'MISS\s+Blocked from'),
  ('Layup (rolled)', r'FINISH\s+Layup chance:'),
  ('  rolled MAKE', r'FINISH\s+Layup chance:.*: MAKE'),
  ('Dunk released by the hand (no roll)', r'FINISH\s+Dunk release \(no roll'),
  ('Dunk gather began', r'FINISH\s+Gather for a dunk'),
  ('Ball secured overhead by the hands (mostly the made ball under the net)', r'-> held \(hands secured a rebound'),
  ('Missed shot (any kind)', r'^MISS\s+'),
  ('  of them off the rim or board', r'^MISS\s+Off the rim'),
  ('Defensive rebound (rules)', r'-> held \(defensive rebound'),
  ('Auto pickup of a ball on the floor', r'-> held \(auto pickup'),
  ('Box-out started', r'CONTACT\s+.* boxes out '),
  ('Post-up held chest to back', r'CONTACT\s+Post-up: '),
  ('Body contact begun (two bodies meet)', r'CONTACT\s+.* meet: '),
  ('Help man protects the rim (choice)', r'DEFEND\s+.* protects the rim'),
  ('Foul called', r'(RULES|FOUL)\s+.*[Ff]oul (on|by|called)'),
  ('Out of bounds (dead ball)', r'-> free \(dead ball: out of bounds'),
]
STEAL_FROM = [('after a poke or a touch on the dribble', r'knocked loose|hand in the gather'), ('after a pass', r'-> free \((chest pass|bounce pass|lob)'), ('after a shot (block, rebound)', r'-> free \(shot')]
def count(path):
    r = json.load(open(path)); L = [re.sub(r'^\s*[\d.]+s\s+', '', l) for l in r['lines']]
    out = [sum(1 for l in L if re.search(p, l)) for _, p in ROWS]
    st = {k: 0 for k, _ in STEAL_FROM}; st['other'] = 0
    for i, l in enumerate(L):
        if not re.search(r'-> held \(steal', l): continue
        for j in range(i - 1, max(-1, i - 400), -1):
            m = next((k for k, p in STEAL_FROM if re.search(p, L[j])), None)
            if m: st[m] += 1; break
        else: st['other'] += 1
    box = r['box']; tot = lambda k: box['home'][k] + box['away'][k]
    head = f"{'5v5' if r['size'] == 5 else '2v2'} s{r['seed']} {r['simTime']:.0f}s, {tot('poss')} poss, {tot('pts')} pts"
    return head, out, st, {k: tot(k) for k in ['fga', 'fgm', 'tpa', 'oreb', 'dreb', 'stl', 'tov', 'tovOut', 'pf', 'fta']}
cols = [count(p) for p in sys.argv[1:]]
w = 48
print('Interaction'.ljust(w) + ' | ' + ' | '.join(c[0] for c in cols))
for i, (name, _) in enumerate(ROWS): print(name.ljust(w) + ' | ' + ' | '.join(str(c[1][i]).rjust(len(c[0])) for c in cols))
for k in list(cols[0][2].keys()): print(('  steals ' + k).ljust(w) + ' | ' + ' | '.join(str(c[2][k]).rjust(len(c[0])) for c in cols))
for k in cols[0][3]: print(('box ' + k).ljust(w) + ' | ' + ' | '.join(str(c[3][k]).rjust(len(c[0])) for c in cols))
