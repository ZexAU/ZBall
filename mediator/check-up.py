# Puts a blind check of a build in the director's queue (branch lab, Mediator rule 27). Run after the push that sets the task Ready for review: python3 mediator/check-up.py M183
# The brief holds what was asked, the commit and the task's "For the check" lines. Nothing from Results: the checker must judge before it reads them.
import pathlib,re,subprocess as sp,sys,tempfile
if len(sys.argv)<2: sys.exit('Which task? For example: python3 mediator/check-up.py M183')
m='M'+sys.argv[1].upper().lstrip('M');here=pathlib.Path(__file__).resolve().parent
def git(d,*a,ok=True):
    r=sp.run(['git',*a],cwd=d,capture_output=True,text=True)
    if ok and r.returncode: sys.exit('git %s failed:\n%s'%(' '.join(a),r.stderr.strip()))
    return r
def task(c):
    t=git(here,'show',c+':mediator/TASKS.md',ok=False).stdout;x=re.search(r'(?ms)^## '+m+r': .*?(?=^## |\Z)',t);return x[0] if x else ''
ready=lambda c:'\nStatus: Ready for review' in task(c)
git(here,'fetch','-q','origin','main')
if not ready('origin/main'): sys.exit(m+' is not Ready for review on GitHub yet. Push first.')
commit=None                                                     # the commit that set it Ready for review
for c in git(here,'log','-60','--format=%H','origin/main','--',':/mediator/TASKS.md').stdout.split():
    if not ready(c): break
    commit=c
if not commit: sys.exit('Cannot find the commit that set '+m+' Ready for review. Tell the Mediator; nothing was put up.')
t=task('origin/main');title=t.split('\n')[0].split(': ',1)[1]
more=re.search(r'(?ms)^For the check[^\n]*\n(.*?)(?=^Reading rule:|^Expected in|^Results )',t);more=more[1].rstrip() if more else 'a. Whole games with its switch off and on, on seeds of your own, and every size or body it could look different at.'
seeds=', '.join(dict.fromkeys(re.findall(r'(?i)\bseeds? used:?\s*([\d][^\n.(]*)',t))) or 'not named: use seeds over 1000'
lab=pathlib.Path(tempfile.mkdtemp())/'lab';url=git(here,'remote','get-url','origin').stdout.strip()
git(here,'clone','-q','--depth','50','--single-branch','--branch','lab',url,str(lab))
for _ in range(5):
    q=(lab/'QUEUE.md').read_text(encoding='utf-8')
    if re.search(r'^## \d\d: Does '+m+' ',q,re.M): sys.exit(m+' already has its check in the queue.')
    n='%02d'%(max([int(x) for x in re.findall(r'^## (\d\d):',q,re.M)]+[0])+1)
    head=f'{n}: Does {m} do what it promises? {title}'
    (lab/'briefs'/f'{n}-build-{m}.md').write_text(f'''# {head}

A build check (HANDBOOK.md, "A build check"). CJ, 23 Dec 2026, 00:49: "the agent builds, the mediator confirms, the checker does the long crap".

Known: none.
Task: {m}. Commit to test: {commit}
Seeds its builder used (use others): {seeds}

Find out:
1. Is its "Passes if" met? Judge from CJ's quoted words, the Spec and the "Passes if", and from using the game the way a player would, before you read its Results.
2. The long runs this task asks for:
{more}
3. What else changed in play that nobody asked for, with the switch off and on? A count that moves by more than a quarter: the reason, if you can find it.
4. Then read its Results: do they agree with you, and if not, why not?

Read: {m} in `mediator/TASKS.md` on main, and the game's code. Never the rest of that file, `docs/review-lessons.md`, `docs/asked-for.md` or earlier checks.
''',encoding='utf-8')
    (lab/'QUEUE.md').write_text(q.rstrip('\n')+f'\n\n## {head}\n| Job | Status | Needs |\n|---|---|---|\n| {n}-checker | Open | - |\n',encoding='utf-8')
    git(lab,'add','-A');git(lab,'-c','user.name=ZBall check-up','-c','user.email=checkup@zball','commit','-qm',f'{n}-checker: {m} is up')
    if git(lab,'push','-q','origin','HEAD:lab',ok=False).returncode==0: print(f'The check of {m} is up: {n}-checker, on commit {commit[:7]}. CJ sends the director its go.');break
    git(lab,'fetch','-q','origin','lab');git(lab,'reset','-q','--hard','origin/lab');git(lab,'clean','-qfd')
else: sys.exit('Could not push to lab. Tell the Mediator.')
