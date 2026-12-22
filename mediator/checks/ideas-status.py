#!/usr/bin/env python3
# CJ's ideas from his console (branch `ideas`, taken/): the last line of each says what has become of it, and his console shows that line word for word (it must begin with "Taken:").
# CJ, 19 Dec 22:40: "it still just says taken, but it should be confirmed when it gets written into a task ... cause taken just means you've looked at it".
#   python3 mediator/checks/ideas-status.py <checkout of the branch ideas>      run from main's checkout; it rewrites the lines that are out of date and prints every one
# A line is:  Taken: <STATE> | <note> [M110]      The Mediator writes the note and the task's number in square brackets (none: no task yet); STATE comes from the task's own Status line.
import re, sys, glob, os
def states(path):
    out, cur = {}, None
    for l in open(path, encoding='utf-8'):
        m = re.match(r'###? (M\d+): ', l)
        if m: cur = m[1]
        elif cur and l.startswith('Status: ') and cur not in out: out[cur] = l[8:].split('        ')[0].strip()
    return out
now = states('docs/asked-for.md'); now.update(states('mediator/TASKS-archive.md')); now.update(states('mediator/TASKS.md'))   # asked-for: the parked tasks
def state(ms):
    if not ms: return 'READ, NO TASK YET'
    say = []
    for m in ms:
        s = now.get(m, '').lower()
        say.append(m + ': ' + ('DONE' if s.startswith('done') else 'CLOSED, NOT DONE' if s.startswith('not done') else 'BEING BUILT' if s.startswith('in progress') else 'BUILT, BEING CHECKED' if s.startswith('ready') else 'WAITING FOR YOU' if s.startswith('waiting for cj') else 'TASK WRITTEN, NOT STARTED' if s.startswith('open') else '?'))
    return ', '.join(say)
for f in sorted(glob.glob(os.path.join(sys.argv[1], 'taken', '*.md'))):
    body, _, last = open(f, encoding='utf-8').read().rstrip().rpartition('\n')
    if not last.startswith('Taken:'): print('NO LINE', f); continue
    note = last[6:].split('|', 1)[-1].strip(); ms = re.findall(r'\bM\d+\b', (re.findall(r'\[([^\]]*)\]\s*$', note) or [''])[0])
    line = f'Taken: {state(ms)} | {note}'
    if note.startswith('-'): line = 'Taken: NOTHING TO DO | ' + note
    print(os.path.basename(f), line)
    if line != last: open(f, 'w', encoding='utf-8').write(body + '\n' + line + '\n')
