# sweep.sh "set1" "set2" ... : the random stick, each set with two seeds; env WHO SEC SWAP. -> one line for each
i=0; for s in "$@"; do for d in ${SEEDS:-1 2}; do echo "${WHO:-none} ${SEC:-240} $d '$s' ${SWAP:-0}"; done; done | xargs -P4 -L1 node fuzz.js > /tmp/sweep.txt 2>&1
python3 - "$@" <<'P'
import json,sys,collections
G=collections.OrderedDict((s,[]) for s in sys.argv[1:])
for l in open('/tmp/sweep.txt'):
    try: r=json.loads(l); G[r['set']].append(r)
    except Exception: print(l[:300])
for s,R in G.items():
    n=sum(r['sec'] for r in R) or 1; a=lambda k:sum(r[k] for r in R)
    print(f"{s or 'as is':40s} lost {a('lost'):3d} = {a('lost')/n*60:.2f}/min slips {a('slips'):3d} other hand {a('other'):3d} of {a('met')} helped {a('helped')} by {max(r['stray'] for r in R)}, most {max(r['strayMost'] for r in R)} leg {a('leg')/len(R):.1f}% off99 {max(r['off99'] for r in R)} most {max(r['off1'] for r in R)} jerk99 {max(r['jerk99'] for r in R)} most {max(r['jerk1'] for r in R)} pull {R[0]['pull']} down {R[0]['down']} held {R[0]['held']}" if R else s+' none')
P
