# Before a new Mediator starts (Mediator rule 25): python3 mediator/checks/handover.py   from the repo, after everything is pushed. Reads only. Exit 1: something is missing, so the line for CJ does not go up.
import os,re,subprocess as sp,sys
os.chdir(sp.run(['git','rev-parse','--show-toplevel'],capture_output=True,text=True).stdout.strip())
g=lambda *a:sp.run(['git',*a],capture_output=True,text=True).stdout
bad=[]; say=lambda ok,what:(print(('ok    ' if ok else 'STOP  ')+what),ok or bad.append(what))
rd=lambda f:open(f,encoding='utf-8').read()
T,A=rd('mediator/TASKS.md'),rd('mediator/TASKS-archive.md')
if sp.run(['git','fetch','-q','origin','main','ideas']).returncode: print('STOP  cannot reach GitHub'); sys.exit(1)
say(not g('status','--porcelain'),'nothing changed and not committed')
say(g('rev-parse','HEAD')==g('rev-parse','origin/main'),'this copy is main as it is on GitHub')
new=[f for f in g('ls-tree','--name-only','origin/ideas','new/').split() if not f.endswith('.gitkeep')]
say(not new,f'no idea of CJ\'s left in new/ ({len(new)})')
for h in ("## The Mediator's rules","## The Agent's rules",'## Waiting on CJ, not a task','## Worth a look (never blocks)','## Open tasks'): 
    n=len(re.findall('^'+re.escape(h)+'$',T,re.M)); n==1 or say(False,f'the console\'s heading "{h}" is there once ({n})')
tasks=list(re.finditer(r'^## (M\d+): .*?(?=^## |\Z)',T[T.index('\n## Open tasks'):],re.M|re.S)); start={}
for m in tasks:
    L=(m[0].split('\n')+['']*6)[1:6]; w=''
    if [l.split(':')[0] for l in L]!=['Status','Owner','Result','Area','CJ']: w='the five lines are not there in order'
    elif not re.match(r'Status: (Open|In progress|Waiting for CJ|Ready for review|Done|Not done)\b',L[0]): w='unknown Status'
    elif not re.match(r'Owner: (agent|duet|research|mediator|nobody)$',L[1]): w='unknown Owner'
    elif not re.match(r'Result: (-$|(done|mostly|error) \| .)',L[2]): w='Result line'
    elif not re.match(r'CJ: (-$|(start|look|answer|wait) \| .+ \| .)',L[4]): w='CJ line'
    elif re.match(r'Status: (Done|Not done)',L[0]): w='closed, and not in the archive'
    elif L[4].startswith('CJ: start'):
        if '\nPasses if' not in m[0]: w='says start without a "Passes if"'
        for f in [x.strip() for x in L[3][5:].split(',')]:
            if f in start: w=f'shares {f} with {start[f]}, and both say start'
            start[f]=m[1]
    if w: say(False,f'{m[1]}: {w}')
st=lambda s:[m[1] for m in tasks if f'\nStatus: {s}' in m[0]]
say(not st('Ready for review'),'nothing waits for a review: '+(', '.join(st('Ready for review')) or 'none'))
both=set(re.findall(r'^## (M\d+): ',A,re.M))&{m[1] for m in tasks}; say(not both,'no task both open and in the archive '+' '.join(sorted(both)))
h=re.search(r'^## Mediator handoff.*?(?=^## )',T,re.M|re.S); h=h[0] if h else ''
took=re.search(r'^Taken over: (.+)$',h,re.M); wrote=re.search(r'^Handed over: (.+)$',h,re.M)
def when(line): return int((g('log','-1','--format=%ct','-S'+line,'--','mediator/TASKS.md').strip() or 0))
last=int(g('log','-1','--format=%ct','--','mediator/TASKS-archive.md').strip() or 0)
say(bool(wrote) and when(wrote[0])>=last,'the handoff is written after the last verdict ("Handed over:" '+(wrote[1] if wrote else 'is missing')+')')
for part in ('**In the middle of:**','**Not sure of:**','**Only this chat knew:**','**How CJ likes it**'): part in h or say(False,f'the handoff has {part}')
if took:
    c=g('log','-1','--format=%H','-S'+took[0],'--','mediator/TASKS.md').strip(); cnt=lambda x:len(re.findall(r'^## M\d+: (?!Check M)',x,re.M)); n=cnt(A)-cnt(g('show',c+':mediator/TASKS-archive.md'))   # a build and its check are one review
    print(f'      reviews since this Mediator took over: {n} (about 6 to 8, or a night read, is the time)')
i=T.find('\nOwner: nobody'); read=len(T[:i] if i>0 else T)+len(rd('CLAUDE.md'))+len(rd('docs/DECISIONS.md'))
say(read//4<60000,f'what the next one reads first is about {read//4000},000 tokens (limit 60,000: move old text to mediator/HISTORY.md)')
print('      look yourself: every answer of CJ\'s is in docs/DECISIONS.md; every request is on the asked-for list; the briefing doc\'s New list is empty; nothing runs in this chat')
print('\n'+('READY: put the line up (rule 25)' if not bad else f'NOT YET: {len(bad)} to mend')); sys.exit(bool(bad))
