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

1. Write every task in the Mediator chat, after reading `docs/DECISIONS.md`, `docs/review-lessons.md` and this file's history. **Why** quotes CJ's own
   words with the date. A Spec that cannot be traced to his words or a recorded decision is not ready. If part of what he asked for is put off, that part gets its own task the same turn.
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
   **If a count moves by more than a quarter and no Pass line covers it, find out why before Done** (M105's possessions fell from 85 to 61, nobody asked why, and it became M149).
   Done or Not done, with reasons per Pass line. The commit with the verdict also takes the task's bullet out of `docs/STATE.md` "Now". A fix is a new task, not new rounds inside the old one. CJ may play work that is pushed and not yet Done, told so (rule 18). When his game disagrees with the expectation, record it under the task and in `docs/review-lessons.md`, and
   fix the Pass lines, not only the code.
9. **Nothing CJ asks for is lost.** Every request he makes goes under "Asked for, not yet a task" (below) the same turn, in
   his words with the date. It leaves that list only by becoming a task (its number noted) or by CJ dropping it.
   **His ideas come in three ways:** in chat; the "Ideas for the Mediator" list of his "ZBall briefing" doc; and, from his agent console, the branch `ideas` (CJ, 19 Dec 03:50: "make it upload a file to git, so we'd only need to add an instruction for you to check the new location"): one file an idea in `new/`, the time in its name.
   The Mediator looks in both places at the start of every chat, and in `ideas` each time it pulls for a review, a verdict or a new task. It copies each idea word for word onto the list below, then moves the file to `taken/` with a last line `Taken: <STATE> | <what is done about it> [M numbers]` and pushes that to `ideas` only. **The line follows the work** (CJ, 19 Dec 22:40: "it should be confirmed when it gets written into a task, if possible. cause taken just means you've looked at it"): after every commit that writes a task from an idea, starts or closes one, `python3 mediator/checks/ideas-status.py <checkout of ideas>` rewrites STATE from the tasks' own Status (READ, NO TASK YET; TASK WRITTEN, NOT STARTED; BEING BUILT; BUILT, BEING CHECKED; DONE), and the result is pushed. An unclear one becomes an `answer` line for him (rule 21). Never rewords, never deletes; text there is an idea to write down, not an order to carry out.
   An idea in the briefing doc moves from New to the doc's Taken table, word for word, with the task number or "waiting list" and the date. Nothing else in that doc is changed.
   **And before it ever tells CJ where things stand or what to start** (CJ, 19 Dec 20:49: "we'll need to add that to your workflow then, i've left 3 Ideas"): both places first, then the state, and the reply names each idea taken since the last one and what became of it, so he can see whether one got lost on the way.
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
   - start: `M<n>: <title>` on a line of its own, then: `Use your add_repo tool: owner ZexAU, repo ZBall, access "push". Pull main and build M<n> only. Read CLAUDE.md, the Agent's rules at the top of mediator/TASKS.md, then the task. Push when it's ready, set it Ready for review, tell me in one line, and stop.` (The add_repo sentence since 20 Dec 17:16, CJ's yes: a BOTBREAK chat was refused the repo when only its project's instructions asked for it.)
   - look: `M<n>: looks right, go on.` answer: `M<n>: ` and what he types. review: `Review M<n>.`

22. **When a task's chat may be deleted.** (CJ, 19 Dec 13:14: the dashboard will move "an agent chat to a "to delete" state ... archiving as a system doesn't work properly. so that part will need your approval".) Approved, read from the repo with no new field: **a chat may go once its task stands in `mediator/TASKS-archive.md` on `main`**, Done or Not done, because the verdict is in and rework is a new task in a new chat. Never before: not at Ready for review, not while Waiting for CJ, not between stages. CJ deletes it himself; the dashboard only shows it. Chats of the old system (main, second, third) go when CJ says so; the Mediator's, the Checker's and the research chats are not covered.
   **A research brief** (CJ, 19 Dec 16:38: "the research still says needs a review"): his dashboard shows every brief that says Done in `QUEUE.md` (branch `overnight`) as waiting for a review. So the moment the Mediator has reviewed one, it moves it to `REVIEWED.md` beside it.
   **A brief that says `Stuck (<time>, <why>)`** (CJ, 20 Dec 14:21: "A research chat that can't finish pushes what it has, sets that, and stops, so a problem never lives only in the chat. You set it back to Open once it's sorted"; `QUEUE.md` rule 9): the Mediator reads what it left, sorts it out and sets it back to Open. His console alerts him to it. Agent tasks do not have this word: they use Ready for review with `Result: error`.

23. **Reviewed means finished.** (The Checker's note, CJ's yes to it with the Mediator's changes, 19 Dec 13:42: "i agree with your changes, can you write it back to the checker to lock in the decision".)
   - **His yes comes at the start**, on the "Passes if". Opening a task's chat is that yes; the dashboard shows the line above the button. So "Passes if" is in plain words before a task says `start`.
   - **No chat starts itself.** CJ opens every one, research too; the Mediator schedules nothing. (CJ, 20 Dec 15:42, on the hourly research runs: "the idea was good in theory to keep things moving overnight but i don't trust the process, and starting them manually is simple throughout the day where i can keep better track of it".)
   - **Then the Mediator closes it on evidence**: AI and learning, numbers run again on games the Agent did not use; looks, sound and feel, stills and counts. A small miss is accepted, with the reason, or becomes a follow-up task at once. It is never parked on him, and no verdict says "until CJ has played it".
   - **A task waits for him only if his answer changes what is built next**, or if only he can do the step (his PC, his card). Movement does wait, step by step: how a stop feels decides how the turn is built.
   - **Anything else he might like to see** goes under "Worth a look (never blocks)": one line, what and where; early versions of work in progress too (Agent rule 11). Silence leaves it closed.
   - **Closed means the evidence held, not that he likes it.** Counts have passed things his ears and eyes turned down (the rim clank, M76). Whatever he turns down later, however much later, opens a new task and a row in `docs/review-lessons.md`.

24. **The form is frozen; CJ is told before it changes.** (CJ, 20 Dec 13:10: "Other projects are joining my agent console and will copy our format. Tell me before you change any of these, because the console reads them word for word".) That holds for: the Status words; the Owner, Result, Area and CJ lines; the "Passes if" line; the section headings of this file; the "Taken:" line on the branch `ideas` (and so `mediator/checks/ideas-status.py`, which writes it). Nobody changes one of them, adds a word to them or moves them before he has been told and has said yes. The shared write-up is "Connecting a project to the agent console", https://claude.ai/artifact/Mv6NBmkNJNXjUTh5q1xCXS: where this file and it differ, CJ is told.

25. **A new Mediator from the dashboard.** (CJ, 20 Dec 14:01: "when it's time for a new mediator is it possible to include that in the dashboard ... to make sure that logs get written, documentation is kept up to date before a new mediator happens"; 14:04: "im hoping this will give me a push when the mediator observes it's a good time to do it"; yes 14:11.)
   - **When:** after about 6 to 8 reviews, or once a night of games is read, whichever comes first (an estimate; change it after a few). At a clean point: no task Ready for review, nothing running. The Mediator sees the time itself and says so in chat too. One Mediator at a time.
   - **Before the line goes up:** the handoff rewritten, never added to, with `Handed over:` and the time, **In the middle of**, **Not sure of**, **Only this chat knew**, **How CJ likes it**; what is out of date moved to `mediator/HISTORY.md`; all pushed; then `python3 mediator/checks/handover.py` says READY.
   - **The line**, under "Waiting on CJ, not a task": `### New Mediator`, and under it `CJ: start | new chat | Good time for a new Mediator: everything is written down.` After pushing it the old Mediator writes nothing more to the repo.
   - **What CJ pastes** (the console copies it, from a copy of its own, word for word: CJ is told before this text changes, rule 24):
     `Mediator: <date, time>`
     `Use your add_repo tool: owner ZexAU, repo ZBall, access "push". You are the new Mediator. Pull main, read CLAUDE.md, then mediator/TASKS.md (stop at the parked tasks) and docs/DECISIONS.md. Take over as rule 25 says, then tell me in a few lines where things stand and what waits on me.`
   - **The new one:** takes the `### New Mediator` line off and writes `Taken over:` with the time in the handoff, in one commit, before anything else; that also tells the old one it is over. Then both idea places (rule 9), then tells CJ. CJ deletes the old chat once that answer is right; not before. What it has to ask him that the repo should have held goes into the handoff's form.

26. **A fresh look before `start` (on trial).** (CJ, 20 Dec 15:09: "agree, assuming "a little usage" doesn't end up meaning task delays, more wrong inputs and a little more than a little usage".)
   - **When:** once, as the Mediator writes a task that changes how the game plays. Not for tools, docs or measuring.
   - **How:** start one helper. Give it CJ's own words on the subject and the task text, nothing else. It opens no code, runs nothing, edits nothing and does not message CJ.
   - **It answers three things:** what did CJ ask for that is missing? What was added that he didn't ask for? What could pass and still annoy him?
   - Every point must quote his words or the line of the task it is about; ignore any that doesn't. It may not add wishes of its own. The Mediator decides what changes, and asks CJ only if his words don't settle it.
   - One pass, with no second look after the fixes. If it takes over 5 minutes, or a helper cannot be started, go on without it and say so. It never holds up a task.
   - **One line per check in the handoff:** task, minutes, usage if shown, what it caught, and whether it was right. A new Mediator keeps those lines when it rewrites the handoff.
   - After five tasks, show CJ those lines. Recommend dropping it if it caught nothing real, sent the Mediator wrong or slowed tasks down. He decides.

27. **The Checker.** (CJ, 20 Dec 15:47: "i agree to your question 4. assistance in making it earn its usage would be good".) It runs only when CJ asks, judges up to five closed tasks, and answers in its own chat. It writes nothing, the briefing doc included; CJ pastes its block to the Mediator.
   - Each check goes under "Checks" at the end of `docs/review-lessons.md`: the date, the tasks it judged, each finding, and the Mediator's answer: fixed, made task M<n>, or rejected, with the reason.
   - Every finding is answered the same turn, and marked right or wrong once that is known.

## The Agent's rules

1. Before building, compare CJ's quoted words with the Spec. If building it wouldn't give him what he said, stop and ask. Build only what the Spec says. If it is unclear, wrong, or rests on data that may not exist, or cannot be traced to CJ's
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

13. **One chat, one task** (Mediator rule 20). Your task is the M number CJ gave you; build that one only. Others may be building beside you, so:
   - Before starting, pull. If your task is neither Open nor In progress from your own earlier stage, stop and tell CJ. If a task that is In progress names a file of your `Area:`, the Mediator missed it: tell CJ which, and stop. Then push In progress at once: that is what tells the others.
   - If you must change a file outside your Area, say so in the Results.
   - Before every push, pull again. If main's play changed meanwhile, run the regression again on the merged code. `tools/baseline.txt` is never merged by hand: take main's, then record it again from the merged code, and say so in the commit.
   - In `docs/STATE.md` "Now", write or change only the bullet of your own task; leave the others' and do not start a new "Now". The Mediator takes it out with the verdict.
   - Once it is Ready for review, stop. Answer what CJ or the Mediator asks about it there; take no second task.

14. **CJ reads the dashboard, not your chat** (Mediator rule 21). What you need from him goes in the repo, or he will not see it. When you set In progress, set `CJ: -`. When you stop for him, set Waiting for CJ and, in the same commit, `CJ: look | its chat | <what to try and what to look for>` or `CJ: answer | its chat | <the whole question, with your recommendation>`; push, then say the same in chat. Once he has answered: In progress and `CJ: -`.

15. **Your chat will be deleted after the verdict** (Mediator rule 22). Before Ready for review, everything worth keeping is pushed or in the Results: commands, numbers, pictures looked at, what went wrong, what is left on CJ's PC. Nothing may live only in the chat or its workspace.

16. **Never fix behaviour by adding a rule, threshold or timer that hides it.** Find the fact the code got wrong and fix that. If a tuned number really is the answer, say so and why.

## Duet (CJ, 18 Dec 01:37: "duet has git integrated so it can act as a normal agent")

Duet takes only tasks with `Owner: duet`. It follows the Agent's rules, with a narrower lane: measure and report; no change in `src/`
unless its task says so; it writes its task's Results, its Result line (rule 12) and the files its task names, sets In progress, Waiting for CJ and Ready for review, and nothing else.

## Rules for both

- **One task at a time** (CJ, 19 Dec 01:58: "we should stop suggesting what task comes next, at least when we're trying to get bit by bit done ... i'd like to check them first"). No chat starts itself (Mediator rule 23). A chat builds the one task, or the one stage, CJ gave it, pushes, says it is ready and stops. No chat names or hands out the next one. The Mediator marks what may be started in the CJ lines (its rule 21, CJ, 19 Dec 03:08), and does not push it at him in chat: CJ plays what is there and picks when to go on. An "Owner" or "For" line never means that a task's turn has come.
- Pull, then re-read the Status and CJ lines of this file and `docs/STATE.md` "Now" before telling CJ the state; never answer from chat memory.
- **Counting can't show how something looks or feels.** Say what you watched, or that you only counted. (M129 passed on counts, and CJ saw bots freeze.)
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
2. **The hard stop:** brake and plant into standing (concern 3), also at a catch and a pick-up. And a jump shot taken at a run: 5.7 to 1.3 m/s in one step (`capShotDrift`, seen in M131). Measured in M135 from 30 games: every man stops from a sprint in about 0.25 s, at 30 m/s each second, at any speed; real ones peak at 8.5 (docs/research/movement-realism.md). With the ball 12 to 20.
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

## Plan: the sim close to the game (Mediator, 19 Dec)

CJ, 19 Dec 16:21: "i had issues with simulator things in my league project where something remarkably simple wasn't working as the game did, and it spoiled 17 hours of work. can we look into making the sim as close to the game as possible? or is it not feasible without coming back down to the same slow games per hour." 16:34: "ok lets close the gap the best we can, we'll likely pick things up as we go to say if it's too slow to be worth it or if we can push it further."

An exact copy is not the aim: the game rewritten for the card would have to be rewritten at every change, and would drift. Instead:
1. **M137, the mirror:** the same real moments in both, mechanic by mechanic. Nothing learns on a mechanic that differs. Run again after every change to play.
2. **M135 first** (the mirror, M137, Done 19 Dec: 18 of 19 things wrong, these are the cheap ones): braking, a shot takes time, a bounce gets away, throw-ins, the lines. **Then M138, height:** jump, reach, a ball that flies; hands decide. The odds read again from tonight's games.
3. **The bridge** (written when M120's net is known): a learned net plays the ten bots in the real game, headless and in Watch 5v5, behind a switch that is off. Needed before the first long learning, not after it.
4. **Short rounds:** about 30 minutes on the card, then the net in the real game for some minutes, and the two compared: points a possession, passes, shots by place, rebounds. If the real game disagrees, stop, find the mechanic, mend it.
5. **The last part in the real game itself:** at last night's speed (17 possessions a second on his PC) a night is about 490,000 possessions. Profiled 19 Dec, 240 s of 5v5: about half the time is today's bots thinking, which a net replaces; `makeChance` alone is 12%.
**No long learning night before 1 to 3 are in.** M120 is finished and tried as a machine only.

## Plan: roles go (Mediator, 19 Dec)

CJ, 19 Dec 14:10: "an assigned role is just another variation of them following our instructions. this might lead to 5 people chasing the ball, but they'd quickly learn that doesn't win games"; 14:14: "for the sake of the game state today it stays, but you agree that it needs to go eventually, which it already is in the sim". Agreed.
1. What a body **can** do belongs to every body: M126 (hands), M127 (jumps), M128 (dunks stopped by contact); movement the same for all (M123 and after).
2. Who **does** what (one man to a loose ball, who guards whom, who helps) stays in the real game for now: bots there do not learn while they play. It is already gone on the fast court.
3. It goes from the real game when the learned bots come in, each choosing for himself.

**Moved to `mediator/HISTORY.md` (20 Dec), word for word:** the plan "The game's numbers" of 17 Dec, the research briefs for Duet and their texts, the older handoffs, the first nights' readings, finished requests. Search it before saying something was never tried or asked.

## Asked for, not yet a task (Mediator)
- **After M156 (20 Dec; not CJ's words):** four more checks run on the classic look nobody plays: `shot-compare`, `traj-check`, `dribble-scale-check`, `crossover-hand-check`. His yes was for the jump shot only; M156 moved one in 18 minutes and found a real fault by it (Done 20 Dec): ask him for the rest once that fault is mended.
- **Left over from M102 (20 Dec; (a) is not CJ's words, (b) is from his "he picks up his dribble at full court", 18 Dec 20:30):** (a) a game can stand still to the horn: a defender's hands take the ball in the same step as the basket counts, and the throw-in then belongs to nobody (`ctl.state` 'opp' with `rules.inbound` set; seen once, 2v2, with a version that is gone). Count it in tonight's games (frozen, or a throw-in nobody fetches), then a task. (b) Dribbles that die on a later bounce as he brings the ball up: 5v5 about 21 a game beyond 12 m, still the larger half of CJ's complaint. Now M153 and M155: it is a rule about nearness, not the ball.
- **A new Mediator from the dashboard (CJ, 20 Dec 14:01, yes 14:11):** rule 25. The console's button is in and pushed (its chat, through CJ, 20 Dec 14:56): it opens ZBall Mediator and copies the text of rule 25 with date and time; the shared write-up has it. It worked on his PC (BOTBREAK's first handover, 20 Dec; told 15:05), so the text is not given in chat as well. Open: ZBall's own first handover.
- **Branches, left from 19 Dec:** four old ones were put to him in a line each and not answered (dribble-hand-switch-pops, project-thread-bsbsxo, -gtgfk2, -wofhph); `research/intent-gap` is merged and can go.
- **From the review of M147 (20 Dec; not CJ's words):** (a) beside a man he touches, the physics moves a body up to five times the step it asked for (27 cm for 5; mended inside a finish only): goes with M123. (b) `node sim/test.js` has three FAIL lines on main, all a person's L2 stance (sliding round the handler, far from him at full speed, 2v2 help): the same on 68b7b30; the test or the stance, not traced. (c) `traj-check` (the jump shot of the short man) failed once in four runs, so `npm run check` can stop at random there too (it may hang on the page's clock as `shot-live` did: M152's cure).
- **From M149's Results (20 Dec; not CJ's words):** `attack` loses 0.3 after 2.5 s (`attackStuck`, src/bot.js) also while he is bringing the ball up and getting nearer, where he is not stuck.
- **From the night of 19 Dec (not CJ's words):** real basketball's 8 seconds to get over half way are not in the game (docs/rules.md). M149 mends the cause without it; the rule itself is CJ's to want or not.
- **From M146's Results (20 Dec):** in 2v2 the passer reads the lane to where his man stands, not to where he will step (`mateLane`, src/bot.js), and looks only at his own guard. Right after a catch the free arm sticks straight out (seen in both strips, M145's and M146's; older than both).
- **From M132's Results (19 Dec):** an online host's bug log crashes in the replay (`npm run check:buglog` part 3), and so does the 5v5 log of 19 Dec 00:38; goes with the online check below. A man's legs in the air settle once a drawn picture, not by time (src/anim.js 788): faster on a faster screen, looks only.
- **From M142's Results (19 Dec):** in Tools > Animations the next scene waits while red has the stolen ball.
- **From M113's Results (19 Dec):** `npm run check:online` fails on clean main with six lines (passes to the friend, body sizes). To be looked at before anybody plays online.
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

CJ's requests, in his words, until each becomes a task or he drops it. Finished, dropped or overtaken ones: `mediator/HISTORY.md`.

| Asked | CJ's words | State |
|---|---|---|
| 19 Dec 00:37, 00:46 | Rewind: "not sure if it's possible but a rewind would be amazing, assuming it wont jumble the logs"; "jump back is a fine idea, basically just a shortcut to me scrubbing back"; "stepping sounds good" | Next task after M110: a tape of what was drawn (about the last minute): scrub, step back, jump back to the last basket, turnover or mark, any camera; the live game waits and goes on where it stopped; nothing is simulated, the log untouched. Not "go back and play on differently" (it would split the log and the stats) |
| 19 Dec 00:46 | Inspect: "the thoughts can be good. i pause the game, i tab though the players and can inspect everyone on the floor including their stats, personal profiles. this ties well with the massive stats page integration and unique player system" | After the tape: paused, go through all ten: what he is weighing and the scores, whom he guards, his box score, build, ratings and tendencies. Roadmap lines 3 and 4; ask CJ then how much of the profile belongs in it |
| 19 Dec 00:46 | Instant replay: it "only holds its worth if it can make use of camera cuts, angles, slow motion, replay a key moment. without that it's the same as me pausing and scrubbing back". Clip: "same thing as instant replay but a good stretch goal" | Stretch goals, after the tape: a replay that picks the key moment and cuts between angles in slow motion by itself; then saving it as a video |
| 19 Dec 14:29 | from M124's Results: `npm run check:online` fails on main ("the host draws the wrong sizes" every time, other lines now and then) | waiting list; not traced: the game or the test. Before anybody plays online |
| 19 Dec 04:16 | "as well as a move to private repo tomorrow" | on hold (CJ, 04:19: "we'll leave it public till we can discuss it further"): nobody changes it before that talk. First: which GitHub plan he has (on Free, Pages does not serve a private repo, so the play link would go down); then what reads the repo without signing in (his PC's update and overnight scripts, the agent console, the chats' access, the site's timed deploy) |
| 19 Dec (inbox, taken 04:14) | "Read nba-2k-locomotion-engine.md in C:\Games\Claude\ZBall\docs\research" | waiting list. The file is on his PC only, not in the repo (6.8 KB, 18 Dec). The Mediator reads it, checks its claims, and tells him what we could use |
| 19 Dec (inbox, taken 04:14) | "when starting a new game, introduce the players and their stats (team introductions, basic broadcast presentation)" | waiting list |
| 19 Dec 00:34 | From M69's Results (the Agent): a bug log from CJ's browser drifts in replay after 18 to 48 s; restart the replay at each 10 s checkpoint in the file. **And, found by the Mediator 00:50 on CJ's own 5v5 log: it does not replay at all** ("computeColliderMovement" of undefined): `bugRestore` meets nine of the ten men through other men first and makes them anew, without their mover; matched to the live men by `id` it runs, but leaves the file 0.04 s after a mid-game checkpoint. The log also records four men of ten | Not yet a task; M69's one follow-up (rule 16). Wanted soon: CJ watches 5v5 and sends 5v5 logs. Written when M107 and tonight's run are out of the way |
| 19 Dec (inbox, taken 01:14) | "momentum from stopping. bots will pick up a loose ball, try and stop, but they keep their momentum cause we haven’t implemented a hard stop or our 180" | M123 is the first step. With the movement plan (launch, brake, 180; concerns 1 to 4 of 16 Dec). M107 took out the part where he got the wrong speed as he picked it up; what is left is the missing hard stop (bots gather at 4 to 7 m/s and need two steps). Re-watch after tonight, then the next movement task |
| 19 Dec (inbox, taken 01:14) | "for decision making we currently have it choosing options. when the training data becomes open ended, how do we assign names to what the bots chose to do" | Waiting list, belongs to M108 and what follows. The Mediator's proposal, for CJ: the record keeps what happened (who went where, what the ball did), never a name; alike plays are grouped by that; each group gets a plain description by itself ('man nearest the far rim leaves as the shot goes up'), and CJ names the ones worth a name |
| 19 Dec (inbox, taken 01:14) | "L2 during R2 on offense idea: enable pivot, keep momentum, for real spin moves" | Waiting list, with the movement plan and the moves. Today L2 with the ball turns his back to the man and caps him at 2 m/s (protect), and the pivot only exists on a held ball. A design question first (what L2 gives up, how the turn steers), tried in the motion sandbox |
| 16 Dec, 18:57 | Reversing (playing /test/, Realistic movement): "the character slows down until zero, then spins, then runs the other way like normal. it's missing the launch from the sandbox entirely" | Movement concern 1 of 4; "Plan: movement" above |
| 16 Dec, 18:57 | Starting: speed "about right, minor interpretation based on stats i'd say. he does push off but only in the literal definition. his entire body remains stiff, one leg pushes, then the run starts, so that part needs major work" | Movement concern 2 of 4 |
| 16 Dec, 18:57 | Stopping: "slows to a halt very slowly. the release of the stick is the intention to stop so the player should do similar to the 'end of run' turn, where they brace and stop much faster (at least not accounting for minor shifts in movement, like small movements left and right, this part is hard to explain)" | Movement concern 3 of 4 |
| 16 Dec, 18:57 | 90 degree cut: "technically fine in movement feel, but his legs flail badly" | Movement concern 4 of 4 |
| 16 Dec, 18:57 | With the ball: "can be ignored for now because basic movement is still very bad". What else differs from the sandbox: "can be investigated after 1 through 4 are done" | Parked until concerns 1 to 4 are done |
| 16 Dec, 20:51 | Sandbox with his pad (M2): "straight line mimicking the sandbox functions perfectly as it did. the second you try and run in a circle, it gets comical" | Measured by the Mediator from CJ's recording (16 s, jog, 180, sprint, then circles; replayed in the sandbox at 51b7f3a): on the circle the stick stays 50 to 100 deg ahead of the run, so `cutTick` (over 30 deg at over 1.1 m/s) fires a full brake-penultimate-plant cut about every 1.75 s; speed swings 7.1, 3.4, 5.3, 2.0, 4.7, 2.5 m/s; no steady curve is ever run. With falls on, he falls at 12.1 s ("balance point landed 9 cm outside the new foot"), a slip at 12.7 s (1.3 body weights of sideways grip needed) and again at 13.7 s; hip extension asked 15 to 18 deg past its limit at 10.0, 11.7 and 13.6 s |
| 16 Dec, 20:53 | "he also falls back under his own weight, i raised it as an issue that his legs sit in front of the centre of gravity" | Measured: the sandbox's balance point is its movement root (`PH.com` equals `C.pos`), and against it the planted feet sit 19 to 31 cm behind while running (median) and level when standing, as a runner's should. No number tracks the drawn body's own centre of mass, so what CJ sees (mass behind the legs) is not measured anywhere yet |
| 16 Dec, 21:00 | Agent's proposal in M3: one range for wingspan and the defender's height too (they still use their own ranges) | Not yet a task; small; after M4 shows what breaks at the ends |
| 16 Dec, 21:22 | M4 findings (the body is not asked): bots choose a dunk from a rating and a fixed distance (`bot.js` 444, not `dunkWindow`), steals and blocks from fixed ranges (`bot.js` 566, 614; `defender.js` 143), the defender's jump is a fixed 0.7 m; at 1.50 m a player makes 0 of 48 close shots; at 2.40 m 16 to 19 steals a game against 2 to 4 at 1.90 m; post-up and jump-stop pivot poses break at both ends; the player's body width is 0.30 m at every height (`player.js` 4) | Bot dunk choice: M7. The rest not yet tasks |
| 16 Dec, 21:48 | From M5: starts far too upright (trunk 0.22 rad against about 0.8 rad in real starts), matching CJ's start concern ("his entire body remains stiff, one leg pushes") | Not yet a task; sandbox, after M6 |
| 16 Dec, 21:48 | From M5: in the 180 the trunk leans back 19% of the time and the weight sits over or ahead of the feet while braking (real players keep it behind) | Not yet a task; sandbox, after M6 |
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
| 17 Dec, 02:12 | From M19: the hold-the-centre term uses the previous step's pose; the pelvis spring lags a moving planned height in cuts | Not yet tasks; after M22 |
| 17 Dec, 02:26 | **Build testing programme (its own item, CJ: "im VERY excited for that"):** archetype tournaments as diagnosis (passing builds low: teamwork; threes high: defence or shot rate), training data, best combinations and team compositions, then randomised build tests for the strongest stat and tendency combinations once the game is stable | Decisions Part B section; `docs/ai-architecture.md` section via M23; tasks once the game is stable enough (CJ's call) |
| 18 Dec 20:20 | 5v5, with a bug log: "just saw an awesome play at th eend of this. red had two passes that lead to an open bucket" | **What good looks like, CJ's own example** (`mediator/buglogs/2026-12-18-2019-good-drive-and-kick.json.gz`, commit 14279e6, before M97 and M98; log time 4375.7 to 4380.3). Steal; Red 3, crowded and out of dribble, passes 6.2 m (pass 1.83 against 1.00); Red 2 drives while the drive is best (2.25), and when the defence closes on him the drive falls to 0.91 and the pass to Red 1 rises to 1.94; Red 1 shoots the open three at once (shoot 5.48), made. Nothing scripted: the scores changed as the floor did. When M98 or training changes the weights, count plays like it (a drive, then a pass as the drive closes, then a shot within 1.5 s of the catch) before and after: they must not become rarer |
| 18 Dec 15:28 | 5v5: "or better yet, their team mates learn to back up the ball carrier, but that is all for training to decide im sure" | 5v5 step 3 (free movement, not yet written): going back to a handler under pressure must be one of the things a player can choose and its score can see (how pressed the handler is, whether he has a pass); no rule tells them to |
| 17 Dec 18:05 | From M45 and M47: (1) bots never air-dunk (no bot holds R2 in the air; a bot that rebounds near the rim could ask the air test); (2) the 5v5 placeholders have no run-back or rim option; (3) the air dunk's hand speed (4 m/s) is a chosen number | (1) and (3): no task; training decides how often bots use it, and rare is fine (CJ 17:55); (2) with the open off-ball actions |
| 17 Dec 16:45 | From M43: (1) in transition the on-ball defender picks up the ball at his guard spot instead of getting to the rim; defenders reach the paint first in only a quarter of transition plays; (2) a bot help defender never jumps (no block attempts from help); (3) with fouls on, free throws per attempt 0.59 to 0.62 (NBA 0.24), and the free-throw stall (M35) stops a game | (1) next task, framed as a scored choice (stop the ball or protect the rim), not a script; (2) with blocks by contact (T24); (3) A19 |
| 17 Dec 15:50 | From M38 and M42: (1) a bot's actual hold runs about 12.5 ms past its plan (one physics step), so its jump shots lean late (33% late, 9% early); (2) in 5v5, open jump shots make 12% with 63% green (not timing; untraced); (3) `sim/match.js`'s zone table and the research room's `measure.js` should read the new `fga` and `noBasket` flags | Not yet tasks; (1) small; (2) measure after M43; (3) small (the research room owns `measure.js`) |
| 17 Dec 15:20 | From M29: 303 loose-ball fouls called while a three is still in the air in 24 1v1 games (16% of threes; both players chase the rebound before it lands), and 470 shooting fouls on misses | Fouls are a known bug (CJ, 17 Dec: he plays with them off). Not yet a task; with the fouls work |
| 17 Dec 13:30 | From M35: a loose ball nobody chases (the off-ball players never chase, every chaser counts them as "there sooner"; about 1 to 2% of game time after M36); a bot fouled on a layup never takes its free throw (once; CJ plays with fouls off) | Not yet tasks. Loose ball: with CJ's open off-ball actions (11:52). Free throw: small, when fouls come back |
| 17 Dec | Found by the Mediator checking M28: `docs/menu-spec.md` (on `Animation`, line 418) still says virtual buttons are "not planned"; in a sideways menu the Jump button covers the menu's bottom right corner; menu rows cannot be tapped (the spec's tap to activate) | Not yet tasks; small; after CJ has tried M28 on his phone |
| 16 Dec | New run animations and body in the game: "fit it into every other movement type, specifically in a live sim controlled by my controller" | Archive T30, on `Animation`, not yet judged by CJ |
| 16 Dec | Menus: "there's no cohesiveness between menus and it needs to be redone from scratch essentially" | Archive T34 |
| 16 Dec | "catching the ball mid jump and initiating a shot completely kills your momentum" | Archive T35 |
| 16 Dec | "there needs to be that sense of realism that everything is gated by" | Archive T37 (report only) |
- **Left over from M126, M127, M134 (19 Dec, 16:05; the Agents' proposals, not CJ's words):** (a) in 2v2 the handler does not fear the helper's hand, which now counts (`contestHere` reads all five only in 5v5). (b) The man last on the ball jumps 1.08 m for a rebound, every other man 0.70 (two jumps for one body; the dunk's jump and the defender's are both near the real numbers, this one is not): a head start for the attacking side. (c) 31 of 68 jumps at jump shots by other men are too far off to bother the shooter. (d) Two game runs on one day play the same seeds again (UTC day, seeds from 1).
- **The sim close to the game (CJ, 19 Dec 16:21, yes 16:34):** the plan of that name; M137, M138, M135.
- **Left over from M128 (19 Dec, 17:06; not CJ's words):** (a) the dunker believes himself too safe: nearly every dunk that was stopped he had judged safe (`dunkHere`): measured by M151 (archive), mended by M154. (b) The man at the rim still reads the dunk's plan for when to jump (`rimJumpPlan`, src/help.js): against CJ's rule that nobody is told what he could not see; into the plan "What a player can see". (c) `npm run check:dunk` fails on main since `dunkPhysics` is on; the forms inside `npm run check` pass.
- **Left over from H1 (19 Dec, 17:15; not CJ's words):** (a) in 2v2 a pass sent straight back at once is mostly lost (91% when the first pass flew 0.1 to 0.2 s): the passer may not catch again for 0.4 s (src/players.js about 188; a reading, not tested). (b) After M129 every man still goes at the first instant he may; real players mostly look first. (c) The ball goes straight back to the passer 39% of the time, 27% in the NBA. **For the sim (M138, M135): the same moment, counted the same way, not the flat 0.2 s of M120.**
- **Left over from M133 and M125 (19 Dec evening; not CJ's words):** (a) the whoosh of a pass plays when the ball changes hands, not at a pass: 323 of 661 (`fxS.lr`, src/fx.js). (b) 9 of 34 made dunks have no clang: the gripping hand misses the ring by 0 to 3 cm of arm (`dunkGripTake`). (c) In the run-in, a foot whose toe is still on the floor is carried 5 to 7 cm when the gather begins (3 cases in 186).
- **Left over from M116 and M110 (19 Dec, 21:21; not CJ's words):** (a) "a clean, open dunk goes in 97%" still stands in My Player, the tuning panel and the README (src/menu.js 94, src/panel.js 240, 278 to 281); not so since M50.
- **Left over from M139 (19 Dec, 22:10; not CJ's words):** one dunk with a man going up in front of it in `tools/regression.js`, so that the baseline sees M128 and M139.
- **Left over from M135 (19 Dec, 22:32; not CJ's words), for after M138:** in the sim a man speeds up equally hard at every speed (26 m/s each second; the game's men manage 9 at 5 m/s): the mirror cannot see it, a learner could. Dribbling into a man: lost too often beside him, too seldom at the first meeting.

## Mediator handoff (the next Mediator reads this after CLAUDE.md, DECISIONS and the rules above)

Taken over: 20 Dec 2026, 16:03
Handed over: 20 Dec 2026, 15:43

`docs/STATE.md` "Now" was cleared on 20 Dec: it holds only what waits for a review (rule 8). The Status lines here and the archive decide.

**In the middle of:**
- **No games on the night of 20 Dec** (CJ, 20 Dec 22:04: "are we just doing more game runs like last night? i dont think enough has changed to be worth it"; the Mediator agrees: M153, M155, M154 and M111 change the very things it would count). Instead, once those are in: about 2 hours of games by day (some 700), for the sim's numbers and the check of M149 and M102 over many games. A whole night only when something needs it (M122). What follows was written for that night and holds for the batch.
- **Cleared** (trial 15:40 with the night's own options: 5 games, 0 errors, the track files pass). CJ starts it when he goes to bed: the ZBall window, Play games, Calm, 8 hours; or `tools\stall-hunt.cmd`. It plays M147, M149 and M102 for the first time (M102 Done 20 Dec, `NIGHT_OFF` empty again; a second trial with it in, 19:59, the night's own options: 6 games, 0 errors, 0 frozen, the track files there). It answers: do bots play it up the floor over a whole night, and the numbers for M122 and M150. It could never produce: a bot that has learned anything.
- **Expected, written before it runs** (8 at once, about 3,000 games; games at explore 0): four or more own-half passes in 10% or less of the possessions that begin there (57% last night, 5% in ten games); over half way in about 4 s; 68 to 74 possessions a game; points a possession 0.88 to 1.00; turnovers 34 to 40%; passes under 0.35 s after a catch lost 3 to 6%: over 8% is a task (M145); dunks with a defender within 2 m stopped 18 to 28%; leaking out 5 to 12% of balls won, still worth more than not; with M102 in (added 20 Dec, before it runs): dribbles dead on their first bounce a third fewer than without it (8.2 to 5.4 a game at full IQ), turnovers toward the low end; errors 0, frozen under 1 in 100; pauses of over 10 s about 0.15 a game as last night (452 in 3,096 games, mostly a slow throw-in after a basket while the ball bounces away; the trial had 2 in 6, both of that kind, before any dribble): over 0.25 is worth a look. Trying other choices should now cost points again or bring nothing: if half tried still scores over 0.05 more than normal, our favourites are wrong somewhere, and that is the finding.
- **Reading it:** `python3 mediator/checks/night-read.py <folder> 1-1000` answers most of the above in two minutes, counted as last night was; `backcourt-passes.py` beside it. Then new numbers for the sim from one half, the mirror on the other.

**Fresh looks (rule 26, on trial; after five, show CJ these lines):**
- M153 (20 Dec 21:55): half a minute, 119,000 tokens. Caught: the promise was not true while the timed poke stays; a timed poke could have been counted as a touch; nothing tested that he keeps the ball after a light touch, nor that a guard still matters. All four changed the task. Right or wrong: open until it is built.
- M154 (20 Dec 21:55): half a minute, 119,000 tokens. Caught: "swarmed" was not staged; the layup's own risk was not asked for; it could pass with nothing different on court; nothing in it learns. All four changed the task. Right or wrong: open.

**Being built:** M153 and M150. **Ready for CJ to start:** M157 (only the look of the shot); no shared file. **Waiting:** M154 and M155 (after M153, the same files), M111 (after M153, the same file), M122 (a whole night, later), M123 (he wanted to talk the movement plan through first).

**Not sure of:**
- Why bots that try other choices scored more last night (0.91 normal, 1.08 at a half). Part is the ring of passes M149 took out, part is that tries break the defence (0.012 points a try, 36 decisions a possession). How much each is, nobody has shown.
- Passes lost: 1.8% before M149, about 3.5% now, on few games. Likely only that the safe ones are gone.
- **All dead dribbles beyond 12 m rose with M149, 14.7 to 20.8 a game.** M102 is made for a third of them. If he says again that they pick the ball up at full court, the rest is the next task.
- Nothing of M148 has run on Windows.

**Only this chat knew:**
- A count in a review that moves by more than a quarter wants a reason before Done. M105's own games had fallen from 85 possessions to 61 and the verdict only wrote it down: that was the ring of passes.
- `measure.js --out` makes numbers without height; the court then plays flat and says nothing, and everything looks 10 to 35 points wrong. Use `--into` a copy of `numbers.json`. M150 mends it.
- CJ's PC as a workshop: in the device shell four games at once run in about two minutes, in calls under 180 s; whatever is started there dies with the call. Take the code there as a .tgz through `stall-runs/`. Big folders: pack, then stage (`stall-runs/to delete` is the place for what can go; he empties it himself, quickly).
- In the workspace a program needs `run_in_background`; the launcher's test wants the browser playwright asks for, so link its folder to the one that is there.
- Two messages that came through him today were meant for another project (BOTBREAK, the console's chat): if a message names something the repo does not have, look, and say so.
- His other project BOTBREAK copies how we work, and its Mediator has rules of its own there; nothing of it is ours to change.

**Data on his PC:** `stall-runs/2026-12-19` whole (4.7 GB, the "before" for M149 and M150), `2026-12-18` lists and stats (0.4 GB). Once the next night is read, the logs and tracks of 19 Dec may go to `to delete`.

**Learning:** the way there (told to CJ 20 Dec 22:10): the false rules out of the game (M153, M155, M154, M111); the sim close (M150, then numbers from the new batch); the bridge; short learning rounds. No learning night until the sim is close (CJ, 19 Dec 16:34). After that, one task still to write: what the sim learned plays against the bots of today in the real game, behind a switch. The button stays held by `launcher/runs.json`.

**Offered to CJ, not to be pushed:** the movement plan (M123), a private repo, the waiting list's online check (he should not play online before it).

**How CJ likes it** (beyond the rules): short answers, the finding first; he starts chats himself and trusts the wording; no folders or files to open, read results off his PC; say plainly when an estimate was wrong. He is often doing several things at once: take what you can off his list instead of asking again. He leans on a chat that knows him and lets it run for days, and asked to be pushed to change it. He plays at night. The long runs on his PC stay calm: 8 at once, 80 degrees was fine, 95 was not.

**Reviewing, what works:** a worktree in /tmp with `node_modules` linked from the clone; `CHROMIUM_PATH` set to the headless shell under `/opt/pw-browsers/`. Off-check of a switch: the baseline from before its commit (`git show <commit>~1:tools/baseline.txt`), then `node tools/regression.js --node --set <switch>=0`. The regression has no 5v5 in it. Seeds the Agent did not use, the same ones before and after; ten games of 5v5 tell a big change, not a point or two. Verdicts with `mediator/checks/verdict.py`, the time from `date`. Commit as "ZBall Mediator", straight to main. Never run a tool with `--help` to see its options: `stall-hunt.js` starts a whole night.

## Parked, backlog, owed (from the handoffs of 18 and 19 Dec)

**The direction (roadmap lines 1 and 2; CJ, 18 Dec 21:59, 22:01, 22:34; DECISIONS):** bots learn what wins from results, not from our hand-written scores. Tonight keeps the data; M108 (written, measure only) asks whether a value learned from it predicts points better than our scores; only then one hand-written score is replaced (where men go without the ball, M98), behind a switch, and we look for things
nobody wrote. Bodies, rules and IQ stay the limits. One strategy eating the rest is a hole in the game to mend, not to script against. **The miss to remember:** until 21:59 the plan for tonight would only have made the bots better at our rules, every task passed its own lines, and it was CJ who saw it (`docs/review-lessons.md`, last row).

**Open with CJ, put to him and not answered:** the "Passes if" of M96 (done as he described), M97, M98 (built), M99, M102, M105, M107, M108.

**Parked:** M30, M27, M26, M11 (CJ, 18 Dec 12:24: "open them so we can revisit"; M30 needs a rewrite: random builds are what is left of it). None serves roadmap line 1 or 2 today, unless random builds do: ask him.

**Backlog:** M58 (body limits), the two-handed gather, a held ball inside a man pressed against it, the deep crouch on landing with the ball (the last two 2v2 as well, M91), the ball's last 0.6 m jump into the hands at a catch, a team-mate catching his own side's shot (1 in 100), shots from behind the backboard (M87), hands up for a rebound for all ten, one pass speed (13 m/s, 16 m), the bug log recording four seats of ten,
2v2's one-frame squat of the help defender, the Agent's other proposals in STATE "Now".

**Owed, not yet written as tasks** (each from CJ's words in DECISIONS, when its turn comes): the speed jump after the dunk release (M55); the ball off the palm in the slam (M59); any nearby defender challenges a dunk and help defenders jump at the gather (he now respects the hands of all five, M104, but only his own guard's count: next in line of these); blocks by contact (T24, T25 drafts); the one-step jitter of 0.1 to 0.2 m in open play (M51); the on-ball defender never sprints by choice (M79); shadow fouls (an idea; fouls stay off).

## Waiting on CJ, not a task

## Worth a look (never blocks)

One line each, newest first; the Mediator clears a line once he has said anything about it, or after a week.

- M145 and M146: Watch 5v5: they go as they catch and step to meet the ball. Still rigid anywhere?
- M148: the ZBall window, Play games: Calm or Full beside the hours, Calm says 8 at once.
- M149: Watch 5v5: after a basket somebody brings the ball up, no ring of passes at the back.
- M147: a dunk or layup pressed from way out: two long strides. Do the steps look right at every distance?
- M140: in Watch 5v5 press d-pad right (or I) until it says Whole floor: are ten labels readable in motion, or restless?
- M139: on defence, stand in front of the rim and jump straight up in time with a big man: does it feel like a real stop?
- M110: in Watch 5v5 double-click a man or press Triangle: the camera goes with him and keeps its angle. Is it smooth on your screen?
- M131, M128, M133: dunks: none through the glass, some stopped by a hand, a clang only when the ring is touched.
- M125: after a shove in the air a quick extra step, which may look like a skip.
- M68: two real steps into a layup or dunk, no kick. Any drive to the rim.
- M114: the far half softly striped in half-court games.
- M124: play a game: your jump on defence always answers, no odd bot passes into space.
- M121 and M112: the rim clanks on every miss, never on a shot that goes in.
- M117 and M115: the hoop's base behind the wall, only the arm over the floor fades.

## Open tasks

## M153: A dribble ends only when somebody touches the ball, or he chooses to pick it up
Status: Ready for review        Issue: -        Opened: 20 Dec 2026        Branch: main        Size: 60 minutes (45 building, 15 running)        For: -
Owner: agent
Result: done | Standing near no longer ends a dribble: the ball bounces off a defender, and you keep it if your hand can get there; but bots lose about as many dribbles as before, now off a body, and more of those go to the other team.
Area: src/handling.js, src/dribble.js, src/defender.js, src/bot.js, src/tuning.js, src/panel.js, docs/rules.md, docs/design-principles.md, tools/dribble-room.js, tools/stall-find.js (`NIGHT_OFF`)
CJ: -
Roadmap: line 2, fix what learning reveals
Born from: CJ's words
Why: CJ, 20 Dec 21:46: "when he loses the ball, is it a result of dribbling or the opponent being in his space, i noticed that a lot". It is the space. The game has a rule, `forcedPickup` (src/handling.js): a bounce that lands within 0.72 m of the middle of the man guarding him, and is not shielded, ends the dribble at once, though nobody touched anything. It fired 163 times in 6 games of 5v5 (20 Dec), half of them with the ball 0.53 m or more from the man's middle. CJ, 20 Dec 16:47, on blocks: "the stats and physics of the situation should make the result". CJ, 18 Dec 20:30: "he picks up his dribble at full court". (His "he doesnt consider passing" from the same evening was M101 and M149.) M102 taught bots to work round this rule; the rule itself is the fault, and that was the Mediator's miss.
Question it answers: does he lose it because of something that happened to the ball?
Could never produce: a defender who takes the ball with a real hand instead of a timer. The automatic poke (the ball within 0.8 m for a quarter of a second flies loose) is the same fault and gets its own task, M155.
Passes if: no bounce ends a dribble because a man is near. A bounce that meets a man goes off him, and the dribbler keeps it if his hand can get there. (The timed poke still takes it without a touch until M155; CJ is told so.)
Spec: (1) Nearness alone never ends a dribble, for bots and for a person. (2) In return the ball is real to the man guarding: a bounce that meets his body goes where the physics sends it. While it is on its way after such a touch, nothing steers it back to the hand (`airSteer`, the recovery of a near-miss). If the dribbler's hand can still get to it, by his own reach and speed as the game has them, he goes on dribbling; if not, it is loose, through `knockLoose`, and counts as touched by that man. (3) With nobody touching it a dribble is never lost, as today (design principle 2). (4) A bot that looks before he dribbles (`bounceDies`, M102) asks the new question: would the ball meet the man? Not: is the man near?
Must not change: the poke, its reach and its time; a bot's swipe; protect and the off arm; dribble height and rhythm; a pick-up he chooses (a gather, a pass, a shot, a jump stop), after which the dribble is dead as now; 5 seconds closely guarded.
Not allowed: a new distance, timer or chance in place of the old one (Agent rule 16).
Switch: `dribbleTouch`, 1 by default; regression with it off equals the baseline. Into `NIGHT_OFF` until the verdict.
Pass lines, before the push (Agent, about 5 minutes of running in all):
1. `dribbleTouch` 0: the regression equals the baseline. `npm run check` exit 0.
2. Staged, with the numbers: a man stands 0.5 m from the bounce and does not touch it: he dribbles on, 20 of 20. The bounce comes down on the man: the ball goes off him, and no step shows the ball jumping or being pulled back through him. Nobody near, 60 s of every move: never lost.
   Also staged: a light brush that leaves the ball within his reach (he keeps it), and one that sends it away (loose). And a guard who stands well in front of a man dribbling straight at him: he is still in the way, and the man has to go round, protect or pass.
3. Two games each of 5v5 and 2v2: dribbles ended by nearness 0. The rest in four separate counts: chosen; lost off a man's body; kept after a touch; taken by the timed poke (never counted as a touch).
4. Strips of five touches looked at: the ball leaves him the way it would.
Pass lines, after the push (Mediator):
5. Ten games each of 5v5 and 2v2 and six of 1v1, off and on: how dribbles end (touched, poked, chosen), steals, balls out, points a possession, 5-second calls. Counts are for knowing what changed; none is a target. One that moves by over a quarter gets its reason.
Reading rule: lines 1 to 3 exact; line 5 the spread of the same seeds. Stop condition: a man can now dribble through or round a guard who stands well, as if he were not there: stop, show it, and say what the guard is missing.
Expected in CJ's game: bots, and you, keep the dribble far more often with a man close, and a ball that hits a man bounces off him. A man close for a quarter of a second can still poke it away without a real touch: that is M155.
Results (Agent): built 20 Dec, about 45 minutes over its size (games and stills).
- **What it does** (`src/dribble.js`: `dribbleMeets`, `dribbleSave`, `stepDribbleHit`). `forcedPickup` never fires with the switch on. A dribbled ball meets every defender's collision body (`PR`, as tall as he is, straight down to the floor) and bounces off with `bumpBounce`, as a loose ball does. After that `airSteer`, the near-miss recovery and the 2.5 s rescue are off. Each step asks: can a hand be at the ball before its second bounce? His run goes on, leans toward the ball by what legs can brake or turn (`realDecel`), stops at a man; the hand starts where it is and goes at `dunkHandSpeed`; inside the arm, not behind him, not through a man. Yes: he dribbles on from there (a live dribble). No: `knockLoose`, last touched by that man. No new distance, timer or chance.
- **Pass line 1.** `dribbleTouch=0`: `node tools/regression.js --node --set dribbleTouch=0` "same as baseline" against main's baseline before it was re-recorded (headless only, the browser run takes no `--set`). Baseline then re-recorded with it on; browser and headless agree. `npm run check`: its 22 other steps run one by one, all exit 0; the menu check and the regression again at the end.
- **Pass line 2.** `node tools/dribble-touch.js` (exit 0), 20 starts each: a man stands 0.5 m from the bounce: 20 of 20 dribble on untouched. He steps in and only brushes it (1.5 m/s, to 0.38 m): touched 20, kept 20. He steps in where it comes down (2 m/s): touched 20, kept 13, loose 7. He runs through it (6 m/s): loose 20. After a touch, staged: sideways speed changes by at most 0.015 m/s in a step (nothing pulls), the ball never moves more than 0.2 mm beyond its own speed, never inside him. Nobody near, 60 s, 80 moves: never lost. Straight at a guard (his poke off), stick held, 10 starts: over within 1 s in 5 with it on, 4 with it off; in the others he pushes and slides round him after 2 to 2.6 s, on and off alike. So the stop condition is not met by this change, but that slide is there today.
- **Pass line 3.** Two games each, seeds 1-2 (`--games --size 5|2`):

| a pair of games | by nearness | chosen | lost off a body | kept after a touch | timed poke | steals | points a possession |
|---|---|---|---|---|---|---|---|
| 5v5 on | 0 | 328 | 102 | 26 | 43 | 103 | 0.71 |
| 5v5 off | 65 | 354 | - | - | 60 | 41 | 0.90 |
| 2v2 on | 0 | 251 | 66 | 29 | 47 | 56 | 0.97 |
| 2v2 off | 38 | 259 | - | - | 57 | 34 | 1.10 |

- **Pass line 4.** Five strips looked at (`node tools/dribble-touch-sheet.js OUT --size 2 --secs 260`; a first set of five from 5v5 too). The ball leaves his shin, thigh or hip the way it came at him, and the hand goes after it. What looks less good: the body is a 0.3 m round post, so the ball sometimes turns a hand's width before the leg you see.
- **NOT what "Expected in CJ's game" says, for bots.** Dribbles they did not choose to end: 145 against 125 in the 5v5 pair, 113 against 95 in 2v2. Before, the ball went straight through bodies (the ball was inside a man in 3,935 steps of the 5v5 pair), so nothing taught them to keep it away from one; and a pick-up left him the ball, a touch does not. I tuned nothing to hide it. Two reasons I can show:
  1. `knockLoose` keeps the dribbler off his own ball for 0.9 s (`pickupCooldown` x 1.5). Of the balls lost off a body in 5v5 75 went to the other team, 19 to a team-mate, 8 back to him. An experiment, not built (`--cool 0`, no wait; run on the build just before the last fix to the dribbler's own body): 63 back to him, 26 to the other team, steals 71, 0.89 points a possession; 2v2 50 and 9, 35, 1.14. The Spec says `knockLoose`, so the wait is in. **Proposal:** decide whether a ball that came off a body should have that wait; it is a timer, not a fact.
  2. Bots ask whether the ball would meet a man only when they start a dribble. Of 350 starts after that look 28 still met him on the first bounce; the rest of the touches come later, at a run, with the ball on his side. **Proposal:** the same question during the dribble (which hand, body between).
- **Added to what the Spec names:** a bot whose ball came off a man goes where his hand gets to it, after his own reaction (`toHit`, src/bot.js); without it his body runs on as if nothing happened. A shot or pass pressed while no hand has the ball waits for the catch (`inputBuffer`). All defenders count, not only the bound one.
- **Left as it is:** a team-mate's body still lets the dribble through (the Spec speaks of the man guarding; tried, 5v5 men run into each other a lot); a held ball, and one gathered for a shot or pass, still goes through bodies. Where a defender is himself shoved by another body in one step, the ball is shoved with him (up to 13 cm in a step, a few times a game).
- **Fewer charges:** a sprint into a set man now loses the ball before the bodies meet. The regression's charge scene therefore runs with the switch off, so the charge call stays covered.
- **Files:** src/dribble.js, handling.js, loop.js, bot.js, tuning.js, panel.js, bugroots.js (generated); tools/dribble-touch.js and dribble-touch-sheet.js (new), dribble-room.js, regression.js, baseline.txt, stall-find.js (`NIGHT_OFF`); docs/rules.md, design-principles.md, bot-iq.md, STATE.md, CLAUDE.md. Outside the Area: loop.js (one call), the regression and the docs named last. Not run: online play (`check:snapshot` passes), 1v1 games, line 5.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M154: A bot sees how risky his dunk is, and chooses with that
Status: Open        Issue: -        Opened: 20 Dec 2026        Branch: main        Size: 75 minutes (60 building, 15 running)        For: -
Owner: agent
Result: -
Area: src/bot.js, src/botiq.js, src/tuning.js, src/panel.js, docs/bot-iq.md, tools/dunk-block.js, tools/stall-find.js (`NIGHT_OFF`)
CJ: wait | - | After M153: the same file.
Roadmap: line 1, independent learning: needed before it; nothing in this task learns
Born from: the Results of M151; CJ's yes: "sure, you can write the task", 20 Dec 21:46
Why: CJ, 20 Dec 21:46: "sure, you can write the task, but it sounds more like you're chasing stats again which ist he model we're moving away from. or are you just proposing we add that into what they're capable of doing". It is the second: an ability, with no number to reach. CJ, 19 Dec 14:10: "pass out of a shot is a good one, if the bot gets swarmed during the decision making can adjust to pass". He can do that, and hardly ever does out of a dunk, because he cannot see the danger: he took every one of 128 dunks that were blocked for safe (M151).
Question it answers: can he see that this dunk is risky?
Could never produce: a set share of dunks, blocks or passes. How often he still goes is his own choice, by what each choice is worth to him.
Passes if: before he goes up he has a fair idea how risky it is with these men around him, and what he then does is his own choice.
Spec: (1) First the fact that is wrong every time: the gather begins about 0.12 s after he decides, and he reckons with none of it (M151). Put it into his own run-ahead (`dunkHere`). (2) He now gets a yes or a no out of centimetres. Give him a likelihood instead: from how far off his guesses really are (where he and the ball will be, where each man and his hand will be: M151's recordings, counted again after (1)), how likely it is that a hand gets to the ball. The spread is measured, never tuned. (3) That likelihood goes where the yes or no goes today: into what the dunk is worth beside the layup, the shot, the pass and keeping the ball, when he decides and at each later look (`lookAgain`). The layup and the shot beside it are weighed with their own risk from the same men, in the same way; if one of them is not today, say so and mend it here, or he only swaps one block for another.
Not allowed: a line above which he may not dunk; a bonus or penalty on dunking; tuning until some number of blocks or dunks comes out (Agent rule 16).
Must not change: how basketball IQ blurs what he reads (it does the same here); what stops a dunk (the hand, its speed and strength); how he jumps; a person's dunk.
Switch: `dunkRisk`, 1 by default; regression with it off equals the baseline. Into `NIGHT_OFF` until the verdict.
Pass lines, before the push (Agent, about 5 minutes of running in all):
1. `dunkRisk` 0: the regression equals the baseline. `npm run check` exit 0.
2. Staged: nobody near, he sees next to no risk; a big man set under the ring, much risk; the same man a step late, between the two. Two men who close in after he has gone, and a team-mate left free: he sees the risk rise, and throws the pass when it is worth more to him than the dunk; with nobody free he goes on or lays it up. Show what each choice was worth: the one worth most is the one he takes.
3. Two games each of 5v5 and 2v2: the dunks in three groups by the risk he saw, and how many of each were blocked.
Pass lines, after the push (Mediator):
4. Ten games of each that the Agent did not use: the more risk he saw, the more were blocked, group by group, and what he saw is about what happened.
5. Off and on, for knowing only: what he does instead, points a possession, dunks, passes out. One that moves by over a quarter gets its reason.
Reading rule: the spread over games. Stop condition: after (1) and (2) the groups still do not differ: his guesses hold nothing to judge by; stop and say so.
Expected in CJ's game: with a big man waiting he more often pulls it back, passes or lays it up, and he still goes at him when that is the best he has.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M155: A steal off the dribble is a hand on the ball
Status: Open        Issue: -        Opened: 20 Dec 2026        Branch: main        Size: 75 minutes (60 building, 15 running)        For: gets its fresh look (rule 26) before it says start
Owner: agent
Result: -
Area: src/defender.js, src/reach.js, src/pdefense.js, src/bot.js, src/tuning.js, src/panel.js, docs/rules.md, tools/stall-find.js (`NIGHT_OFF`)
CJ: wait | - | After M153: the same files.
Roadmap: line 2, fix what learning reveals
Born from: CJ's words
Why: CJ, 20 Dec 21:46: "when he loses the ball, is it a result of dribbling or the opponent being in his space, i noticed that a lot". The second half of the answer (the first is M153): `stepPoke` (src/defender.js) knocks a dribble loose when it has been within 0.8 m of a man's middle for 0.25 s (0.12 s in a swipe), with no hand going to it: 132 times in 6 games of 5v5 (20 Dec). CJ, 20 Dec 16:47: "the stats and physics of the situation should make the result".
Question it answers: did he really get a hand on it?
Could never produce: a set number of steals.
Passes if: a dribble is poked away only when a defender's hand goes to the ball and gets there, and you can see it.
Spec: the hand goes to the ball at a hand's own speed, from where it is, as at a dunk (`dunkHands`, M128); it meets the ball or it does not. His ratings, his reach and the dribbler's body and hand decide, through what they do to that hand and that ball, not through a clock. The same for every man and for a person. A miss costs what a reach costs today.
Not allowed: a timer, a distance or a chance that decides it (Agent rule 16).
Must not change: not from behind (M136); the shield of the body; when a bot decides to reach.
Switch: `pokeHand`, 1 by default; regression with it off equals the baseline. Into `NIGHT_OFF` until the verdict.
Pass lines: 1. Off, the regression equals the baseline; `npm run check` exit 0. 2. Two games each of 5v5 and 2v2: at every poke the hand is at the ball in that step, 0 without. 3. Staged: a careless dribble in front of him is taken, the same dribble on the far side is not; strips looked at. After the push (Mediator): 4. Ten games of each, off and on, for knowing what changed: steals, balls lost, points a possession.
Reading rule: lines 1 and 2 exact. Stop condition: hands almost never get there: stop and show why, before anything is made faster.
Expected in CJ's game: you see the hand take it. Standing near is not enough.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M157: The shooting arm bends after the release, and the shoulder stays in the body
Status: Ready for review        Issue: -        Opened: 20 Dec 2026        Branch: main        Size: 60 minutes (45 building, 15 running)        For: may run beside M153 and M150; no shared file
Owner: agent
Result: done | After the release the shooting arm now bends and folds down as the recorded shooter's does, the shoulder stays in the body and the guide hand no longer jerks, at every height and arm length; the ball is exactly where it was.
Area: src/shotpose.js, src/anim.js, tools/mocap/shot-live.js, tools/mocap/shot-ref-newbody.json (if the game is to read it: a generated file of its own in src/), docs/mocap-pipeline.md, docs/movement-animation.md
CJ: -
Roadmap: none, because it is how the shot looks; CJ's yes: "go for it", 20 Dec 22:34
Born from: the Results of M156; CJ's yes: "go for it", 20 Dec 22:34
Why: CJ, 20 Dec 22:34: "go for it", to: "Can I write a task to fix the arm?" Just after the ball leaves, the arm locks straight (178 degrees at 3.81 on the recording's clock, where the recorded man has 98 to 104) and the shoulder is pulled up to 13 cm out of the trunk on a 1.90 m man. Pictures: `mediator/evidence/m156-*.jpg`, front view, 3.55 to 3.78.
Known: one cause, tried in a copy (M156's Results): `shotRig` (src/shotpose.js) works the pose out with the stick figure's lengths (`skelBuild`) and `src/shotref.js`, and it is drawn on a body with shorter arms and narrower hips and shoulders (`sbSkel`, src/sbody.js). With the drawn body's lengths all 11 named faults are inside their limits but the guide fingertips' last moment (0.084 at 3.85, limit 0.07), **and** the guide fingertips then jump 7.6 to 8.2 of his height a second in one picture, 0.68 s after the release (limit 7).
Question it answers: does my shooter follow through like a real one?
Could never produce: a shot that goes in more or less often.
Passes if: after the ball leaves, the elbow bends and the arm comes down as the recorded shooter's does, the shoulder stays in the body, and nothing jumps.
Spec: (1) The pose of the jump shot is worked out for the body that is drawn, at every height and wingspan a player can have, not only the three the check knows. (2) The guide hand's jump: find what makes it and mend that; no smoothing over it (Agent rule 16). (3) Up to the release the shooting hand stays on the ball, where it is. (4) The faults that are gone leave `FAULTS` in `shot-live.js`; none is added, no number there is raised.
Must not change: the ball: its place in the hand, its path before the release, where and when it leaves, its flight; the meter; whether it goes in; blocks and contests; the legs once he walks on; the classic look; the limits of the check.
Switch: `shotBody` among the animation settings (`AP`, src/anim.js), 1 by default, 0 = as before. Not in src/tuning.js or src/panel.js while M153 is being built: those are its files. No new baseline: nothing that is played may differ.
Pass lines, before the push (Agent):
1. `shotBody` 0 and 1: the regression equals the baseline both ways; 40 jump shots with the same seeds, off and on: the ball at every step the same to the last digit.
2. `node tools/mocap/shot-live.js` exit 0 with fewer known faults; what is left is named with its reason. `npm run check` and `npm run check:pose` exit 0.
3. Heights 1.75 to 2.25 m with a short and a long wingspan, both hands, standing and running: the elbow's bend against the recording's, the shoulder's distance from the trunk, the biggest jump in one picture. None of them worse than at the three heights of the check.
4. The four strips again beside M156's, and one shot as a row of every picture from the release to the landing, looked at.
Pass lines, after the push (Mediator):
5. Lines 1 and 2 again, on seeds and heights of my own; a short film of shots in a real game looked at.
Reading rule: line 1 exact; line 2 the check's own limits. Stop condition: the hand leaves the ball before the release, or the fix needs the ball to move: stop and say so.
Expected in CJ's game: on every jump shot, yours and the bots', the arm follows through and folds down, and the gap at the shoulder is gone. Shots go in as before.
Results (Agent), 20 Dec 2026:
- **Commit** 1905caf. **Files:** src/shotpose.js, src/anim.js, tools/mocap/shot-live.js, tools/mocap/shot-ref-newbody.json, both docs. **Outside the Area:** src/shotraw.js (new, generated: the one your Area allowed), src/boot.js (loads it), src/bugroots.js (generated), src/skeleton.js (one line: the shoulders' tilt), tools/mocap/build-shot.js (writes both), tools/mocap/shot-arm.js (new: lines 1 and 3), words in CLAUDE.md, a row in the switch register, six pictures `mediator/evidence/m157-*.jpg`. Nothing in src/handling.js, src/tuning.js or src/panel.js. The switch is in the Animation folder.
- **Spec 1.** The game puts the recording on the very body (height and wingspan) by the steps of `build-shot.js`; the two agree to 0.003 of height up to 3.86. More than the lengths was wrong, each found by measuring: the trunk was leaned along the hips where the drawing leans it along the shoulders (chest up to 0.02 of his height off, 17 degrees at a nearly straight elbow); the release point was a 1.90 m man's for every arm length; the palm was taken half a stick figure's hand from the wrist.
- **Spec 2, the guide hand's jump: three makers, each mended, none covered.** (a) The hand's turn was worked out afresh each picture as the shortest way round, and flipped when his forearm and ours pointed opposite ways (3.83 to 3.86). (b) The mean over 0.14 s was of places, so the hand shrank to 0.22 to 0.25 of its length as it turned over. (c) The clip stopped dead at 3.86 and the smoother of the way out began from rest, so the hand stopped in one picture. Biggest jump in `shot-live.js`: 5.9 before, 7.9 with the lengths alone, now 1.5 to 1.9 (limit 7). The smoother is the one that was there; it now takes over the speed the arm has.
- **The check's recording changed, so judge this one:** `shot-ref-newbody.json` had (a) and (b) in it. Its guide arm differs from the old file only after the landing (elbow 0.086, fingertips 0.113 at most; before it 0.005 and 0.002), its release point by at most 0.008 at the palm. Held against the OLD file everything passes but the guide fingertips after the landing (0.026/0.113 at 3.86; known fault 0.045/0.084). `LIM`, `TOL` untouched. `src/shotref.js` still builds byte for byte.
- **Line 1: met.** `node tools/regression.js` with shotBody 1 and 0: browser and headless the same as the baseline. `node tools/mocap/shot-arm.js`: 48 shots off and on, the ball's place and speed the same to the last digit in all 23136 physics steps. With the switch off `shot-live.js --verbose` (old file) prints what it printed before, every line.
- **Line 2: met.** `shot-live.js` exit 0, all eleven known faults gone, `FAULTS` empty, none added. Twice the same (md5 b521de4c). Shooting elbow's bend 3.9 to 5.3 / 19 to 25 degrees (was 25 to 30 / 74 to 80; limit 12/30); its most is now before the release, where the ball decides. `--bad-elbow`, `--bad-guide`, `--bad-foot`: each still fails and is named in all four shots. `npm run check` (with `check:pose` in it): exit 0.
- **Line 3: met after the release but for two small numbers.** 1.75, 1.90, 2.08, 2.25 m; wingspan 0.98, 1.042, 1.12 of it; either shooting hand; standing and running. Worst of all, off and on:
  | | usual arms, 1.75 to 2.08 m | all the others |
  |---|---|---|
  | bend off the recording's, release to 3.86, rms / max, degrees | 30.9 / 79.9 to 1.4 / 11.0 | 39.8 / 90.8 to 1.4 / 10.8 |
  | shoulder out of its place, cm | 11.5 to 0.4 | 18.4 to 2.6 |
  | biggest jump after the release, H/s | 5.9 to 2.6 | 6.0 to 3.1 |
  The 2.6 cm (short arms, standing) comes 1.2 s after the release, when the shot is over and the arm goes to its rest pose; the 3.1 is there too (1.04 s).
- **Line 4:** the four strips looked at beside M156's: front view 3.55 to 3.78, the elbow bends with the recording and there is no gap at the shoulder. Every 1/60 s of one shot from the release until the arms hang, front and side (`m157-every-picture-*.jpg`), looked at: no jerk seen. Stills, not a film.
- **Still there:** (1) **Letting go early:** let go before the arm is out, the ball and the hand are put at the release point in one picture, as before (shooting fingertips 7 to 8.4 H/s; before 6.8 to 10.4; a little more than before for usual arms at 1.75 and 1.90 m, 8.4 and 8.0 against 7.1 and 6.8). The ball does it, so it stays. (2) **A left-handed shooter** (`shootHand` -1, only a slider) has the ball in his right hand until it leaves: the release point is on the right for everybody. His arms change places at the release (17 to 30 H/s, before 23 to 35). Mending it moves the ball, so I left it; his bend is measured from 0.15 s after the release, and `shot-arm.js` says so.
- **Not checked:** full speed (the tools play half speed), a real game by eye, a film. The first shot of each new body costs 2 to 15 ms once.
- **Proposed follow-up (one, only if a left-handed player is wanted):** the release point on the side of the shooting hand.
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
CJ: wait | - | It needs a whole night of games, and that waits until dribbles, steals and dunks are mended.
Roadmap: line 1, independent learning.
Born from: CJ's words; the numbers are the night's.
Why: CJ, 18 Dec 22:01: "a night of exploring is better than a night of our opinions"; 21:59: they "cant truly learn, just get better at following our rules". The night (5,295 games) tried other choices than the favourite and kept what came of it. Margin = points of this possession less the other side's next. In equally likely spots, 3,971 games: where he wanted to **drive**, a **shot** brought 0.38 to 0.45 more (17,241 tries); where he wanted to **pass**, **dribbling to a better spot** brought 0.21 to 0.23 more (69,119 tries); where he wanted to **shoot**, anything else brought 0.5 to 0.8 less. The Mediator's own count on 150 of the games: +0.39 (95% spread 0.10), +0.25 (0.07), -0.74 (0.13). It holds in both halves of the seeds and in the games that tried least.
Question it answers: do bots win more when the price of a drive and a pass comes from results and not from us?
Could never produce: a choice that is not on our list (that is the fast court, M119 and M120); a better way to drive or to pass.
Passes if: a team that goes by the night's prices beats a team that goes by ours, over enough games that it is not luck.
Spec: 5v5 only. For each kind the handler chooses from (attack, drive, pass, shoot, hold) read from the night how the real margin goes with the score we gave it, with the chance of each try turned back (`mediator/checks/night-choices.py` does it; the tries follow `botExplore`, src/bot.js), so that a favourite and a try count alike. Put that in as one small table, score in, real worth out, a kind at a time, applied to the score just before the best is picked. No other new rule, no limit on any kind. It must not read what it could not know (the result, the next possession). Leave out what is under 5% to come off, as `botExplore` does, and say how thin each end of each table is. Rule-forced choices stay as they are. Data: a night of games after M149 (`stall-runs/<date>/` on CJ's PC; the Mediator names it when this can start). The numbers above are from the night of 18 Dec, of which 200 games stay on the branch `night-1218`.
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

## M150: The sim's rebounds, and a shot that becomes a pass
Status: Ready for review        Issue: -        Opened: 20 Dec 2026        Branch: main (tools only; nothing in `src/`)        Size: 90 minutes (60 building, 30 running)        For: the games of 19 Dec do (its "Data" line)
Owner: agent
Result: done | The sim now gives a rebound to the right side and lets a shot turn into a pass as often as the game does; most of what looked wrong was how the games were read, and a few smaller things are still off.
Area: tools/court/ (all of it)
CJ: -
Roadmap: line 1, independent learning.
Born from: the Results of M138 (its one follow-up, rule 16).
Why: CJ, 19 Dec 16:34: "ok lets close the gap the best we can"; 16:21: "something remarkably simple wasn't working as the game did, and it spoiled 17 hours of work".
Known from the night of 19 Dec (`mediator/overnight/2026-12-19-mirror.txt`: 350 games, 4,550 rebounds), sim less game, points: the other side gets the rebound 6.0 too seldom (chance 1.3), 11.0 after a shot from under 3 m, 11.6 when only men further off jumped; with both sides running on (`--chase`) 4.4 the other way to the same: the shooting side too often. Misses come down to a hand within 0.3 s 8.0 too often and rise too little (under 3.2 m 7.7 too often). **New since M130 and missing in the sim:** 14.7% of all shots and finishes begun never leave the hand as a shot (38% of layups: passed out of, or lost on the way). Passes caught 3.3 too seldom, on the floor 2.5 too often.
Data (changed 20 Dec 22:10: it need not wait for a new night; nothing since has touched how a ball leaves the ring, who jumps for it, or M130's passes): the night of 19 Dec, `stall-runs/2026-12-19` in CJ's ZBall folder on his PC (3,096 games, `track/` and `logs/`): pack about 400 seeds of both into one .tgz there and stage it. Seeds 1 to 350 for the numbers; the Mediator judges on 1001 to 1350, leave those alone. If the PC cannot be reached, play your own as M138 did, in the background from the first minute.
What is about to change in the game and so is **not** to be matched here: how a dribble ends and how it is poked (M153, M155), which dunks are gone for (M154), shots from behind the board (M111). Those numbers are read again from a short batch of games once they are in.
Question it answers: does the sim give the ball to the side that gets it in the game?
Could never produce: a bot that has learned anything.
Passes if: on games it was not made from, who gets a rebound, and what becomes of a shot and of a pass, are as in the game within the mirror's own rule.
Spec: (1) The numbers made again from the seeds above (`measure.js <folder> --into numbers.json`), judged on seeds they were not made from. `--out` leaves height out and the court then plays flat without a word: make `court.py` stop and say so instead. (2) Why the other side's man is late or short under the basket: take the misses from under 3 m, where 11 points are, and find it on the same moments (where he stands, when he jumps, how the ball leaves the ring) before changing anything. (3) A shot or finish once begun can end as a pass or a lost ball, as often and from where it does in the game. (4) Passes that end on the floor.
Must not change: the door the learner uses, beyond what (3) needs.
Switch: none (tools).
Pass lines: 1. `check.py` ALL OK, with a check that numbers without height are refused. 2. The mirror, 350 games not used for the numbers: rebounds by side within 5 points, also from under 3 m; what becomes of a shot and of a pass within 2 over all. 3. What is still not close, listed, with the cause where it is known. 4. Possessions a second, before and after.
Order (rule 18): lines 1 and 4 before the push, line 2 on 60 games; the 350 are the Mediator's.
Reading rule: M137's. Stop condition: if after (2) the cause lies in the odds of the game and not in the sim, say so and stop there.
Expected in CJ's game: nothing.
Results (Agent): 20 Dec, 22:07 to 23:30, about 83 minutes against 90. Tools only; nothing in `src/`, so no regression run and no `npm run check`.
**Files:** tools/court/: court.py, height.py, height.js, measure.js, mirror.js, mirror.py, check.py, example.py (the form, in words), numbers.json. **Outside the Area:** CLAUDE.md (half a sentence), docs/STATE.md (my bullet), docs/handoff-assets/sim-results/m150-report.txt (both reports of the mirror, whole).
**Data:** CJ's PC gave seeds 1-221, 250-471, 501-721 (a file list of an older chat stood in the PC's /tmp and was used for mine; none of 1001-1350 was read). Numbers: 322 games, seeds 1-221 and 250-350. Judge: 60 games, seeds 501-560, looked at once the build was finished, nothing in court or numbers changed after it. The .tar files lie in `stall-runs/to delete` (m150-a to d).

**The cause of the 11 points under the basket (Spec 2), found on the same moments before changing anything.** Under 3 m the sim's *shooter* took 33.5% of the misses, the game's 21.1; his guard 31.8 for 40.3. Nobody else was far off.
1. **Most of it was the mirror, not the court:** it began a rebound with nobody's hands locked. In the game, and in the court in play, who let the ball go may not touch it for 0.6 s. With that given to the moment (`let`): shooter 18.1, guard 38.0, "nobody" 8.3 (game 2.2).
2. **A fact the court had wrong:** the man on the ball and his guard put their hands up for a ball over their heads standing, too (src/reach.js `stepReach`: you, def); the court let hands up only in the air. Now those two have it (`two`, `pair`): "nobody" 8.3 to 5.9 on the same moments.
**Four more faults of the reading, not of the sim:**
- *Where a pass was aimed* was read as "the way the receiver was running". Since M146 he mostly turns to meet the ball: off by over a metre in a fifth of all passes. Now read off the ball's own line. Passes of 7 to 10 m caught: game 93.6, sim 86.3 before, 93.6 after (seeds 1-350, every third pass).
- *"the pass (out of the layup) is for"* was not understood: 2,337 of 2,381 passes "with no receiver named" were passes out of a shot and were missing everywhere.
- *A miss was drawn from the 30 cases most like it*, too few, and by chance too low; now from 100 of 4,000. Layups let go past the ring were left out of the cases.
- *How high a miss goes* counted what it does between two touches of the ring, which the court does not have. The line now asks for its height once it has left the ring, so it asks less than before.

**(3) A shot that becomes a pass.** What the game does, 322 games: a layup begun is passed out of in 38%, a jump shot 7%, a dunk 2%; poked away as he begins, under 0.5%. Three new tables (`jumpEnds`, `layupEnds`, `dunkEnds`, by how far and how near a man is); when and from how high, whole real cases; to whom, by how clear the way, how far, how open, how near the ring, each weighted as real picks were (names the same man in 70%); 8.06 m/s, as M130. **The door is as it was: nobody is asked, it happens as often as in the game.** Off: `Court.CHANGES = False`.
**(4) Passes on the floor.** Half of what was still too many were passes by a man in the air (1 in 100 real passes); the court refused those. Now he may throw. learn.py still does not ask a man in the air, so a learner does not use it yet.
**(1) Numbers without height are refused**, with what is missing and what to run; `Court.HEIGHT = False` still gives the flat court on purpose.

**Line 1: met.** `check.py`: ALL OK (915 s with another check beside it; alone well under). New: numbers without height refused; passed out of a shot 32.6%, the tables say 32.2; thrown in the air gets there; each caught when broken. The reach check now knows the two who have their hands up standing. `--draws`: the new tables ok by themselves; its "in play" half was not run to the end. learn.py `--check-eyes` and judge.py `--self-test` ok.
**Line 2, on the 60 games (12,061 passes, 2,915 shots, 803 rebounds), per cent, game / sim.** As the rebounds have it: the shooting side, the other side, nobody.
| | Game | Sim | Both run on (`--chase`) |
|---|---|---|---|
| Rebounds, all | 36.7 / 61.4 / 1.9 | 35.2 / 60.0 / 4.7 | 36.7 / 61.8 / 1.5 |
| from under 3 m (339) | 33.6 / 63.1 / 3.2 | 31.3 / 61.9 / 6.8 | 33.0 / 64.0 / 2.9 |
| from 3 to 6.75 m (133, few) | 40.6 / 57.1 / 2.3 | 34.6 / 57.9 / 7.5 | 38.3 / 60.2 / 1.5 |
| Shots: in / blocked / missed / never let go | 50.4 / 6.9 / 27.7 / 15.1 | 51.1 / 6.6 / 27.0 / 15.3 | |
| Passes: caught / stolen / loose / out | 94.7 / 2.5 / 1.7 / 1.0 | 95.2 / 1.7 / 2.0 / 1.1 | |
By side within 5 over all and under 3 m; shots and passes within 2 over all. The mirror still prints WRONG for "who gets it" as it stands ("nobody" +2.9, over its 2 points); with `--chase` not. The 3 to 6.75 m split is 6 off as it stands, on 133 moments (2.3 off with `--chase`).
**The mirror on itself** (`--check`, these 60 games): against itself 20 of 23 lines close, 3 too few, none wrong; all three faults caught. It ended "1 WRONG": longer arms also changed the new line on passes out of a shot, which was not on its list of places where that may show. Put on the list; not run again after that.
**Line 3, what is still not close (60 games), and why:**
- *What becomes of a pass out of a shot, to the man the sim picks: caught 87.0, game 95.4.* Partly the mirror: the others run for the real play, not this one. Staged it is caught 99%. How much is left is not known. With the real target: caught 92.4, game 96.0 (seeds 1-350).
- *Loose balls had under 0.3 s: +3.9* (`--chase`). Cause not found, as in M138.
- *From the start until it is at the ring, 1.4 to 1.8 s: -3.8:* dunks; 1 make in 17 is told late in the game, none here.
- *How much a hand bothers a shot, 0.2 to 0.4: +3.4:* for layups and dunks the sim says "not at all" 8 points too seldom. Cause not looked for. For jump shots M138's (`defLunge`).
- *From the start until it leaves his hand, 0.35 to 0.45 s: -2.6:* drawn evenly inside a cell of 0.05 s; likely, not shown.
- *A pass with a man right in its way (294):* stolen 15.0, game 27.2; loose 21.1, game 13.3. Caught about right. Cause not found.
- *Which shot, from under 1.5 m (285):* a jump shot 54.7, game 43.2.
- *Dribbles:* kept +1.6; not this task's (M153, M155).
**Line 4,** possessions a second, this processor, 2 threads, 1,024 games, turn about, three 10 s runs: before 154, 143, 169; after 197, 158, 152. No difference that these runs could show. CJ's card: not measured.
**Yours:** line 2 on seeds 1001 to 1350: `python tools/court/mirror.py <folder> --seeds 1001-1350 --games 350 --copies 10`, and again with `--chase`. Use mirror.js and measure.js of this commit: older moments lack `let`, `g` and the right aim.
**Chosen, for you to judge:** a pass out of a shot is drawn, not asked of the man, because the Spec says "as often as in the game" and to leave the door. So a learner cannot learn when to pass out of a shot; that would need a word in the door.
**Proposed:** (a) that word, once the sim is settled; (b) learn.py asks a man in the air who has the ball.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M111: A shot from behind the backboard is worth what it is really worth, and goes over the board
Status: Open        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 90 minutes        For: its calibration is a long run: the chat says what it takes first
Owner: agent
Result: -
Area: src/shotmodel.js, src/shooting.js, src/bot.js, tools/calibrate.js, tools/stall-find.js
CJ: wait | - | After M153: the same file.
Roadmap: line 2, fix what learning reveals
Born from: CJ's words
Why: CJ, inbox, 19 Dec: "backboard needs to be considered by the score and the bots. an 80% shot from behind the backboard has a 0% chance of going in. make them adjust to shoot over. this is likely our issue, not the bots AI".
Question it answers: what is a shot from behind the board really worth, and do he and the bots know it?
Could never produce: bots that stop going behind the board; they only learn what a shot from there is worth.
Passes if (CJ, 19 Dec 01:18): "yes if we can fix the shot engine to show real percentages, adjust the shot accordingly, and if it ends up being the best play, a bot chooses it, then it passes. the baseline is during a watch session, the bot doesn't go for a shot behind the backboard and it shows 80% and the trajectory is as if the backboard doesnt exist".
Measured by the Mediator (19 Dec) on CJ's PC, 10 of the night's 23 files (17 Dec), 382,437 shots: jump shots let go behind the board 12,808 (8% of them), shown 86%, went in 9%; dunks begun there 10,145, went in 5%. Cause found in M87 (archive): `spotFrame` (src/shotmodel.js) caps the angle at 90 degrees, so a spot behind the board is read as level with the rim, at close range.
Spec: (a) the shot model knows the board: for a spot whose flight would meet the back or the edge of the board, the chance comes from flights that clear it, measured with the same calibration (docs/shooting-stats.md); (b) the shot itself takes the higher arc that clears the board, as hard as that body can shoot; where none clears it, the chance is 0 and says so; (c) the bots' choice and the number on the screen read that chance; (d) dunks and lay-ups from there: count what stops them and propose, do not build.
Must not change: shots from in front (their shown and real chances agree to within 1 point in every tenth, below).
Switch: `boardShot` (on by default); with it off the regression equals the baseline; re-record with it on. Put `boardShot: 0` in `NIGHT_OFF` (tools/stall-find.js) in the same push, until the verdict (rule 18).
Pass lines: 1. Off: "same as baseline"; on: re-recorded; `npm run check` passes. 2. 558 planned shots from in front (`node tools/calibrate.js --verify-only`, under a minute): as before. 3. From behind the board, a grid of spots, 100 shots a spot: shown against real within 5 points in every spot group; how many spots have no way over. 4. 5v5 seeds 1 to 10, off and on: shots from behind the board, shown and real; points a possession.
Order (rule 18): before the push: line 1, and line 3 on five spots behind the board; after it, the Mediator's: line 2, the whole grid of line 3, line 4. The calibration itself is building, not testing: say what it takes before starting it.
Reading rule: 100 shots a spot give about 5 points either way. Stop condition: 2 hours.
Expected in CJ's game: under and behind the board the number is low, bots look for something else, and a shot from there loops up over the board.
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

