"""more.py : 1 the game's body against the recorded one, by moment; 2 every free part changed at once; 3 how far the feet move while down in the recording; 4 a quick and a slow man by the game's own rule; 5 half turns: braking from the football set"""
import re; from man import *; import parts, sheet
rows = []
for k in ('M2', 'M1'):
    s = Man(k); z, l = s.m['zero'], s.m['lift']; B = s.parts(); parts.gamepath(s, B); print(k, "the game's plant started at 0%: its place less the recorded one, m on the man:", ' '.join('%d%% %+.2f' % (p, s.gd[int(z + p / 100 * (l - z))]) for p in (20, 40, 53, 67, 78, 90, 100)))
    D = downs(s); T = {(g, n): f for g, n, f in parts.T(s)}
    def allof(L): return lambda B: [T[q](B) for q in L]
    small = [('planted foot', '3 cm further out'), ('swinging leg', 'own path, same ends'), ("hips' height", 'smooth curve through 4 marks'), ('lean', '5° less'), ("trunk's turning", 'shoulders 10° behind'), ('free arm', '60% toward bent at the side'), ('head', 'looks 50° on'), ("body's place", '3 cm on, feet stay')]
    mid = [('planted foot', '10 cm nearer'), ('swinging leg', 'own path, same ends'), ("hips' height", '50% of the dip'), ('lean', '15° less'), ("trunk's turning", 'shoulders 25° behind'), ('free arm', '100% toward bent at the side'), ('head', 'looks 50° on'), ("body's place", '10 cm on, feet stay')]
    for n, L in (('all parts, small', small), ('all parts, middling', mid), ('head and free arms only', [small[5], small[6]])):
        J, sh = parts.run(s, allof(L)); r = verdict(s, J, sh, D); print('  %-26s slide %.1f too far %.1f knee %.0f° balance %.1f cm worst %.1f fastest %.1f %s' % (n, r['slide'], r['short'], r['knee'], r['bal'], r['balmax'], r['fast'], r['at'])); rows.append((n, J)) if k == 'M2' else 0
    for S, a, b in ((s.push, s.m['land'], l), (s.other, z + int(.1 * (l - z)), l)):
        t = s.J['toe' + S][a:b][:, [0, 2]] * 100; h = s.J['toe' + S][a:b, 1] * 100; f = s.J['toe' + S] - s.J['heel' + S]; y = np.degrees(np.unwrap(np.arctan2(f[a:b, 0], f[a:b, 2]))); print('  %s foot, %s: ball of the foot moves %.1f cm while down, height %.0f to %.0f cm, the foot turns %.0f°' % ('push' if S == s.push else 'inside', S, np.linalg.norm(t - t[int(.4 * len(t))], axis=1).max(), h.min(), h.max(), np.ptp(y)))
s = Man('M2'); sheet.sheet(s, [('as recorded', s.J)] + rows, 'strips/all.jpg')
print('the game\'s own rule for a turn right round (src/movereal.js), by rating: metres from the stick to the furthest point, seconds to there, seconds on the foot')
for r in (25, 50, 75, 99):
    q = max(-.4, min(.4, (r - 75) * .012)); o = []
    for v0 in (3, 4.5, 7):
        D, en, du = 6 * (1 + q), 3 * (1 + .5 * q), .45 * (1 - .5 * q); v, x, t = v0, 0, 0
        while v > en: v -= D / 120; x += v / 120; t += 1 / 120
        vin = v; u = 0
        while v > 0: u += 1 / 120 / du; v = vin * (1 - 1.1 * (u * u * (3 - 2 * u))); x += max(0, v) / 120; t += 1 / 120
        o.append('%.1f m/s: %.2f m, %.2f s' % (v0, x, t))
    print('  rating %d: %s, foot down %.2f s' % (r, '; '.join(o), du))
R = [l.split() for l in open('fb_carry.txt') if re.match(r'PP\d+ [789] +[\d.]', l)]; v = np.array([float(x[2]) for x in R]); d = np.array([float(x[12]) for x in R]); t = np.array([float(x[13]) for x in R]); ok = v > 3; a = v ** 2 / (2 * d)
print('football half turns in at over 3 m/s: %d; mean braking from top speed to the furthest point %.1f m/s2 (middle), %.1f to %.1f (middle eight tenths); at that braking 3, 4.5, 7 m/s carry %.1f, %.1f, %.1f m; time %.2f to %.2f s' % (ok.sum(), np.median(a[ok]), np.percentile(a[ok], 10), np.percentile(a[ok], 90), *[q * q / 2 / np.median(a[ok]) for q in (3, 4.5, 7)], t[ok].min(), t[ok].max()), '| foot down middle %.2f, %.2f to %.2f s' % (np.median([float(x[8]) for x in R]), min(float(x[8]) for x in R), max(float(x[8]) for x in R)), '| at landing middle %.1f m/s, %.1f to %.1f' % (np.median([float(x[4]) for x in R]), min(float(x[4]) for x in R), max(float(x[4]) for x in R)))
for tr in '789': i = [k for k, x in enumerate(R) if x[1] == tr and v[k] > 3]; f = np.array([float(R[k][8]) for k in i]); print('   trial %s: in %.1f, landing to furthest %.2f m, foot down %.2f s, top speed to furthest %.1f m (middle values, %d men)' % (tr, np.median(v[i]), np.median([float(R[k][5]) for k in i]), np.median(f), np.median(d[i]), len(i)))
