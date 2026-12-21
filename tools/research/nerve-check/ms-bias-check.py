# CI12: re-derives the Miller-Sanjurjo bias independently of I12's ms-bias.js.
# 100,000 shooters, 100 shots each, p = 0.5, no hot hand; per-shooter (hit rate after 3 hits) - (after 3 misses), averaged.
import numpy as np
from numpy.lib.stride_tricks import sliding_window_view as sw
rng=np.random.default_rng(1); n,k,p,R=100,3,0.5,100000
X=rng.random((R,n))<p
W=sw(X[:,:-1],k,axis=1).sum(-1); T=X[:,k:]; hh=(W==k); mm=(W==0)
ph=np.where(hh.sum(1)>0,(T&hh).sum(1)/np.maximum(hh.sum(1),1),np.nan)
pm=np.where(mm.sum(1)>0,(T&mm).sum(1)/np.maximum(mm.sum(1),1),np.nan)
print(f"mean per-shooter diff, no hot hand: {100*np.nanmean(ph-pm):.2f} pts")
# Output (21 Dec 2026): mean per-shooter diff, no hot hand: -7.93 pts over 99943 sequences
