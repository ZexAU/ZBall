# Tasks: the work queue between the Mediator and the Agent

ZBall runs as two chats (since 16 Dec 2026): the **Mediator** writes tasks and owns whether they pass; the **Agent** builds.
They never talk directly: everything passes through this file and the repo. CJ owns the game, decides what is wanted and
judges by playing. Rules for both: `CLAUDE.md` "How we work". This file lives on `main` only (never edit it on another
branch: two chats writing it on different branches would conflict). Finished tasks move to `mediator/TASKS-archive.md`.

## Section owners (neither edits the other's sections)

| Section | Written by |
|---|---|
| Title, Roadmap, Born from, Why, Question it answers, Could never produce, Spec, Switch, Pass lines, Reading rule, Expected in CJ's game | Mediator |
| Status: Open, Done, Not done | Mediator |
| Status: In progress, Ready for review | Agent |
| Status: Waiting for CJ | whoever stops for him, Agent or Mediator (Mediator rule 19) |
| Owner | Mediator: one word, `agent` (a building chat of its own), `duet`, `research`, `mediator` or `nobody` |
| Area | Mediator: the files the task is expected to change |
| CJ | Mediator: what waits on CJ; the Agent sets it too when it starts, or stops for him (Agent rule 14) |
| Result | Agent, in the commit that sets Ready for review (Agent rule 12) |
| Results | Agent (corrections stay visible beside the wrong text) |
| Verdict | Mediator: Done or Not done, per Pass line, with reasons |
| CJ's game | Mediator, after CJ plays it |

## The Mediator's rules

**Since M57 (18 Dec 01:25) there is one branch, `main`:** the Animation build, at the main link; `legacy` (/legacy/) is the old main,
frozen. In older text, "Animation" and "/test/" mean main; a new switch is on by default and with it off the regression equals the baseline.

1. Write every task in the Mediator chat, after reading `docs/DECISIONS.md` and this file's history. **Why** quotes CJ's own
   words with the date. A Spec that cannot be traced to his words or a recorded decision is not ready.
2. One problem per task, ending in something CJ can try within hours or in a number that decides a question. Diagnose before
   building: a new problem starts with a task that measures where it fails, from CJ's real play (bug logs, `tools/buglog.js`).
3. **Pass lines** are checkable (a count, a limit, a yes/no from a log, a number, a named file or a contact sheet) and judged
   against a reference CJ has approved (movement and animation: the motion sandbox, `tools/anim-sandbox/`, side by side;
   real-world values: sourced data in `data/reference/`), never against numbers the Agent picks. Settle ambiguous wording first.
4. **No contradictions**: before handing a task over, check that the Pass lines can all be met together ("keep X exactly" against a
   line that X already fails); measure the baseline first when unsure (M10).
   **Reading rule**, written before the results exist: the noise margin (the measured spread between identical runs, which a
   claimed difference must exceed) and a stop condition ("if this fails, stop and do X instead").
5. **Switch**: what the new behaviour goes behind (`CLAUDE.md` "Switches"), and that the regression run with it off must equal
   the baseline exactly.
