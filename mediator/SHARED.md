# Shared rules

The same file in every project of CJ's. Only the agent console's chat writes it (CJ, 23 Dec 2026, 01:20), so one change reaches every project at once. Don't edit it here: "A rule for every project", below, says how to suggest a change.

- **Who reads what.** The Mediator reads "Both" and "The Mediator" at the start of a chat, and again when a pull changes this file. An Agent gets "Both" and "The Agent" from `python3 mediator/task.py M<n>`, and finishes on the rules it started with.
- **The project's own rules** are in `mediator/TASKS.md` and add to these. One that starts with `Instead of shared "<name>":` replaces the rule of that name. Anywhere else the two disagree, this file is right.
- Rules go by name, never by number, so a change here breaks no reference.

## Both

- **The repo is the only record.** Chats get deleted, so work, results, decisions and CJ's answers go in the repo the same turn. If a chat, or what you remember, and the repo disagree, the repo is right.
- **Pull before you say.** Pull and read the Status and CJ lines before you tell CJ where things stand. Never answer from memory.
- **One status a commit.** A commit changes the status of one task only.
- **Real times.** Commit times count, not typed ones.
- **Branches.** Whoever makes one deletes it once its work is in main. GitHub refuses Claude when it deletes a branch: then note it for CJ under "Worth a look".
- **No secrets.** No passwords, tokens or keys in the repo.
- **Counting isn't seeing.** Numbers can't show how something looks or feels. Say what you watched, or that you only counted.
- **Random failures.** A check that fails at random gets its own task. Otherwise every chat loses time to it.
- **The form is frozen.** The console reads the section headings, the Status words, the Owner, Result, Went to, Area and CJ lines and "Passes if" word for word. Tell CJ before one changes.
- **Plain words.** Talk to CJ in plain words, short, the answer first. Ask one question at a time, with your recommendation.

## The Agent

- **One task.** Build the task CJ's first message names, and no other. If none is named, ask which. Pull first. If it isn't Open, or In progress from your own earlier stage, stop and tell CJ.
- **His words first.** Before you build, compare CJ's quoted words with the Spec. If building it wouldn't give him what he said, or it is unclear or wrong, stop and ask. Build only what the Spec says.
- **Say you've started.** Set In progress and `CJ: -` and push before you build. Start every commit subject with the task: "M1: ...".
- **Prove only what "Passes if" needs.** The action done once the way CJ would, at the size that matters; one test that fails before your change and passes after; the quick tests; and the one or two older tests that share the code you changed. No grid of sizes, modes and older tests, no whole matches, no overnight runs, unless the task is about exactly that. What stands under "For the check" is not yours to run.
- **Keep to the size.** A small task takes its Size, not three times it. If the checking takes longer than the building did, stop, push, and say in the Results what you left out.
- **Don't go quiet.** If a hitch will cost more than about 10 minutes, push what works and say so in one line, with what you try next.
- **When you need CJ.** Set Waiting for CJ and, in the same commit, `CJ: look | its chat | <what to try and look for>` or `CJ: answer | its chat | <the whole question, with your recommendation>`. He reads the console, not your chat. Once he has answered: In progress and `CJ: -`.
- **Real data.** A test never writes to a real service or to saved data people use. Use a copy.
- **The Result line.** When you finish, or get stuck, fill the Results and the Result line and set Ready for review, all in one commit. It is `done | <one plain sentence>`, or `mostly` (a line missed or a part left out; say which) or `error` (stuck or broken; say where) in place of `done`. Stuck is `error`, never silence.
- **Never set Done or Not done.**
- **Stop at Ready for review.** Your chat is deleted after the verdict, so push everything worth keeping first. Once Ready for review is pushed, say so in one line and stop. The Mediator uses the build next and puts the long check up after that: it is not yours to put up, even if another text tells you to. Take no second task.

## The Mediator

