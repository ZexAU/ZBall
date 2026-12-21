# Picks five of I12's sources at random (its "Sources" list, in order, one entry per line item; multi-link items count once).
import random, sys
src = ["Miller & Sanjurjo","Ritzwoller & Romano","Lantis & Nesson FT/FG","Lantis & Nesson 3pt","Bocskocsky et al","Pelechrinis et al","Cao Price Stone","Toma","Boheim et al","Goldman & Rao","Gomez et al","Eppel et al","Clutch blog","Tian Kong Valiant / Stanford","Wilson Vine Wood","Lonsdale & Tam","Kostrna","Harris et al tennis","NBA Jam","2K clutch/takeover","College Football 25","MLB The Show","Football Manager","Game Informer"]
seed = int(sys.argv[1]) if len(sys.argv)>1 else 20261221
r = random.Random(seed)
print("seed", seed, "of", len(src)); [print(i+1, src[i]) for i in sorted(r.sample(range(len(src)),5))]
