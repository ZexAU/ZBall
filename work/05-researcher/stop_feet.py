"""stop_feet.py DIR : the feet of each stop: landing, how long down (strict to loose rule), how far the ball moves, speed at landing."""
import sys; from clip import Clip; from measure_alt import alt
for id, a, b in [('127_20', .3, 1.6), ('127_18', .3, 1.6), ('127_19', .3, 1.9), ('127_05', .3, 3.0), ('127_17', 0, 1.3), ('104_57', .3, 2.2), ('104_56', .3, 1.9), ('16_08', .2, 1.6), ('102_25', 1.4, 2.4), ('102_24', 1.0, 2.0), ('102_23', 1.4, 2.4)]:
    c = Clip(sys.argv[1], id); print('| %s | %s |' % (id, '; '.join('%s %.2f, %.2f%s s (%s), %.0f cm, %.1f' % (x['s'], x['i0'] / 120, (x['i1'] - x['i0']) / 120, '+' if x['cut'] else '', alt(c, x), c.slide(x)[1], c.sp[x['i0']]) for x in c.steps if a <= x['i0'] / 120 <= b and not x['open'])))