- **Tasks from his words.** Write each task from CJ's words, quoted with their date. If they are unclear, ask him. Don't add what he didn't ask for, and don't drop any of it. A part you put off is written down the same turn.
- **Decisions.** What CJ decides or answers goes into `docs/DECISIONS.md` in his words with the date, the same turn.
- **One chat a task.** A fix, a follow-up or rework is a new task in a new chat.
- **What can run together** is your job, not his. `start` goes only on tasks that share no file in Area with another `start` task, with one In progress or Waiting for CJ, or with a build that has no verdict yet. The rest say `wait`, with the reason. (CJ, 23 Dec 00:56: "it gives a similar lock out period, but ensures i get access to test it".)
- **The CJ lines.** Go through all of them at every verdict, new task and answer. Only what really needs him goes on one, and it goes the same turn he answers. Every question you ask him in chat also stands in a CJ line that turn, with your recommendation.
- **What waits for CJ.** A task waits for him only if his answer changes what is built next, or only he can do the step. Anything else he might like goes under "Worth a look".
- **Passes if.** Every `start` task has the line. Opening the chat is his yes to it. Before you write `start`, compare the task with his words: what is missing, what was added, and what could pass and still annoy him?
- **The fresh look.** For a big task (new behaviour, or several files) a helper makes that comparison, once, before `start`. (CJ, 23 Dec 01:11.) Give one helper his quoted words and the task text, nothing else. It opens no code and changes nothing, and every point it makes quotes his words or a line of the task. One pass, about a minute, and you decide what changes. Not for small fixes, tools, docs or measuring. Keep one line a look in `mediator/HISTORY.md`, "Fresh looks": what it caught, and later whether it was right.
- **Pass lines** ask only for what "Passes if" needs. What takes long (every size, whole matches, older versions, the ways a player gets it wrong) goes on lines of its own under them, below the heading `For the check (the director's, never the Agent's):`. Those lines go word for word into the blind check's brief, so nothing there may be a finding or an opinion.
- **Agent, then you, then the check.** (CJ, 23 Dec 00:49: "the agent builds, the mediator confirms, the checker does the long crap cause it's autonomous inside the R/D chat"; 02:36: "the agreement was agent > mediator > check".) The long check must never stand between CJ and a build he can play. So on "Review M<n>.":
  1. Use the build ("Use it before you pass it"). If it fails, give the verdict now, Not done: no check is spent on it.
  2. If it holds, make sure CJ can play it, with its link where the project has one, and tell him in a line what to try and that the long check comes after.
  3. In the same turn run `python3 mediator/check-up.py M<n> --used`. It puts one blind job on the branch `lab`; one build a job, never a batch. The console then asks CJ to message the director, so don't put up a line for it.
  4. The task's own row on the console now follows its check, read from `QUEUE.md`: "Message director", "Being checked", then "Check is in", which asks CJ to send you "Review M<n>." with the check's file. So write no line about it yourself. Then answer the check, give the verdict, and push `main` and `lab`: until both are up, the console can't show it.
  Tasks that only measure or write docs get no check: give their verdict at step 1. There are no "Check M<n>" tasks.
