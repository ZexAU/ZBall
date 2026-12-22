#!/usr/bin/env python3
"""Hands out research jobs from QUEUE.md. One job per chat.
  python3 job.py list | next | take JOB | done JOB | stuck JOB "why" | free JOB"""
import re, subprocess, sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent; Q = HERE / 'QUEUE.md'
SAVES = {'researcher': ['data', 'conclusion'], 'checker': ['check'], 'reader-a': ['reader-a'], 'reader-b': ['reader-b'], 'referee': ['verdict']}
READS = {'researcher': [], 'checker': ['data'], 'reader-a': ['data', 'check'], 'reader-b': ['data', 'check'], 'referee': ['data', 'conclusion', 'check', 'reader-a', 'reader-b']}
def git(*a, ok=True):
    r = subprocess.run(['git', *a], cwd=HERE, capture_output=True, text=True)
    if ok and r.returncode: sys.exit('git %s failed:\n%s' % (' '.join(a), r.stderr.strip()))
    return r
def rows(): return [[c.strip() for c in l.strip().strip('|').split('|')] for l in Q.read_text().splitlines() if re.match(r'\| \d\d-', l)]
def split(job): n, role = job.split('-', 1); return n, role
def write(job, status):
    out = []
    for l in Q.read_text().splitlines():
        if l.startswith('| %s |' % job): c = [x.strip() for x in l.strip().strip('|').split('|')]; c[1] = status.replace('|', '/'); l = '| ' + ' | '.join(c) + ' |'
        out.append(l)
    Q.write_text('\n'.join(out) + '\n')
def sync():
    if git('branch', '--show-current').stdout.strip() != 'lab': sys.exit('Run this on the branch lab.')
    git('pull', '-q', '--rebase', '--autostash', 'origin', 'lab')
def change(job, status, may):
    """Change one job and push. If another chat pushed first, look again."""
    for _ in range(6):
        sync(); all_ = {r[0]: r for r in rows()}
        if job not in all_: sys.exit('No such job: ' + job)
        why = may(all_, all_[job])
        if why: return why
        write(job, status); git('commit', '-qm', '%s: %s' % (job, status.split(':')[0].lower()), '--', 'QUEUE.md')
        if git('push', '-q', 'origin', 'HEAD:lab', ok=False).returncode == 0: return None
        git('reset', '-q', 'HEAD~1'); git('checkout', '-q', '--', 'QUEUE.md')
    sys.exit('Could not push. Check that this chat may write to the repository, then try again.')
done = lambda all_, r: [n for n in r[2].replace(',', ' ').split() if n != '-' and all_.get(n, ['', ''])[1] != 'Done']
def free(all_, r):
    if r[1] != 'Open': return '%s is %s.' % (r[0], r[1])
    if done(all_, r): return '%s waits for %s.' % (r[0], ', '.join(done(all_, r)))
def brief(job):
    n, role = split(job); b = next((HERE / 'briefs').glob(n + '-*.md')).name
    print('\nYour job: %s. It is marked Taken.\nRead only these, in this order:\n  HANDBOOK.md\n  briefs/%s' % (job, b)); [print('  results/%s-%s.md' % (n, x)) for x in READS[role] if (HERE / 'results' / ('%s-%s.md' % (n, x))).exists()]
    if role == 'checker' and n + '-reader-a' not in [r[0] for r in rows()] and (HERE / 'results' / (n + '-conclusion.md')).exists(): print('This brief has two chats. Once results/%s-check.md is pushed, and not before, also read results/%s-conclusion.md,\nand add a last part to your check, "Against the conclusion": which of its answers the data supports.' % (n, n))
    print('Save:'); [print('  results/%s-%s.md' % (n, x)) for x in SAVES[role]]; print('Scripts and raw output go in work/%s/. When finished: python3 job.py done %s' % (job, job))
def main(a):
    if not a: sys.exit(__doc__)
    cmd, job = a[0], a[1] if len(a) > 1 else None
    if cmd == 'list':
        sync(); all_ = {r[0]: r for r in rows()}
        for r in all_.values(): print('%-15s %s' % (r[0], r[1] if r[1] != 'Open' else 'ready' if not free(all_, r) else 'waits for ' + ', '.join(done(all_, r))))
    elif cmd == 'next':
        sync(); all_ = {r[0]: r for r in rows()}
        for j, r in all_.items():
            if not free(all_, r) and change(j, 'Taken', free) is None: return brief(j)
        print('Nothing is ready. Run "python3 job.py list" to see what is being waited for, tell CJ, and stop.')
    elif cmd in ('take', 'done', 'stuck', 'free') and job:
        if cmd == 'take': why = change(job, 'Taken', free)
        elif cmd == 'free': why = change(job, 'Open', lambda all_, r: None if r[1] != 'Done' else 'It is already Done.')
        elif cmd == 'stuck': why = change(job, 'Stuck: ' + (a[2] if len(a) > 2 else 'no reason given'), lambda all_, r: None if r[1] != 'Done' else 'It is already Done.')
        else:
            n, role = split(job); sync(); want = ['results/%s-%s.md' % (n, x) for x in SAVES[role]]; tracked = git('ls-tree', '-r', '--name-only', 'origin/lab').stdout.split('\n'); gone = [w for w in want if w not in tracked]
            if gone: sys.exit('Not saved on GitHub yet: ' + ', '.join(gone) + '. Commit and push first.')
            left = git('status', '--porcelain', '--', 'results', 'work').stdout.strip()
            if left: sys.exit('These are not saved on GitHub yet:\n' + left + '\nCommit and push them first. This chat may be deleted once the job is Done.')
            why = change(job, 'Done', lambda all_, r: None if r[1] != 'Done' else 'It is already Done.')
        if why: sys.exit(why)
        brief(job) if cmd == 'take' else print('%s is now %s.' % (job, {'done': 'Done', 'stuck': 'Stuck', 'free': 'Open'}[cmd]))
    else: sys.exit(__doc__)
main(sys.argv[1:])
