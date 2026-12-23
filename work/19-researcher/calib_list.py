# calib_list.py: the BallPlay-M dribbles and when their ball left and met a hand (shared by calib.py and inhand.py)
import numpy as np
CL = ['009_006pickle_dribble2shot', '011_018pickle_lrun_1', '012_018pickle_pick2rrun_2', '013_018pickle_pick2run_3', '013_018pickle_run2_3', '013_018pickle_run_3', '031_015pickle_layup_001_001', '034_015pickle_layup_013_008', '034_023pickle_layup_007_019', '040_018pickle_rturnover_30', '041_018pickle_pick2back_7', '043_018pickle_llegturn_35', '044_006pickle_lleg_2', '045_017pickle_lleg_008']
def truth(D):   # [(release, floor, meet, hand out, hand in)]: a gap in the touch mark with a bounce in it
    c = D['c']; B = D['ball']; out = []; i = 1; n = D['n']
    near = lambda i: min('LR', key=lambda h: np.linalg.norm(D['H'][h][i] - B[i]))
    while i < n:
        if c[i - 1] and not c[i]:
            j = i
            while j < n and not c[j]: j += 1
            k = i + int(np.argmin(B[i:j, 1]))
            if B[k, 1] < 0.25 and B[i][1] < 1.4: out.append((i - 1, k, j if j < n else None, near(i - 1), near(j) if j < n else None))
            i = j
        i += 1
    return out
