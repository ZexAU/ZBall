"""08-checker: rebuilds the sums marked "my sum" in 08-data.md. Written before springs.py was opened."""
import math

def settle(halflife, left):
    """Time until a critically damped spring at rest has `left` of its gap, by small steps and by formula.
    Same meaning of half-life as in Motion-Matching: y = 2 ln2 / halflife."""
    y = 2 * math.log(2) / halflife
    x, v, t, dt = 1.0, 0.0, 0.0, 1e-5
    while x > left:
        v += (-2 * y * v - y * y * x) * dt
        x += v * dt
        t += dt
    lo, hi = 0.0, 50.0
    for _ in range(80):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if (1 + mid) * math.exp(-mid) > left else (lo, mid)
    return t, lo / y

for h in (0.1, 0.27):
    for left in (0.5, 0.1, 0.01):
        print(f"half-life {h}: {left:4} left after %.3f s (steps), %.3f s (formula)" % settle(h, left))
for name, a, b in (("standing", 194, 351), ("running", 90, 7086), ("walking", 80, 7791)):
    n = b - a
    print(f"{name}: {n} frames = {n/30:.1f} s recorded at 30/s, played in {int(0.9*(2*n-1))/60:.1f} s")
print(f"89480 frames at 60/s = {89480/3600:.2f} min; 108000 in 1 h = {108000/3600:.0f} a second")
print("frames at 30/s:", {f: round(f/30, 2) for f in (5, 7, 8, 10, 35)})
print(f"turning at most 10 deg a frame: 80 deg takes {8/30:.2f} s, 90 deg {9/30:.2f} s")