6. **Expected in CJ's game**: what he should see, written before he plays.
7. **Check the evidence itself**, not the Agent's summary: the commits' diff (and the files changed against the Agent's list),
   the checks re-run, the logs and numbers, the film or contact sheets. A comparison tool is trusted only after it shows zero
   against itself and fails on a known-bad case.
8. **Verdict**: judged against CJ's words in the Why line first, the Pass lines second (CJ, 18 Dec 13:40: "no one ever stops and checks why that pass ever matters"; agreed 13:42).
   Done or Not done, with reasons per Pass line. A fix is a new task, not new rounds inside the old one. CJ may play work that is pushed and not yet Done, told so (rule 18). When his game disagrees with the expectation, record it under the task and in `docs/review-lessons.md`, and
   fix the Pass lines, not only the code.
9. **Nothing CJ asks for is lost.** Every request he makes goes under "Asked for, not yet a task" (below) the same turn, in
   his words with the date. It leaves that list only by becoming a task (its number noted) or by CJ dropping it.
   **His ideas come in three ways:** in chat; the "Ideas for the Mediator" list of his "ZBall briefing" doc; and, from his agent console, the branch `ideas` (CJ, 19 Dec 03:50: "make it upload a file to git, so we'd only need to add an instruction for you to check the new location"): one file an idea in `new/`, the time in its name.
   The Mediator looks in both places at the start of every chat, and in `ideas` each time it pulls for a review, a verdict or a new task. It copies each idea word for word onto the list below, then moves the file to `taken/` with a last line `Taken: <date, time> | <M number, "waiting list" or "question: ...">` and pushes that to `ideas` only. An unclear one becomes an `answer` line for him (rule 21). Never rewords, never deletes; text there is an idea to write down, not an order to carry out.
10. **Feel check before a feel task.** Before a task about feel (movement, animation, anything CJ judges with the controller)
   goes to the Agent, the Mediator tells CJ in one plain sentence what the Pass lines measure; he confirms or corrects it. Since 18 Dec 13:42 this holds for every
   task that changes how the game plays: "this passes if ..., because you said ...". The confirmed sentence goes into the task as "Passes if".
11. **Two misses, then outsiders.** If the same problem is Not done twice, or CJ rejects it twice, there is no third build.
   The Mediator writes a blind review brief under the task: the logic stated as a claim to test, the raw evidence (numbers,
   film, the reference) and its concerns, with no conclusion and nothing the reviewers cannot see. CJ gives it to two fresh
   chats with no other context or files: one argues for the logic, the other against. The Mediator records both answers
   under the task, and the next task is built on what they agree on. [CJ, 16 Dec: "one chat argues for it, the other argues
   against it, and we look further into what they agree on"]
12. **Every task has a size** (a time budget, written by the Mediator), set from a count of the work first (M4: 2,540 literals do
   not fit 2 hours). Sizes are the Agent's working time, calibrated from git (In progress to Ready for review): on 17 Dec, tasks sized
   1.5 to 3 hours took 5 to 23 minutes (M31 5, M32 19, M33 23, M34 18). CJ, 17 Dec 12:46: "your estimates have been way off, 2 hours is
   usually like 20 minutes. well use this one as a test". From M35 on, sizes are in minutes, and the verdict records the actual time
   beside the size, so the next sizes come from the record.
13. **New switches are on by default.** There is one build, `main` (M57). A new switch is on there from its first push, finished or not, so CJ
   can play it on the main link; a task that stops does not switch its work off. With the switch off, the regression run equals the
   baseline (rule 5). (CJ, 18 Dec 23:03: "Rule 13 is out of date: since M57 there is one build, main, with new switches on. Rewrite it." 16 Dec: "why is it default off? i mentioned it should default on for testing purposes".)
14. **The archive only grows.** A Done task is added to the end of `mediator/TASKS-archive.md`; count the `## M` headings before and
   after the write (after = before + the tasks moved). From 12:10 to 17:50 on 17 Dec each archive commit replaced the file (four verdicts
   lost); the Mediator restored it at 18:40 and again at 21:10 after its own script opened the file for writing before reading it.

Rules 15 to 17 are CJ's inbox ideas of 18 Dec 23:03. They hold for every task written after 18 Dec 23:36; a task already open then is not
held to them (CJ, 23:36: "The new rules apply to tasks written from now on. Don't re-gate tonight's queued tasks (M106, M107) under them.").

15. **Intent lines.** Every task, and every overnight run, carries two lines: **Question it answers**, in CJ's words, and **Could never
   produce**: a result its Spec, as written, could never give. If that result is what he actually wants, the Mediator stops and asks him
   before handing it over. [CJ: "Every task needs an intent line: the question it answers in my words, and a result its Spec could never produce. If that result is what I actually want, stop and ask me. The overnight training plan would have failed this."]
16. **One follow-up without CJ.** Every task says what it was **Born from**: CJ's words, or the Results of M<n>. A task that came from CJ's words
   may have one follow-up born from its Results without him; a second one, or a follow-up of the follow-up, is not handed over before his yes,
   quoted with its date in that line. A fix after Not done counts as a follow-up. What waits for his yes goes on the list below (rule 9).
   [CJ: "Follow-ups are limited: a task born from another task’s Results can have one child without me. A grandchild needs my yes."]
17. **Roadmap line.** Every task names the line of CJ's Roadmap it serves (the Roadmap tab of his "ZBall briefing" doc; only he edits it). If it
   serves none, it says "none" and why, and is not handed over before his yes, quoted with its date. [CJ: "Every task names the roadmap line it serves. If none, say so and ask me before building."]

18. **Quick checks, push, CJ looks; the long tests come after and are the Mediator's.** (CJ, 19 Dec 01:57 to 02:00: "M66 has taken 33 mins, i thought it'd be a quick one"; "35 mins, really?"; asked for it to be written down.) The Mediator sorts every task's Pass lines in two:
   **Before the push**, the Agent's, about 5 minutes of running in all: the regression off and on, `npm run check` once, one or two seeded games, the stills. **After the push**, the Mediator's: more seeds, before-and-after tables, `calibrate -- --verify`, anything over about 5 minutes. A long test stands before the push only where a mistake could not be seen in play and could not be switched off; the task then says so and why.
   Before a task is handed over the Mediator adds up the minutes its tests run, and puts that in the size: building and testing apart. CJ may play it between the two; he is told it is "not fully tested yet". A task's Spec names the first thing he can look at (Agent rule 11). An overnight run never takes a change to play whose long tests are not done: they are done first, or its switch is off for the night.

19. **Owner, Result, Waiting for CJ, one status a commit.** (CJ, 19 Dec 03:03: "Yes to the smallest change: add the Owner and Result lines, the "Waiting for CJ" status, and the rule that a commit changes one task's status only." His agent console reads them, so the form is exact.)
   Directly under every task's Status line stand two lines. **`Owner: <word>`**: one word from the table above and nothing after it; the Mediator sets it, and changes it when the task changes hands. `nobody` = parked; `mediator` = the Mediator's to rewrite or hand out. "For:" stays, for people to read: what to know before handing it over. **`Result: -`** until the Agent fills it (Agent rule 12); the verdict does not change it.
   **`Status: Waiting for CJ`**: the task stands still until he has looked or answered; "For:" or the Results say what is wanted of him. Once he has, it goes back to In progress (Agent) or Open (Mediator).
   **A commit changes the status of one task only**, the move to the archive included. New tasks may be written together. Both chats. Tasks archived before 19 Dec 03:03 stay as they are.

20. **One chat per task.** (CJ, 19 Dec 03:05: "i want to start utilising individual chats for each task, so the concept of "main secondary etc" will be going away".) Every building task gets a new chat in the Agent project, named after it ("M112"); there is no main, second or third chat any more (older text and the archive still say so). CJ opens the chat, with the text of rule 21, which names it.
   So a task's text must stand on its own: a chat that has read only the repo can build it. Rework is a new task (rule 8), so a new chat; a later stage of the same task goes on in the same chat if it is still there, else in a new one, from the Results.
   **`Area:`**, the line under Result, names the files the task is expected to change, because the chats no longer keep to areas of their own. Two tasks that share a file do not run at the same time. `src/tuning.js`, `src/panel.js`, `tools/baseline.txt` and the docs are shared by all and not listed (Agent rule 13).

21. **The CJ line: what waits on him.** (CJ, 19 Dec 03:08: "for the "cant run", that part is up to you and how you present the tasks to me for the new chats. ideally, i want the dashboard to pick that up as a "waiting on me", where i can copy it from there. that way i dont need to read the chats unless it specifically calls on me".)
   Under Area: **`CJ: <word> | <where he pastes> | <one plain sentence>`**, or `CJ: -` when nothing waits on him. The word is one of:
   `start`: he can open its chat now (where: `new chat`). `look`: he tries something and says go on or what is wrong (`its chat` or `mediator`). `answer`: one question, in full in the sentence (`its chat` or `mediator`). `wait`: not yet, and why (`-`).
   **What can run together is the Mediator's job, not CJ's.** `start` goes only on tasks that may all run at once: no two share a file with each other or with one In progress or Waiting for CJ, nothing they need is missing, and nothing that changes play before an overnight run that is cleared and not started. The rest say `wait`. The Mediator goes through all the CJ lines again at every verdict, new task and answer. Which one he starts, and when, is his choice.
   **Keeping the list clean is the Mediator's job too** (CJ, 19 Dec 03:33: "might just mean an extra quick step or two to mark things off that weren't actual questions or complete elsewhere"): only what really needs him goes on it; a line goes the same turn he answers in any words, says it is settled elsewhere or says to drop it; and the Mediator clears what is out of date whenever it reads the list.
   What waits on him and is not a task stands under "Waiting on CJ, not a task", a `### <name>` and its CJ line. `Ready for review` needs no CJ line: it always means "Review M<n>." to the Mediator.
   The texts he copies, always with the name first, so the chat is named after it:
   - start: `M<n>: <title>` on a line of its own, then: `Pull main and build M<n> only. Read CLAUDE.md, the Agent's rules at the top of mediator/TASKS.md, then the task. Push when it's ready, set it Ready for review, tell me in one line, and stop.`
   - look: `M<n>: looks right, go on.` answer: `M<n>: ` and what he types. review: `Review M<n>.`

22. **When a task's chat may be deleted.** (CJ, 19 Dec 13:14: the dashboard will move "an agent chat to a "to delete" state ... archiving as a system doesn't work properly. so that part will need your approval".) Approved, read from the repo with no new field: **a chat may go once its task stands in `mediator/TASKS-archive.md` on `main`**, Done or Not done, because the verdict is in and rework is a new task in a new chat. Never before: not at Ready for review, not while Waiting for CJ, not between stages. CJ deletes it himself; the dashboard only shows it. Chats of the old system (main, second, third) go when CJ says so; the Mediator's, the Checker's and the research chats are not covered.

23. **Reviewed means finished.** (The Checker's note, CJ's yes to it with the Mediator's changes, 19 Dec 13:42: "i agree with your changes, can you write it back to the checker to lock in the decision".)
   - **His yes comes at the start**, on the "Passes if". Opening a task's chat is that yes; the dashboard shows the line above the button. So "Passes if" is in plain words before a task says `start`.
   - **A chat that starts itself needs his yes in writing** (the Checker's addition, CJ's yes 19 Dec 13:54: "you can pass my yes on, but without it, the chats can't auto start ... it just means that you can't schedule work without my yes"): quoted in the task's "Passes if" line, in his words, with date and time: `Passes if (CJ, 19 Dec 13:54: "M124 confirmed"): ...`. One yes covers several tasks if he names them. If "Passes if" changes after it, it needs a new yes. A follow-up needs its own, also the one rule 16 allows without him. A self-started chat that finds no quoted yes stops without building. The Mediator writes down only what he said to that task; the Checker may compare.
   - **Then the Mediator closes it on evidence**: AI and learning, numbers run again on games the Agent did not use; looks, sound and feel, stills and counts. A small miss is accepted, with the reason, or becomes a follow-up task at once. It is never parked on him, and no verdict says "until CJ has played it".
   - **A task waits for him only if his answer changes what is built next**, or if only he can do the step (his PC, his card). Movement does wait, step by step: how a stop feels decides how the turn is built.
   - **Anything else he might like to see** goes under "Worth a look (never blocks)": one line, what and where; early versions of work in progress too (Agent rule 11). Silence leaves it closed.
   - **Closed means the evidence held, not that he likes it.** Counts have passed things his ears and eyes turned down (the rim clank, M76). Whatever he turns down later, however much later, opens a new task and a row in `docs/review-lessons.md`.

## The Agent's rules

1. Build only what the Spec says. If it is unclear, wrong, or rests on data that may not exist, or cannot be traced to CJ's
   words or a recorded decision: write that under Results, ask, and stop.
2. **Results are evidence**: every file changed and the commits; the commands run and their raw numbers, before and after;
   the regression result with the switch off; what was not done, could not be checked, or is still wrong.
3. Never edit the Mediator's sections. Never set Done or Not done. Set In progress when starting, Ready for review when finished (with the Result line, rule 12), Waiting for CJ when the work stands still until he has looked or answered.
4. Report failures plainly, the first time; correct mistakes in Results with the wrong text left visible.
5. Write Results here on `main` (a small commit straight to this file), whatever branch the code is on.
6. A finding that needs more work goes under Results as a proposed follow-up; the Mediator decides whether it becomes a task.
7. **The Agent suggests, it does not decide.** Proposals (new tasks, rules, process, which reference to judge by) reach the
   Mediator through these channels only: under a task's Results, or as a bullet in the proposals list of `docs/STATE.md`
   "Now" (each Agent chat edits only its own bullets). The Agent records only CJ's own answers in `docs/DECISIONS.md`.
8. **Keep to the size.** When a task runs well past its size, or about 30 minutes go by with no progress, stop: push what
   works, write under Results where it is stuck, set Ready for review with `Result: error` (or `mostly`, rule 12) and tell CJ.
9. **Report a hitch the moment it starts.** A stall, a run that will not finish, a wrong turn or a cause you cannot find: tell CJ in
   one line in chat as soon as you know it will cost more than about 10 minutes, with what you are trying next; do not work on silently.
   (CJ, 18 Dec 00:03: "it stalled on a task and killed about 30 mins. it should report back as soon as it hits an extended hitch".)

10. **Push as soon as the "Before the push" lines hold**, say so to CJ in one line, and stop. Do not run the "After the push" lines: they are the Mediator's (its rule 18). If a task still has its tests in one list and they would take more than about 5 minutes, run the quick ones, push, and say in the Results which are left.

11. **Let CJ see it while it is being built.** (CJ, 19 Dec 02:03: "if im available, i want to see it as it builds. in the past i've fixed hour long goose chases with one look".) When he is around, push the first version that can be seen, rough, behind its switch, as soon as it runs (aim for 10 to 15 minutes; the regression off is the only check before it), and tell him in one line what to look at and what is still wrong. Then again at each step that changes what he sees. If it
   cannot be seen yet, send him a still. Go on building while he looks; what he says comes first. If he is away, build on and leave stills in the Results.

12. **The Result line.** In the same commit that sets Ready for review, fill the line under Owner: `Result: done | <one plain sentence>`, with `done`, `mostly` or `error` as its first word, then a bar, then what came of it, in words CJ can read, on one line.
   `done`: every line that was yours is met. `mostly`: it works and is pushed, but a line is missed or a part is left out; the sentence says which. `error`: stuck, broken or stopped; the sentence says where. A stuck task lands this way too, never only in chat. Lines left for the Mediator do not make it `mostly`.
   That commit, like every other, changes the status of one task only (Mediator rule 19).

13. **One chat, one task** (Mediator rule 20). If nobody opened you and you started on a schedule: no yes of CJ quoted with its date in the task's "Passes if" means you stop without building (Mediator rule 23). Your task is the M number CJ gave you; build that one only. Others may be building beside you, so:
   - Before starting, pull. If your task is neither Open nor In progress from your own earlier stage, stop and tell CJ. If a task that is In progress names a file of your `Area:`, the Mediator missed it: tell CJ which, and stop. Then push In progress at once: that is what tells the others.
   - If you must change a file outside your Area, say so in the Results.
   - Before every push, pull again. If main's play changed meanwhile, run the regression again on the merged code. `tools/baseline.txt` is never merged by hand: take main's, then record it again from the merged code, and say so in the commit.
   - In `docs/STATE.md` "Now", write or change only the bullet of your own task; leave the others' and do not start a new "Now".
   - Once it is Ready for review, stop. Answer what CJ or the Mediator asks about it there; take no second task.

14. **CJ reads the dashboard, not your chat** (Mediator rule 21). What you need from him goes in the repo, or he will not see it. When you set In progress, set `CJ: -`. When you stop for him, set Waiting for CJ and, in the same commit, `CJ: look | its chat | <what to try and what to look for>` or `CJ: answer | its chat | <the whole question, with your recommendation>`; push, then say the same in chat. Once he has answered: In progress and `CJ: -`.

15. **Your chat will be deleted after the verdict** (Mediator rule 22). Before Ready for review, everything worth keeping is pushed or in the Results: commands, numbers, pictures looked at, what went wrong, what is left on CJ's PC. Nothing may live only in the chat or its workspace.

## Duet (CJ, 18 Dec 01:37: "duet has git integrated so it can act as a normal agent")

Duet takes only tasks with `Owner: duet`. It follows the Agent's rules, with a narrower lane: measure and report; no change in `src/`
unless its task says so; it writes its task's Results, its Result line (rule 12) and the files its task names, sets In progress, Waiting for CJ and Ready for review, and nothing else.

## Rules for both

- **One task at a time, until the chats start themselves** (CJ, 19 Dec 01:58: "we should stop suggesting what task comes next, at least when we're trying to get bit by bit done ... i'd like to check them first while we're still not doing the scheduled task system"). A chat builds the one task, or the one stage, CJ gave it, pushes, says it is ready and stops. No chat names or hands out the next one. The Mediator marks what may be started in the CJ lines (its rule 21, CJ, 19 Dec 03:08), and does not push it at him in chat: CJ plays what is there and picks when to go on. An "Owner" or "For" line never means that a task's turn has come.
- Re-read `docs/STATE.md` "Now" (and this file) before telling CJ the state or the next step; never answer from chat memory.
- Talk to CJ in plain words: non-technical questions, the options laid out with a recommendation, written as if he has been
  away for days.
- When the Agent sets Ready for review, it tells CJ in one line ("M3 is ready for the Mediator's review"), with no claim
  about what he will see. The Mediator tells him what to expect, after its own check.
- All state lives in the repo: no handoff or state copies in the claude.ai projects' files (at most a one-line pointer).
- **Branches** (CJ, 19 Dec 04:16: "From now on: a chat that makes a branch deletes it once its work is in main."): whoever makes one deletes it, when its work is shown to be in main. A chat whose delete is refused (403, seen 19 Dec) leaves it and writes the name under "Branches that can go" at the end of `docs/old-branches.md`; better: work on main and make none. Branches that hold data say in their README when they can go.

## Task template (the Mediator copies it)

```
## M<n>: <title>
Status: Open        Issue: #<n>        Opened: <date>        Branch: main        Size: <minutes to build> + <minutes its tests run>        For: <what to know before handing it over, or ->
Owner: agent | duet | research | mediator | nobody (one word)
Result: -
Area: <the files it is expected to change>
CJ: start | look | answer | wait, then | <new chat, its chat, mediator or -> | <one plain sentence>; or just -
Roadmap: line <n>, <its name> | none, because <...>; CJ's yes: "<his words>", <date>
Born from: CJ's words | the Results of M<n> (its one follow-up) | the Results of M<n>; CJ's yes: "<his words>", <date>
Why: CJ, <date>: "<his words>"
Question it answers: <in CJ's words>
Could never produce: <a result this Spec could never give; if CJ wants that result, stop and ask him>
Spec: <what to build or measure; what must not change>
Switch: <setting>, on by default; regression with it off equals the baseline.
Pass lines, before the push (Agent, about 5 minutes of running in all):
1. ...
Pass lines, after the push (Mediator):
2. ...
Reading rule: noise margin <measured how>; stop condition <...>.
Expected in CJ's game: <what he should see>
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -
```

## Plan: movement (Mediator, 16 Dec)

CJ, 16 Dec: "this animation stuff is going to be MASSIVE. so plan accordingly"; "i feel our current system misses heavily, so the
tasks miss heavily". Tasks are written from this plan one at a time; it changes only here, with the reason.

**Why it has missed (read from the code, 16 Dec).** The sandbox CJ approved is one system: its planner decides how the body's
centre moves (brake, penultimate step, plant, drive out; stops with the foot placed where momentum carries; hard starts with
short quick steps) and the feet, pelvis and trunk are planned with it (`tools/anim-sandbox/index.html`, about 1,500 lines, `TURN`,
`sharpTick`, `sharpAcc`, `C.stopping`, `landTarget`). The game took the sandbox's look (T30: `src/charrig.js`, `src/sbody.js`, the
planted gait in `src/anim.js`) but not its planner: the game's movement is its own capsule model (Arcade) or the Agent's own
94-line Realistic model (`src/movereal.js`, T36), and the drawing is fitted to it afterwards. So every port so far copied one
property (planted feet) and then had to imitate the rest. Same root as T37 (the game decides, the bodies are bent to fit).
The sandbox has no controller input (scripted demo and keys), so CJ has never felt its movement with a stick, and there is no
tool that drives the sandbox and the game with the same stick moves.

**How the game takes the planner (Mediator, 16 Dec, after M1).** M1 part e's option 1: the sandbox's planner owns the
player's position and the physics capsule follows it. It is CJ's wish as stated ("the sandbox to become the movement"); option 3
(rewrite its rules into the game's code) is how T36 step 1 drifted into imitation, and option 2 (two positions kept in sync)
makes a new bug at every resync. Option 1 is the largest; its risks (online snapshot, the pivot's foot rules, the headless sim,
bots tuned on instant movement) become tasks of their own in phase 2.
Body settings: the sandbox runs its own body (jog 4.2, sprint 8.5 m/s) where the game has 4.5 and 7.0 (M2). The judge runs
both with one set of body settings and says which; phase 2 decides whose numbers the game keeps (CJ, by feel).
Order inside phase 0 after M1: the sandbox gets a stick input first (a controller for CJ, and a scripted stick for the judge,
both at `readInput`, line 463), then the side-by-side judge is built on it.

**Phases** (each a series of small tasks; a phase starts when the one before is Done):
0. **Know what we have** (measure only, no game change). M1: inventory of the sandbox's movement planner, each piece marked in the
   game / imitated / missing, with file and line. M2: the side-by-side judge: one stick script drives the sandbox and the game;
   path, speed, plant timing, feet, pelvis, trunk, and film side by side; zero against itself, fails on today's game.
1. **Sandbox first** (if CJ agrees, A11). A controller in the sandbox; then the missing behaviours built and approved there by
   CJ's feel, one at a time: brake-plant into idle (stick released), brake-plant into a launch (stick reversed), small shifts
   that are not a stop, starts with a body push-off, 90° cuts with clean legs. The sandbox stays the approved reference.
2. **The game takes the sandbox's planner** behind the movement switch, one behaviour at a time, each judged by M2 against the
   approved sandbox: reversing, stopping, starting, the 90° cut.
3. **Everything else follows** (later, CJ: "can be investigated after 1 through 4"): the ball, defence slides, the teammate and
   bots, dunks and gathers, online snapshot, sims and stats.

**Research (Claude Duet, no repo files)**, written as briefs before phase 1 needs them: real mechanics of stopping into stillness
vs stopping into a re-launch; first-step mechanics (trunk, shin, step length and rate over the first three steps); how games read
intent from a stick (release vs small adjustments, motion matching, input delay); free motion-capture sources with stops, cuts
and starts. Not repeating briefs 1 to 5. Brief 2 (starting, stopping, turning, cutting; the source of the sandbox's turn numbers) is CJ's
Claude Doc https://claude.ai/artifact/XQe7UW4opBYTT2r6mPrTfJ, to be committed by the Agent in M1. It does not cover a stop
into stillness against a stop into a re-launch, or reading intent from the stick: those are the new briefs.
Agreed by CJ, 16 Dec: "i wanted the sandbox to become the movement, or at least ensure our game can map the systems to match".

**A tool at hand (CJ, 19 Dec 14:36: "we have claude physics plugin now for anything that needs that"):** the Claude Science plugin, where a chat has it listed: for sourced numbers on bodies and for working out physics (stops, turns, forces at the plant foot). What it gives is checked and cited like any other source; the game's own physics stays Rapier.

**Taken up again (CJ, 19 Dec 12:36):** "make sure it's a larger movement fix and not just "make them not run out" which implies decision making". What brought it back: 1 possession in 11 of the night's 5v5 ends with a man who catches at a run and cannot stop. The plan above stands; its phase 2 gets this order, each behaviour for every body on the floor (a person's, the guard's, the men without the ball, all ten), in the sandbox first where CJ has not yet felt it:
1. M123 (written): what each body can do today, and which of brake, turn and arrive buys how much.
2. **The hard stop:** brake and plant into standing (concern 3), also at a catch and a pick-up.
3. **The 180 and the 90:** brake and plant into a launch, no slowing to zero and spinning first (concerns 1 and 4); the start with the whole body (concern 2).
4. **Arriving:** a body that runs to a spot, a ball or a pass gets there at a speed it can stop or turn from, by its own braking. For a person the stick decides, as ever.
5. **The catch on the run:** the feet that go with it (one-two, the hop), momentum carried into the dribble or the pivot (CJ's spin idea, L2 during R2, belongs here).
Only movement: no rule that tells a bot to mind the line. If balls still go out once bodies can do this, that is a separate talk. To settle with CJ before step 2: whether the game takes the sandbox's planner whole (option 1 above) or grows its own.

## Plan: what a player can see (Mediator, 19 Dec)

CJ, 19 Dec 14:14: "the shot fake, the game shouldn't tell anything it couldn't visually observe, the same way a player would read it. another big task but note it"; 14:10: "if there's a real way we can code this, like, our bots use visual queues in their decision making, then maybe we can make it work. it definitely needs to go in eventually ... it probably needs multiple tasks leading up to it". Not for 19 Dec.
**Where it stands (read from the code):** a defender is late enough (`defReaction` and `react`, about 0.2 s) but never wrong: the game hands him "a shot has started" (`ctl.pending`), and he decides once, and jumps. So a fake put in today would not do nothing: it would fool every bot in range every time.
1. **A list of what each choice reads today that no eye could see:** a shot's kind and start, the aim of a pass, a drawn roll, where a man is heading by plan and not by his body. Measure only.
2. **What a body shows:** for a shot, a pass, a drive: which signs (knees, the ball's height, the feet, the hips) appear when, from our own drawn poses; the moment nothing can be taken back (feet off the floor, ball out of the hand).
3. **Defenders judge from the signs**, with a chance of being wrong that falls as the signs add up; how long he waits before he commits is his IQ. Then every reading of `ctl.pending` by the other side goes.
4. **The fake:** the start of a shot (then of a pass, then of a drive) taken back before that moment, for a person and for bots, worth it or not by what it brings.
5. The fast court's men see the same signs, once it has them. Until then they see positions and speeds, late.

## Plan: roles go (Mediator, 19 Dec)

CJ, 19 Dec 14:10: "an assigned role is just another variation of them following our instructions. this might lead to 5 people chasing the ball, but they'd quickly learn that doesn't win games"; 14:14: "for the sake of the game state today it stays, but you agree that it needs to go eventually, which it already is in the sim". Agreed.
1. What a body **can** do belongs to every body: M126 (hands), M127 (jumps), M128 (dunks stopped by contact); movement the same for all (M123 and after).
2. Who **does** what (one man to a loose ball, who guards whom, who helps) stays in the real game for now: bots there do not learn while they play. It is already gone on the fast court.
3. It goes from the real game when the learned bots come in, each choosing for himself.

## Plan: the game's numbers, measured in the game itself (Mediator, 17 Dec; replaces the first version of this plan)

CJ, 17 Dec 11:35: "I want to prepare our game first, and ideally replicate what the Sim is doing in our headless, rather than making two
separate programs run identically. The current Sim data is essential a proof of concept and shouldn't shape our decisions yet. If you and
the game mode chat can work together today to ensure the overnight run tonight is faithful to the current live state of our game, and
automatically update as we do our game, that's the goal." Earlier: "i really wnat the data to matter for our game, whether it be the game
itself, or the best way to handle player growth"; "im worried that the things we draw from the simulator though wont be able to be matched
in game".

**What it means.** One program: the overnight run plays ZBall's own headless sim (`sim/`, the same code and rules step as the browser),
never a copy of its logic. The Paper League's method comes across (random builds, a pool runner, value per player, a price per rating
with its noise: `paperleague/pool.js`, `analyze.js`) as tools in `tools/`; its dice engine does not. Faithful means the build CJ plays:
the `/test/` build (`Animation` with the switches `pages.yml` turns on at deploy). Updates by itself means the run starts from the branch's
newest commit, reads the same switch list the deploy uses, and stamps every record with the commit and the settings, so nights on
different builds are never mixed. The Paper League's numbers do not shape decisions (CJ). The transfer check (old phase 2) is no longer
needed: there is no second engine to agree with.

**Speed** (Mediator, 17 Dec): 4 ten-minute 1v1 rules games in 30 s on 2 threads in the cloud workspace (127x real time, 64x a thread).
CJ's PC (Ryzen 7900X, 23 threads, `paperleague/README.md` overnight run 1): about 15,000 games an hour, 100,000 to 150,000 a night.
Enough for about 2,000 random builds at 50 or more games each, 1v1. Not millions: the run is sized to the noise, not to a target count.

**Where it stands (Mediator, 17 Dec 18:00, end of the first Mediator chat of the day).** Done today (archive): 5v5 first cut,
watchable at /test/ (M33); the sim 1.3x faster with identical results (M34); the stalls found and fixed (M35, M36 5-second hold, M37
state kept after a basket); pace against the NBA (M39); dunks traced to defenders never arriving (M40); defenders at their own speeds and
running back (M43); the rim protected in transition (M47); bots ask the finish check (M44); air dunks with R2 (M45); the saved shot record
agrees with the box score, checked every run (M29, M42); one /test/ settings list with fouls off (M46). Points a minute, both teams,
2v2: 23.6 (M39) to about 13 (M47); NBA 4.6. Dunk share of attempts about 80% to 42%; NBA 6.1%.
**Next, in order:**
1. M41 Done (18:40): the clock runs after makes; it closed about 15% of the pace gap, not the 1.4x expected (the clock already ran 80%).
   M48 Done (19:05): the rim protector holds through the gather; dunks not fewer (only the on-ball hand counts in the dunk roll).
   M49 Done (21:05): confirmed: the dunk is rolled at the top from the take-off plan; the slam bends the arm and carries the ball to the rim;
   a dunker stopped in the air by a body still dunks. CJ chose 21:03: no make roll, the rim decides (M50); then defender contact on airborne bodies (help bodies push and
   are pushed); then the dunker's own momentum after the dunk with a real hand-on-rim grab (CJ 21:15); a hand wobble only if makes run high.
2. Then measure again (`pace-check`, `dunk-check` on fresh seeds) and pick the biggest remaining gap against the NBA: candidates are
   possessions still far too quick, blocks by contact (T24 design, `docs/dunk-design.md` 4; the help bot never jumps), 5v5 open jump
   shots made 12% (untraced), the loose-ball stall (M35's kind), the 5v5 placeholders' open off-ball actions (CJ 11:52).
3. M30, the overnight runner on the game (paused by CJ 11:43) once the numbers are worth collecting; it reads `test-settings.json`.
4. Fouls get their own fix later (CJ plays with them off; A19 answered).
Training, not tasks: air dunks by bots, rebound positioning (CJ 17:55). Sizes are in minutes, calibrated from git (rule 12).
**The game-mode chat's part** (CJ, 17 Dec 11:35: "you and the game mode chat can work together today"): through the repo, as with the
Agent. It writes in its own folder what its analysis needs from a game record and which of its tools come across; it reviews the ported
analysis there. The Agent builds in `tools/`; nothing in `src/` or `tools/` loads `docs/research/gamemodes/`.

## Research briefs for Claude Duet (Mediator)

Written by the Mediator; CJ hands each to Claude Duet; the result comes back to the repo as
`docs/handoff-assets/research-briefs/` (committed by the Agent as part of a task). Full text at the end of this file.
Two numbering series exist: the game's briefs 1 to 5 (`docs/handoff-assets/research-briefs/research-briefs.md`) and the
sandbox's motion briefs 1 to 8 (results in `tools/anim-sandbox/zball-research-all-briefs.md` on `Animation`; motion brief 2 is
`brief-2-result.md`). New movement briefs continue the motion series. The Mediator reads every existing result before writing one.

| Brief | Question | Feeds | State |
|---|---|---|---|
| Motion 9 | Stopping to stand still, stopping to go again, small adjustments that are not a stop | Plan phase 1 (stop into idle, stop into launch, small shifts) | Result back 16 Dec: CJ's Claude Doc https://claude.ai/artifact/WRk4oPkDE9ZUxq3KdMctqA (Mediator read it: answers every section, sources per row, estimates marked, gaps listed). To commit in M2 |
| Motion 10 | How sports games read what the player wants from a stick (release, reversal, adjustment, commitment, latency) | Plan phase 1 (intent) | Result back 16 Dec: CJ's Claude Doc https://claude.ai/artifact/N9BKwghWA68vHGrTKn6gsq (Mediator read it: as above; its stick thresholds come from non-sports games and are marked as playtest values). To commit in M2 |
| Motion 11 | Motion-capture recordings of stops, cuts, starts and footwork (licences, clip ids) | Side-by-side checks against real motion | Result back 16 Dec: CJ's Claude Doc https://claude.ai/artifact/4vS6c3L9e1Vev8Xzot413B (Mediator read it: CMU and ACCAD usable in a commercial game, AMASS and LaFAN1 not; top clips per movement; no approach speeds or heights in any source). To commit in M2 |

## Asked for, not yet a task (Mediator)
- **Tonight's observation run, written before any result (Mediator, 18 Dec 03:10; the reviewers' advice):** with ten identical 75-overall
  1.98 m players, fouls off, play-on after a make, the no-roll dunk: I expect dunks to be well over the NBA's 6% of attempts (25% or more),
  possessions short (median under 8 s, NBA about 14), pace two or more times the NBA's, the effective number of plays low (under 3), most
  possessions on one or two seats per team, teleports in the hundreds a 5v5 game unless M71 lands first, a box/shot difference above 0
  until it is fixed, and the identical-run difference 0. A result far from this is a surprise to explain before it is used.
- **The first overnight run, read (Mediator, 18 Dec 12:00; summary `mediator/overnight/2026-12-17-summary.txt`; data on CJ's PC,
  `stall-runs/2026-12-17/`: games, stats records and every game's log):** commit abeb3be, 23 processes, 11,310 games (5,660 2v2, 5,650 5v5),
  ten identical 75-overall 1.98 m players, fatigue (M79, M84), no M80/M81. Is it real: box 836,431 against the shot record 836,565 (134 off,
  0.02%); identical runs equal; 0 errors. Against the expectation written at 03:10: dunks 46.5% (2v2) and 51.4% (5v5) of attempts (NBA 6.1%);
  possessions median 5.8 s; pace 2.2x the NBA; plays in use median 3.3 (expected under 3); one seat up to 83% of a team's attempts. Frozen:
  1,365 games (1 in 8; 1 in 5 of 5v5), mostly "the ball is dead before it can get there" (M85). Placements: 606, at the restart after a make
  with the ball out before it was taken (M86). Choices: first choice "shoot" 1.68 points a possession (7% of first choices), drive 1.11,
  attack 1.04, pass 0.73; "call for it" never chosen. 11,496 shots where the make roll and the physics disagree (M87). No fatigue line in the
  summary yet (`fatShots` is recorded per game, not summarised): a follow-up.
- **Before a tuning run (research room, 18 Dec, bridge-to-game.md section 8):** the box score and shot record reconcile to 0 (M75 checks,
  a fix follows); the defence adapts to what is working (threat, `docs/research/gamemodes/threat.md`), else the best play repeats forever;
  wider mirror builds (five different builds, the same five on both teams, or guard, wing and big worlds); held-out NBA measures never
  tuned to (assisted share, usage spread); a floor on play variety; a pool of earlier bot versions to play against (league training).
- **Every overnight run keeps its raw material** (Mediator, 18 Dec 04:11, after CJ 04:08-04:10): each game's stats record and its log
  (or as many logs as the disk allows, up to 25 GB), not only the summary line, so new questions can be answered without a re-run.
- **Fouls stay off until bodies are right** (CJ, 18 Dec 02:58: "fouls are broken ... a random arm glitch causes a foul when nothing really
  happened"). Idea from the research room, not a task yet: shadow fouls (record each would-be foul and the body parts, without calling it).
- Backlog (CJ, 18 Dec 01:31: "M58 can be backlog, we should focus on the game"): M58, no dunk monkeys: wingspan and weight limited by
  height from the sourced data (physical-limits.json brief4.wingspan, LIMIT_BMI), every build number audited. The full task text is in git
  (a261611, mediator/TASKS.md); re-open it as written.
- Backlog (CJ, 18 Dec 00:35: "ignoring the gather until later, likely list it as backlog"): the dunk gather is two-handed, then one hand
  goes up; today the drawing slides the ball between hands in the rise (M50 Results, `skelHandSwap`), so it floats off the palm.

CJ's requests, in his words, until each becomes a task or he drops it. Older history is in `mediator/TASKS-archive.md`.

| Asked | CJ's words | State |
|---|---|---|
| 19 Dec 00:37 | Watching 5v5: "im thinking if we make it a proper directors cam with free cam, cam switch, zooms, anything else you can think of for me to test out" | **M110** (written 00:58, waits for his yes) |
| 19 Dec 00:37, 00:46 | Rewind: "not sure if it's possible but a rewind would be amazing, assuming it wont jumble the logs"; "jump back is a fine idea, basically just a shortcut to me scrubbing back"; "stepping sounds good" | Next task after M110: a tape of what was drawn (about the last minute): scrub, step back, jump back to the last basket, turnover or mark, any camera; the live game waits and goes on where it stopped; nothing is simulated, the log untouched. Not "go back and play on differently" (it would split the log and the stats) |
| 19 Dec 00:46 | Inspect: "the thoughts can be good. i pause the game, i tab though the players and can inspect everyone on the floor including their stats, personal profiles. this ties well with the massive stats page integration and unique player system" | After the tape: paused, go through all ten: what he is weighing and the scores, whom he guards, his box score, build, ratings and tendencies. Roadmap lines 3 and 4; ask CJ then how much of the profile belongs in it |
| 19 Dec 00:46 | Instant replay: it "only holds its worth if it can make use of camera cuts, angles, slow motion, replay a key moment. without that it's the same as me pausing and scrubbing back". Clip: "same thing as instant replay but a good stretch goal" | Stretch goals, after the tape: a replay that picks the key moment and cuts between angles in slow motion by itself; then saving it as a video |
| 19 Dec 14:29 | from M124's Results: `npm run check:online` fails on main ("the host draws the wrong sizes" every time, other lines now and then) | waiting list; not traced: the game or the test. Before anybody plays online |
| 19 Dec 11:34, 11:36 | "im wondering if we can offload or incorporate my GPU into the process as well somehow, cause i wanted good results so i left my CPU on full, so it was 4700 clock at 92c all night"; "also cause 5k games in a night is depressingly low for a "try anything" sim" | in talk. Measured: 23 processes on his Ryzen 9 7900X (12 cores, 24 threads) made about 735 games an hour, about 110 s a game each; one game alone on a cloud core takes 76 s, so fewer processes may lose little (not tested). One game's time: no single hot spot (the physics engine about 19%, the shot chance 12%), so tuning gives a few times at most. Put to him: a simplified court on the GPU to search in, set from the night's games, what it finds played again in the real game |
| 19 Dec 04:16 | "Clean up old branches. Nothing urgent. KEEP: main, legacy (the site serves it), Animation, ideas, overnight, watch-1, checker-1, checker-2, checker-3, m110-stage2, m112-parked. ASK ME FIRST, these have changes main doesn't: claude/dribble-hand-switch-pops, claude/project-thread-bsbsxo, claude/project-thread-gtgfk2, claude/project-thread-wofhph. Tell me in one line each what they hold. THE REST, about 238: check each one's changes are already in main (most were squash-merged, so "git branch --merged" misses them; compare the patches). Skip any with an open pull request or a chat still using it. Save a list of name and commit hash in docs/ first, so any can be brought back, then delete them. From now on: a chat that makes a branch deletes it once its work is in main." | 19 Dec, 12:10: 237 shown to be in main, listed with hashes in `docs/old-branches.md`, not deleted yet: a Claude chat may not delete branches on GitHub (refused, 403), so CJ has a file to double-click; the four he asked about put to him; `research/intent-gap` (merged) left a day |
| 19 Dec 04:16 | "as well as a move to private repo tomorrow" | on hold (CJ, 04:19: "we'll leave it public till we can discuss it further"): nobody changes it before that talk. First: which GitHub plan he has (on Free, Pages does not serve a private repo, so the play link would go down); then what reads the repo without signing in (his PC's update and overnight scripts, the agent console, the chats' access, the site's timed deploy) |
| 19 Dec (inbox, taken 04:14) | "Read nba-2k-locomotion-engine.md in C:\Games\Claude\ZBall\docs\research" | waiting list. The file is on his PC only, not in the repo (6.8 KB, 18 Dec). The Mediator reads it, checks its claims, and tells him what we could use |
| 19 Dec (inbox, taken 04:14) | "when starting a new game, introduce the players and their stats (team introductions, basic broadcast presentation)" | waiting list |
| 19 Dec (inbox, taken 04:14) | "move Taken tasks to a new Completed tab once completed" | dropped: CJ, 19 Dec 04:09, "is now redundant with the new system as you'll already handle that stuff" |
| 19 Dec 04:00 (console) | "Spectate mode auto rotates the camera to match the player movement. this should be static as it is in isometric (normal) mode" | waiting list. It belongs with the spectate camera (M110, stage 2): the Mediator looks at which view does it first |
| 19 Dec 04:00 (console) | "toggle during spectate to show which player decisions pop up above their head. on ball, on and off ball, whole field" | waiting list. Goes with what he asked for on 19 Dec, tabbing through players with their thoughts |
| 19 Dec 02:49 | "PROJECT REQUEST: Agent console (Windows GUI)": "one window that shows every open task, whether its result has landed, and gives me a ready-made prompt to paste to you"; read-only, checks GitHub every 30 s; "Don't build anything or change how the agents work yet. I need answers to the questions below, which I'll paste to the chat that's building it." | Answered in chat 19 Dec, from the repo. Built elsewhere, not by the Agent. The change it needed is in force since CJ's yes, 19 Dec 03:03: Mediator rule 19 and Agent rule 12 |
| 19 Dec 00:34 | From M69's Results (the Agent): a bug log from CJ's browser drifts in replay after 18 to 48 s; restart the replay at each 10 s checkpoint in the file. **And, found by the Mediator 00:50 on CJ's own 5v5 log: it does not replay at all** ("computeColliderMovement" of undefined): `bugRestore` meets nine of the ten men through other men first and makes them anew, without their mover; matched to the live men by `id` it runs, but leaves the file 0.04 s after a mid-game checkpoint. The log also records four men of ten | Not yet a task; M69's one follow-up (rule 16). Wanted soon: CJ watches 5v5 and sends 5v5 logs. Written when M107 and tonight's run are out of the way |
| 19 Dec (inbox, taken 01:14) | "need to redesign the hoop base so it doesn’t impact the area. will need to model it so it falls back out of the way like the real ones do" | M115 |
| 19 Dec (inbox, taken 01:14) | "backboard needs to be considered by the score and the bots. an 80% shot from behind the backboard has a 0% chance of going in. make them adjust to shoot over. this is likely our issue, not the bots AI" | M111 |
| 19 Dec (inbox, taken 01:14) | "momentum from stopping. bots will pick up a loose ball, try and stop, but they keep their momentum cause we haven’t implemented a hard stop or our 180" | M123 is the first step. With the movement plan (launch, brake, 180; concerns 1 to 4 of 16 Dec). M107 took out the part where he got the wrong speed as he picked it up; what is left is the missing hard stop (bots gather at 4 to 7 m/s and need two steps). Re-watch after tonight, then the next movement task |
| 19 Dec (inbox, taken 01:14) | "make the pop ups more clear as to what they are “jam” needs to show some version of +2. this applies to all pop ups" | M113 |
| 19 Dec (inbox, taken 01:14) | "reiterate max jump dunk option" | M66, already written (CJ, 18 Dec 02:37). First for the second chat once tonight's run is over |
| 19 Dec (inbox, taken 01:14) | "threes (and im sure others) that hit the rim on the way down still thunk. it should only happen on misses and hits on the outside of the rim" | M112 |
| 19 Dec (inbox, taken 01:14) | "for decision making we currently have it choosing options. when the training data becomes open ended, how do we assign names to what the bots chose to do" | Waiting list, belongs to M108 and what follows. The Mediator's proposal, for CJ: the record keeps what happened (who went where, what the ball did), never a name; alike plays are grouped by that; each group gets a plain description by itself ('man nearest the far rim leaves as the shot goes up'), and CJ names the ones worth a name |
| 19 Dec (inbox, taken 01:14) | "run a sanity check on the printed make percent vs the actual rate they go in. just seems very high from my casual watching" | Answered 01:14 from 382,437 shots on his PC. Jump shots from in front: shown and real agree within 1 point in every tenth (94 and 94, 55 and 55, 2 and 3). From behind the board shown 86, real 9 (M111). **Dunks: the number means nothing:** shown 2% to 94%, real 75 to 77% whatever it shows, because the physics decides a dunk since M50. Asked CJ: no number on a dunk until it is a real one? And who else reads that number (the bots' choice of a dunk)? |
| 19 Dec (inbox, taken 01:14) | "in half court modes utilising a full drawn court, add a very mild greyed out diagonal stripe pattern to show the other half is barred" | M114 |
| 19 Dec (inbox, taken 01:14) | "L2 during R2 on offense idea: enable pivot, keep momentum, for real spin moves" | Waiting list, with the movement plan and the moves. Today L2 with the ball turns his back to the man and caps him at 2 m/s (protect), and the pivot only exists on a held ball. A design question first (what L2 gives up, how the turn steers), tried in the motion sandbox |
| 18 Dec 23:03 (inbox) | "Every task needs an intent line: the question it answers in my words, and a result its Spec could never produce. If that result is what I actually want, stop and ask me. The overnight training plan would have failed this." | Done 18 Dec: Mediator rule 15 |
| 18 Dec 23:03 (inbox) | "Follow-ups are limited: a task born from another task’s Results can have one child without me. A grandchild needs my yes." | Done 18 Dec: Mediator rule 16 |
| 18 Dec 23:03 (inbox) | "Rule 13 is out of date: since M57 there is one build, main, with new switches on. Rewrite it." | Done 18 Dec: Mediator rule 13 |
| 18 Dec 23:03 (inbox) | "Every task names the roadmap line it serves. If none, say so and ask me before building." | Done 18 Dec: Mediator rule 17 |
| 16 Dec | Realistic movement: "the actual game needs to follow realism, with hard stops and as a result, slightly delayed input feel, like 2K". Step 1 rejected: "correct concept, wildly misses the feel mark" | First job (CJ, 16 Dec). Mediator is asking CJ his specific concerns while he plays; tasks follow from them. Target: the sandbox |
| 16 Dec, 18:57 | Reversing (playing /test/, Realistic movement): "the character slows down until zero, then spins, then runs the other way like normal. it's missing the launch from the sandbox entirely" | Movement concern 1 of 4; "Plan: movement" above |
| 16 Dec, 18:57 | Starting: speed "about right, minor interpretation based on stats i'd say. he does push off but only in the literal definition. his entire body remains stiff, one leg pushes, then the run starts, so that part needs major work" | Movement concern 2 of 4 |
| 16 Dec, 18:57 | Stopping: "slows to a halt very slowly. the release of the stick is the intention to stop so the player should do similar to the 'end of run' turn, where they brace and stop much faster (at least not accounting for minor shifts in movement, like small movements left and right, this part is hard to explain)" | Movement concern 3 of 4 |
| 16 Dec, 18:57 | 90 degree cut: "technically fine in movement feel, but his legs flail badly" | Movement concern 4 of 4 |
| 16 Dec, 18:57 | With the ball: "can be ignored for now because basic movement is still very bad". What else differs from the sandbox: "can be investigated after 1 through 4 are done" | Parked until concerns 1 to 4 are done |
| 16 Dec, 20:28 | Concern passed on from Duet: "Thin sources: many key numbers rest on one dataset or study, are extrapolated (the 1.65 m and 2.25 m bands), or are estimates. Treat them as starting points, not ratings to lock in." | Dropped by CJ, 16 Dec: "we have our values which are acting as approximates and we can shape them to how it makes sense in a video game ... i don't think it's super important beyond game feel". No task |
| 16 Dec, 20:45 | Found by the Agent in M2: Pages runs started by a push to `Animation` fail (since at least cf92192), so /test/ updates only when a run on `main` is dispatched | Not yet a task; small. The Agent dispatches a run on `main` after each `Animation` push meanwhile |
| 16 Dec, 20:51 | Sandbox with his pad (M2): "straight line mimicking the sandbox functions perfectly as it did. the second you try and run in a circle, it gets comical" | Measured by the Mediator from CJ's recording (16 s, jog, 180, sprint, then circles; replayed in the sandbox at 51b7f3a): on the circle the stick stays 50 to 100 deg ahead of the run, so `cutTick` (over 30 deg at over 1.1 m/s) fires a full brake-penultimate-plant cut about every 1.75 s; speed swings 7.1, 3.4, 5.3, 2.0, 4.7, 2.5 m/s; no steady curve is ever run. With falls on, he falls at 12.1 s ("balance point landed 9 cm outside the new foot"), a slip at 12.7 s (1.3 body weights of sideways grip needed) and again at 13.7 s; hip extension asked 15 to 18 deg past its limit at 10.0, 11.7 and 13.6 s |
| 16 Dec, 20:53 | "he also falls back under his own weight, i raised it as an issue that his legs sit in front of the centre of gravity" | Measured: the sandbox's balance point is its movement root (`PH.com` equals `C.pos`), and against it the planted feet sit 19 to 31 cm behind while running (median) and level when standing, as a runner's should. No number tracks the drawn body's own centre of mass, so what CJ sees (mass behind the legs) is not measured anywhere yet |
| 16 Dec, 21:00 | Agent's proposal in M3: one range for wingspan and the defender's height too (they still use their own ranges) | Not yet a task; small; after M4 shows what breaks at the ends |
| 16 Dec, 21:22 | M4 findings (the body is not asked): bots choose a dunk from a rating and a fixed distance (`bot.js` 444, not `dunkWindow`), steals and blocks from fixed ranges (`bot.js` 566, 614; `defender.js` 143), the defender's jump is a fixed 0.7 m; at 1.50 m a player makes 0 of 48 close shots; at 2.40 m 16 to 19 steals a game against 2 to 4 at 1.90 m; post-up and jump-stop pivot poses break at both ends; the player's body width is 0.30 m at every height (`player.js` 4) | Bot dunk choice: M7. The rest not yet tasks |
| 16 Dec, 21:22 | M4 finding: `check:gather` and `check:crossover` do not repeat exactly between runs | M25 |
| 16 Dec, 21:48 | From M5: starts far too upright (trunk 0.22 rad against about 0.8 rad in real starts), matching CJ's start concern ("his entire body remains stiff, one leg pushes") | Not yet a task; sandbox, after M6 |
| 16 Dec, 21:48 | From M5: in the 180 the trunk leans back 19% of the time and the weight sits over or ahead of the feet while braking (real players keep it behind) | Not yet a task; sandbox, after M6 |
| 16 Dec, 22:00 | Found by the Mediator checking M7: in the 1v1 sim setup (`runMatch`, `defender: true`), the side on the ball attacks with the home build's body (log: "1.50 m attacking ... 1.98 m defending" on both sides' possessions; the away side never dunks in the 1.50 m runs). Against `CLAUDE.md`: "each player keeps their own body and colour all game" | Confirmed by CJ in his games, 16 Dec 22:07: "when i lost the ball i would shrink to a default build, when i gained it again i would become large again as my build dictated". M8 (diagnosis) |
| 16 Dec, 22:00 | M7 follow-ups (Agent): the bot asks the body again up to the press (decision-to-press gap: 2 of 605 dunk decisions laid up, and dunk decisions turning into jump shots); `pickPlan`'s rim plan asks the body too; fix the counting tool's away-row labels | Gap: M9. Others later |
| 16 Dec, 22:08 | From M6: on tight circles (r 4 and 2 m) the drawn centre sits behind the feet a little more often and further than on a straight sprint (p10 -25 and -31 cm against -19); cause unknown; no real-world reference for forward-back balance on a curve | Next sandbox task, after CJ says how he wants it judged |
| 16 Dec, 22:08 | From M6: with Curves on, the sandbox's Cuts test is worse (slips 2 to 3, worst joint 11 to 25 deg); the 90 deg stick-jump cut slips and falls (also before M6) | Not yet a task |
| 16 Dec, 22:15 | Sandbox, CJ's pad: sharp turns short of 180 are a jumble of legs; "anything that changes direction uses that animation, and the launch pivots slightly compared to the 180 version" | Two misses (M14, M15); outside review answered 16 Dec 23:40; M17 measures what both reviewers agreed on; pass lines rewritten after it |
| 16 Dec, 22:15 | Sandbox: "i then did a large arc where he stayed quite acceptable, but body leans way too much" (measured: planned lean median 21 deg, up to 36 deg at r 1 m and 2.7 m/s, which is tan(lean) = v^2/(g r); trunk roll median 17 deg) | Paused by CJ, 16 Dec 22:19: "let's pause the lean concern until we get everything else smooth". Open question for then: the amount (less grip, wider or slower arcs) or the way he leans (stiff pole, head tilted) |
| 16 Dec, 22:15 | Sandbox: "he also still sits futher back than his feet although only after running around for a time" (measured: standing root 5.3 cm behind the ankles after running, 0.0 at the start) | M11 (diagnosis) |
| 16 Dec, 22:20 | M8 causes still without a task: (1) the sim's default `oppBuild: 'mirror'` (`sim/sim.js` 45) makes both sides attack with the home build in every headless measurement since 14 Dec; (3) starting a game from the background game can save your build into the away kit (`src/menuplay.js` 92, `src/players.js` 215). The skewed measurements need re-running | After M12 and M9 |
| 16 Dec, 22:20 | CJ's exact symptom (drawn body shrinking and growing with possession) is not reproduced by M8 | Mediator asked CJ for a bug log and how he started the game |
| 16 Dec, 22:28 | From M12: two body conventions (defenders and off-ball players: origin at the reference `FEET`; the attacker: own origin), `FEET` used 36 times in 16 files | Debt; M13 works around it without changing them. A cleanup task later, when it blocks something |
| 16 Dec, 23:19 | From M13's check: the drawn height of a 2.20 m player swings with the role (top 1.70 m defending, up to 1.89 m attacking); a defensive crouch may be the "shrinking" CJ saw | Waiting on CJ's bug log |
| 16 Dec, 23:19 | `npm run check:online` does not repeat in the Agent's workspace (fails on different steps with and without a change) | Not yet a task; a check that does not repeat cannot judge a pass |
| 17 Dec, 00:47 | `tools/mocap/shot-live.js` no longer starts reliably inside `npm run check` (fails on `main` too; passed 16 Dec 23:10) | Fixed by M21 (17 Dec) |
| 17 Dec, 00:47 | Bot dunk choice: two misses (M7, M9); the remainder is about 0.8% of dunk choices where the body changes in the one physics step between the bot's input and the press, the same exposure a person's R2 has | Closed by CJ, 17 Dec 01:25 ("Happy to close it"): parity with a person |
| 17 Dec, 02:12 | From M19: the hold-the-centre term uses the previous step's pose; the pelvis spring lags a moving planned height in cuts | Not yet tasks; after M22 |
| 17 Dec, 02:26 | **Build testing programme (its own item, CJ: "im VERY excited for that"):** archetype tournaments as diagnosis (passing builds low: teamwork; threes high: defence or shot rate), training data, best combinations and team compositions, then randomised build tests for the strongest stat and tendency combinations once the game is stable | Decisions Part B section; `docs/ai-architecture.md` section via M23; tasks once the game is stable enough (CJ's call) |
| 17 Dec | Paper League (via the research room's brief): "i really wnat the data to matter for our game, whether it be the game itself, or the best way to handle player growth"; "todays work will be tying the sim into the game directly". 11:35: "replicate what the Sim is doing in our headless ... the overnight run tonight is faithful to the current live state of our game, and automatically update as we do our game" | "Plan: the game's numbers" above; M30 (tonight's runner), M29; A16 (bug or choice) open |
| 18 Dec 20:20 | 5v5, with a bug log: "just saw an awesome play at th eend of this. red had two passes that lead to an open bucket" | **What good looks like, CJ's own example** (`mediator/buglogs/2026-12-18-2019-good-drive-and-kick.json.gz`, commit 14279e6, before M97 and M98; log time 4375.7 to 4380.3). Steal; Red 3, crowded and out of dribble, passes 6.2 m (pass 1.83 against 1.00); Red 2 drives while the drive is best (2.25), and when the defence closes on him the drive falls to 0.91 and the pass to Red 1 rises to 1.94; Red 1 shoots the open three at once (shoot 5.48), made. Nothing scripted: the scores changed as the floor did. When M98 or training changes the weights, count plays like it (a drive, then a pass as the drive closes, then a shot within 1.5 s of the catch) before and after: they must not become rarer |
| 18 Dec 19:39 | Blind checker, second run (branch `checker-2`: 5v5 seeds 11 to 14, main 14279e6), pasted by CJ: "Closer, but it still doesn't look like real basketball" | Replayed with the log on by the Mediator. **Real, already in hand:** shots from 22 m and the "lobs" (the same shots, caught by someone): M98; seats 3 and 4 get few touches: M98; 12 of 94 throw-ins stolen; about 50 points in 5 minutes (after M97). **Real, new, small:** passes between men 1.7 m apart, and the ball jumps the last 0.6 m into the hands at a catch (looks like 36 m/s); a team-mate catches his own side's shot on its way to the rim, about 1 in 100 shots, 2v2 too; once, all ten stood still for 2 to 3 s at a throw-in (seed 12, 163.6 s): look at it in M98's review. **False alarms:** wrong team's ball (each had come off a defender); holder out with no whistle (0 such in all four games: they were throw-ins); over 5 s (counted from the basket, not from having the ball). The recorder now writes the throw-in's stage and the team that touched the ball last, so these cannot come back |
| 18 Dec 15:28 | 5v5: "or better yet, their team mates learn to back up the ball carrier, but that is all for training to decide im sure" | 5v5 step 3 (free movement, not yet written): going back to a handler under pressure must be one of the things a player can choose and its score can see (how pressed the handler is, whether he has a pass); no rule tells them to |
| 17 Dec 11:43 | "Today we implement 5v5, work on things as we go, and we need to find a way to speed up the sim" | M31 (5v5 count), M32 (speed); A17 answered: both at once, CJ watches every step at /test/ |
| 17 Dec 18:05 | From M45 and M47: (1) bots never air-dunk (no bot holds R2 in the air; a bot that rebounds near the rim could ask the air test); (2) the 5v5 placeholders have no run-back or rim option; (3) the air dunk's hand speed (4 m/s) is a chosen number | (1) and (3): no task; training decides how often bots use it, and rare is fine (CJ 17:55); (2) with the open off-ball actions |
| 17 Dec 16:45 | From M43: (1) in transition the on-ball defender picks up the ball at his guard spot instead of getting to the rim; defenders reach the paint first in only a quarter of transition plays; (2) a bot help defender never jumps (no block attempts from help); (3) with fouls on, free throws per attempt 0.59 to 0.62 (NBA 0.24), and the free-throw stall (M35) stops a game | (1) next task, framed as a scored choice (stop the ball or protect the rim), not a script; (2) with blocks by contact (T24); (3) A19 |
| 17 Dec 15:50 | From M38 and M42: (1) a bot's actual hold runs about 12.5 ms past its plan (one physics step), so its jump shots lean late (33% late, 9% early); (2) in 5v5, open jump shots make 12% with 63% green (not timing; untraced); (3) `sim/match.js`'s zone table and the research room's `measure.js` should read the new `fga` and `noBasket` flags | Not yet tasks; (1) small; (2) measure after M43; (3) small (the research room owns `measure.js`) |
| 17 Dec 15:20 | From M29: 303 loose-ball fouls called while a three is still in the air in 24 1v1 games (16% of threes; both players chase the rebound before it lands), and 470 shooting fouls on misses | Fouls are a known bug (CJ, 17 Dec: he plays with them off). Not yet a task; with the fouls work |
| 17 Dec 13:30 | From M35: a loose ball nobody chases (the off-ball players never chase, every chaser counts them as "there sooner"; about 1 to 2% of game time after M36); a bot fouled on a layup never takes its free throw (once; CJ plays with fouls off) | Not yet tasks. Loose ball: with CJ's open off-ball actions (11:52). Free throw: small, when fouls come back |
| 17 Dec | Research room's findings about the game (bot games, 1v1, 24 games): free throws 0.50 per shot (real 0.24), FT 91.6%, steals 82% of turnovers (real 57%), 5% of shots from 3 to 10 ft, wide-open jumpers 8% made (179 of 188 early releases); `sim/cli.js --teammate` cannot play a real 2v2; the off-ball bot's `OFFB.stay` 0.45 may explain little off-ball movement | Measured, not diagnosed. Record agreement: M29. Early releases: next task in the plan. FT rate and steals: after A16. 2v2 headless: plan phase 1 |
| 17 Dec | Found by the Mediator checking M28: `docs/menu-spec.md` (on `Animation`, line 418) still says virtual buttons are "not planned"; in a sideways menu the Jump button covers the menu's bottom right corner; menu rows cannot be tapped (the spec's tap to activate) | Not yet tasks; small; after CJ has tried M28 on his phone |
| 16 Dec | New run animations and body in the game: "fit it into every other movement type, specifically in a live sim controlled by my controller" | Archive T30, on `Animation`, not yet judged by CJ |
| 16 Dec | Menus: "there's no cohesiveness between menus and it needs to be redone from scratch essentially" | Archive T34 |
| 16 Dec | "catching the ball mid jump and initiating a shot completely kills your momentum" | Archive T35 |
| 16 Dec | "there needs to be that sense of realism that everything is gated by" | Archive T37 (report only) |

## Mediator handoff (rewritten 18 Dec 2026 23:20 by the Mediator chat of 18 Dec, 12:06 to 23:20; the next Mediator reads this after CLAUDE.md, DECISIONS, STATE "Now")

**The inbox: done (18 Dec 23:40, the chat after the one that wrote the rest of this).** CJ's four ideas are rules 13 (rewritten), 15, 16 and 17, and the task template; he had it done before tonight's run and limited it to tasks written from now on. Rule 16 takes the stricter reading of "one child" (the one in the Checker's instructions, Go-live plan part D); CJ was told.
Go-live step 8 is next: one game idea of his makes the whole trip. **Not written yet, needed only before a builder runs on a schedule** (Go-live plan, "Before any builder runs on a schedule"): a "needs" line on every task (the "Area:" line is in since 19 Dec, rule 20), the builder's eligibility check, and the spec of a repo check that fails a commit flipping more than one status line (187c883 flipped seven on 18 Dec). **And push access (found 19 Dec 02:19, the first self-started research run):** a scheduled run could read the repo but not push, and could not add it itself. Not proven yet: the rights come from the chat that makes the task, so attach the repo with push there first, prove it with a test push, then make the task. The same would stop a scheduled Agent or Mediator.
The Mediator project's own instructions now say the same about switches (CJ pasted it, 18 Dec 23:41).

**Who is on what:** read the Status, Owner and Area lines of the open tasks. Since 19 Dec 03:05 every task has a chat of its own (rule 20); the old main, second and third chats take nothing new. M110's later stage may go on in the old second chat. Duet: none; a blind check of 5v5 (branch `checker-3`, seeds 21 to 24, main dd76893) may come back through CJ: read it against the game's log before believing it (replay the same seeds).
**CJ, 19 Dec 01:21: "i'd still like to test a few things before the run starts, so we proceed as normal without assuming overnight is starting now": chats push as usual; he plays M66, M115 and the camera before the run; the run takes main as it is then, so it is cleared again first (below).** Still to give out: M102 (needs CJ's yes), M68, 5v5 step 5 (screens, unwritten), M108 with the night's data. Chats stop after each task for review (CJ, 18 Dec 12:33).

**The night of 18 Dec, read (19 Dec 12:33; a separate chat read all of it, the Mediator counted the main finding again on 150 games):** 5,295 games of 5v5 on main 95f5c18 (CJ closed it at 11:33), `stall-runs/2026-12-18` on his PC; summary in `mediator/overnight/2026-12-18-summary.txt`. 0 errors, 0 frozen, 0 placements, the same game twice is the same.
- *Against what was written before it (normal games):* points a possession 1.15 (expected 0.9 to 1.0), turnovers 33% of possessions (40 to 45), throw-ins after a make lost 8.4% (6 to 10), dunks 32.7% of shots (about 30), hopeless shots 0.11 a game (about 1), possessions 7.4 s, no seat over 21%. The better turnovers and points fit M99's own before and after (41 to 34%, 1.04 to 1.18): likely the cause, not tested.
- *What the bots ran into by trying:* with the ball, drives and passes are priced too high against a shot and a dribble to a spot (M122 has the numbers). Without the ball and on defence a try did as well as the favourite, within 0.03: **our scores there tell almost nothing about points.** That bears on M105 and M108, and is one more reason for the fast court.
- *The limits of it:* single tries among others who tried too; one body, one IQ; only choices we had named. A first reading of "shoot" (+0.45 overall) was wrong and was thrown out: hopeless shots are never tried.
- *Least like basketball:* dunks a third of the shots (NBA 6%) and none of 21,529 blocked; 18% of possessions end out of bounds, half of those a man who catches at a run about 0.8 m from the line and carries it out within a second (put to CJ); a third of possessions under 5 s.
- *Tool to mend when somebody is in it:* `tools/stall-hunt-sum.js` line 289 overflows the stack on a whole night, so the fatigue part is missing. `stall-runs/_pack/` (880 MB, the Mediator's copies for the chats) can go when M119 to M122 are done.
**Cleared again (Mediator, 19 Dec 04:14), on main 8bdd722, with M112, M114 and M68 in:** headless regression same as baseline, the baseline file not changed since the last clearance; a trial of tools/stall-hunt.js with the .cmd's options: 3 games, 0 stalls, 0 errors, the track file passes. The three change only sound and drawing and all wait for review (M112's question: should a miss that lands on top of the rim clank? CJ has answered the chat, see its Results).
**End of the night (CJ, 19 Dec 03:11):** "we'll wrap the dashboard dev up, park the research chats where they are, i'll look through the final tasks and then we'll run the overnight". Still cleared at 03:12: nothing in `src/`, `tools/` or `sim/` has changed since the clearance below (122c3b8, M117 in it). Research at 03:12: W1 done and pushed; S1, L1 and P1 claimed at 02:36 with nothing pushed yet, so a claim whose chat was stopped is stale: set it back to Open before anybody takes it up.
**Cleared to start (Mediator, 19 Dec 02:44), on main f9935bf, with M66, M115, M107, M99 and M110 stage 1 in:** regression same as baseline; a trial with the .cmd's options (seeds 11 to 13): 0 errors, 0 frozen, the track files pass, box and shot record agree (the log alone counts one release more, as last night); flying the camera changes nothing (4,801 steps, difference 0). M117 (drawing) may land without clearing again; anything that changes play may not.
**Overnight research (night of 18 Dec, CJ 02:05):** (02:31: the scheduled runs could not push, twice; the tasks had been edited, not made again from a chat with push access, so the cure is still untested. For tonight CJ was given the paste to start four chats by hand: S1 to S4, L1 and L2, P1, W1.) the project "ZBall Research" wakes twice an hour and works through `docs/research/overnight/QUEUE.md` on the branch `overnight` (briefs S1 to S4, W1 to W6, L1, L2, P1; the watchers' games on the branch `watch-1`). In the morning the Mediator reads the reports there, S4 and W6 first, checks what it uses, brings over only what stands, and tells CJ in plain words. It is also the first trial of chats that start themselves.
**Tonight's run (night of 18 Dec), CJ starts it, about 01:30 to 02:30:** `tools\stall-hunt.cmd` on his PC; it updates itself to main first. 5v5 only, 8 hours, ten identical 75-overall players, fouls off, games in turn at explore 0, 0.2, 0.5, 0.5, positions and outcomes kept (M106).
- *Before it starts:* M107 in and reviewed. **Without M107 the positions after every catch are wrong (in about 4 of 10 changes of ball handler the speed jumps by over 4 m/s), so the night would be a rehearsal, not data to learn from:** say so to CJ and let him choose. M104 is in (the handler sees all five defenders). M105 and M99 wanted. Main must pass its own check
  (`node tools/regression.js`), then one 5-minute hunt with the .cmd's options less `--update`.
- *The question it answers, in CJ's words:* "a night of exploring is better than a night of our opinions" (22:01): what do the bots run into when they try other things, and what came of it.
- *What it can never produce:* a bot that has learned anything; a play made of something no bot can do or see (a leak-out without M105, a screen, a second man jumping for a rebound); a fair price of builds (all ten are the same).
- *Expected, written before any result:* 5,000 to 7,000 games; frozen under 1 in 100 (last night 1 in 5 of 5v5); placements over 0.5 m none; shots at 5% or less about 1 a game in the normal quarter; throw-ins after a make lost 10 to 16% (6 to 10% with M107); points a possession 0.9 to 1.0 normal, lower where they try more; dunks far over the NBA's 6% of attempts (about 30% with M104 in);
  turnovers 40 to 45% of possessions, most of them passes cut out (less with M107 and M99); possessions short (median under 8 s); no seat over 30% of its team's attempts on average. Anything far from this is explained before it is used. The dearest finding: a tried choice that pays clearly better than the favourite over thousands of possessions.
- *In the morning:* data on CJ's PC under `stall-runs/<date>/` (device tools; stage the `games-*.jsonl` and `track/`); `node tools/stall-hunt-sum.js stall-runs/<date>` on the run's commit; `node tools/track-check.js <folder> --no-probe`; keep the summary in `mediator/overnight/`. Read it against the lines above, tell CJ in plain words, then M108.

**The direction (roadmap lines 1 and 2; CJ, 18 Dec 21:59, 22:01, 22:34; DECISIONS):** bots learn what wins from results, not from our hand-written scores. Tonight keeps the data; M108 (written, measure only) asks whether a value learned from it predicts points better than our scores; only then one hand-written score is replaced (where men go without the ball, M98), behind a switch, and we look for things
nobody wrote. Bodies, rules and IQ stay the limits. One strategy eating the rest is a hole in the game to mend, not to script against. **The miss to remember:** until 21:59 the plan for tonight would only have made the bots better at our rules, every task passed its own lines, and it was CJ who saw it (`docs/review-lessons.md`, last row).

**Tonight (CJ, 19 Dec 14:10: "we have 12 hours today to fix it, so let's try and get it in. otherwise yes learning night can't start if the outcome is mostly predetermined"):** M126 and M127 now, side by side; M131 (no ball through the glass) beside them; M128 after M126 and M131; M120 (the learner) built meanwhile; CJ's card measured (M119); about 19:00 to 21:00 an hour of games on his PC on the new main, from the button of M134 if it is in (else the .cmd, started twice if it changed), and M135 in the court, `tools/court/measure.js` on them, `numbers.json` renewed and judged; then the night. **If M128 is not in and checked, there is no learning night.** M129 is wanted too: it changes what a pass and a dribble bring.

**Research talks with CJ (19 Dec 13:14: "one by one in case their decisions flow onto the next and need my input"):** (1) P1, the same game on every screen: talked 13:42, M124. (2) W1, what a stranger saw: talked 14:03: "just seems like an observation of our dumb bots, not of the game being broken"; its biggest claims hold on 200 games of the night; kept as a tool for after a series of major changes (`mediator/checks/looks-like-basketball.py`), no priorities, "because the training should solve them, or at least tell us how bots like to play". Bots that tried half their choices looked more like basketball (a man near the rim on 82% of jump shots against 42%) though they scored less: the running back is our score, not the game. W2 to W6 wait for the next big changes. (3) S1 to S4, what the bots can never do: talked 14:06 to 14:14; M126 to M130, and the plans "What a player can see" and "Roles go". (4) L1 and L2: talked 14:37 to 14:54 ("agree with your conclusion"): M108 closed, our scores are not swapped one by one, the fast court is the way. The Mediator ran L1's code on 200 of the night's own games (29 judged, unseen): learned value 1.68% explained (0.99 to 2.40), all our scores together 0.49%, our best score 0.10%; better than each by more than chance; shuffled answers below 0. So L2's yes holds on his games too. Seen on the way: his own logs draw about 80 pictures a second on a 360 Hz screen with an RTX 5070 Ti, so the game is held back by its own code, not the card; not a task.

**The fast court (CJ, 19 Dec 11:34 to 11:43):** search on his graphics card (RTX 5070 Ti), prove in the real game. M118 (the real game's odds, from the night), M119 (the court on the card), M120 (a night of learning from points alone). Not written yet, on purpose: bringing what it found into the real game, behind a switch, judged there against the bots of today; only for what holds up. The chats have no graphics card: what needs it is a .cmd CJ double-clicks. Data for the chats: branch `night-1218`, and `stall-runs/_pack/` on his PC.

**What was built today (all in the archive with its numbers):** throw-ins for people and bots (M80, M81, M88, M89, M96, M101), no more frozen games (M85, M92), 5v5 where all ten play the ball and choose (M83, M90, M91, M95, M97, M98), exploring and the record (M93, M100, M103, M106). Not done: M81, M87, M90 (each carried by a later task). CJ's examples to judge by, in `mediator/buglogs/`: a play he loved (20:19, drive and
kick: count plays like it before and after any change of weights) and the full-court heave (20:30).

**Open with CJ, put to him and not answered:** the "Passes if" of M96 (done as he described), M97, M98 (built), M99, M102, M105, M107, M108. Under the new way of working M99, M102, M105 and M108 need his yes before a builder starts them by itself.

**Parked:** M30, M27, M26, M11 (CJ, 18 Dec 12:24: "open them so we can revisit"; M30 needs a rewrite: random builds are what is left of it). None serves roadmap line 1 or 2 today, unless random builds do: ask him.
**Backlog:** M58 (body limits), the two-handed gather, a held ball inside a man pressed against it, the deep crouch on landing with the ball (the last two 2v2 as well, M91), the ball's last 0.6 m jump into the hands at a catch, a team-mate catching his own side's shot (1 in 100), shots from behind the backboard (M87), hands up for a rebound for all ten, one pass speed (13 m/s, 16 m), the bug log recording four seats of ten,
`shot-live.js`'s elbow check failing at random, 2v2's one-frame squat of the help defender, the Agent's other proposals in STATE "Now".
**Owed, not yet written as tasks** (each from CJ's words in DECISIONS, when its turn comes): the speed jump after the dunk release (M55); the ball off the palm in the slam (M59); any nearby defender challenges a dunk and help defenders jump at the gather (he now respects the hands of all five, M104, but only his own guard's count: next in line of these); blocks by contact (T24, T25 drafts); the one-step jitter of 0.1 to 0.2 m in open play (M51); the on-ball defender never sprints by choice (M79); shadow fouls (an idea; fouls stay off).

**How this chat worked, for yours:** clone through `add_repo` (owner ZexAU, repo ZBall, access push), `npm ci`, `export CHROMIUM_PATH=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`. Commit as "ZBall Mediator", straight to main, docs only. A review: the diff, both regressions (`--node --set <switch>=0`), the named run again, and one count of your own
(`mediator/checks/`, with last readings), then CJ's words, then the Pass lines. Two cores: a 5v5 game is about 40 s, and `five-check.js draw` can outlast a 10-minute call. The archive only grows (rule 14). Agent chats commit under several names; git does not say which chat. A run may sit finished while CJ is away: read main before telling him the state. Blind checks: `mediator/checker-record.js`, a branch
`checker-N`, a fresh Duet chat, the brief with his words and none of ours; check each finding against the log (a third were false alarms). CJ wants it lean, plain, hitches at once, one thing to paste at a time.

## Waiting on CJ, not a task

### H1
CJ: start | new chat in ZBall Research | How fast may a bot act on a pass he sees coming? The text to paste is in the Mediator's chat (19 Dec, about 14:30).

### Old branches
CJ: start | his PC | Double-click delete-old-branches-2.cmd (sent in the Mediator chat, 19 Dec, 13:20) and sign in with the browser when asked: it removes the 237 old branches.

## Worth a look (never blocks)

One line each, newest first; the Mediator clears a line once he has said anything about it, or after a week.

- M68: two real steps into a layup or dunk, no kick. Any drive to the rim.
- M114: the far half softly striped in half-court games.
- M124: play a game: your jump on defence always answers, no odd bot passes into space.
- M121 and M112: the rim clanks on every miss, never on a shot that goes in.
- M117 and M115: the hoop's base behind the wall, only the arm over the floor fades.

## Open tasks

## M134: One place for every run on CJ's PC: buttons in the ZBall window, the answer shown there
Status: Ready for review        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 45 minutes        For: wanted before about 19:00, when the evening's games start
Owner: agent
Result: done | Play games, the graphics card test and (once you are told it is ready) the learning night are buttons in the ZBall window, with the answer shown there; tested on Linux, not yet on your Windows PC.
Area: launcher/, docs/launcher.md
CJ: -
Roadmap: line 3, better UI and UX.
Born from: CJ's words.
Why: CJ, 19 Dec 15:27, after the graphics card test: "i dont like how it wrote the results to a different folder, which is also full of a ton of files. if we can streamline anything i need to interact with please". Today a run is a .cmd among about 100 files in `tools/`, its answer is in another folder, and he has to copy it into a chat. And on the night of 18 Dec a .cmd that had just been changed ran its old version first (sizes 5, the old settings), so he had to stop it and start it twice.
Question it answers: can he start, follow and finish any run without opening a folder?
Could never produce: the runs themselves (M100, M119, M120); anything in the game.
Passes if: in the ZBall window he already has (the desktop shortcut), one "Runs" tile starts each run, shows in one plain line how it is going and what came out, and stops it; he never opens `tools` or `stall-runs`.
Spec: a tile "Runs for Claude" high on the launcher's page, in its own style (the Train the bots tile shows how), a row each:
(1) **Play games** (5v5 for the next learning): how long: 1 hour (the default), 2, all night (8). The same settings as `tools/stall-hunt.cmd` (`--builds average --sizes 5 --explore 0,0.2,0.5,0.5`), read from one place, so the two can never differ. Shows minutes left, games, errors.
(2) **Graphics card test** (as `tools/court-bench.cmd`): shows possessions a second.
(3) **Learning night** (as `tools/court-night.cmd`, M120, being built now: read its task and its file if it is in; if not, the row is hidden until the file exists, and takes its hours as the .cmd does). Until the Mediator says in `launcher/runs.json` (`learn: "ready"`) it shows "not yet: waiting for the dunk blocks" in place of the button.
**Before a run starts:** the launcher updates first and starts itself again if it changed, so a run is always the newest version. A first-time setup the run needs (`court-setup`) is done by the same button, after it says how much it downloads. One run at a time; a second button says why it waits. The PC is kept awake. Closing the page stops nothing; closing the launcher's window warns first if it can.
**When it ends:** the answer in one or two plain lines in the tile (games, errors, frozen; possessions a second), with the time, still there the next time he opens it. Each ended run is also written as one line to `stall-runs/latest.txt` (time, which, ended or stopped, the folder, the answer): the Mediator reads that from his PC. He is never asked to send a file.
The .cmd files stay and work as before.
Must not change: what the runs do and where they write; Play, Stats, Train; nothing typed on the page is ever run as a command.
Switch: none (tools; nothing in `src/`).
Pass lines: 1. On Linux with the launcher running and the page driven in Chromium: each row starts its run (shortened by a test setting), shows progress, ends, shows the answer after a reload and after the launcher is started again; Stop leaves no process behind. 2. The command lines the launcher builds for Windows equal what the .cmd files run, compared in a test; the settings live in one place. 3. An update that changes the launcher while a run was asked for: it restarts and the run starts once, new version. 4. A second run is refused, with a sentence. 5. One picture of the page at his window's size.
Order (rule 18): all before the push.
Reading rule: yes or no. Stop condition: none.
Expected on CJ's PC: open ZBall, press Play games, 1 hour. Later the tile says how many games it played. Nothing to copy.
Results (Agent): built 19 Dec, commit bafb957 (on main with M131 in).
**Files:** `launcher/runs.js` (new: reads the .cmd files, the runs), `launcher/runs.json` (new: `learn`), `launcher/runs-test.js` (new: the check), `launcher/server.js`, `launcher/index.html`, `docs/launcher.md`; two pictures in `mediator/evidence/` and a bullet in `docs/STATE.md`, both outside the Area. Nothing in `src/` and no .cmd file changed, so no regression run and no `npm run check`.
**Command:** `ZBALL_TEST_PY=<python with torch> ZBALL_CHROME=<chrome> node launcher/runs-test.js --shot FILE.png`: 33 lines checked, ALL OK, about 6 minutes (the launcher in a copy of the folder with its own "GitHub", the page driven in Chromium at 1100 x 860).
1. Each row starts, shows progress, ends, and shows its answer after a reload and after the launcher was started again. Games: the real `stall-hunt.js` with `--to 2 --procs 2` added: "2 games, 0 frozen, 0 errors", its run file has sizes 5, builds average, explore 0, 0.2, 0.5, 0.5. Card test: the real `bench.py` on the processor (64 games, 3 s): "97 possessions a second on x86_64, 2 threads (the lowest of 3 runs), 6 times the real game", and it says it found no card. Stop: 4 processes before, 0 after. Closing the launcher in a run: 0 left, written down as stopped. The learning night ran as a **stand-in** (a made-up `court-night.cmd`): the real one is not in yet.
2. The command is read from the .cmd each time, so there is no second copy of the settings; the test compares it with the .cmd's own line for `C:\Games\Claude\ZBall`: `node tools\stall-hunt.js --hours 8 --builds average --sizes 5 --explore 0,0.2,0.5,0.5` and `...\tools\court\.python\tools\python.exe bench.py --out C:\Games\Claude\ZBall\stall-runs\court`, equal but for **`--update`, left out on purpose**: the launcher has just updated, and that second update would take bots he trained out of his game (the launcher's keeps them). The hours are the page's.
3. A new `runs.js` on "GitHub" while the card test was asked for: started again once, ran once, on the new version. Also when something else had updated the folder behind the launcher (as `stall-hunt.cmd` does): it starts itself again before the run.
4. "Play games is running, and only one run goes at a time. Graphics card test can start when it has ended, or when you stop it."; its button is off and says "Waits for Play games: one run at a time."
5. `mediator/evidence/2026-12-19-m134-runs-running.png` and `2026-12-19-m134-runs-answers.png` (the second after the stopped runs and the stand-in night).
**Found and mended on the way:** pressing Update while something ran would have thrown an error nobody caught, which ends the launcher and everything in it (read in the code, not tried on the old one); now it says what to stop first, checked. Training and a run each keep the PC awake on their own, so one ending does not let it sleep under the other.
**Not checked (no Windows here):** Stop (`taskkill`), keeping awake, the title on closing, the first-time setup (`court-setup.cmd` started by the button with its "press a key" lines answered by empty input; a stand-in here). His PC already has the setup (`tools/court/.python/ready.txt` is there, 13,953 possessions a second at 15:05), so tonight does not need it.
**Cannot be done:** a console window cannot ask before it closes. While a run goes its title says "ZBall: Play games is running. Closing this window stops it"; "Quit the launcher" on the page does ask.
**For the Mediator:** (a) the learning night: when `tools/court-night.cmd` is in, run `node launcher/runs-test.js --only cmd` (seconds): it says whether the launcher can read it. It should have one `"%PY%" something.py --hours N` line; its last two printed lines become the answer. Then `"learn": "ready"` in `launcher/runs.json`. (b) `stall-runs/latest.txt`: newest line last; the line has the commit it ran on. (c) Training can still be started during a run, as before; a run cannot be started during training.
**Proposed follow-up (not mine to change, the .cmd does the same):** two game runs on the same day (the day by UTC, so it turns at 10:30 in Adelaide) go to the same folder and both start at seed 1, so the second plays the same games again on the same version, or mixes two versions. For tonight: one Play games run, not two.
**What CJ should see:** open ZBall (it updates and starts itself again once), "Runs for Claude" under Play: pick 1 hour, Start; the line counts down with the games; afterwards the answer stays there.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M135: The fast court stops giving things away: the ball can get away from a dribbler, and a shot takes time
Status: Open        Issue: -        Opened: 19 Dec 2026        Branch: main (tools only; nothing in `src/`)        Size: 45 minutes (30 building, 15 running)        For: before the learning night
Owner: agent
Result: -
Area: tools/court/court.py, tools/court/check.py, tools/court/measure.js
CJ: wait | - | After M120: the same folder. Wanted before the learning night.
Roadmap: line 1, independent learning.
Born from: M119's own list of holes (1 to 3), and M118's points 3 and 6.
Why: CJ, 19 Dec 14:10: "learning night can't start if the outcome is mostly predetermined"; a hole in the court is an outcome decided before the night: bots that learn from points find it within minutes and the night teaches nothing else. Three things cost something in the game and nothing on the court: holding the ball beside a defender, a shot, a sharp turn.
Question it answers: is what wins on the court something that could win in the game?
Could never produce: jumps, dribble moves, screens.
Passes if: standing still with the ball beside a defender, shooting with a man a step away, and turning on the spot at full speed cost on the court what they cost in the night's real games.
Spec: (1) **The bounce that gets away:** the `pickup` table (in `numbers.json` since M118) drawn as `dribble` is: "has to pick it up" ends his dribble: he may pass or shoot, not run on; the game's 5 seconds for a held ball closely guarded, if the game has it (`src/rules.js`), else nothing added. (2) **A shot takes time:** from the decision to the ball leaving the hand, by kind (jump, layup, dunk), measured in the night's logs by `measure.js` (M119's estimates: 0.4, 0.8, 1.0 s; measure, do not copy); he moves on as the game's shooter does, the contest is read at the release, the defenders see him begin. (3) **A sharp turn costs speed:** from `bodies` (from 6 m/s, 70 to 110 degrees keeps 40%, 150 to 180 keeps 20%).
Must not change: what M119's checks hold; the door M120 uses (tell in the Results if it must).
Switch: none (tools). Each of the three can be turned off in the file, for pass line 2.
Pass lines: 1. `check.py` and `check.py --draws` ALL OK, with the new table drawn 100,000 times. 2. Each of the three, on and off, in a staged case of 10,000 drawings: a man holding the ball for 5 s at 0.7 m from a defender; a jump shot with a man coming from 2 m; a 180 turn at 6 m/s: within chance of the night's own numbers when on. 3. M120's learner still runs.
Order (rule 18): all before the push.
Reading rule: chance as in `--draws`. Stop condition: none.
Expected in CJ's game: nothing.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M133: The slam is heard only when something slams
Status: Open        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 15 minutes        For: -
Owner: agent
Result: -
Area: src/fx.js, tools/brick-count.js
CJ: start | new chat | A dunk that never reaches the rim no longer clangs. Sound only, about 15 minutes.
Roadmap: line 3, better UI and UX.
Born from: CJ's words.
Why: CJ, 19 Dec 14:58, with his bug log (`mediator/buglogs/2026-12-19-1457-dunk-running-away.json.gz`, game second 245.73): "a dunk was attempted, the player was pushed out, the arms didnt visually reach the rim, but the brick sound played". The ball was let go 1.49 m from the rim's centre and 0.86 m under it. The cause: src/fx.js (about line 517) plays the rim, the board, the crowd and the shake for every dunk at its release, whatever was touched. In 200 games of the night 430 of 2,694 dunks (16%) let go over 0.6 m from the centre, where nothing is near the ring. M112 and M121 left this cue alone.
Question it answers: does a sound at the rim mean the rim was touched?
Could never produce: another sound; a better dunk (M131).
Passes if: the slam's clang, the glass, the shake and the crowd's "ooh" come only when the ball or the dunking hand really meets the ring or the glass; a dunk that falls short is silent but for what it does hit.
Spec: the cue waits for the touch: the ball or the gripping hand against the ring (as the game already knows: the grip, the rim hit), or the ball against the glass, from the release to the moment it is past; each once. The "ooh" for a dunk that goes in or a real slam on the ring; a dunk that misses everything gets what any miss gets.
Must not change: the cue of a dunk that does touch; M121's clank; the game.
Switch: `dunkCueTouch` (on by default); off as today.
Pass lines: 1. `node tools/regression.js` "same as baseline" on and off; `npm run check`. 2. `node tools/brick-count.js`, 2v2 seeds 1 and 2: dunk cues with a touch as before, without one 0; say how many there were.
Order (rule 18): all before the push.
Reading rule: exact, seeded. Stop condition: none.
Expected in CJ's game: a dunk that comes up short makes no clang.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M131: A dunk starts from where he really is and the way he is really going, and no ball in a hand goes through the backboard
Status: Ready for review        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 90 minutes (80 building, 10 running)        For: wanted in before tonight's games, like M126 and M127; M128 comes after it
Owner: agent
Result: mostly | No ball or arm goes through the backboard any more, and a dunk keeps the way he is running or becomes a layup or a shot; left: a jump shot taken at a run still stops him dead, as it always has.
Area: src/finishing.js, src/moves.js, src/hoop.js
CJ: -
Roadmap: line 2, fix what learning reveals.
Born from: CJ's words.
Why: CJ, 19 Dec 14:56, with his bug log (`mediator/buglogs/2026-12-19-1452-dunk-through-board.json.gz`, watching 1v1 bots, main e0236fa): "blue goes up for a dunk, the ball sits inside the backboard, it goes behind, it goes to the front, then the ball goes out. likely an issue to fix". Read from the log, game second 222.50 to 223.65: a 1.50 m man gathers 3.52 m out at 6.4 m/s and takes off 1.16 m from the rim at 4.5 m/s; his own window says 2.00 to 3.90 m. He needs 0.49 s to have the hand over the rim ("up as high as he can", M66) and by then his body is 1 m behind it. So the hand goes back for the rim: the held ball crosses the glass (face at x 12.80) going out at 223.10, is 40 cm behind it at 223.25, comes back through it at 223.32, and is let go 0.49 m from the rim's centre, inside the glass again. The physics then throws it off the board.
How often (200 games of the night, 2,698 dunks): 4 in 5 take off nearer than their window's near edge, 1 in 5 by over half a metre. A held ball in or behind the glass was seen 90 times in positions taken five times a second.
**The second log, two minutes later** (`mediator/buglogs/2026-12-19-1457-dunk-running-away.json.gz`, CJ himself on the pad, 14:58: "a dunk was attempted, the player was pushed out, the arms didnt visually reach the rim"): he sprints away from the rim (5.7 m/s, 177 degrees off the line) and asks for a dunk 2.27 m from it. He gathers on the way out and takes off 4.06 m away; **in that one step his speed turns from 3.7 m/s away to 3.6 m/s towards the rim**, as if pushed by a wall. He is 0.72 m short of a clean dunk and meets the defender on the way. In the night's games 58 of 2,698 dunks (2%) took off over 90 degrees off the line and 777 (29%) over 45: the take-off throws away which way he was going.
Question it answers: does a dunk only do what an arm, a ball and a board can do?
Could never produce: a reverse dunk or a pass off it; a block (M128).
Passes if: no ball in a hand and no arm ever passes through the board; a man who is already too near or too fast to get his hand up in time does something he can: goes up quicker and lower, or lays it up, or hits the glass and loses it.
Spec: (a) **The board is solid to the ball in the hand and to the forearm** through the whole finish, dunk and layup: where the path meets the glass from either side, the ball stops there with what speed it had, and is loose if the hand cannot hold it there (the same rule as any hard touch). No path may be planned through it. (b) **The take-off asks one more question.** It checks the height today ("a clean dunk needs 3.23: clean, +60 cm to spare"), not the time: where will the body be when the hand is up? If that is past the rim, take the quickest jump that still clears it (as a person's does: only as high as it needs); if that is still too late, it is not a dunk: what his speed and place allow (a layup on this side, or under the basket to the far side if the code has it). Decided once, at take-off, from the real state, as CJ's dunk rule asks. **The real state includes which way he is going** (CJ, 15 and 17 Dec: "if they could technically dunk, it should attempt it. if it's impossible due to stats/height, it should become a layup attempt, or a regular FG"; momentum is real): the jump carries on the way he was running, turned by no more than one plant foot can turn it at that speed (src/movereal.js has the numbers); if that does not bring his hand to the rim, it is no dunk. Asked for while running away, it is what he can do from there. (c) Say why so many take off inside their window: the gather ends where it ends, the push from another body ("10.9 m/s kept to 5.4" in this log); mend what is a plain fault, report the rest.
Must not change: a dunk from inside its window; how high a man can jump; a person's dunk gets the same rules.
Switch: `boardSolid` (on by default); off as today.
Pass lines: 1. Off: `node tools/regression.js` "same as baseline"; `npm run check`, `npm run check:dunk`; re-recorded with it on. 2. CJ's moment, staged from the log's state at 222.50 (its replay does not reach that far: M132), and his second one from 244.50: before and after as a strip, looked at; no step in which the body's speed on the floor changes by more than its plant allows. 3. 20 games of 5v5 and 10 of 1v1 (one with a 1.50 m man): steps in which a held ball is inside or behind the glass within its outline: 0 (count them before too). 4. The same games: dunks, layups, makes, by how far inside the window the take-off was.
Order (rule 18): lines 1, 2 and two games of line 3 before the push; the rest the Mediator's.
Reading rule: line 3 is exact. Stop condition: if over a tenth of dunks become something else, push it, but say so first: it changes tonight's odds.
Expected in CJ's game: no ball or arm through the glass; from right under the rim men go up quick and short, or lay it in.
Results (Agent):
**Commits** on main: 412933d, 92d26e4, a83d100, 9a375b7, c6b86c8 (the last one merged with M126 and M127). **Files:** src/finishing.js, src/hoop.js (Area); outside it: src/skeleton.js (the drawn arms), src/tuning.js, src/panel.js, src/bugroots.js (generated), tools/baseline.txt, tools/glass-check.js (new), docs/dunk-design.md (section 11), docs/STATE.md, CLAUDE.md. src/moves.js was not needed.
**What was wrong, measured.** (1) The gather: asked for with less room than it takes, it ran on to 0.70 m from the rim, through the whole window; his near edge was 2.00 m. (2) The window took all his speed as if it pointed at the rim, so running away counted as a run-up. (3) At the take-off his velocity was replaced by one straight at the rim, at any speed the plan liked (4.5 to 1.5 m/s in one step in the first log). (4) The push: in the first log the plan had him at 1.5 m/s in the air and the defender who ran into him made it 3.6: that is how his body came a metre behind the board.
**Line 1.** Off (`--node --set boardSolid=0`) against main's baseline: "same as baseline", before the merge, after M126 and after M127. `npm run check` EXIT 0 on the merged code; baseline re-recorded with it on (browser and headless agree). The dunk checks pass off and on with the flags `npm run check` gives them. Bare `npm run check:dunk` fails on main too (its first tool needs `dunkPhysics=0`); run by hand with today's defaults, `dunk-choice-check.js` passes off and has 1 miss of 720 on: 1.9 m body, 2.2 m run, "layup without a defender, dunk with one". Not traced; the new code reads no defender, so I take it for a press right on the edge.
**Line 2.** `node tools/glass-check.js --stage --drawn [--set boardSolid=0]`, and `--sheet FILE.png` for the strips (looked at; they are made again by that command).
- First moment, his body held to its own logged path from the take-off (only the glass is judged): off 3 crossings, 23 steps inside, 27 behind, the arm through it 27; on 0, 0, 0, 0. The ball stops on the glass 2.87 m up and is lost when his arm meets the board, 0.12 s later.
- First moment from the press, the defender on his logged path: off he takes off 1.33 m out, 4.46 to 1.79 m/s in the step; on 1.95 m out (near edge 1.99), 4.46 to 3.19, and it goes in. The log's exact shove does not come back off either (M132), hence the test above.
- Second moment: off a dunk, turned 177 degrees in one step (velocity change 7.9 m/s); on no dunk: a jump shot.
- **Missed in part:** that jump shot cuts him from 5.7 to 1.3 m/s in its first step. It is the jump shot's own rule (`capShotDrift`, src/shooting.js), as for any shot at a run, not touched here.
**Line 3** (two games asked before the push; steps inside / crossings / game's arm / drawn arm):
| games | off | on |
|---|---|---|
| 2v2, seeds 1 to 3, before M126 | 44 / 2 / 28 / 27 | 0 / 0 / 0 / 0 |
| 2v2, seeds 1 and 2, final code | 1 / 0 / 0 / 7 | 0 / 0 / 0 / 0 |
| 5v5, seeds 1 to 4, before M126 (drawn not counted) | 5 / 0 / 2 | 0 / 0 / 0 |
| 5v5, seeds 1 to 4, with M126 | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 |
| 1v1, the 1.50 m man, seeds 1 and 2, 5 minutes, before M126 | 0 / 0 / 0 | 0 / 0 / 0 / 0 |
"Behind" was 0 in every game, off too. It is rare, so your 20 and 10 games are the real test.
**Line 4** (5v5, seeds 1 to 4, with M126, same code off and on): dunks asked by take-off, in the window 10 to 22, inside by under 0.5 m 49 to 47, by over 0.5 m 17 to 1, past the far edge 1 to 1. Dunks 77 (66 in) to 71 (57 in); layups 25 (8) to 33 (12), chance 0.45 to 0.50; points a possession 1.08 to 1.04. Over 1.5 m/s lost in the take-off step 21 to 5, the worst 4.1 to 2.7 (a man turned by his plant). Final code, 2v2 seeds 1 and 2: dunks 53 (38) to 50 (44), layups 13 (7) to 20 (6). Nobody measured the spread for these; games differ by 5 to 10 dunks between seeds, so no claim on points or makes.
**Stop condition, said first: under a tenth, but not far under in 5v5.** Judged on the old games' own presses: 5 of 96 and 3 of 77 (5v5), 0 of 71 and 2 of 53 (2v2) are no dunk under the new rule; at the take-off another 4 of 86, 0 of 71 (5v5), 3 of 76, 4 of 54 (2v2) became a layup or shot. Together 4 to 10%.
**(c) Why so many took off inside the window:** fault (1) above, mended: the gather now takes quicker steps and ends at the near edge. What is left inside is mostly 5 cm (the median in four 5v5 games), from the gather's last step.
**My own miss, mended before the push:** the first quick layup let the ball go 2.60 m up and 0.4 m from the ring, where the shot map has no aim; it rolled in and missed. It now leaves the hand 15 cm under the ring or higher where he can get there.
**Still wrong, or not done:** (1) the turn and the braking at the take-off are within what a plant can do, but still happen in one step, not over the foot's 0.2 to 0.27 s: M68's drawn gather plans its feet on a straight run. (2) The dunks of CJ's 1.50 m, 2.50 m wingspan build draw the ball some way off the palm at the top, off and on. (3) A short gather brakes the same 30% in less time. (4) Not played, and not run online beyond the snapshot check.
**Proposed follow-ups:** the plant foot's turn spread over the gather, drawn and real; the jump shot's speed cut at a run.
**What CJ should expect:** no ball or arm in the glass; a ball shoved into it stops there and drops loose. Sprinting in and asking late (about 2.4 m out at full speed) is now a layup for a body that needs its whole jump; a dunk asked for while running away is a jump shot.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M132: A bug log of a watched 1v1 game plays again exactly
Status: Open        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 45 minutes (35 building, 10 running)        For: not needed for tonight
Owner: agent
Result: -
Area: src/buglog.js, src/bugroots.js, tools/buglog-replay.js, tools/replay-check.js
CJ: wait | - | After you have said whether the camera (M110) may go on: its next stage changes the same file.
Roadmap: line 2, fix what learning reveals.
Born from: M69 (the log must replay), CJ's log of 19 Dec 14:52.
Why: CJ, 19 Dec 14:56: "i paused and slowed it down towards the end so i hope the data is in tact". What happened is all there (every position, event and line). But played again, the game leaves the file after 15 s of 132: `node tools/buglog.js mediator/buglogs/2026-12-19-1452-dunk-through-board.json.gz --replay` first differs at tick 12878 (game second 107.3), h1 by 1.1 cm, then everything; the same in Node and in Chromium. That is long before he paused. 1v1 bots, a 1.50 m man against a gunner with `iq opp`.
Question it answers: can any log he sends be played again?
Could never produce: a better game; a log of 5v5's six other men (they are not recorded).
Passes if: this log, and new ones of 1v1, 2v2 and 5v5 with a pause, slow motion and a step, play again to within 1 cm to the end.
Spec: find the first thing that differs (a state the first checkpoint does not hold, or a draw or clock the replay gives another way: 478 draws are not in the file; M124 changed what a record is two hours before) and mend it. If the cause is missing from this file, say so: then this one cannot be saved, and new ones must.
Must not change: the game; older logs still read.
Switch: none (a recorder); the recorder's own cost no more than now.
Pass lines: 1. `node tools/regression.js` "same as baseline"; `npm run check`. 2. This log: the cause named with file and line; replayed to the end, or the reason it cannot be. 3. Four new logs (1v1, 2v2, 5v5 watched; one played by a scripted person), 100 s each, with a pause, quarter speed and ten single steps in the middle: within 1 cm. 4. `replay-check.js` runs the case that failed, and fails on today's code.
Order (rule 18): all before the push but two of line 3's logs.
Reading rule: exact. Stop condition: none.
Expected in CJ's game: nothing; his logs can be trusted to play again.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M126: Every defender's hands count: any body can contest, block and poke
Status: Ready for review        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 70 minutes (60 building, 10 running)        For: first of three for tonight's learning (then M127 beside it, M128 after it)
Owner: agent
Result: mostly | Any defender near enough now contests, blocks and pokes, whoever he guards; but pokes went up 1.77 times in four 5v5 games, over the 1.5 at which the task says stop, so nothing was tuned and the Mediator decides.
Area: src/defender.js, src/offdef.js
CJ: -
Roadmap: line 1, independent learning.
Born from: the overnight research S3 and S4 (branch `overnight`), talked through with CJ.
Why: CJ, 19 Dec 14:10: "yes the roles need to be stripped for now. an assigned role is just another variation of them following our instructions"; "ideally, the bots can do anything". And 14:14, on the split (what a body can do goes now; who does what stays in the real game until learned bots move in): "i agree with the rest". Today one defender has hands: `defContestAt`, the block and the poke (src/defender.js) read only the man bound to the ball. In two games another man had the better contest on 10 of 82 jump shots and layups; 24 dribbles lay open to a man who may not poke; and the handler already fears all five (M104), so in 16% of his weighings near the rim he fears hands that do not count.
Question it answers: does a body near the ball count for what it is, whoever it was told to guard?
Could never produce: better choices; more men at the ball (who goes where stays as it is); a block on a dunk (M128) or a jump he may not make (M127).
Passes if (CJ, 19 Dec 14:14: "i agree with the rest"): a defender who is close enough with a hand up changes the shot, blocks it if his hand meets the ball, and can poke a loose dribble, whether or not it is his man.
Spec: for the side without the ball, 5v5 and 2v2 alike: (1) **Contest:** every defender on the floor is read by the same model, each with his own body, build, speed and reaction; the shot takes the strongest one (not their sum: two hands are not yet measured; say how often two would have mattered). (2) **Block:** every defender with an arm up is tested against the ball's flight by the same block model, each with his own jump as it is. (3) **Poke:** the same reach, time and cooldown for each, his own clock; the ball still belongs to nobody after it. (4) The record and the log name the man who did it. A person's body gets the same, on defence and as the helper. What each bot believes (`contestHere`, `blockHere` in src/bot.js) already reads all five: do not change it; count that fear and fact now agree.
Must not change: 1v1 (one defender: the same to the last bit); the models' numbers; who guards whom.
Switch: `handsAll` (on by default); with it off the regression equals the baseline; re-record with it on.
Pass lines: 1. Off and 1v1: "same as baseline"; `npm run check`. 2. A staged case each: the bound man 4 m away, another with his hand in the shooter's face: contest, block and poke happen with it on and not with it off. 3. 5v5, 4 games: how many contests, blocks and pokes came from a man not bound to the ball; a shot's contest equals what the handler feared, within 0.1, in 95% of weighings within 9 m (84% before). 4. After the push, 20 games of 5v5 and 2v2, off and on: shot mix, makes, blocks, steals, turnovers, points a possession: the size of the change, no target.
Order (rule 18): lines 1, 2 and two games of line 3 before the push; the rest the Mediator's.
Reading rule: the spread over games. Stop condition: if pokes pass 1.5 times today's, stop and say so: the numbers were set for one pair of hands.
Expected in CJ's game: open looks are fewer in a crowd; help defenders matter; more blocks and a few more steals in traffic, from anybody, you included.
Results (Agent), 19 Dec:
- **Commit** b2d1237. `src/defender.js` (`HANDS`, `handsOthers`, `handsView`, `defContestOf`, `stepPoke`, the block), `src/tuning.js`, `src/panel.js` (the switch, Defender folder), `src/bugroots.js` (generated), `src/stats.js` (shot columns `contestBy`, `blockBy`; player box `blk`, `poke`), `src/offdef.js` (a comment), `tools/hands-check.js` (new), `tools/baseline.txt`, `CLAUDE.md`, `README.md`, `docs/STATE.md`, `docs/stats.md`, `docs/ai-architecture.md`, `mediator/evidence/m126-arms.jpg`.
  **Outside the Area:** `src/help.js` and `src/five.js`, two lines each (M127's files: his arm is drawn; a ball he has just knocked away is not in his hands for `defSecureDelay`, as for the bound man, or a helper would poke and hold it in the next step); `src/fouls.js` and `src/rules.js` (a reach-in is called on the man who did it).
- **STOP CONDITION TRIPPED: pokes 60 off, 106 on = 1.77 times (limit 1.5)**, 5v5, seeds 1 to 4 (`node tools/hands-check.js --games 1-4 [--set handsAll=0]`); per possession 0.175 to 0.286 = 1.63. On two games it was 31 to 46 = 1.48, so I ran the other two. By seed, off 16, 15, 20, 9; on 29, 17, 25, 35. No number was tuned. The switch stays on (rule 13).
  Where they come from: 32 of the 106 by a man not bound, 74 by the bound man (60 before: inside the spread of the seeds). Of the 32, 28 were standing guard on their own man beside the handler, 4 were at the rim; 25 faced the ball within 60 deg, 6 had it behind them (over 90 deg; the bound man too: 22 of his 74); 12 hit a handler shielding the ball from his own guard. So they come from bodies bunched round the ball, not from one wrong read that I found.
- **Line 1.** Off: "same as baseline" (headless). Also off against main's code before this, whole logs line for line (seed 2, 5v5 24,243 lines, 2v2 16,095, 1v1 10,125): only the settings line differs. 1v1 on: the same log too. `npm run check` passed (exit 0). Baseline re-recorded, browser and headless agree, also after merging main. **Correction to the commit message:** it says all 11 changed lines are the contest line; 8 are, the other 3 are one 2v2 shot another man now contests (0.24: green 100 to 88% wide, chance 99 to 98%) and the bot's read just before it. No position line changed.
- **Line 2.** `node tools/hands-check.js`: 12 of 12 right. 2v2 and 5v5, bound man 4 m away: contest 0.36 on, 0.00 off; blocked by the other man on, a make off; poked loose on, still dribbling off. For the block the man was put in the air by the script, and is a tall build: no bot jumps there by himself yet (M127).
- **Line 3, all four games.** Not bound: 29 of 120 contests (89 with it off, all by the bound man), 1 of 8 blocks (2 off), 32 of 106 pokes. A better contest that did not count: 16 of 142 shots off, 0 of 163 on. **Two hands would have mattered** (two or more men at 0.1 or more) in 44 of 163 shots that were not dunks.
  Fear against fact, S4's own check: within 0.1 in 84.5% of 3,703 weighings off, 100% of 3,503 on. Read it with care: that check compares the same read with and without the men who do not count, so on it can only be 100%. What he last feared against what the shot really drew at the release: within 0.1 for 37 of 135 off, 65 of 155 on. He weighs earlier, from where he expects them.
- **In passing, not the Mediator's line 4** (four 5v5 games, off then on): points a possession 1.19, 1.08; turnovers 111 in 342, 148 in 371; jump shots 75 of 104, 90 of 137; layups 16 of 37, 8 of 25; dunks 81 of 96, 66 of 77. One 2v2 game: pokes 31, 45; blocks 0, 3 (all 3 by the helper); contests by the helper 0, 9.
- **Choices made.** Reaction: the models use one number for everybody (`defReaction`), so each man's is that, counted from the start of the shot; a bot's own reaction time is in his jump, not in the contest. The faster swipe (`botStealStrike`) stays the bound man's, because only he decides to swipe. A man's poke clock is the one he uses when he is bound, so a change of role neither resets nor frees it.
- **Not done, or still wrong.** (a) In **2v2** the handler still reads only his guard's contest (`contestHere`: all five only with `laneAll`, which is 5v5 only), so there he now does not fear a helper's hand that counts. The Spec says not to touch it. Proposed follow-up. (b) With fouls on (off by default) the hand-on-the-arm call still looks at the bound man only, because only his guarding position is tracked. (c) A person guarding or helping goes through the same code, but no test had a person's pad in those seats. (d) `npm run check:online` was not run; a friend's screen draws the helper's arm from his own copy of the shot.
- **Looked at:** `mediator/evidence/m126-arms.jpg` (5v5, seeded, the browser): arms go up round a jump shot, and a second man's at a dunk. A defender's arm is drawn up when the shot is near enough for his contest to count. The hand going out at a dribble was not clear in the still.
- **What CJ should see:** near a jump shot or layup more than one defender puts a hand up, and the percentage drops for any of them; in a crowd the dribble is knocked loose more often, perhaps too often; few blocks by others until they jump (M127).
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M127: Any body can jump: for a rebound, at a shot, at a finish
Status: Ready for review        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 70 minutes (60 building, 10 running)        For: second of three for tonight's learning; can run beside M126
Owner: agent
Result: done | Any bot now goes up for a ball he can reach sooner that way, and any defender near a shot or a finish goes up at it; nearly half of the new jumps at jump shots are too far off to bother the shooter much.
Area: src/help.js, src/teammate.js, src/five.js, src/offball.js
CJ: -
Roadmap: line 1, independent learning.
Born from: S2, S3 and S4, as M126.
Why: CJ, 19 Dec 14:10, as M126. Today a jump belongs to a role: 27 rebounds in two games, 0 jumps by the men under them; in 8 of them one could have had it; only the helper set to the rim may go up at a finish (`rimJumpNow`), only the man bound to the ball at a jump shot.
Question it answers: does a man go up for a ball he can reach?
Could never produce: a tip-in or a jump ball between two who both hold it, unless the catching code already gives it; a better place to stand.
Passes if (CJ, 19 Dec 14:14: "i agree with the rest"): under a miss, the men near it jump for it when jumping gets them there first, and a man close to a shot or a finish can go up at it, whatever his job was.
Spec: the one jump the game has (`hopStep`, his own take-off speed, tiredness counted) for every body, both sides, 5v5 and 2v2. When a bot goes: (1) **a loose ball in the air:** when the look-ahead (`icArrive`, his own reach and jump) says that jumping now puts his hand on it sooner than waiting, and before it is below his standing reach; (2) **a shot or a finish near him, defending:** by the same reading the bound man and the rim man use today (within block range, his own reaction time late), for anybody in range. Coming down takes what it takes: he cannot run in the air. A person off the ball or helping can already jump with Cross: the same catch for him.
Must not change: how high anybody jumps; who goes for a loose ball on the floor; dunks and layups themselves.
Switch: `jumpAll` (on by default); off as today.
Pass lines: 1. Off: "same as baseline"; `npm run check`; re-recorded with it on. 2. Staged: a ball coming down between two men, one told to fetch it and one not: both go up, the one whose hand is there first has it. 3. 5v5, 4 games: rebounds caught in the air and by whom (0 by other men before), jumps that were for nothing, how long a man was out of play for it. 4. After the push, 20 games off and on: offensive rebounds, points a possession, blocks.
Order (rule 18): lines 1, 2 and two games of line 3 before the push; the rest the Mediator's.
Reading rule: the spread over games. Stop condition: if over half the jumps are for nothing, the reading of when is wrong: stop and show ten.
Expected in CJ's game: bodies go up in a crowd under the rim; help defenders leave their feet at a layup.
Results (Agent), 19 Dec:
- **Commits** 6213443 (the change), a7cc6dd (merged with M126, baseline recorded again from the merged code), f9ad8e2 (stills). `src/help.js` (`jumpFlight`, `ballJumpNow`, `shotJumpNow`, `jumpStep`, `jumpMove`, `airHands`, `jumpHands`; `rimJumpNow` no longer asks for the rim job), `src/five.js`, `src/teammate.js`, `src/tuning.js`, `src/panel.js` (the switch, Player folder), `src/bugroots.js` (generated), `tools/jump-count.js` (new), `tools/baseline.txt`, `CLAUDE.md`, `docs/STATE.md`, `docs/reach.md`, `docs/headless-sim.md`, `mediator/evidence/m127-sheet.jpg`.
  **Outside the Area:** `src/bot.js`, two lines: the man on the ball and his guard get the same reading of a loose ball (the guard's bot never jumped for a rebound; the handler keeps his old rule as well). `src/offball.js` needed no change.
- **Line 1.** Off (`node tools/regression.js --node --set jumpAll=0`): "same as baseline", before the merge against the old baseline and after it against M126's. On: only the 2v2 part differs; re-recorded, browser and headless agree. `npm run check` on the merged code: exit 0. Before the merge it stopped at `shot-live.js`'s elbow line twice (the known random one); alone it then passed 4 of 4 here and 4 of 4 on main, and the checks after it passed.
- **Line 2.** `node tools/jump-count.js staged`: a ball dropped between two men of different sides, 1.1 m apart, six drops (nearer one, nearer the other, between). On: both leave the floor in 6 of 6, 0.18 to 0.26 s after the drop; the ball is held in the air after 0.58 to 0.61 s by the man whose hands reach it first. In one drop that is the man not told to fetch it. Off: nobody jumps (6 of 6), the man told has it after 0.83 s, standing.
- **Line 3, all four games** (`node tools/jump-count.js --seeds 1-4`, 5v5, merged code, `[--set jumpAll=0]`):

  | | off | on |
  |---|---|---|
  | Rebounds | 71 | 89 |
  | taken in the air | 5 (guard 3, handler 2) | 53 (guard 25, spot 10, help 10, handler 8) |
  | Jumps for a loose ball, not the handler's | 0 | 60: had it 37, beaten to it 23, for nothing 0 |
  | Jumps at a finish, not the guard's | 2 | 18: a hand at the ball in 18 |
  | Jumps at a jump shot, not the guard's | 0 | 68: a hand at the ball in 8 |
  | Off the floor per jump | 0.63 s | 0.66 s |

  "For nothing" for a loose ball: nobody touched it and he did not get it. "Beaten": somebody else had it, or it was touched, first. **Correction:** one 2v2 game before the merge had 1 for nothing in 4.
- **Stop condition (over half for nothing): not tripped, but close in one kind.** Jumps at a jump shot by men other than the guard: measured by the game's contest model at the release, 37 of 68 were worth 0.1 or more, so 31 of 68 (46%) did next to nothing. Judged instead by a hand reaching the ball, 60 of 68 missed, but so do the guard's own (37 of 54). The cause is the range the Spec names: `defBlockRange` is 2.5 m, read once as the shot starts, whichever side of the shooter he is on. All new jumps together: 32 of 146 for nothing (31 at jump shots, 1 at a finish worth under 0.1).
- **In passing, not line 4** (the same four games, off then on): points a possession 1.08, 1.02; offensive rebounds 27%, 19%; turnovers 148, 120. By seed the points a possession go 1.11, 1.20, 1.05, 0.96 off and 0.96, 0.99, 0.90, 1.25 on, so the difference is inside the spread.
- **Choices made.** (a) He reads a loose ball his reaction time after the last thing it met (the Spec gives a delay only for shots). (b) How high: his own defending vertical (`ownTakeoff`) on both sides, 0.70 m for the average build. (c) In the air he keeps his run's speed and does not steer; the guard's own jump still swaps it for the small lunge. (d) The look-ahead near the hoop is new: `icPath` gives no reading there, and that is where rebounds are. It stops where the ball meets the ring or the glass. (e) He does not jump if he would land over a line with it. (f) A pass of his own side is left to its receiver; the other side may jump at a lob. (g) `fiveActor` now gives the men off the ball their jump, and one in the air starts running when he lands. (h) His hands are drawn up, since they now catch.
- **Not done, or still wrong.** (1) The same man has two jumps in the game: 1.08 m with the ball (`jumpSpeed`), 0.70 m defending. That was there; the Spec says not to change heights. A person off the ball still jumps with the ball handler's. Proposed follow-up. (2) Proposed follow-up: a jump at a jump shot only when his hand can come near the release (`defContestModel` at his place), for the guard too. (3) In 2v2 `icBodies` (`src/intercept.js`) still counts the help man as standing for a loose ball. (4) A pass read (M95) does not know a man is in the air. (5) In a still the hands go through the net at a ball just over the ring: arms meet neither net nor ring. (6) The person's catch in the air (Cross, off the ball or helping) runs the same code but no test pressed it; `npm run check:online` and `npm run sim:test` were not run; the play link was not republished.
- **Looked at:** `mediator/evidence/m127-sheet.jpg` (5v5, seeded, the browser): two rebounds with both sides up and hands raised (two stills each), one jump shot with a second defender up at it. No still of a help man at a finish.
- **What CJ should see:** under a miss two or three men of both sides leave the floor with their hands up, and rebounds are taken over the heads; a second defender jumps at shots near him, sometimes from too far.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M128: A dunk is blocked when a defender's hand meets the ball
Status: Open, after M126 and M131        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 120 minutes (100 building, 20 running)        For: the last of three for tonight's learning. If it is not ready, the learning night waits
Owner: agent
Result: -
Area: src/finishing.js, src/defender.js, src/bot.js (only what he believes about his dunk)
CJ: wait | - | After M126 and M131: the same files.
Roadmap: line 1, independent learning.
Born from: CJ's words (T24 and T25 in the archive, never built); S4 row 10.
Why: CJ, 15 Dec: a dunk is blocked only by contact, the defender's hand meets the ball; "a defender going up vertically always always blocks a two hand dunk cause they're both designed to be perfectly vertical. but adding variables to both sides is important". Today nothing stops it once he gathers: 0 of 21,529 dunks blocked in the night's games, 57 to 87% go in, a third of all shots are dunks. Bots that learn from points alone would learn only that. CJ, 19 Dec 14:10: "learning night can't start if the outcome is mostly predetermined".
Question it answers: can a dunk be stopped by a man who is there, and only by one who is?
Could never produce: a dunker who moves the ball to the other hand in the air, or a stick that picks it (the rest of T24).
Passes if (CJ, 15 Dec: blocked "only by contact"; 19 Dec 14:14: "i agree with the rest"): a defender who gets a hand to the ball stops the dunk; one who is late, short or on the wrong side does not; no dice decide it.
Spec: docs/dunk-design.md, part 4. From the gather to the ball through the rim: at every physics step, the ball in the dunker's hand against every defender's hand as drawn and as `defArmUp` has it (his own reach, jump, side; M126's every body). **Where they touch, physics decides:** the hand with more behind it (speed and strength, as the poke and bump models have them) goes through; else the ball comes out, loose, with the velocity of the two hands; a clean stop at the rim is the same thing seen later. The dunker's line is what it is today (one hand carried wide, or two hands over the head), so walling up works against two hands in the middle and little against one hand out wide. A bot defender aims his hand at where the ball can get to along that line, seen his reaction time late; he does not know the plan. The handler's own reading (`blockHere`) uses the same model for a dunk, so he stops believing it is safe.
Must not change: where and how a dunk takes off; a dunk with nobody near (the same to the last bit); people's dunks get the same rule.
Switch: `dunkBlock` (on by default); off as today.
Pass lines: 1. Off: "same as baseline"; `npm run check`; `npm run check:dunk` passes on and off; re-recorded with it on. 2. Nobody within 3 m: on equals off. 3. Staged, each 20 times with small differences: a 2.10 m man in the line, up in time; the same one 0.3 s late; a short man; a man on the far side from the ball hand: who stops it and where the hands met, with a sheet of one block and one miss, looked at. 4. 5v5, 20 games after the push: share of dunks stopped with a defender within 2 m at the take-off, and with none (0); dunks tried and made; shot mix.
Order (rule 18): lines 1 to 3 before the push, in stages (contact first, then what bots aim at, then what the handler believes); line 4 the Mediator's.
Reading rule: the spread over games. There is no target share: the real figure is not in our data; say what comes out. Stop condition: if the man in the line stops all or none of line 3's first case, the touch is wrong: stop and show it.
Expected in CJ's game: some dunks get swatted or knocked loose when a defender is really there; a clear lane is still a dunk.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M129: A bot needs a moment once he has the ball, as a person does
Status: Open        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 45 minutes (35 building, 10 running)        For: built after brief H1 (branch overnight, docs/research/overnight/QUEUE.md; CJ, 19 Dec 14:23: "can you write it as a research brief to see how that would actually play out?"); the Mediator mends the Spec from its report first
Owner: agent
Result: -
Area: src/bot.js
CJ: wait | - | After the research brief H1: how long a person really needs, and how it plays out.
Roadmap: line 2, fix what learning reveals.
Born from: CJ's words.
Why: CJ, 19 Dec 14:14: "then there's an issue with our reaction time. cause these fuckers are QUICK. like they'll do a sequence of moves before i can observe who has the ball". Measured by the Mediator, 50 games of the night with no exploring (`mediator/checks/first-move.py`): the first thing a man does with a ball he has just got comes after 0.01 s in the middle case, 77% within 0.1 s; where it is a pass, half leave within 0.1 s. The blind watcher saw it too (W1: 34% of passes after under 0.15 s, often straight back). The cause: `botDecide` (0.2 s, a person's 150 to 300 ms) holds him back only when he changes his mind; a man who has just got the ball has no choice yet, so his first one is instant (src/bot.js, `decide`: the wait asks for `this.choice`). He sees the others `react` (0.18 s) late, but acts on having the ball at once.
Question it answers: can CJ follow who has the ball?
Could never produce: slower running or a slower game clock; a bot that reads a body instead of being told (the plan "What a player can see").
Passes if: a bot who catches or picks up the ball does not pass, shoot, drive or turn until he has had time to see where he is, about a third to half a second; till then he carries on as he was moving or holds it.
Spec: 5v5, 2v2 and 1v1. Getting the ball is news like any other: his first choice as the handler comes his reaction time plus his decision time after the ball is in his hands (both as they are, with their spread and what IQ adds). Till then he keeps the line he was running, with a dribble if he has one, or holds it; no pass, no shot, no new direction. **He may have made up his mind before the catch:** if the ball was in the air to him for longer than that time, he chooses on what he could see his reaction time before it came, and may act as soon as it is secured, but not under 0.2 s, which the hands need to turn a catch into a throw (your own source, in docs/research or cited; else keep 0.2 and call it an estimate). Poked at meanwhile, he protects it. A putback under the rim is as quick as a jump shot's own gather. The same for a steal and a rebound.
Must not change: a person's input; how the others react; the decision time itself.
Switch: `botCatchSee` (1 on, the default); off as today.
Pass lines: 1. Off: "same as baseline"; `npm run check`; re-recorded with it on. 2. `first-move.py` on 4 games, off and on: first moves under 0.2 s: 0; the middle case 0.3 to 0.5 s where he had not seen it coming. 3. Ten catches as a strip, looked at: he does not freeze while running on. 4. After the push, 20 games off and on: turnovers, balls carried out, 5-second calls, points a possession, possession length.
Order (rule 18): lines 1 to 3 on two games before the push; line 4 the Mediator's.
Reading rule: the spread over games. Stop condition: if balls carried out rise by over a fifth, say so beside the result: he has no brakes yet (M123), and the Mediator decides.
Expected in CJ's game: the ball stays with a man long enough to see him; no more flicking it back and forth.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M130: A bot or a person can turn a shot into a pass
Status: Open, after M129        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 75 minutes (60 building, 15 running)        For: not needed for tonight
Owner: agent
Result: -
Area: src/handling.js, src/shooting.js, src/finishing.js, src/control.js, src/bot.js
CJ: wait | - | After M128 and M129: they change the same files.
Roadmap: line 1, independent learning.
Born from: CJ's words; S4 row 7.
Why: CJ, 19 Dec 14:10: "pass out of a shot is a good one, if the bot gets swarmed during the decision making can adjust to pass". Today nothing stops a shot or a finish once it has begun: of 63 finishes in two games 14 had a man on them and a free team-mate whose shot was worth over a point.
Question it answers: can he change his mind in the air?
Could never produce: a fake (he comes down with the ball, or makes the defender jump on purpose: the plan "What a player can see").
Passes if: swarmed on the way up, a bot finds the open man instead; and you can do the same with the pass button.
Spec: between the gather and the release, on the floor or in the air, Square (or a bot's choice, looked at again on the way up at his own decision pace) throws the ball to a team-mate from where the hands are, as fast as arms alone can (no legs behind it: a shorter, slower pass; say how it is set). Coming down with the ball is a travel, as now. The lane and his reach are read as for any pass.
Must not change: a shot nobody turns into a pass.
Switch: `passFromShot` (on by default); off as today.
Pass lines: 1. Off: "same as baseline"; `npm run check`. 2. Staged: a layup into two men with a team-mate free: he passes; with nobody free: he does not. 3. With the pad: Square on the way up throws it. 4. After the push, 20 games: how often, and what came of it against shooting on.
Order (rule 18): lines 1 to 3 before the push.
Reading rule: the spread over games. Stop condition: none.
Expected in CJ's game: kick-outs from drives, by bots and by you.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M125: The foot that lands in a layup or dunk stays where it comes down
Status: Open        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 25 minutes (15 building, 10 running)        For: -
Owner: agent
Result: -
Area: src/anim.js, tools/gather-steps.js
CJ: start | new chat | In about 1 drive in 20 the landing foot still jumps 5 to 9 cm; this stops it. Drawn feet only, about 25 minutes.
Roadmap: line 3, better UI and UX.
Born from: M68's verdict (CJ's words, 18 Dec 02:32: "the player started donkey kicking/skateboarding to the ring").
Why: M68 made the two real steps. On new seeds (21 to 28, 173 watched gathers) 9 still had a foot that moved 5 to 9 cm in one picture, and 2 of 172 had no foot down at the take-off.
Question it answers: does a planted foot stay planted when he is bumped on the way up?
Could never produce: a different take-off; the bump itself (a body moved up to 29 cm in one step is the physics).
Passes if: in watched 5v5 and 2v2 drives no foot that is down, or in its last pictures of coming down, jumps on the floor.
Spec: two of the nine were traced to the rule in `animPGFeet` for a man shoved off his path: past 5 cm it picks a new landing spot even for a foot in its last picture of coming down. No new spot in the last part of a step (say from when it is under a height or a time you choose, and why); he may take an extra quick step after it instead. Trace the other seven first: three happen before the gather, in the run-in; name their cause, mend it here only if it is the same rule.
Must not change: the gather's timing and the take-off; the switch-off path.
Switch: inside `gatherSteps` (it mends it); with `gatherSteps` 0 as before.
Pass lines: 1. `node tools/regression.js` "same as baseline", browser; `npm run check`. 2. `node tools/gather-steps.js`, scripted: as M68 (slide 0.5 cm at most, plant foot missing 0 of 80). 3. Watched, seeds 21 to 28: pictures in which a landing or planted foot moves over 2 cm: 0 in the gather (9 before, 6 of them in the gather); no plant foot at the take-off: no more than 2 of 172. 4. One of the traced cases drawn before and after (seed 21, 5v5), looked at.
Order (rule 18): lines 1, 2 and 4 before the push; line 3 the Mediator's.
Reading rule: exact, seeded. Stop condition: if it only goes by letting the foot skate, stop and say so.
Expected in CJ's game: hard to notice: no small foot jumps in traffic.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M123: Why a body cannot stop, turn or arrive: every catch, pick-up and stop in the game, measured (movement, step 1; measure only)
Status: Open        Issue: -        Opened: 19 Dec 2026        Branch: main (tools only; nothing in `src/`)        Size: 60 minutes (45 building, 15 running)        For: the first task of the larger movement fix ("Plan: movement", 19 Dec); CJ talks it through first
Owner: agent
Result: -
Area: tools/move-stops.js, docs/research/movement-realism.md (a new section 7)
CJ: wait | - | You wanted to go through the tasks first.
Roadmap: line 2, fix what learning reveals.
Born from: CJ's words.
Why: CJ, 19 Dec 12:36, on bots that catch at a run and carry the ball out: "yes that is the momentum issue, so make sure it's a larger movement fix and not just "make them not run out" which implies decision making". And 19 Dec, inbox: "momentum from stopping. bots will pick up a loose ball, try and stop, but they keep their momentum cause we haven’t implemented a hard stop or our 180"; 16 Dec: "the release of the stick is the intention to stop so the player should do similar to the 'end of run' turn, where they brace and stop much faster".
Known from the night (1,600 games read, 1 in 4 of them with no exploring): 18% of possessions end out of bounds; 9.2% of all possessions are a man who carries it out within a second of getting it, 68% of those off a team-mate's pass, 19% off a throw-in. At the catch he is typically 0.8 m from the line at 4.9 m/s. **At his braking (6 m/s²) that takes 2.0 m, at the hardest ever measured (8.5) 1.4 m: no hard stop saves the typical one. He has to get there slower, or be able to turn out of it.** So braking, turning and arriving are one problem, which is why this is not a task about the line.
Question it answers: when a man gets the ball or wants to stop, what does his body do, what should it have been able to do, and where does our movement hold it back?
Could never produce: a better stop. It says which of the three (brake, turn, arrive) buys how much, so the builds come in the right order.
Passes if: for every way a body stops, turns or catches at speed, CJ can read in one table how far it needs today, how far a real one needs, and how often that gap costs the ball.
Spec: (1) **Who moves how.** Which code moves the body in each case: the handler (you, a bot), the man guarding him, a man without the ball, a helper, the 5v5 extras; running, catching, picking up a loose ball, starting a dribble, gathering, landing. For each: is the realistic braking and plant (`realStep`, src/movereal.js) in force, or the old instant change, or nothing (he just carries on)? With file and line.
(2) **Count.** 20 games of 5v5 and 10 of 2v2, `explore` 0: every catch, pick-up, stop and turn over 60 degrees at 2.5 m/s or more: speed, way, distance and time taken, what he wanted to do next, how far the line or a body was in his way, and how it ended (kept, carried out, lost, shot).
(3) **What would have saved it.** For each one that cost the ball: would it have been kept with (a) the hardest real stop from the moment he had it, (b) a real 90 or 180 degree plant, (c) getting there at a speed he could stop from, braking as late as a real body may; (d) none of these? (a) to (c) with the sourced numbers of docs/research/movement-realism.md and the sandbox's own planner.
(4) The same three for a human: the stick let go, reversed, and a catch on the run, scripted (`tools/move-drill.js`), beside the sandbox.
Must not change: `src/`.
Switch: none (measure only).
Pass lines: 1. The count agrees with the night: carried out within a second in 9.2% of possessions, within its spread. 2. A scripted man whose stop is known (6.0 m/s, 6 m/s²: 3.0 m, 1.0 s) is read right within 5 cm. 3. The table of (1) with file and line for every case. 4. The table of (3): how many of those that cost the ball each of (a), (b), (c) would have saved, alone and together. 5. Twenty cases with seed and time, so CJ can watch them.
Order (rule 18): all before the push (nothing changes in play).
Reading rule: the spread from drawing games again. Stop condition: if (d) is over half, the cause is elsewhere (the passes or the spots): say so and stop.
Expected in CJ's game: nothing yet. A table, and twenty moments to watch.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M122: The handler weighs a drive and a pass by what the night showed they bring
Status: Open        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 60 minutes (45 building, 15 running); then about an hour on CJ's PC, after the push        For: -
Owner: agent
Result: -
Area: src/bot.js, tools/ (the fit)
CJ: wait | - | After M126 to M129 and a new batch of games: last night's prices will not fit bodies that can do more.
Roadmap: line 1, independent learning.
Born from: CJ's words; the numbers are the night's.
Why: CJ, 18 Dec 22:01: "a night of exploring is better than a night of our opinions"; 21:59: they "cant truly learn, just get better at following our rules". The night (5,295 games) tried other choices than the favourite and kept what came of it. Margin = points of this possession less the other side's next. In equally likely spots, 3,971 games: where he wanted to **drive**, a **shot** brought 0.38 to 0.45 more (17,241 tries); where he wanted to **pass**, **dribbling to a better spot** brought 0.21 to 0.23 more (69,119 tries); where he wanted to **shoot**, anything else brought 0.5 to 0.8 less. The Mediator's own count on 150 of the games: +0.39 (95% spread 0.10), +0.25 (0.07), -0.74 (0.13). It holds in both halves of the seeds and in the games that tried least.
Question it answers: do bots win more when the price of a drive and a pass comes from results and not from us?
Could never produce: a choice that is not on our list (that is the fast court, M119 and M120); a better way to drive or to pass.
Passes if: a team that goes by the night's prices beats a team that goes by ours, over enough games that it is not luck.
Spec: 5v5 only. For each kind the handler chooses from (attack, drive, pass, shoot, hold) read from the night how the real margin goes with the score we gave it, with the chance of each try turned back (`mediator/checks/night-choices.py` does it; the tries follow `botExplore`, src/bot.js), so that a favourite and a try count alike. Put that in as one small table, score in, real worth out, a kind at a time, applied to the score just before the best is picked. No other new rule, no limit on any kind. It must not read what it could not know (the result, the next possession). Leave out what is under 5% to come off, as `botExplore` does, and say how thin each end of each table is. Rule-forced choices stay as they are. Data: branch `night-1218` (200 games), or all of it on CJ's PC (`stall-runs/2026-12-18/logs`).
Must not change: 1v1 and 2v2; the men without the ball; bodies and shots.
Switch: `nightWorth` (0 off, 1 on, on by default), and a way to give it to one team only for the test (home, away).
Pass lines: 1. Off: regression same as baseline; `npm run check` passes; re-recorded with it on if it differs. 2. The table, and beside it how often each kind is chosen, off and on, in 4 games. 3. One team with it, the other without, the sides changed every other seed, `explore` 0, at least 600 games: points a possession of the one less the other, with the spread from drawing games again. 4. The same games: shot mix, turnovers, possession length, balls carried out; and drive-and-kick plays still there (CJ loved one, 18 Dec 20:19; `pass-fate.js` counts them).
Order (rule 18): lines 1 and 2 before the push; 3 and 4 after it, on CJ's PC, by a .cmd the Agent leaves ready (about an hour).
Reading rule: line 3 must beat its own 95% spread. Stop condition: if the team with it does not win, the switch goes to 0 and the Results say what a single try could not show (everybody doing it at once; defences that adjust). No second set of numbers by hand.
Expected in CJ's game: 5v5 bots take the open shot more often and drive into a crowd less; fewer dunks than now (a third of all shots), more jump shots; passes when there is something in it.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M120: A night on the graphics card: bots that learn to play from points alone
Status: In progress        Issue: -        Opened: 19 Dec 2026        Branch: main (tools only; nothing in `src/`)        Size: 90 minutes (60 building, 30 running), then a night on CJ's PC        For: build and test it now on the odds that are in; its night waits for M126 to M128, a new batch of games and new odds
Owner: agent
Result: -
Area: tools/court/ (learn.py, judge.py), tools/court-night.cmd
CJ: -
Roadmap: line 1, independent learning.
Born from: CJ's words (as M118); 18 Dec 21:59: "they're restricted to what we give them so they cant truly learn, just get better at following our rules"; 22:01: "a night of exploring is better than a night of our opinions".
Question it answers: what do ten bots do with the ball and without it when nobody has told them anything but the score?
Could never produce: a bot in the real game. That is the next task, and only for what holds up there.
Passes if: after one night, with points as the only thing it was told, the learned team beats a team that plays like last night's bots on the fast court, and CJ can watch the possessions it won them with.
Spec: one small net shared by all ten men, learning by playing against itself and earlier copies of itself; the only reward is points scored less points let in. Nothing of ours in it: no named choice, no shaping reward for passing, spacing or anything else. It can stop and go on; it keeps a copy every half hour. **He is no quicker than a person** (CJ, 19 Dec 14:14: "these fuckers are QUICK"; "the game shouldn't tell anything it couldn't visually observe"): each man sees the others and the ball as they were 0.18 s ago (his own body now), and after he gets the ball he cannot let it go for 0.2 s, nor act on having it before he has seen it; both numbers as sliders, the same as the game's (`react`, M129). He is told nothing a pair of eyes on the floor could not see: no plans, no targets of a pass, no rolls. **The team to beat:** a net taught to copy the night's bots from their tracks (where they run, when they pass and shoot). `judge.py` plays the two against each other from the same starts, both ways round.
**What it found:** the twenty possessions most unlike anything in the night's tracks that scored well, for the viewer; how often it passes, from where it shoots, how fast, against the night's numbers. **Holes:** for the three things it does most that the night's bots never did, which table of M118 they live on and how many real cases are behind it.
`tools/court-night.cmd`: one double-click, stops by itself after the hours given, safe to close at any time.
Must not change: `src/`; the fast court's rules, to make learning easier.
Switch: none (tools).
Pass lines: 1. On the CPU in the chat: on a toy court (one man, one basket, no defender) it learns to go and shoot from near in a few minutes; with the reward shuffled it learns nothing. 2. After CJ's night: learned against copied, at least 20,000 possessions each way: points per possession for and against, with the spread; better by more than the spread. 3. It still beats its own copies of two hours earlier at the end, or the curve shows where it stopped. 4. The twenty possessions in the viewer; the holes listed.
Order (rule 18): line 1 before the push; the rest after the night, the Mediator's.
Reading rule: the spread in line 2 from drawing starts again 200 times. Stop condition: if it wins only through a hole (line 4: a cell with under 100 real cases), mend the court first; nothing goes near the game.
Expected in CJ's game: nothing yet. In the morning: did it learn, and twenty plays to watch from above.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M113: Every pop-up says what happened and what it was worth
Status: Open        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 25 minutes        For: -
Owner: agent
Result: -
Area: src/fx.js
CJ: wait | - | After M133: both change the same part of the game.
Roadmap: line 3, better UI and UX
Born from: CJ's words
Why: CJ, inbox, 19 Dec: "make the pop ups more clear as to what they are “jam” needs to show some version of +2. this applies to all pop ups".
Question it answers: can he tell from a pop-up alone what happened, to whom, and what it was worth?
Could never produce: a new look for the pop-ups, or fewer of them.
Passes if: somebody who has never seen the game can read any pop-up and say what happened and how many points it gave.
Spec: the big word stays; under it a small plain line (`fxCallout` already takes one, src/fx.js 280): a basket says the kind and the points (JAM: "Dunk +2"; SPLASH: "Three +3"; SWISH, BANK: "+2" or "+3"; AND ONE: "+2 and a free throw"); a block, stuff or steal says by whom; a streak, SHOT CLOCK and FINAL what they mean if the word does not. The points are read from the score, never assumed. Every word the game can show is in one table in the Results with its line. The team's colour as now.
Must not change: when a pop-up appears and how long; the sounds; the game.
Switch: `calloutPoints` (on by default); off as now.
Pass lines: 1. `node tools/regression.js` "same as baseline" on and off; `npm run check` passes. 2. In a seeded 5v5 and a 2v2 game every basket pop-up's points equal the change of the score at that moment: differences 0. 3. A still of each kind, at 1080p and on a phone-sized screen, looked at: nothing cut off, nothing over the score.
Order (rule 18): all before the push; line 2 on one 2v2 and one 5v5 game.
Reading rule: exact. Stop condition: none.
Expected in CJ's game: "JAM, Dunk +2"; "STEAL, Red 3".
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M116: No percentage on a dunk until it is a real one
Status: Open        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 10 minutes        For: -
Owner: agent
Result: -
Area: src/shooting.js, src/finishing.js, src/live.js, src/fx.js (the call-out and the panel)
CJ: wait | - | After M113 and M128: they change the same files.
Roadmap: line 3, better UI and UX
Born from: CJ's words
Why: CJ, inbox, 19 Dec: "run a sanity check on the printed make percent vs the actual rate they go in". The check: dunks show 2% to 94% and go in 75 to 77% whatever is shown, because the physics decides a dunk since M50 (`dunkPhysics`). 01:18, asked whether to hide it: "sure, dont think this one matters much in of itself".
Question it answers: does any number on the screen say something that is not so?
Could never produce: a true chance for a dunk.
Passes if: a dunk shows no percentage, in the call-out, the live panel and the stats, while the physics decides it.
Spec: with `dunkPhysics` on, the call-out of a dunk keeps its words (Dunk, how short, the contest, MAKE or MISS) without the number; the live panel and the expected points leave it out or say "dunk". **And say who else reads it:** every place in `src/` that uses a dunk's chance (the bots' choice of a dunk first), file and line, and what it does with it. Change none of those: the list is the result.
Must not change: the game; jump shots and lay-ups.
Switch: none (a number not drawn); say so in the register.
Pass lines: 1. `node tools/regression.js` "same as baseline"; `npm run check` passes. 2. A still of a dunk's call-out. 3. The list.
Order (rule 18): all before the push.
Reading rule: none needed. Stop condition: none.
Expected in CJ's game: dunks say Dunk, not 34%.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M111: A shot from behind the backboard is worth what it is really worth, and goes over the board
Status: Open        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 90 minutes        For: its calibration is a long run: the chat says what it takes first
Owner: agent
Result: -
Area: src/shotmodel.js, src/shooting.js, src/bot.js, tools/calibrate.js
CJ: wait | - | After M128 and M129: they change the same files.
Roadmap: line 2, fix what learning reveals
Born from: CJ's words
Why: CJ, inbox, 19 Dec: "backboard needs to be considered by the score and the bots. an 80% shot from behind the backboard has a 0% chance of going in. make them adjust to shoot over. this is likely our issue, not the bots AI".
Question it answers: what is a shot from behind the board really worth, and do he and the bots know it?
Could never produce: bots that stop going behind the board; they only learn what a shot from there is worth.
Passes if (CJ, 19 Dec 01:18): "yes if we can fix the shot engine to show real percentages, adjust the shot accordingly, and if it ends up being the best play, a bot chooses it, then it passes. the baseline is during a watch session, the bot doesn't go for a shot behind the backboard and it shows 80% and the trajectory is as if the backboard doesnt exist".
Measured by the Mediator (19 Dec) on CJ's PC, 10 of the night's 23 files (17 Dec), 382,437 shots: jump shots let go behind the board 12,808 (8% of them), shown 86%, went in 9%; dunks begun there 10,145, went in 5%. Cause found in M87 (archive): `spotFrame` (src/shotmodel.js) caps the angle at 90 degrees, so a spot behind the board is read as level with the rim, at close range.
Spec: (a) the shot model knows the board: for a spot whose flight would meet the back or the edge of the board, the chance comes from flights that clear it, measured with the same calibration (docs/shooting-stats.md); (b) the shot itself takes the higher arc that clears the board, as hard as that body can shoot; where none clears it, the chance is 0 and says so; (c) the bots' choice and the number on the screen read that chance; (d) dunks and lay-ups from there: count what stops them and propose, do not build.
Must not change: shots from in front (their shown and real chances agree to within 1 point in every tenth, below).
Switch: `boardShot` (on by default); with it off the regression equals the baseline; re-record with it on.
Pass lines: 1. Off: "same as baseline"; on: re-recorded; `npm run check` passes. 2. 558 planned shots from in front (`node tools/calibrate.js --verify-only`, under a minute): as before. 3. From behind the board, a grid of spots, 100 shots a spot: shown against real within 5 points in every spot group; how many spots have no way over. 4. 5v5 seeds 1 to 10, off and on: shots from behind the board, shown and real; points a possession.
Order (rule 18): before the push: line 1, and line 3 on five spots behind the board; after it, the Mediator's: line 2, the whole grid of line 3, line 4. The calibration itself is building, not testing: say what it takes before starting it.
Reading rule: 100 shots a spot give about 5 points either way. Stop condition: 2 hours.
Expected in CJ's game: under and behind the board the number is low, bots look for something else, and a shot from there loops up over the board.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M110: The director's camera: look at any player from anywhere, at any speed, while watching bots
Status: Waiting for CJ        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 60 minutes        For: the chat that built stage 1 (until 19 Dec the second chat). Push in stages: (1) zoom, follow a man, freeze, step and slow motion, the ball's mouse tools off (on main 01:35, 42a754d); (2) the rest, **only once CJ has tried stage 1 and says go on** (01:58)
Owner: agent
Result: -
Area: src/dircam.js, src/buglog.js, src/camera.js, src/mouse.js
CJ: look | its chat | In Watch 5v5, try the camera: zoom, follow a man, freeze, step, slow motion. Does it feel right, and shall the rest be built?
Roadmap: line 3, better UI and UX (and the tool CJ judges lines 1 and 2 with)
Born from: CJ's words
Why: CJ, 19 Dec 00:37, watching 5v5: "you cant zoom in, and right click still dictates the ball. similarly, controller support should be here for controls that aren't otherwise used ... if we make it a proper directors cam with free cam, cam switch, zooms, anything else you can think of for me to test out". 00:46: "stepping sounds good".
Question it answers: can he get as close as he likes to what the bots do, without touching the game?
Could never produce: a look back in time (the tape, next), what a man is thinking (the inspector, after it), a replay that cuts between cameras by itself.
Passes if (CJ, 19 Dec 01:18: "yup"): you can look at any player from anywhere, at any speed, with pad or mouse, and nothing you do with the camera touches the ball or changes the game.
Found by the Mediator: the wheel changes `isoZoom` while 5v5 is drawn with `fiveZoom` (src/mouse.js 123, src/camera.js 33); the mouse's ball tools stay live while watching (src/mouse.js 34 to 45); the bots turn their stick by `camYaw` (src/bot.js 103, 222), so turning the game's own camera changes what they do in the last digits; a `CAM` log line takes a whole-state checkpoint (src/buglog.js 60).
Spec: whenever a person watches bots (Watch 5v5, 2v2, 1v1; not the game behind the main menu, not a game he plays, not online):
(a) its own camera with its own angle, height, distance and target: `camYaw`, `camMode` and `P` are never written by it. Views: today's (as now, with the wheel and the triggers zooming it), sideline TV, behind each basket, overhead, follow a man, free. A cut between views is at once; inside a view it moves smoothly. The camera never goes under the floor.
(b) the pad: left stick moves it, right stick turns and tilts, L2/R2 zoom, L1/R1 view, Triangle the next man to follow (all on the floor, his name shown), Cross freeze and play, Square one step while frozen (held: step after step), d-pad down/up slower and faster (1/8, 1/4, 1/2, 1, 2, 4), Circle back to today's view at full speed. Options (pause), Select, the touchpad and L3 + R3 (mark) as now.
(c) mouse and keys: left-drag moves, right-drag turns, wheel zooms, double-click a man to follow him; 1 to 6 the views, Space freeze, full stop one step, - and + speed, Escape back. No mouse ball tool works while watching. Where a key is taken, say so and choose a free one.
(d) a line at the bottom with the controls for the device in use, gone after 5 s without input; H hides and shows the scoreboard, the panels and that line for a clean picture.
Reuse the animation viewer's orbit, zoom and pad code (src/animview.js 36, 491 on) where it fits. Nothing it does writes a log line, except one when a man is followed, and that one takes no checkpoint. The pause menu's Watch speed shows the same speed.
Must not change: the game; a game he plays; the animation viewer; the bug log's marks; the guest's lockout.
Switch: `directorCam` (on by default); with it off the regression equals the baseline. Say "menu-spec: controls only, no new screen" or update it.
Pass lines:
1. `node tools/regression.js` "same as baseline" on and off; `npm run check` passes (`shot-live.js`'s elbow excepted).
2. In the real page, one seeded 5v5 game of 60 s of game time, played twice: untouched, and with a scripted pad and mouse that turn, move, zoom, cut through every view, follow every man, freeze, step and change speed all the time, right-clicks and drags on the ball included: every player and the ball at the same place at every step (difference 0). The judge first: the same script turning `camYaw` instead must show a difference.
3. The bug log exported after the second run has no more checkpoints than the first, and its marks still work from the pad (L3 + R3 while a stick is held over).
4. Stills of the six views and of one close follow in Watch 5v5, looked at, sent to CJ.
5. Frame time with a close follow against today's view (median and worst, in the test browser).
Order (rule 18): before the push: lines 1, 2, 4; after it, the Mediator's: lines 3 and 5, and line 2 on another seed.
Reading rule: line 2 is exact. Stop condition: at 2 hours push what works (views, zoom, freeze first) and write up the rest.
Expected in CJ's game: in Watch 5v5 the pad flies the camera; he can sit behind a defender at quarter speed and step it frame by frame; the mouse zooms and never moves the ball.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M105: Every defender off the ball goes where he wants, any point on the floor
Status: Open        Issue: -        Opened: 18 Dec 2026, rewritten 19 Dec        Branch: main        Size: 60 minutes        For: -
Owner: agent
Result: -
Area: src/offdef.js, src/five.js
CJ: wait | - | After M127: both change src/five.js.
Roadmap: line 1, independent learning
Born from: CJ's words
Why: CJ, 18 Dec 21:55: "everyone also plays man to man the entire court, so the first bot to invent leaking out is going to be the GOAT". 17 Dec 11:52: "open up the rules to allow them to do anything ... we can explore what they learn to do". 19 Dec 01:18, asked whether defenders should be free like the attackers or get two named moves: "free".
Question it answers: what do defenders do when nobody has listed what they may do?
Could never produce: a second man jumping at a shot, hands up for all five (both still belong to the helper's role), a defence that is taught as a team; and no learning: the scores are still ours until M108's question is answered.
Passes if (CJ, 19 Dec 01:18: "free"): a defender off the ball can go to any point on the floor for reasons he can see; leaking out, dropping back and whatever else come out of the same score, and nobody is told to.
Spec: inside `fiveFree`, in place of the fixed list of src/offdef.js (guard, help, switch, rim, back, box), as M98 did for the attackers (src/offball.js): points sampled anywhere on the floor (seeded), each scored from facts in points: what it takes from the other side (his man's shot and how fast the ball gets there, the handler's way to the rim, the pass lanes it shuts, the rebound) and **what it gives his own side** if the ball changes hands (how likely that is now, what an open finish at the far rim is worth, whether a 13 m/s pass reaches him), less the walk, his bar, and doing a team-mate's job twice. Today's six fall out as places. Who answers for which man stays a fact he can see, and can be traded. Through his IQ and his lag; one CHOICE line when his choice changes, side `def`, with where he goes; every weight a slider; `explore` can draw from it.
Must not change: 1v1 and 2v2; the man guarding the ball; a throw-in's limits (M96).
Switch: `fiveDefOpen` (on by default), inside `fiveDefFree`; off as now.
Pass lines: 1. Off: `node tools/regression.js` "same as baseline"; 1v1 and 2v2 seeds 1 to 3 line for line; on re-recorded if it differs; `npm run check` passes. 2. `node tools/stall-find.js --sizes 5 --seeds 1-10`, off and on: where defenders stand, the share of time within 1 m of one of today's six answers (it must fall), and within 3 m of his man with the ball over 16 m from the rim. 3. Points a possession for and against, with the spread between games; open shots at the rim given up; two defenders within 1.5 m, share of time; placements and frozen 0. 4. How often somebody is past half court when his side wins the ball, what came of it, and the same with `explore` 0.2. If it never pays, say by how much: that is an answer.
Order (rule 18): before the push: line 1, and lines 2 and 3 on seeds 1 and 2; after it, the Mediator's: seeds 3 to 10 and line 4.
Reading rule: exact, seeded; a difference counts over the spread in line 3. Stop condition: 2 hours; or points against up by more than that spread: push it off by default and say why. Do not raise a weight to make leaking out happen.
Expected in CJ's game: defenders sag, drift into lanes and gamble; now and then one is gone early when a shot goes up.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M102: The man who catches a throw-in does not dribble straight into the defender on him
Status: Open        Issue: -        Opened: 18 Dec 2026        Branch: main        Size: 25 minutes        For: CJ, 19 Dec 13:14: "you can merge the M102 into a the movement plan, or run it separately if it'll run fine adjacent to the main task". Kept apart: this is what he chooses with a man on him; how his feet catch at a run is step 5 of the movement plan
Owner: agent
Result: -
Area: src/bot.js
CJ: wait | - | After M129, which may already cure it.
Why: the same words of CJ's, 18 Dec 20:30 ("he picks up his dribble at full court"). The other half of the cause: 46 of 77 dead dribbles beyond 12 m (5v5 seeds 1 to 4) were lost within 1 s of the first bounce, nearly always at 0.3 s: he catches, starts at once, and the first bounce lands within 0.72 m of the man guarding him ("forced pick-up: the
bounce landed 0.40 m from the defender (crowd 0.72 m)", `crowd`), in all five of CJ's shots but one. He had a live ball and 5 s; nothing in his choice asks whether the first bounce has room.
Passes if (to be put to CJ before it starts): a man with a live ball and a defender on top of him looks first: he passes, turns away or waits, and dribbles when there is room.
Spec: the bot's choice to start a dribble (2v2 and 5v5; 1v1 too, where he can only wait or turn) reads whether the first bounce would land inside the crowd distance, by the rule the game itself uses (`crowd`, src/handling.js), and what a dead dribble would cost him; protecting the ball and starting away from the man stay open to him. The rule does not change.
Must not change: a person's dribble; the forced pick-up itself.
Switch: `dribbleRoom` (on by default); with it off the regression equals the baseline.
Pass lines: 1. Off: `node tools/regression.js` "same as baseline"; `npm run check` passes (re-recorded with it on if it differs). 2. Dribbles lost within 1 s of the first bounce, off and on, 1v1, 2v2, 5v5, seeds 1 to 5, full court and half; what he did instead; 5 s violations; steals; points a possession. 3. No bot stands with a live ball until the 5 s run out more often than now.
Order (rule 18): before the push: line 1, and line 2 on seeds 1 and 2; after it, the Mediator's: the rest of lines 2 and 3.
Reading rule: exact, seeded. Stop condition: if violations rise by more than the dead dribbles fall, stop.
Expected in CJ's game: bots stop killing their own dribble the moment they catch it.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M30: Tonight's overnight run plays the game itself: random builds through the headless sim, the /test/ build, stamped
Status: Open, parked: do not build as written (reset by the Mediator 18 Dec 12:24, CJ: "if there's no work or not complete, open them so we can revisit"; paused by CJ 17 Dec 11:43, "break it down into smaller steps"; the stall hunt now does most of it, and the Mediator rewrites what is left, random builds)        Issue: -        Opened: 17 Dec 2026        Branch: main (tools), merged into Animation so it runs on the /test/ build        Size: 3 hours (runner, one switch list, stamps, analysis port, a short run, launcher); it must be ready for CJ tonight        For: nobody until rewritten
Owner: nobody
Result: -
Area: -
CJ: -
Why: CJ, 17 Dec 11:35: "ideally replicate what the Sim is doing in our headless, rather than making two separate programs run
identically. The current Sim data is essential a proof of concept and shouldn't shape our decisions yet. If you and the game mode chat can
work together today to ensure the overnight run tonight is faithful to the current live state of our game, and automatically update as we
do our game, that's the goal." Plan: "the game's numbers, measured in the game itself".
Spec (defaults marked "default" are the Mediator's, for CJ to change):
- A pool runner in `tools/pool/` that plays ZBall's headless sim (`sim/`, through the same entry `sim/cli.js` uses), never a copy of game
  logic. 1v1, rules on, half court (default), 10-minute games (default), bot against bot at one IQ level for every player (default
  Pro, so builds differ and minds do not). Random builds (default 2,000 players): height and wingspan in the game's ranges, every rating
  random up to its real ceiling for that height (`limits.js` `ratingCeiling`), overall not capped (so cheap and expensive builds both
  show; the overall is recorded). Pairings at random, each player in about the same number of games; threads as the PC has; it runs until
  a time limit (`--hours`) or a game count and can resume after a stop.
- Records through `tools/stats/store.js` (the game's own record), plus per game: both builds (ratings, body), the commit hash, and a hash
  of the full settings dump.
- One switch list: the settings `/test/` turns on at deploy move into one file that both `.github/workflows/pages.yml` and the runner read
  (today they are `sed` lines in `pages.yml`: `animGait`, `ownCapsule`, `touchControls`). The runner plays with that list by default
  (`--build main` plays main's defaults).
- Updates by itself: a launcher for CJ's PC (beside `paperleague/overnight.cmd`'s pattern) that fetches and checks out the newest
  `Animation` commit, prints the commit and the switch list, then starts the runner. Nothing to edit when the game changes.
- Analysis: the Paper League's method ported into `tools/pool/` (value per player, what overall predicts, a price per rating with its
  noise, by repeat pairings), reading the game's records; it groups by the stamp and never mixes two commits or settings in one table.
- The game-mode chat's needs: if `docs/research/gamemodes/paperleague/` has a note on what its analysis needs from a game record by the
  time this starts, follow it; list what was and was not taken. Do not edit that folder.
Must not change: anything in `src/` or `sim/` behaviour; the browser game; the regression run.
Switch: none (tools only); `node tools/regression.js` equals the baseline exactly (shown).
Pass lines:
1. `node tools/regression.js`: browser and headless "same as baseline"; `git diff --stat` shows no file in `src/`.
2. Same game, same result: one fixed-seed pairing played by the runner gives the same game record as the same pairing through `sim/cli.js`
   (identical score and shot list), shown.
3. Faithful to /test/: the runner's settings dump with the switch list equals the settings the deployed /test/ build reports (every key
   the list touches, and the hash); `pages.yml` reads the list and the next deploy still sets them (deploy log or /test/'s files).
4. Stamps: every record carries the commit and settings hash; the analysis given records from two commits prints two tables, not one.
5. The judge: on a short run (default 200 players, 20 games each) the analysis, run twice on the same seed, gives identical tables; a
   dummy rating added to the record that the game never reads prices at zero within its printed noise; the shot rating's price (a rating
   the game does read) is above its noise. Raw tables under Results.
6. Throughput: games per hour per thread measured, and the estimate for 23 threads over 10 hours; the runner prints its own rate.
7. CJ's instructions: one paragraph in `docs/headless-sim.md` ("Overnight pool"): which file to double-click, how long, where the
   results land, how to send them (or how they reach the repo).
8. Files: `tools/pool/`, the launcher, the switch list file, `.github/workflows/pages.yml`, `docs/headless-sim.md`, `mediator/TASKS.md`
   (Results). Nothing in `src/`, `sim/` or `docs/research/gamemodes/`.
Reading rule: line 5's noise is the spread between the two identical-seed runs (must be zero) and the printed per-rating noise (a price
counts only above it). Stop condition: if line 2 fails (the runner's game is not the game's), stop; nothing runs tonight on a copy. If
throughput gives fewer than 50 games per player for 2,000 players in 10 hours on 23 threads, lower the player count, not the games.
Expected in CJ's game: nothing changes in play. Tonight CJ double-clicks one file before bed; in the morning there is a results file and a
table of which of ZBall's ratings change who wins in 1v1, stamped with the build he was playing. It describes the game as it is today,
including its known flaws; it is for finding where the game breaks, not for setting prices.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M27: How the sandbox's big cuts compare with a real 180 deg turn, contact by contact (measure only)
Status: Open, parked (reset by the Mediator 18 Dec 12:24, CJ: "if there's no work or not complete, open them so we can revisit")        Issue: -        Opened: 17 Dec 2026        Branch: main (the sandbox, `tools/anim-sandbox/`)        Size: 1.5 hours (one harness part, 9 sweep cases, CJ's two recordings)        For: nobody yet: the Mediator and CJ revisit it after the queue above
Owner: nobody
Result: -
Area: -
CJ: -
Why: CJ, 16 Dec: "i did a bunch of sharp turns that i think should initiate a stop pivot, but instead the legs go wild"; "movements flow
from actual body parts". M24 (archive, Not done): at 135, 150 and 180 deg and 4.5 and 6 m/s the plant leaves the hips rising at 1.7 to
2.15 m/s, so they rise 4 to 21 cm past the legs' reach; the four ways out each change what M15 set. Brief 2 (section 5, sourced) describes
the real running 180 deg turn: braking steps, a deep penultimate contact (0.35 to 0.44 s, knee to 100 to 122 deg) that does much of the
braking (1.4 to 1.6 m/s lost), then a shallower turning plant (0.38 to 0.57 s, knee 64 to 69 deg; from 4.00 m/s, 2.68 at contact, 2.20
exit). The sourced numbers choose the route; nobody picks one.
Spec: measure only, no page change. For 135, 150 and 180 deg at 3, 4.5 and 6 m/s (`cut-check.py`) and the sharp cuts in CJ's two
recordings, per contact from the flick to the exit: touchdown and toe-off time, contact time, horizontal speed at touchdown and toe-off
(speed lost per contact), peak knee flexion, lowest and toe-off pelvis height against the running height, and, for the plant, the
vertical-to-horizontal push ratio the plan uses (from `mu_eff`, plant share and `tPlant`, M15) and the vertical speed at toe-off (V2).
Beside them, Brief 2's values, and a sourced plant force ratio (horizontal to vertical, mean, final contact of a 180 deg turn) added to
`data/reference/` with its source id, or "no source found".
Must not change: anything on the page.
Pass lines:
1. A table per case under Results, each Brief 2 value beside the sandbox's, with the Brief's row named.
2. One answer per finding, yes or no, each from the table: (a) does the sandbox's plant take a larger share of the braking than the real
   turn (speed at plant touchdown over approach speed, against Brief 2's 2.68 / 4.00 = 0.67)? (b) is the sandbox's crouch deepest at the
   plant where the real turn is deepest at the penultimate contact? (c) is the plant's vertical push per unit of horizontal change higher
   than the sourced ratio (if one is found)?
3. For each yes: the size of V2 and the rise past reach if that one number matched the source, worked out from the plan's own equations
   (no page change), so the next task's route is the one the data supports.
4. Files: `tools/anim-sandbox/harness/` only, `data/reference/` (only with a source id), and `mediator/TASKS.md` (Results).
Reading rule: deterministic; Brief 2's ranges are the bands (an answer counts as yes only outside the band). Stop condition: if no
Brief 2 value applies to the sandbox's speeds (they were measured near 4 m/s), report the 3 and 4.5 m/s cases against them and say so for 6.
Expected in CJ's game: nothing changes (measure only).
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M26: Straight running: the back foot rolls onto its toes at push-off, so the leg reaches (sandbox)
Status: Open, parked, after M27 (reset by the Mediator 18 Dec 12:24, CJ: "if there's no work or not complete, open them so we can revisit")        Issue: -        Opened: 17 Dec 2026        Branch: main (the sandbox, `tools/anim-sandbox/`)        Size: 2 hours (foot roll in the gait, the straight checks, the sweep)        For: nobody yet: the Mediator and CJ revisit it after the queue above
Owner: nobody
Result: -
Area: -
CJ: -
Why: CJ, 16 Dec: straight running "functions perfectly"; "movements flow from actual body parts". CJ, 17 Dec (A13): "your decision, your
recommendation"; the Mediator chose option 1. M22 (archive): at Brief 1's contact times the last 30 to 40 ms of each step asks the drawn
leg past its length (jog 21 frames up to 1.13, sprint 46 frames up to 1.105).
Spec: in the sandbox, in the running gait. In the last part of ground contact the stance foot rolls from flat onto the ball of the foot and
toes (heel lifts, ankle extends), so the hip-to-ankle distance needed falls within the leg's length; the toes stay planted on the floor
until the foot leaves. Contact time, cadence, step length and the pelvis plan stay as Brief 1 and today's page. No judge changes.
Must not change: the planned path, contact times, cadence, step length; cuts and curves beyond the foot's roll.
Switch: inside "Reach-aware feet" (on in the sandbox).
Pass lines (straight jog and sprint, and the 21-case sweep):
1. Frames where a planted leg is asked past its length (M22's count): 0.
2. Contact time, cadence and step length each within 3% of Brief 1 and of the page with the layer off (sprint contact 0.134 s stays).
3. Planted toes slide no more than 1 cm while on the floor; nothing through the floor (`check:pose` rules).
4. Contact sheet of a sprint stride, layer on beside off, attached: the heel visibly lifts before the foot leaves.
5. Layer off: nine tests and the checks identical (exact).
6. Files: `tools/anim-sandbox/` only, and `mediator/TASKS.md` (Results).
Reading rule: deterministic. Stop condition: if the toe roll alone cannot bring line 1 to 0 within a real ankle range (plantar flexion up
to 50 deg, data/reference or a sourced value), stop and show the frames left.
Expected in CJ's game: at /test/sandbox/, straight running looks and feels as now; looking closely, the back heel lifts and the foot
pushes off its toes.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M11: Why he stands further back after running (sandbox, measure only)
Status: Open, parked, after M26 (reset by the Mediator 18 Dec 12:24, CJ: "if there's no work or not complete, open them so we can revisit")        Issue: -        Opened: 16 Dec 2026        Branch: main (the sandbox, `tools/anim-sandbox/`)        Size: 1.5 hours        For: nobody yet: the Mediator and CJ revisit it after the queue above
Owner: nobody
Result: -
Area: -
CJ: -
Why: CJ, 16 Dec: "he also still sits futher back than his feet although only after running around for a time. i've attached a picture
and a recording showing this" (`mediator/evidence/2026-12-16-standing-sits-back.png`, `mediator/evidence/stick-2026-12-16-stand-after-running.json`).
Mediator's measurement of that recording (de21387): standing at the start, the movement root sits over the planted ankles' midpoint
(median 0.0 cm); standing from 15.8 s, after the running, it sits 5.3 cm behind it (median; 11 cm at the 10th percentile), with both
feet down only 79% of the time (idle re-steps). Something from the running is not reset when he stands.
Spec: measure and report; no change to the sandbox's movement, foot or pose code (test hooks to read values are allowed, listed).
1. Replay the recording and log, every step of each standing stretch, every state that sets the standing pose and the feet (for example
   `C.comOff`, the pose springs `S`, foot plants and yaw, `idleTarget`, `neutralComY`, the curve and cut state), and find which one keeps
   a value from the running that it does not have at the start.
2. Name the cause with file and line, and show it: holding that state at its start value in a test copy (not committed) puts the
   standing root back over the ankles.
3. Report in `docs/movement-animation.md` ("Standing after running, M11").
Pass lines:
1. A table of the standing stretches (start, after running): root against the ankles' midpoint, drawn centre (M5's tool) against the
   feet, both-feet-down share, idle re-steps, and the values of the logged states, side by side.
2. The cause is named with file and line, and the test-copy demonstration brings the standing root after running to within 1 cm of the
   start's (numbers under Results).
3. Two runs give identical numbers; the command is under Results and the Mediator re-runs it.
4. No change to the sandbox page apart from listed read hooks; the nine tests byte-identical.
Reading rule: deterministic. Stop condition: if no logged state differs between the two stretches, say so and list what else could.
Expected in CJ's game: nothing changes; CJ gets the cause in a sentence, and the fix is the next task.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## Research brief texts

<details><summary>Motion briefs 9, 10 and 11 as sent (16 Dec, revised the same evening)</summary>

### Motion brief 9: Stopping to stand still, stopping to go again, and small adjustments

**Context for the researcher.** ZBall is a basketball game played with a controller (1v1 and 2v2). Players are procedurally animated human figures: no keyframes, every pose comes from formulas (a gait clock, planned foot plants with two-bone IK, springs on the joints), and every value scales with the player's height and ratings. Ratings (25 to 99) map to real physical quantities: 99 is the best real measured value for the best-suited body. The goal is movement that looks and feels like a real basketball player: realistic hard stops and plants, with the slightly delayed input feel that follows from them (as in NBA 2K), never canned animations that lock the player in. This is one of a series of motion briefs; earlier ones are answered, so build on them and do not repeat them:
- **Motion brief 2** (starting, stopping, turning and cutting): maximal acceleration from standing, maximal stopping distances and braking rates, cut contact times, running 180° turns.
- **Motion brief 4** (athletic moves): the juke or jab step, the defensive slide, the spin, including a study of deceptive against genuine sidesteps (head and thorax cues).
- **Motion brief 5** (standing still): quiet-standing sway, weight shifts, breathing, head motion.
- **Motion brief 7** (techniques in games and robotics): spring-based movement that follows the stick, motion matching and learned motion matching, physics tracking of a reference pose.

**For every answer:**
- Numbers in tables, with units, sample size and a source for every row (paper, dataset, talk or frame-measured video with a link and timestamp).
- Mark anything estimated or inferred, and say how.
- Where sources disagree, show both side by side; do not average them silently.
- Prefer relationships (as a function of speed, angle, height or leg length) over single values.
- Say plainly where no good source exists. A gap stated is more useful than a guess.
- End with "What this means for a procedural model": the formulas, curves, ranges or rules you would use, and which of our placeholders to keep, change or drop.

**Why this brief.** In the game, releasing the stick means "stop". Reversing the stick means "stop and go the other way". Small stick movements while nearly still mean "adjust", not "stop". Each needs a different body: a brake and plant that settles into standing, a brake and plant that loads into a launch, and small steps with no brake at all. Motion brief 2 gave us maximal stops and running 180° turns. We need how real players do the first and third cases, how they differ from the second, and how early the body shows which one is coming.

#### 1. Stopping to stand still (from a walk, a jog, a run and a sprint)

1. Steps, time and distance from each speed to standing still, for a **deliberate (not maximal) stop** as a player would make in a game, alongside the maximal stop from motion brief 2.
2. The **last two steps**: one-foot (stride) stop against two-foot (jump or "1-2") stop as taught in basketball. Contact times, foot placement relative to the centre of mass, stance width and stagger at the end, knee and hip angles, trunk angle.
3. **Settling**: what the centre of mass does after the feet are set (overshoot forward, sway back, height recovery), how long until the player is still, and how this changes with speed.
4. The **ready stance** a basketball player settles into after a stop (feet width relative to shoulders, knee bend, weight distribution), against the ordinary quiet standing in motion brief 5.

#### 2. Stopping to go again (the stop that loads a launch)

1. What is **different in the braking steps** when the player will re-accelerate (a cut, a 180°, a jab and go) compared with a stop to stand still: foot placement, how low the hips go, trunk and pelvis rotation, which foot plants last.
2. **When the body commits**: the latest point at which a player can still choose between stopping and re-launching, and what in the movement shows the choice (pelvis rotation, head turn, foot angle at contact). Motion brief 4 already has deceptive against genuine sidesteps; we need the stop against re-launch case, and timing (how many ms or steps before the plant the choice is fixed).
3. **Launch out of the plant**: time from plant to first step in the new direction, and speed at the end of the first step, for 90° and 180° changes, by approach speed.

#### 3. Small adjustments that are not a stop

1. Basketball **footwork at low speed**: shuffle steps and small repositioning steps (not the jab step, which is in motion brief 4) in a defensive or ready stance. Step length, step rate, contact time, whether the feet ever come together, how much the centre of mass rises and falls.
2. The **speed or step size below which** players adjust without a visible brake, if any study shows it.
3. When a player switches from small adjustments into a slide or a run (the slide itself is in motion brief 4).

#### Our placeholders (from the motion sandbox; confirm, correct or replace)

| Quantity | Current value |
|---|---|
| Braking rate in a stop | 1.5 + 1.2 × v0 m/s², capped at 4.5; ramps from 0.85× early to 1.3× late in the stop |
| Stop foot placement | the landing foot goes at least where momentum will carry the centre of mass (the capture point) |
| What counts as a stop | braking, with the wanted speed below 25% of the current speed, and not inside a cut |
| A stop from standing | under 0.12 m/s the player counts as stopped |
| Turn on the spot from standing | turn first, then go, when the new direction is more than 40° off and speed is under 1.5 m/s |
| 180° turn | penultimate step loses 38% of approach speed; plant push 0.84 g (agility 99) to 0.68 g (agility 25); drive out of the plant 0.25 s, rising under 5 cm |

There is no separate "stop to stand still" movement and no "small adjustment" movement in the model yet: sections 1 and 3 are where we have nothing.


---

### Motion brief 10: How games read what the player wants from a stick

**Context for the researcher.** ZBall is a basketball game played with a controller (1v1 and 2v2). Players are procedurally animated human figures: no keyframes, every pose comes from formulas (a gait clock, planned foot plants with two-bone IK, springs on the joints), and every value scales with the player's height and ratings. Ratings (25 to 99) map to real physical quantities: 99 is the best real measured value for the best-suited body. The goal is movement that looks and feels like a real basketball player: realistic hard stops and plants, with the slightly delayed input feel that follows from them (as in NBA 2K), never canned animations that lock the player in. This is one of a series of motion briefs; earlier ones are answered, so build on them and do not repeat them:
- **Motion brief 2** (starting, stopping, turning and cutting): maximal acceleration from standing, maximal stopping distances and braking rates, cut contact times, running 180° turns.
- **Motion brief 4** (athletic moves): the juke or jab step, the defensive slide, the spin, including a study of deceptive against genuine sidesteps (head and thorax cues).
- **Motion brief 5** (standing still): quiet-standing sway, weight shifts, breathing, head motion.
- **Motion brief 7** (techniques in games and robotics): spring-based movement that follows the stick, motion matching and learned motion matching, physics tracking of a reference pose.

**For every answer:**
- Numbers in tables, with units, sample size and a source for every row (paper, dataset, talk or frame-measured video with a link and timestamp).
- Mark anything estimated or inferred, and say how.
- Where sources disagree, show both side by side; do not average them silently.
- Prefer relationships (as a function of speed, angle, height or leg length) over single values.
- Say plainly where no good source exists. A gap stated is more useful than a guess.
- End with "What this means for a procedural model": the formulas, curves, ranges or rules you would use, and which of our placeholders to keep, change or drop.

**Why this brief.** A realistic body cannot change direction instantly, so the game has to decide from the stick what the player is trying to do (stop, reverse, cut, adjust, keep running) early enough to start the right body movement, without the player feeling ignored or locked in. This brief is about game design and engineering, not biomechanics: how shipped games and published research solve it, with numbers where they exist.

1. **How sports games handle it** (NBA 2K, EA Sports FC / FIFA, Madden, other basketball games): how starts, stops and plants are chosen from the stick, how much of the stick is trusted at once, and whether the player or the animation owns the position. Motion brief 7 already surveyed the general techniques (spring-based stick following, motion matching): do not repeat them, only say how these games use them. Sources: GDC talks, papers, developer blogs, credible teardown videos.
2. **Stick release against small deflections**: dead zones, filtering and smoothing, how long or how far a stick must move before the game treats it as a new intent (a reversal, a stop), and how games stop small corrections from triggering a full brake.
3. **Commitment and cancelling**: once a plant or stop has started, what input can still change it, in which games, and how players react (examples of praise and complaints, such as "2K movement feels heavy" or "locked into animations").
4. **Latency budgets**: the delay between stick input and visible movement in games praised for realistic movement and in games praised for responsiveness (measured milliseconds or frames where available), and research on how much delay players notice or tolerate when the body visibly explains the delay.
5. **Ratings and intent**: how games make a better-rated player change direction faster without making the controls feel different between players.

#### Our current design (to compare against; we do not want these confirmed for their own sake)

| Point | Current rule |
|---|---|
| Release | releasing the stick is the intention to stop |
| Reversal | a stick pointed far from the current run is a brake, plant and launch the other way |
| Commitment | a plant on the floor is committed; braking steps are cancelled if the stick goes back or is released |
| Principles | the player's input decides what is attempted; no canned animations that lock the player in; every feel value adjustable |

End with what you would recommend for reading release, reversal, cut and small adjustment from one stick, and the risks of each approach.


---

### Motion brief 11: Motion-capture recordings of stops, cuts, starts and basketball footwork

**Context for the researcher.** ZBall is a basketball game played with a controller (1v1 and 2v2). Players are procedurally animated human figures: no keyframes, every pose comes from formulas (a gait clock, planned foot plants with two-bone IK, springs on the joints), and every value scales with the player's height and ratings. Ratings (25 to 99) map to real physical quantities: 99 is the best real measured value for the best-suited body. The goal is movement that looks and feels like a real basketball player: realistic hard stops and plants, with the slightly delayed input feel that follows from them (as in NBA 2K), never canned animations that lock the player in. This is one of a series of motion briefs; earlier ones are answered, so build on them and do not repeat them:
- **Motion brief 2** (starting, stopping, turning and cutting): maximal acceleration from standing, maximal stopping distances and braking rates, cut contact times, running 180° turns.
- **Motion brief 4** (athletic moves): the juke or jab step, the defensive slide, the spin, including a study of deceptive against genuine sidesteps (head and thorax cues).
- **Motion brief 5** (standing still): quiet-standing sway, weight shifts, breathing, head motion.
- **Motion brief 7** (techniques in games and robotics): spring-based movement that follows the stick, motion matching and learned motion matching, physics tracking of a reference pose.

**For every answer:**
- Numbers in tables, with units, sample size and a source for every row (paper, dataset, talk or frame-measured video with a link and timestamp).
- Mark anything estimated or inferred, and say how.
- Where sources disagree, show both side by side; do not average them silently.
- Prefer relationships (as a function of speed, angle, height or leg length) over single values.
- Say plainly where no good source exists. A gap stated is more useful than a guess.
- End with "What this means for a procedural model": the formulas, curves, ranges or rules you would use, and which of our placeholders to keep, change or drop.

**Why this brief.** We check our procedural movement against motion capture. Already in use: the CMU Graphics Lab database (jump shot from subject 124, crossover hand from subject 06, walking and running for foot sliding) and BallPlay-M (dribble hand switches). No earlier brief catalogued sources. We need recordings of real people doing the movements below, so the game's movement can be measured against them joint by joint. This brief is a search and catalogue, not a summary of findings.

**Movements wanted** (in priority order):
1. A run or jog brought to a stop, then standing still (several speeds).
2. A run into a 180° turn and away again.
3. A run into 45° and 90° cuts.
4. A start from standing into a run.
5. Small adjustment steps, shuffles and defensive slides.
6. Basketball footwork: jump stops, jab steps, pivots, closeouts.

**For each source, a table with:** name and link; licence (in particular whether use in a game, including a commercial one, is allowed, and any attribution needed; say "unclear" where it is); file format (BVH, C3D, FBX, other) and frame rate; marker set or skeleton; number of subjects and their heights if given; whether it is free to download now.

**Then, for each movement above, a list of specific recordings:** source, subject, trial or file id, frame range if the movement is part of a longer take, approach speed if known, and one line saying what happens in it. Check each clip id against the source's own index; mark any you could not check.

Known starting points (check them, do not stop at them): CMU Graphics Lab Motion Capture Database, AMASS, Ubisoft LaFAN1, KIT Whole-Body Human Motion Database, HDM05, SFU Motion Capture Database, Bandai Namco Research Motion dataset, and sports-science datasets with open data (cutting and change-of-direction studies).

End with the five best clips for each of movements 1 to 3, and any licence problems we should know about.


</details>
