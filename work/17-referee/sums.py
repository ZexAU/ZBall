"""Sums for results/17-verdict.md. No trial: arithmetic on numbers printed in results 11, 14, 15, 16, their checks and output files."""
print('1. When 70% is reached after the throw, Trial A man with the 180 (15-check 3: middle time to 1.5 m/s back; 15-check 4: 0.18 s from 70% to 1.5)')
for n, t in (('key', .82), ('0.1 s stick', 1.14)):
    print('   %-12s 70%% at %.2f s, 15%% at %.2f s' % (n, t - .18, t - .18 - .46))
print('2. If the move is asked for when the stick passes the middle (0.05 s) and he runs on unchanged till then, at 4.7 m/s')
print('   1.5 m/s back %.2f s (Trial A alone 0.91), 3.5 m/s %.2f (1.24), runs on %.2f m (1.52), 15%% at %.2f s' % (.82 + .05, 1.32 + .05, 1.31 + .05 * 4.7, .18 + .05))
print('3. A second throw while he is held (key): he leaves at 70% and is at 1.5 m/s the new way 0.16 s later (15-check 4, "ahead", B)')
for d in (.2, .3, .45, .6):
    print('   second throw %.2f s after the first: %.2f s after the second throw' % (d, .64 + .16 - d))
print('4. Ten throws, B (15-researcher/a-many.txt): set moves 57, left at 70%% because the stick had changed 22 = %.0f%%' % (2200 / 57))
f = [6.6, 6.3, 6.2, 5.8, 7.1, 6.8, 6.9]
print('5. Fit of the 180 to the jog (15-researcher/a-plain.txt): %.1f to %.1f, over 6 in %d of %d' % (min(f), max(f), sum(x > 6 for x in f), len(f)))
print('6. Lowest hips cm in the same throws: alone 66 to 82 (middle %d), with the 180 79 to 83 (middle %d)' % (sorted([74, 66, 81, 74, 82, 72, 82])[3], sorted([79, 83, 83, 79, 83, 83, 83])[3]))
print('7. From 15%% to the landing: Male1 C17 %.2f s, Male2 C16 %.2f s' % (.83 * .22, .74 * .07))
