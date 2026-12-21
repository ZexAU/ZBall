# For each number I7 cites with a report tag, look for it in that report.
# Prints FOUND / MISSING with the first matching line, so a reader can judge.
import sys, re
R = {k: open(p, encoding='utf-8').read() for k, p in {
 'I1':'I1/I1-today.md','I2':'I2/I2-passing.md','I3':'I3/I3-onball.md','I4':'zball-I/I4-shots.md',
 'I5':'I5/I5-games.md','I6':'I6/I6-ratings.md','I8':'I8/I8-catalogue.md','I9':'I9/I9-odds.md',
 'I10':'I10/I10-offball.md','I11':'I11/I11-gaps.md','I12':'I12/I12-nerve.md'}.items()}
C = [l.split('|') for l in open(sys.argv[1], encoding='utf-8').read().strip().splitlines()]
for sec, rep, pat in C:
    txt = R[rep]; m = re.search(re.escape(pat), txt)
    if m:
        s = txt.rfind('\n', 0, m.start()) + 1; e = txt.find('\n', m.end())
        line = txt[:m.start()].count('\n') + 1
        print(f'FOUND   {sec:5} {rep:4} {pat!r} @{line}: {txt[s:e][:160]}')
    else:
        print(f'MISSING {sec:5} {rep:4} {pat!r}')
