# python3 tab.py files...   One line a variant and way: how many he got past.
# past  = with the ball, the man's middle is nearer the rim than the guard's middle, inside 3.5 m, for 0.1 s or more (my own count)
# rim   = he got to 1.2 m from the rim with the ball and past; open = the check's own count
# lost<.6 = the ball was gone within 0.6 s
import json,sys,collections
D=collections.OrderedDict();seen=set()
for f in sys.argv[1:]:
    for l in open(f):
        r=json.loads(l)
        if r.get('bad') or r['v']==0: continue
        D.setdefault((r['v'],r['w']),{})[r['s']]=r
def past(r): return sum(1 for q in r['row'] if q[1]<3.5 and q[1]<q[3])>=12
def opn(r): return any(q[1]<3.5 and q[2]<0.15 for q in r['row'])
def out(r,t):
    q=[x for x in r['row'] if x[0]>=t]; return q[0][5] if q else None
if __name__=='__main__':
    print('%-20s %-9s %4s %5s %5s %5s %7s %s'%('variant','way','n','past','open','rim','lost<.6','m/s out at .45'))
    for (v,w),R in D.items():
        R=list(R.values());n=len(R);o=[x for x in (out(r,.45) for r in R) if x is not None]
        print('%-20s %-9s %4d %5d %5d %5d %7d %.1f'%(v,w,n,sum(map(past,R)),sum(map(opn,R)),sum(past(r) and r['end']=='rim' for r in R),sum(r['end']!='rim' and r['te']<.6 for r in R),sum(o)/max(1,len(o))))
