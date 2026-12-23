"""Sums for results/17-reader-b.md. No new trial: only arithmetic on numbers printed in results 14, 15, 16 and their checks."""
import math
print('1. Lock 15-70% against foot landing to halt (15-data sec. 1; Male1 C16 left out, its row fails the check)')
for n, whole, land, halt in [('Female1 C17', 1.43, 12, 43), ('Male1 C17', .83, 37, 69), ('Male2 C16', .74, 22, 57), ('Football 8', .94, 27, 64), ('Football 9', .91, 23, 67), ('135 Male1 C13', .86, 28, 68), ('135 Male2 C13', .82, 21, 65)]:
    print('  %-14s lock %.2f s   landing to halt %.2f s   15%% to landing %+.2f s' % (n, whole * .55, whole * (halt - land) / 100, whole * (land - 15) / 100))
print('2. Soonest second set 180 after the first throw (Trial A man, Male1 C17)')
to70 = .83 * .70; t28 = .18 + (.68 - .18) * (2.8 - 1.5) / 2  # 15-check sec. 4: 1.5 m/s at .18, 3.5 at .68 after 70%
for n, w in [('key', .04), ('0.1 s stick', .32)]:  # leg starts after, 15-check sec. 3
    print('  %-12s leg starts %.2f + to 70%% %.2f = %.2f s; + to 2.8 m/s %.2f = %.2f s' % (n, w, to70, w + to70, t28, w + to70 + t28))
print('3. Waiting for the foot, jog 3.12 steps a second (14-data sec. 1)')
s = 1 / 3.12; print('  either foot: most %.2f, mean %.2f s; one given foot: most %.2f, mean %.2f s' % (s, s / 2, 2 * s, s))
print('4. Speeds one recording covers: way x0.8-1.1, rate x0.9-1.1 (16-data sec. 7)')
r = 1.21 / .72; print('  speed x%.2f to x%.2f, ratio %.2f; from 2 to 7 m/s needs %.1f recordings' % (.72, 1.21, r, math.log(3.5) / math.log(r)))
print('5. Recordings wanted, mirrors free, no ball')
t = 1 + 2 * 2 + 1; print('  180 (1), 90 and 135 on inside or outside foot (4), hard stop (1) = %d; at 3 speeds %d; starts in 5 directions: %d in all' % (t, 3 * t, 3 * t + 5))
print('6. Share of speed lost before 0%%: M2 %.0f%%, M1 %.0f%% (16-data sec. 4)' % (215 / 3.85, 253 / 5.11))
