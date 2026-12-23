"""The game's reversal law stepped alone (src/movereal.js, tuning lines 58 to 71), 120 a second. No ball."""
def run(v, rating, dt=1/120, dec=6.0):
    q = max(-.4, min(.4, (rating - 75) * .012)); D = dec * (1 + q); entry = 3.0 * (1 + .5 * q); dur = .45 * (1 - .5 * q); x = t = 0
    while v > entry: v = max(entry, v - D * dt); x += v * dt; t += dt
    v0, u = v, 0
    while v > 0: u += dt; s = min(1, u / dur); s = s * s * (3 - 2 * s); v = v0 * (1 - 1.1 * s); x += max(0, v) * dt; t += dt
    return x, t
for r in (75, 25, 99): print('rating', r, ['%.1f m/s: %.2f m in %.2f s' % (v, *run(v, r)) for v in (3, 4.5, 7)])
