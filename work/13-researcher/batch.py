#!/usr/bin/env python3
"""batch.py PREFIX OUTDIR files... (all of one person) : to_bvh.py on many files, 4 at a time; OUTDIR/PREFIX_<name>.bvh and info lines in OUTDIR/PREFIX.jsonl"""
import sys, os, re, json, multiprocessing as mp; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import to_bvh
def one(a):
    f, o, c = a
    try: i = to_bvh.convert(f, o, cal=c); i['bvh'] = o; return i
    except BaseException as e: return {'src': f, 'error': repr(e)[:200]}
if __name__ == '__main__':
    pre, out = sys.argv[1:3]; nm = lambda f: re.sub(r'[^A-Za-z0-9]+', '_', os.path.splitext(('_'.join(f.split('/')[-3:])) if '.trc' in f else os.path.basename(f))[0]).strip('_')
    fs = sys.argv[3:]; cal = None if '.trc' in fs[0] or 'Data_PP' in fs[0] or '/c3d_files/' in fs[0] else to_bvh.hipfit(fs); print('hip joints', cal)
    with mp.Pool(4) as p: R = p.map(one, [(f, '%s/%s_%s.bvh' % (out, pre, nm(f)), cal) for f in fs])
    open('%s/%s.jsonl' % (out, pre), 'w').write('\n'.join(map(json.dumps, R)) + '\n')
    for r in R: print(r.get('error') or (os.path.basename(r['bvh']), r['rate'], r['sec'], r['leg'], r['legSpread_cm'], r['footRest_deg'], r['flat'], sum(r['gaps'].values()), r.get('holes'), r.get('restGuess')))
