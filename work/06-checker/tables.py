"""A sample of the other rows of 06-data.md with my own code.  python3 tables.py DATA"""
import sys, numpy as np
from rebuild import body, facing, smooth, report
D = sys.argv[1]; U = .0254 / .45
for c, a, z in (('140_07', 0, 10.29), ('140_06', 2.7, 29.68), ('140_06', 0, 2), ('77_02', 0, 7.81), ('77_03', 2, 8.2), ('82_08', 0, 8.3), ('113_21', 0, 11.39)):
    P, f, leg = body('%s/cmu/%s.bvh' % (D, c), U, 1); s = .947 / leg; q = slice(int(a * f), int(z * f)); h = P['Hips'][q] * s; fw, r = facing(P); w = ((P['LeftHand'] + P['RightHand']) / 2 - P['Hips'])[q] * s; t = (P['Neck'] - P['Hips'])[q]
    print('%-7s %.1f-%.1f  scale %.3f  hips %.0f-%.0f cm  range %.0f cm  lean %.0f-%.0f  hands ahead %.0f, over hips %.0f cm  ankles apart %.0f' % (c, a, z, s, h[:, 1].min() * 100, h[:, 1].max() * 100, np.ptp(h[:, [0, 2]], 0).max() * 100, *np.percentile(np.degrees(np.arctan2((t[:, [0, 2]] * fw[q]).sum(1), t[:, 1])), [5, 95]), np.median((w[:, [0, 2]] * fw[q]).sum(1)) * 100, np.median(w[:, 1]) * 100, np.median(np.linalg.norm((P['LeftFoot'] - P['RightFoot'])[q][:, [0, 2]], axis=1)) * s * 100))
for c in ('102_23', '102_24', '102_25'): report(c, '%s/cmu/%s.bvh' % (D, c), U, 1)
P, f, leg = body(D + '/cmu/102_29.bvh', U, 1); fw, r = facing(P); y = np.degrees(np.unwrap(np.arctan2(fw[:, 0], fw[:, 1]))); print('\n102_29 turn of the hips between the times of table 4:', [(a, z, round(float(y[min(len(y) - 1, int(z * f))] - y[int(a * f)]))) for a, z in ((.2, 1.1), (1.1, 2.4), (2.4, 3.2), (3.2, 4.5), (4.5, 5.8), (5.8, 6.6))], ' + = to his left')