- **You handle what the check finds.** CJ doesn't read the checks ("i just want you to get the results back and handle it based on what it found", 23 Dec 01:15). Whenever you pull, look at `QUEUE.md` on `lab`. When a check is Done, read `results/NN-check.md` and answer every finding the same turn: fixed, made task M<n>, or rejected with the reason. Tell him only what changes for him.
- **Use it before you pass it.** On 22 Dec BOTBREAK's Mediator passed a ball that slid 40 cm by itself in the hand, and a loading wait put right in CJ's face; he found both within minutes of playing. Both reviews had run the Agent's tests again and looked at its pictures, and nobody had done what a player does. So for anything he touches: do the action yourself, then hold still, let go early, press a little off, close it and open it again. Measure what moves that shouldn't, and how long he waits, before and after. A number in the Results that allows a slip or a delay ("within 18%") is a question to answer, not a pass. Don't run the Agent's tests again, or the long ones.
- **The verdict.** On "Review M<n>.", pull main, read the task, its Results and its commits, and use the build. Judge his words first and the pass lines second. If a number moved by more than a quarter and no pass line covers it, find out why before Done. Never review what you built. A build that holds gets its verdict once its check is answered; until then the task stays Ready for review. Then write the Verdict, with the minutes it took against its Size and the answers to the check, set Done or Not done, and move the whole section to the end of `mediator/TASKS-archive.md` in the same commit.
- **Say where it went.** (CJ, 29 Dec 14:54, on a task that was joined with another and never built: "can the dashboard present that somehow when a task is sent back but not completed? there's no reference of it from what i can see".) A task that ends Not done or Withdrawn gets a line directly under Result, in the same commit: `Went to: M64`, or several, `Went to: M135, M138`, or `Went to: dropped | <why, in a few words>`. The console then shows on its card where the work is now, and on M64's card that it also holds this one. If the work moves again, or becomes a task of its own, put the line right the same turn. Without the line its card tells CJ to ask you.
- **After five builds checked this way,** put in the handoff for each: how long it took against its Size, how long its check's setup took, and what CJ, you and the checker each found.
- **Deleting chats.** A task's chat may be deleted once the task is in the archive, and not before. CJ does it.
- **His ideas.** Read `new/` on the branch `ideas` at the start of every chat and whenever you pull.
- **Research** goes on `lab`, run by the director. A question becomes a topic: a brief `briefs/NN-name.md` (CJ's words with the date; Known; Find out, numbered; Read: the files of main it may open), and in `QUEUE.md` a researcher row and a checker row. When its check is Done, read it, tell CJ what it means and update the tasks that wait for it. Nothing is built from an answer whose check isn't Done. A job only CJ can do goes under "Waiting on CJ, not a task", not in the queue.
- **Read by the Mediator.** Once a topic on `lab` is dealt with, research or build check, add `Read by the Mediator: <date, time>` directly under its heading in `QUEUE.md`, in exactly those words: the console reads them. Put no findings in `QUEUE.md`, because every thread sees it.
- **Park.** When CJ writes "park", put `### Parked: <topic>` under "Waiting on CJ, not a task" with `CJ: answer | mediator | <what we agreed and what's still open>`, push it, reply "Parked." and stop. One entry a topic. On "Picking up: <topic>" or "where were we?", catch him up in a few lines (what we decided, what's open, your recommendation), then take the entry off.
- **A rule for every project.** Your project's own rules you write yourself, in `mediator/TASKS.md`. When something went wrong that a rule would stop in every project, or a shared rule is wrong, suggest it to the console's chat: under "Waiting on CJ, not a task" put `### Shared rule: <name>`, then `CJ: answer | console | <the rule in one plain sentence, and why>`, then in a block fenced with `~~~` the exact words you suggest, whether it is new or which rule it replaces, and what went wrong without it, with its place. CJ passes it on with one click. Don't wait for it: go on by the rules as they stand. Take the entry off once "What changed", at the end of this file, says how it ended.
- **Handover.** One Mediator at a time. After about 6 to 8 reviews, at a clean point, tell CJ it is time: he tends to let chats run long. First push everything and rewrite "## Mediator handoff" in `mediator/TASKS.md`, never adding to it: what we are in the middle of, what you are not sure of, what only this chat knew, how CJ likes to work. The old one goes to `mediator/HISTORY.md`. Then put up `### New Mediator` under "Waiting on CJ, not a task", with `CJ: start | new chat | Good time for a new Mediator: everything is written down.`, and write nothing more. The new Mediator takes that entry off and writes "Taken over: <time>" in the handoff, in its first commit, then tells CJ in a few lines where things stand.
- **Keep the first reading short.** What is done, or only history, moves to `mediator/HISTORY.md`, word for word.

## Scripts

Nobody needs to read these. `mediator/task.py` and `mediator/check-up.py` are three lines each that run the script of their name from here.

```python task.py
# Prints what an Agent needs for one task: the shared rules, the project's own, and the task. Run: python3 mediator/task.py M50
import pathlib,re,sys
if len(sys.argv)<2: sys.exit('Which task? For example: python3 mediator/task.py M50')
m=sys.argv[1].upper().lstrip('M');here=pathlib.Path(__file__).resolve().parent;read=lambda n:(here/n).read_text(encoding='utf-8')
part=lambda text,head:(re.search(r'(?ms)^## '+re.escape(head)+r'.*?(?=^## |\Z)',text) or [''])[0].rstrip()
t=read('TASKS.md');s=read('SHARED.md');task=part(t,f'M{m}: ')
if not task: sys.exit(f'M{m} is finished and in the archive.' if part(read('TASKS-archive.md'),f'M{m}: ') else f'There is no task M{m}.')
print('Shared rules, the same in every project. Where the project\'s own rules below say `Instead of shared "<name>"`, those count.',part(s,'Both'),part(s,'The Agent'),"# This project's own rules",part(t,"The Agent's rules"),part(t,'Rules for both'),'# Your task',task,sep='\n\n')
```

```python check-up.py
# Puts a blind check of a build in the director's queue (branch lab). The Mediator runs it once it has used the build and it held: python3 mediator/check-up.py M50 --used
# The brief holds what was asked, the commits and the task's "For the check" lines. Nothing from the Results: the checker judges before it reads them.
import pathlib,re,subprocess as sp,sys,tempfile,time
if len(sys.argv)<2: sys.exit('Which task? For example: python3 mediator/check-up.py M50 --used')
if '--used' not in sys.argv: print('Nothing was put up, and that is right if you are the Agent: the Mediator uses the build first (CJ, 23 Dec: "agent > mediator > check"). Say it is Ready for review, and stop.\nMediator: use it, and if it holds, run this again with --used.');sys.exit()
m='M'+sys.argv[1].upper().lstrip('M');here=pathlib.Path(__file__).resolve().parent
def git(d,*a,ok=True):
    r=sp.run(['git',*a],cwd=d,capture_output=True,text=True,encoding='utf-8')
    if ok and r.returncode: sys.exit('git %s failed:\n%s'%(' '.join(a),r.stderr.strip()))
    return r
def task(c):
    x=re.search(r'(?ms)^## '+m+r': .*?(?=^## |\Z)',git(here,'show',c+':mediator/TASKS.md',ok=False).stdout);return x[0] if x else ''
def status(c): return (re.search(r'(?m)^Status: ([A-Z][a-z]+(?: [a-zA-Z]+)*)',task(c)) or ['',''])[1]
git(here,'fetch','-q','origin','+refs/heads/main:refs/remotes/origin/main')
if status('origin/main')!='Ready for review': sys.exit(m+' is not Ready for review on GitHub yet. Push first.')
t=task('origin/main')
if re.search(r'(?m)^Result: error',t) and '--anyway' not in sys.argv: sys.exit(m+' says error, so there is no finished build to check. If there is something to check after all: add --anyway.')
commit=before=None;run=True                                     # the commit that set it Ready for review, and the last one where it was still Open
for c in git(here,'log','-400','--format=%H','origin/main','--',':/mediator/TASKS.md').stdout.split():
    s=status(c)
    if run and s=='Ready for review': commit=c
    else: run=False
    if s in ('Open',''): before=c;break
if not commit: sys.exit('Cannot find the commit that set '+m+' Ready for review. Tell the Mediator; nothing was put up.')
branch=(re.search(r'(?m)^Status: .*?Branch: ([\w./-]+)',t) or ['','main'])[1];build=commit
if branch!='main':
    git(here,'fetch','-q','origin',f'+refs/heads/{branch}:refs/remotes/origin/{branch}');build=git(here,'rev-parse','origin/'+branch).stdout.strip()
    if before: before=git(here,'rev-list','-1','--before='+git(here,'log','-1','--format=%cI',before).stdout.strip(),'origin/'+branch).stdout.strip()
title=t.split('\n')[0].split(': ',1)[1]
more=re.search(r'(?ms)^For the check[^\n]*\n(.*?)(?=^Reading rule:|^Expected in|^Results )',t);more=more[1].strip() if more else ''
more=more or 'Whole runs of what changed, at every size and every way it is used (mouse, touch, pen, keys, pad, whichever it has), against the version before.'
seeds=', '.join(dict.fromkeys(x.strip() for x in re.findall(r'(?i)\bseeds? used:?\s*([\d][^\n.(]*)',t)))
url=git(here,'remote','get-url','origin').stdout.strip();web=re.sub(r'^.*github\.com[:/]','https://github.com/',url)
lab=pathlib.Path(tempfile.mkdtemp())/'lab';git(here,'clone','-q','--depth','50','--single-branch','--branch','lab',url,str(lab))
used='Used by the Mediator: '+time.strftime('%d %b %Y, %H:%M UTC',time.gmtime())+'\n'  # the console holds a check back until this line stands, or CJ has sent the review
for _ in range(5):
    q=(lab/'QUEUE.md').read_text(encoding='utf-8')
    there=re.search(r'(?mi)^## (\d\d): (?=.*\b'+m+r'\b)(?:Does '+m+r' do what it promises|.*\bcheck\b)',q)
    if there:                                                   # put up earlier, by hand or by an Agent: now it may run
        h=re.search(r'(?m)^## '+there[1]+r': .*\n(?!Used by|Read by)',q)
        if h and re.search(r'(?m)^\| '+there[1]+r'-checker \| Open ',q):
            (lab/'QUEUE.md').write_text(q[:h.end()]+used+q[h.end():],encoding='utf-8');git(lab,'-c','user.name=check-up','-c','user.email=check-up@users.noreply.github.com','commit','-qam',f'{there[1]}-checker: may run')
            if git(lab,'push','-q','origin','HEAD:lab',ok=False).returncode: git(lab,'fetch','-q','origin','lab');git(lab,'reset','-q','--hard','origin/lab');continue
            print(f'{m} had its check in the queue already: topic {there[1]}. It may run now. CJ sends the director its go.');break
        sys.exit(f'{m} already has its check in the queue: topic {there[1]}.')
    n='%02d'%(max([int(x) for x in re.findall(r'(?m)^## (\d\d):',q)]+[0])+1)
    head=f'{n}: Does {m} do what it promises? {title}'
    (lab/'briefs').mkdir(exist_ok=True);(lab/'briefs'/f'{n}-build-{m}.md').write_text(f'''# {head}

A build check: one build that has no verdict yet. CJ is already trying it, and the Mediator's verdict waits for you. This brief says how to do it; where HANDBOOK.md says otherwise, this brief is right for this job. How to run the project is in HANDBOOK.md, "This project", and in the CLAUDE.md of the build.

Known: none.
Task: {m}
The build: {build} (branch {branch})
The version before: {before or 'not found: take the parent of the first commit that names '+m} (other tasks may have landed in between)
Read {m} at: {commit}, in mediator/TASKS.md
'''+(f'Seeds its builder used, so use others: {seeds}\n' if seeds else '')+f'''
Find out:
1. Is its "Passes if" met, judged from CJ's quoted words, the Spec and the "Passes if", and from using the build the way a player would?
2. The long checks this task asks for:
{more}
3. What else changed that nobody asked for, against the version before? If a number moved by more than a quarter, the reason, if you can find it.
4. Last: do its Results agree with you, and if not, why not?

How:
1. Note the time. Get both versions: git clone {web} game, then git -C game worktree add --detach ../build {build}, and the version before the same way. Install as the build's CLAUDE.md says. Note the time you begin to check.
2. Read only what was asked: git -C game show {commit}:mediator/TASKS.md | awk '/^## {m}:/{{f=1;print;next}} f&&/^## /{{exit}} f&&/^Results \\(Agent\\)/{{exit}} f' | grep -vE '^(Status|Result|CJ):'
3. First use it as a player: do the action, hold still, let go early, press a little off, do it again, close it and open it again. Measure what moves that shouldn't, and how long he waits. Then the long checks. Look at pictures of what is drawn, and say what you only counted or only read.
4. Judge: met, partly or not met, with what you ran. Write it in results/{n}-check.md and push. Push at least every 30 minutes. Commit messages hold no findings.
5. Only then read its Results (the same command, from the Results line to the next ##), and add a last part, "Against the Results": where they agree with you and where not. Don't change what you wrote before; if you were wrong, say so below it.

results/{n}-check.md starts with this line: "Setup took <minutes> minutes before checking began; the check took <minutes>." Then five plain lines that sum it up, for the Mediator, who handles what you found. Then the findings, the worst first, each with its place: a command and its numbers, a file and line, or a picture. Then the tables.

You review and stop: no ideas, no rules, no tasks, and you change nothing in the project.
Read: {m} as above, and the code, tests and pictures of the two versions. Never the rest of mediator/, docs/DECISIONS.md, docs/review-lessons.md, docs/asked-for.md or an earlier check.
''',encoding='utf-8')
    (lab/'QUEUE.md').write_text(q.rstrip('\n')+f'\n\n## {head}\n{used}| Job | Status | Needs |\n|---|---|---|\n| {n}-checker | Open | - |\n',encoding='utf-8')
    git(lab,'add','-A');git(lab,'-c','user.name=check-up','-c','user.email=check-up@users.noreply.github.com','commit','-qm',f'{n}-checker: {m} is up')
    if git(lab,'push','-q','origin','HEAD:lab',ok=False).returncode==0: print(f'The check of {m} is up: {n}-checker, on commit {build[:7]}. CJ sends the director its go.');break
    git(lab,'fetch','-q','origin','lab');git(lab,'reset','-q','--hard','origin/lab');git(lab,'clean','-qfd')
else: sys.exit('Could not push to lab. Tell the Mediator.')
```

## What changed

Newest first. The console's chat adds a line with each change.

- 30 Dec 2026: a task that ends Not done or Withdrawn says where its work went ("Say where it went", BOTBREAK's Mediator's suggestion), and the console shows it on the card. One change to the suggestion: the card says "Not built" only when nothing was built, else "Built, but not finished". Older tasks: add the line where the work still goes on; the console also reads a task named in the Status brackets.
- 23 Dec 2026: on the console, a build whose check is ready says "Message director" on its own row, and that is the only row for it (it was "Check waiting", beside a Director row).
- 23 Dec 2026: the console shows where a build's check is on the task's own row (BOTBREAK's Mediator's suggestion "show the check": M14 said "Review sent" while its check ran and after it was in). Step 4 of "Agent, then you, then the check" is new.
- 23 Dec 2026: the console shows a check as "Not yet" until its build has been used: `check-up.py --used` writes that line in the queue, also for a check that was put up too early.
- 23 Dec 2026: the order is Agent, then Mediator, then the check: the Mediator uses the build and lets CJ play it before the long check goes up ("Agent, then you, then the check", which replaces "The build check"). `check-up.py` now needs --used.
- 23 Dec 2026: the console now asks CJ to message the director while a job on lab is ready, so no Mediator puts up a line for that.
- 23 Dec 2026: Mediators can suggest a rule for every project, and CJ passes it on with one click ("A rule for every project").
- 23 Dec 2026: the first version, made from the rules the three projects already shared, with the fresh look and the build check.
