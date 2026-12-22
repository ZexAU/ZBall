"""Turns the half-lives in orangeduck/Motion-Matching (commit 57b7250) into times.
Same formula as its spring.h: y = 2*ln2/halflife; what is left = (1+y t) exp(-y t)
(start at rest, so no extra speed difference)."""
import math
def t_left(h, left):
    y = 2*math.log(2)/h; a, b = 0.0, 50*h
    for _ in range(80):
        m = (a+b)/2
        if (1+y*m)*math.exp(-y*m) > left: a = m
        else: b = m
    return a
for name, h in [('pose joins, 0.10', .10), ('body speed, 0.27', .27)]:
    print(name, {f'{int(l*100)}% left': round(t_left(h, l), 3) for l in (.5, .1, .05, .01)})
print('demo recordings, s at 30 a second:', [round((b-a)/30, 1) for a, b in [(194,351),(90,7086),(80,7791)]])
print('paper, minutes:', round(89480/60/60, 1), ' bear source, s:', round(3581/60, 1))
