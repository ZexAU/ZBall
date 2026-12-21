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
| CJ | Mediator: what waits on CJ; the Agent sets it too when it starts, stops for him, or hands its build to the check task (Agent rule 14) |
| Result | Agent, in the commit that sets Ready for review (Agent rule 12) |
| Results | Agent (corrections stay visible beside the wrong text) |
| Verdict | Mediator: Done or Not done, per Pass line, with reasons |
| CJ's game | Mediator, after CJ plays it |

## The Agent's rules

1. Before building, compare CJ's quoted words with the Spec. If building it wouldn't give him what he said, stop and ask. Build only what the Spec says. If it is unclear, wrong, or rests on data that may not exist, or cannot be traced to CJ's
   words or a recorded decision: write that under Results, ask, and stop.
2. **Results are evidence**: every file changed and the commits; the commands run and their raw numbers, before and after;
   the regression result with the switch off; what was not done, could not be checked, or is still wrong.
3. Never edit the Mediator's sections. Never set Done or Not done. Set In progress when starting, Ready for review when finished (with the Result line, rule 12), Waiting for CJ when the work stands still until he has looked or answered. If your task has a check task (rule 14), its CJ line is yours to change in that one commit, nothing else in it.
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

10. **Push as soon as your lines hold**, say so to CJ in one line, and stop. The long tests are the check task's, in another chat (Mediator rule 18): do not run them. Name in your Results the commit to be tested and the seeds you used. If a task still has its tests in one list and they would take more than about 5 minutes, run the quick ones, push, and say in the Results which are left.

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
   **Your build has a check task** (titled "Check M<n>: ...", named in your task): in the same commit that sets yours Ready for review, change that task's line `CJ: wait | - | After M<n> is built.` to `CJ: start | new chat | <one plain sentence: what it tests>`. Not if you land with `Result: error`: then leave it at wait and say why.

15. **Your chat will be deleted after the verdict** (Mediator rule 22). Before Ready for review, everything worth keeping is pushed or in the Results: commands, numbers, pictures looked at, what went wrong, what is left on CJ's PC. Nothing may live only in the chat or its workspace.

16. **Never fix behaviour by adding a rule, threshold or timer that hides it.** Find the fact the code got wrong and fix that. If a tuned number really is the answer, say so and why.

17. **A check task** ("Check M<n>: ..."). You test what another chat built; you build nothing. Work in a fresh copy of the commit M<n> names in its Results (a worktree), on seeds its builder did not use. Change nothing in `src/` and nothing in M<n>'s text; a script you need goes in `tools/`. The regression, `npm run check` and the builder's own games are not run again unless a line says so.
   Results: each line with its numbers and the spread; what failed; anything odd you saw, also where no line asks; what you only counted and did not watch. A count that moved by more than a quarter: look for the reason. Do not mend, and do not say Done or Not done: say what you found. `Result: done` means that your tests ran and answer their lines, also when the build fails them. Tests run for a long time: push what you have at least every 30 minutes; the 30 minutes of rule 8 count from no progress, not from a run that is getting on.

## The Mediator's rules

**Since M57 (18 Dec 01:25) there is one branch, `main`:** the Animation build, at the main link; `legacy` (/legacy/) is the old main,
frozen. In older text, "Animation" and "/test/" mean main; a new switch is on by default and with it off the regression equals the baseline.

1. Write every task in the Mediator chat, after reading `docs/DECISIONS.md`, `docs/review-lessons.md` and this file's history. **Why** quotes CJ's own
   words with the date. A Spec that cannot be traced to his words or a recorded decision is not ready. If part of what he asked for is put off, that part gets its own task the same turn.
2. One problem per task, ending in something CJ can try within hours or in a number that decides a question. Diagnose before
   building: a new problem starts with a task that measures where it fails, from CJ's real play (bug logs, `tools/buglog.js`). That is a measure-only task for an Agent, never the Mediator's own work: it looks for about 10 minutes at most, then writes the task (CJ, 21 Dec 03:15).
3. **Pass lines** are checkable (a count, a limit, a yes/no from a log, a number, a named file or a contact sheet) and judged
   against a reference CJ has approved (movement and animation: the motion sandbox, `tools/anim-sandbox/`, side by side;
   real-world values: sourced data in `data/reference/`), never against numbers the Agent picks. Settle ambiguous wording first.
4. **No contradictions**: before handing a task over, check that the Pass lines can all be met together ("keep X exactly" against a
   line that X already fails); when unsure (M10) measure the baseline first if that takes under 10 minutes, else a measure-only task does it (rule 18).
   **Reading rule**, written before the results exist: the noise margin (the measured spread between identical runs, which a
   claimed difference must exceed) and a stop condition ("if this fails, stop and do X instead").
5. **Switch**: what the new behaviour goes behind (`CLAUDE.md` "Switches"), and that the regression run with it off must equal
   the baseline exactly.
6. **Expected in CJ's game**: what he should see, written before he plays.
7. **Check the evidence itself**, not the Agent's summary: the commits' diff (and the files changed against the Agent's list),
   the logs and numbers, the film or contact sheets, and the check task's Results beside the build's (rule 18). **Running things itself: about 10 minutes at most for a review**, on what the two reports leave in doubt or say differently. What needs more becomes a measure-only task (CJ, 21 Dec 03:15). A comparison tool is trusted only after it shows zero
   against itself and fails on a known-bad case.
8. **Verdict**: judged against CJ's words in the Why line first, the Pass lines second (CJ, 18 Dec 13:40: "no one ever stops and checks why that pass ever matters"; agreed 13:42).
   **If a count moves by more than a quarter and no Pass line covers it, the reason is known before Done** (M105's possessions fell from 85 to 61, nobody asked why, and it became M149): the check task looks for it; if it is still open and takes over 10 minutes, a measure-only task asks, and the verdict waits for that where the answer could turn it.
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
   beside the size, so the next sizes come from the record. A build's size counts its quick tests only; its check task has a size of its own, mostly the time the games run (rule 18).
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
   quoted with its date in that line. A fix after Not done counts as a follow-up; a check task (rule 18) does not, it is part of its build. What waits for his yes goes on the list below (rule 9).
   [CJ: "Follow-ups are limited: a task born from another task’s Results can have one child without me. A grandchild needs my yes."]
17. **Roadmap line.** Every task names the line of CJ's Roadmap it serves (the Roadmap tab of his "ZBall briefing" doc; only he edits it). If it
   serves none, it says "none" and why, and is not handed over before his yes, quoted with its date. [CJ: "Every task names the roadmap line it serves. If none, say so and ask me before building."]

18. **Quick checks, push, CJ looks; the long tests are a task of their own, in a chat of their own.** (CJ, 19 Dec 01:57 to 02:00: "M66 has taken 33 mins, i thought it'd be a quick one"; "35 mins, really?". The check task: agreed by CJ, 21 Dec 03:15: "Long tests get their own chat, so your reviews stay short.")
   - **In the build, before the push**, about 5 minutes of running in all: the regression off and on, `npm run check` once, one or two seeded games, the stills. A long test stands there only where a mistake could not be seen in play and could not be switched off; the task then says so and why. A task's Spec names the first thing CJ can look at (Agent rule 11). He may play it at once; he is told it is "not fully tested yet".
   - **The check task.** With every task that changes how the game plays the Mediator writes a second one, the same turn: `## M<k>: Check M<n>: <what it tests>`, `Owner: agent`. Everything that runs longer goes there: more seeds, before-and-after tables, `calibrate -- --verify`. It tests the commit the build names, on seeds the builder did not use, changes nothing in `src/`, and reports numbers, what failed and anything odd it saw. **Tools, looks and measuring get none**; what they leave to test is in their own lines or within the Mediator's 10 minutes.
   - It starts as `CJ: wait | - | After M<n> is built.` The Agent that builds M<n> turns that into `start` in the commit that sets M<n> Ready for review (Agent rule 14). A check shares no file with a build, so it may run beside any.
   - **The review.** CJ sends "Review M<n> and M<k>." The Mediator reads both and gives each its verdict, in two commits (rule 19): the build by rule 8, the check by whether its numbers can be trusted and answer its lines. About 10 minutes of running at most (rule 7). Asked for M<n> alone while its check is not Ready for review, it says so and waits; only a build that landed as `Result: error` is read without one.
   - An overnight run never takes a change to play whose check is not closed: that comes first, or its switch is off for the night.
   - **After five checks, tell CJ** how long the reviews took and what the checks caught. One line a check stands in the handoff until then: check, minutes of the review, what it caught; a new Mediator keeps those lines.

19. **Owner, Result, Waiting for CJ, one status a commit.** (CJ, 19 Dec 03:03: "Yes to the smallest change: add the Owner and Result lines, the "Waiting for CJ" status, and the rule that a commit changes one task's status only." His agent console reads them, so the form is exact.)
   Directly under every task's Status line stand two lines. **`Owner: <word>`**: one word from the table above and nothing after it; the Mediator sets it, and changes it when the task changes hands. `nobody` = parked; `mediator` = the Mediator's to rewrite or hand out. "For:" stays, for people to read: what to know before handing it over. **`Result: -`** until the Agent fills it (Agent rule 12); the verdict does not change it.
   **`Status: Waiting for CJ`**: the task stands still until he has looked or answered; "For:" or the Results say what is wanted of him. Once he has, it goes back to In progress (Agent) or Open (Mediator).
   **A commit changes the status of one task only**, the move to the archive included. New tasks may be written together. Both chats. Tasks archived before 19 Dec 03:03 stay as they are.

20. **One chat per task.** (CJ, 19 Dec 03:05: "i want to start utilising individual chats for each task, so the concept of "main secondary etc" will be going away".) Every building task gets a new chat in the Agent project, named after it ("M112"); there is no main, second or third chat any more (older text and the archive still say so). CJ opens the chat, with the text of rule 21, which names it.
   So a task's text must stand on its own: a chat that has read only the repo can build it. Rework is a new task (rule 8), so a new chat; a later stage of the same task goes on in the same chat if it is still there, else in a new one, from the Results.
   **`Area:`**, the line under Result, names the files the task is expected to change, because the chats no longer keep to areas of their own. Two tasks that share a file do not run at the same time (a check task changes no game file, so it may run beside any). `src/tuning.js`, `src/panel.js`, `tools/baseline.txt` and the docs are shared by all and not listed (Agent rule 13).

21. **The CJ line: what waits on him.** (CJ, 19 Dec 03:08: "for the "cant run", that part is up to you and how you present the tasks to me for the new chats. ideally, i want the dashboard to pick that up as a "waiting on me", where i can copy it from there. that way i dont need to read the chats unless it specifically calls on me".)
   Under Area: **`CJ: <word> | <where he pastes> | <one plain sentence>`**, or `CJ: -` when nothing waits on him. The word is one of:
   `start`: he can open its chat now (where: `new chat`). `look`: he tries something and says go on or what is wrong (`its chat` or `mediator`). `answer`: one question, in full in the sentence (`its chat` or `mediator`). `wait`: not yet, and why (`-`).
   **What can run together is the Mediator's job, not CJ's.** `start` goes only on tasks that may all run at once: no two share a file with each other or with one In progress or Waiting for CJ, nothing they need is missing, and nothing that changes play before an overnight run that is cleared and not started. The rest say `wait`. The Mediator goes through all the CJ lines again at every verdict, new task and answer. Which one he starts, and when, is his choice.
   **Keeping the list clean is the Mediator's job too** (CJ, 19 Dec 03:33: "might just mean an extra quick step or two to mark things off that weren't actual questions or complete elsewhere"): only what really needs him goes on it; a line goes the same turn he answers in any words, says it is settled elsewhere or says to drop it; and the Mediator clears what is out of date whenever it reads the list.
   What waits on him and is not a task stands under "Waiting on CJ, not a task", a `### <name>` and its CJ line. `Ready for review` needs no CJ line: it always means "Review M<n>." to the Mediator, and for a build with a check "Review M<n> and M<k>." once both are.
   The texts he copies, always with the name first, so the chat is named after it:
   - start: `M<n>: <title>` on a line of its own, then: `Use your add_repo tool: owner ZexAU, repo ZBall, access "push". Pull main and build M<n> only. Read CLAUDE.md, the Agent's rules at the top of mediator/TASKS.md, then the task. Push when it's ready, set it Ready for review, tell me in one line, and stop.` (The add_repo sentence since 20 Dec 17:16, CJ's yes: a BOTBREAK chat was refused the repo when only its project's instructions asked for it.)
   - look: `M<n>: looks right, go on.` answer: `M<n>: ` and what he types. review: `Review M<n>.`, or `Review M<n> and M<k>.` for a build and its check.

22. **When a task's chat may be deleted.** (CJ, 19 Dec 13:14: the dashboard will move "an agent chat to a "to delete" state ... archiving as a system doesn't work properly. so that part will need your approval".) Approved, read from the repo with no new field: **a chat may go once its task stands in `mediator/TASKS-archive.md` on `main`**, Done or Not done, because the verdict is in and rework is a new task in a new chat. Never before: not at Ready for review, not while Waiting for CJ, not between stages. CJ deletes it himself; the dashboard only shows it. Chats of the old system (main, second, third) go when CJ says so; the Mediator's, the Checker's and the research chats are not covered.
   **A research brief** (CJ, 19 Dec 16:38: "the research still says needs a review"): his dashboard shows every brief that says Done in `QUEUE.md` (branch `overnight`) as waiting for a review. So the moment the Mediator has reviewed one, it moves it to `REVIEWED.md` beside it; one that has a second brief checking it waits for that (rule 28).
   **A brief that says `Stuck (<time>, <why>)`** (CJ, 20 Dec 14:21: "A research chat that can't finish pushes what it has, sets that, and stops, so a problem never lives only in the chat. You set it back to Open once it's sorted"; `QUEUE.md` rule 9): the Mediator reads what it left, sorts it out and sets it back to Open. His console alerts him to it. Agent tasks do not have this word: they use Ready for review with `Result: error`.

23. **Reviewed means finished.** (The Checker's note, CJ's yes to it with the Mediator's changes, 19 Dec 13:42: "i agree with your changes, can you write it back to the checker to lock in the decision".)
   - **His yes comes at the start**, on the "Passes if". Opening a task's chat is that yes; the dashboard shows the line above the button. So "Passes if" is in plain words before a task says `start`.
   - **No chat starts itself.** CJ opens every one, research too; the Mediator schedules nothing. (CJ, 20 Dec 15:42, on the hourly research runs: "the idea was good in theory to keep things moving overnight but i don't trust the process, and starting them manually is simple throughout the day where i can keep better track of it".)
   - **Then the Mediator closes it on evidence**: AI, play and learning, the check task's numbers on games the builder did not use (rule 18); looks, sound and feel, stills and counts. A small miss is accepted, with the reason, or becomes a follow-up task at once. It is never parked on him, and no verdict says "until CJ has played it".
   - **A task waits for him only if his answer changes what is built next**, or if only he can do the step (his PC, his card). Movement does wait, step by step: how a stop feels decides how the turn is built.
   - **Anything else he might like to see** goes under "Worth a look (never blocks)": one line, what and where; early versions of work in progress too (Agent rule 11). Silence leaves it closed.
   - **Closed means the evidence held, not that he likes it.** Counts have passed things his ears and eyes turned down (the rim clank, M76). Whatever he turns down later, however much later, opens a new task and a row in `docs/review-lessons.md`.

24. **The form is frozen; CJ is told before it changes.** (CJ, 20 Dec 13:10: "Other projects are joining my agent console and will copy our format. Tell me before you change any of these, because the console reads them word for word".) That holds for: the Status words; the Owner, Result, Area and CJ lines; the "Passes if" line; the section headings of this file; the title "Check M<n>: ..." of a check task; the "Taken:" line on the branch `ideas` (and so `mediator/checks/ideas-status.py`, which writes it). Nobody changes one of them, adds a word to them or moves them before he has been told and has said yes. The shared write-up is "Connecting a project to the agent console", https://claude.ai/artifact/Mv6NBmkNJNXjUTh5q1xCXS: where this file and it differ, CJ is told.

25. **A new Mediator from the dashboard.** (CJ, 20 Dec 14:01: "when it's time for a new mediator is it possible to include that in the dashboard ... to make sure that logs get written, documentation is kept up to date before a new mediator happens"; 14:04: "im hoping this will give me a push when the mediator observes it's a good time to do it"; yes 14:11.)
   - **When:** after about 6 to 8 reviews (a build and its check are one), or once a night of games is read, whichever comes first (an estimate; change it after a few). At a clean point: no task Ready for review, nothing running. The Mediator sees the time itself and says so in chat too. One Mediator at a time.
   - **Before the line goes up:** the handoff rewritten, never added to, with `Handed over:` and the time, **In the middle of**, **Not sure of**, **Only this chat knew**, **How CJ likes it**; what is out of date moved to `mediator/HISTORY.md`; all pushed; then `python3 mediator/checks/handover.py` says READY.
   - **The line**, under "Waiting on CJ, not a task": `### New Mediator`, and under it `CJ: start | new chat | Good time for a new Mediator: everything is written down.` After pushing it the old Mediator writes nothing more to the repo.
   - **What CJ pastes** (the console copies it, from a copy of its own, word for word: CJ is told before this text changes, rule 24):
     `Mediator: <date, time>`
     `Use your add_repo tool: owner ZexAU, repo ZBall, access "push". You are the new Mediator. Pull main, read CLAUDE.md, then mediator/TASKS.md (stop at the parked tasks) and docs/DECISIONS.md. Take over as rule 25 says, then tell me in a few lines where things stand and what waits on me.`
   - **The new one:** takes the `### New Mediator` line off and writes `Taken over:` with the time in the handoff, in one commit, before anything else; that also tells the old one it is over. Then both idea places (rule 9), then tells CJ. CJ deletes the old chat once that answer is right; not before. What it has to ask him that the repo should have held goes into the handoff's form.

26. **A fresh look before `start` (on trial).** (CJ, 20 Dec 15:09: "agree, assuming "a little usage" doesn't end up meaning task delays, more wrong inputs and a little more than a little usage".)
   - **When:** once, as the Mediator writes a task that changes how the game plays. Not for tools, docs, measuring or check tasks; the lines of its check go with the build's text.
   - **How:** start one helper. Give it CJ's own words on the subject and the task text, nothing else. It opens no code, runs nothing, edits nothing and does not message CJ.
   - **It answers three things:** what did CJ ask for that is missing? What was added that he didn't ask for? What could pass and still annoy him?
   - Every point must quote his words or the line of the task it is about; ignore any that doesn't. It may not add wishes of its own. The Mediator decides what changes, and asks CJ only if his words don't settle it.
   - One pass, with no second look after the fixes. If it takes over 5 minutes, or a helper cannot be started, go on without it and say so. It never holds up a task.
   - **One line per check in the handoff:** task, minutes, usage if shown, what it caught, and whether it was right. A new Mediator keeps those lines when it rewrites the handoff.
   - After five tasks, show CJ those lines. Recommend dropping it if it caught nothing real, sent the Mediator wrong or slowed tasks down. He decides.

27. **The Checker** (a project of its own; not the check tasks of rule 18). (CJ, 20 Dec 15:47: "i agree to your question 4. assistance in making it earn its usage would be good".) It runs only when CJ asks, judges up to five closed tasks, and answers in its own chat. It writes nothing, the briefing doc included; CJ pastes its block to the Mediator.
   - Each check goes under "Checks" at the end of `docs/review-lessons.md`: the date, the tasks it judged, each finding, and the Mediator's answer: fixed, made task M<n>, or rejected, with the reason.
   - Every finding is answered the same turn, and marked right or wrong once that is known.

28. **Research that decides what gets built is checked by a second chat first.** (Agreed by CJ, 21 Dec 03:15.)
   - The Mediator writes the second brief with the first, in `QUEUE.md` (branch `overnight`): its name is C and the first one's name, so CH2 checks H2. Letters, then a number, or his console does not show it. `Needs:` names the first.
   - The checker rebuilds the two or three most important numbers with code of its own before it reads the researcher's scripts; then it looks for mistakes in them; and says of each result: holds up, holds up with a warning, or does not hold up (`QUEUE.md` rule 10).
   - No task is written from the first brief until its check is Done. Then the Mediator reads both and moves both to `REVIEWED.md`.
   - A brief that decides nothing gets no checker.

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
Its check: M<k> (a task that changes how the game plays; else leave this line out)
Reading rule: noise margin <measured how>; stop condition <...>.
Expected in CJ's game: <what he should see>
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -
```

A check task (rule 18), written with it. Its own "Pass lines" are tests, with no before or after:

```
## M<k>: Check M<n>: <what it tests>
Status: Open        Issue: -        Opened: <date>        Branch: main        Size: <minutes, mostly running>        For: changes nothing in `src/`
Owner: agent
Result: -
Area: tools/check-m<n>.js (new, if it needs one)
CJ: wait | - | After M<n> is built.
Roadmap: as M<n>
Born from: M<n>, its check (Mediator rule 18)
Why: <CJ's words that M<n> answers to>
Question it answers: <in plain words>
Could never produce: <...>
Passes if: every line below has its number, from the commit M<n> names and from games its builder did not use.
Spec: <settings, sizes, seeds; what to compare>
Pass lines:
1. ...
Reading rule: <the spread>. Stop condition: <...>.
Results (Agent): -
Verdict (Mediator): -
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

## Plan: passing as a skill (Mediator, 21 Dec; not now)

CJ, 21 Dec 04:50: "And we need some gamify stuff for passing. Calculate the passers rating, the distance, nearby traffic, their hands and steal rating, the receivers position, speed, hands, etc etc. Lots of variables should be considered when we actually get into the meat of the project, the part where we spend an entire day working out tiny details."

- **The research for it (CJ, 21 Dec 10:53: "write a brief for a swarm to write the brief"):** briefs I1 to I6 and I8 to I10, then I7 (the design brief), then CI7 its check, on `overnight`. No task from I7 before CI7 is Done (rule 28).
- **When:** a day of its own with CJ, once the foundations hold (balls off bodies, steals by hand, dunk risk, movement). Nothing is built from this before that day. M170 (the fumble) is its first stone.
- **What there is to start from:** nobody has a passing rating or a steal rating: Playmaking holds only ball handling, Defence only perimeter, block and rebound. Every pass flies at one speed (13 m/s) and goes where it is aimed; the only things that decide it are the plan of the man it is for (M146) and a hand in its way.
- **His list:** the passer's rating; the distance; the traffic near him; the defenders' hands and steal rating; the receiver's place, speed and hands.
- **To settle with him that day, one at a time:** which of these change the pass itself (speed, aim, how early it must be thrown) and which only how hard it is to catch or to reach; what a new rating costs in a build; what he sees on the screen before he throws. It stays predictable (design principle 1): a better passer throws a better ball, no dice.

## Plan: roles go (Mediator, 19 Dec)

CJ, 19 Dec 14:10: "an assigned role is just another variation of them following our instructions. this might lead to 5 people chasing the ball, but they'd quickly learn that doesn't win games"; 14:14: "for the sake of the game state today it stays, but you agree that it needs to go eventually, which it already is in the sim". Agreed.
1. What a body **can** do belongs to every body: M126 (hands), M127 (jumps), M128 (dunks stopped by contact); movement the same for all (M123 and after).
2. Who **does** what (one man to a loose ball, who guards whom, who helps) stays in the real game for now: bots there do not learn while they play. It is already gone on the fast court.
3. It goes from the real game when the learned bots come in, each choosing for himself.

**Moved to `mediator/HISTORY.md` (20 Dec), word for word:** the plan "The game's numbers" of 17 Dec, the research briefs for Duet and their texts, the older handoffs, the first nights' readings, finished requests. Search it before saying something was never tried or asked.

## Asked for, not yet a task (Mediator)

(The left-overs of 19 Dec are in `mediator/HISTORY.md`, "Left over, 19 Dec".)
- **After M156 (20 Dec; not CJ's words):** four more checks run on the classic look nobody plays: `shot-compare`, `traj-check`, `dribble-scale-check`, `crossover-hand-check`. His yes was for the jump shot only; M156 moved one in 18 minutes and found a real fault by it (Done 20 Dec): ask him for the rest once that fault is mended.
- **From the I briefs of swarm 1 (21 Dec, not CJ's words; they feed I7, which decides, so no task before CI7 is Done unless CJ says):** (a) a defender's quickness is never read: every guard and off-ball man speeds up and stops alike (`P.defAccel` 30 m/s², about four times a body, I2; I1, I3); (b) a jump shot lets go about 0.6 m higher than measured people, and the same legs jump 1.08 m shooting against 0.70 m defending, so jump shots are hardly ever blocked and dunks take most blocks (I4); (c) a contest costs a three about 25 points against about 9 in the NBA, and the block or perimeter rating does more than the body (I4); (d) defenders switch men about twice a possession in 5v5 with no screens (I10); (e) fouls exist only round the ball, and free throws are a roll, 9 in 10 in (I10); (f) no screens at all (I10); (g) a person defending has no swipe a bot has (`reachIn`, I1).
- **Left over from M159 (21 Dec, verdict; not CJ's words, its follow-up needs his yes):** (a) square on and facing a man, each bounce he sees would meet still meets him about as often as before (28 to 31%): he meets the case less, the bounce is no safer; (b) "went on" with a bounce seen to meet still meets a man one time in five (about 4 a game in 5v5), "another way" one in six; (c) most balls that still meet a man came off bounces seen as clear; (d) M162: dribbler and man overlap by half a body for 0.1 to 0.2 s (3 of 10 strips); (e) `dribbleAway` is still in `NIGHT_OFF` of `tools/stall-find.js`, to come out with the next task that touches that file.
- **From M168 (21 Dec):** `tools/swing-sheet.js` without `--shots` stops with an error (before M168 too).
- **A building swarm (CJ, 21 Dec 13:13):** "my concern there is similar misses in the past with research and tasks, in that we'd be applying its conclusions how we interpret them, which may not end up in the correct results. so my proposal was let them loose on the copy code and actually implement it in their sandbox and see the results. that way we can get a swarm to do the busy implementation work instead of us doing it 1 by 1 and catching issues slowly." CJ, 13:15: start now, not after CI7 ("we could swarm implement it and say thats not right and just get them to work on bits again"). Brief X1 written 13:20 (`REVIEWED.md` "With the director", branch `overnight`); files for the director on his PC, `stall-runs\swarm3\`. It runs in its own repo, `ZexAU/ZBallSwarm` (CJ made it 13:19; the Mediator has push access and set it up: `start` is the game at ae294f0, `main` the brief and research). Read its results there.
- **From swarm 2 and I9, I11 (21 Dec, not CJ's words):** (a) a jump shot waits 117 ms before anything shows, for a flick move that is switched off (F1); (b) a pass or shot turns the body 90 to 135 deg in one 8 ms step (F1); (c) a quickness-99 body starting sideways from standing takes a 0.17 s plant and is slower to 10 m than a 50 (CB1); a standing about-face takes 0.18 s, the slide 4.6 m/s, 3 m/s in under 0.1 s (B1, held up by CB1: too fast, by how much has no source): with M123; (d) whether a bot crashes the boards or gets back is a random draw at every level, and the ±30% on decision time lets a Rookie decide faster than a Pro (CD1); a bot knows its own make chance exactly (D1); (e) no goaltending: a block on the way down above the rim counted (I11); no outlet look after a rebound (I11); (f) with fouls on, a game froze at a free throw in G1 and in G2; (g) defenders start for a pass only once it is thrown, so the lane sum is wrong (I9); (h) in 5v5 a steal ends one trip in three, open shots go in 89% (G1); full-court 1v1 is mostly a coast-to-coast dunk, 2v2 half court two 1v1s (G2).
- **Left over from M150 (21 Dec, not CJ's words), before the sim learns anything:** (a) a learner must be able to choose to pass out of a shot (today it happens by the odds), and to throw while in the air; (b) what is still off: its verdict, line 3; look again after the next batch of games.
- **Left over from M153 (21 Dec, not CJ's words):** (a) every loose ball, rebounds too, goes to a man for being near (`defSecureReach` 0.75 m, `HELP.grab`, `pickupRange`); M158 mends it for a dribble only. (b) A team-mate's body still lets the dribble through. (c) Sprinting into a set man now loses the ball before the bodies meet, so there are fewer charges.
- **Left over from M157 (20 Dec, faults seen by the Mediator, not CJ's words):** (a) when somebody else takes the ball while the shooter's arm is still up, the arm drops in one picture; (b) a shot let go from the floor before he jumps (1 of 21 in 2v2, none of 18 in 5v5), and probably a free throw, the same code, keeps the straight arm and the pulled shoulder. Small; with the next work on the look of the shot.
- **Left over from M102 (20 Dec; (a) is not CJ's words, (b) is from his "he picks up his dribble at full court", 18 Dec 20:30):** (a) a game can stand still to the horn: a defender's hands take the ball in the same step as the basket counts, and the throw-in then belongs to nobody (`ctl.state` 'opp' with `rules.inbound` set; seen once, 2v2, with a version that is gone). Count it in tonight's games (frozen, or a throw-in nobody fetches), then a task. (b) Dribbles that die on a later bounce as he brings the ball up: 5v5 about 21 a game beyond 12 m, still the larger half of CJ's complaint. Now M153 and M155: it is a rule about nearness, not the ball.
- **A new Mediator from the dashboard (CJ, 20 Dec 14:01, yes 14:11):** rule 25. The console's button is in and pushed (its chat, through CJ, 20 Dec 14:56): it opens ZBall Mediator and copies the text of rule 25 with date and time; the shared write-up has it. It worked on his PC (BOTBREAK's first handover, 20 Dec; told 15:05), so the text is not given in chat as well. Open: ZBall's own first handover.
- **Branches, left from 19 Dec:** four old ones were put to him in a line each and not answered (dribble-hand-switch-pops, project-thread-bsbsxo, -gtgfk2, -wofhph); `research/intent-gap` is merged and can go.
- **From the review of M147 (20 Dec; not CJ's words):** (a) beside a man he touches, the physics moves a body up to five times the step it asked for (27 cm for 5; mended inside a finish only): goes with M123. (b) `node sim/test.js` has three FAIL lines on main, all a person's L2 stance (sliding round the handler, far from him at full speed, 2v2 help): the same on 68b7b30; the test or the stance, not traced. (c) `traj-check` (the jump shot of the short man) failed once in four runs (again on 21 Dec, once in four), so `npm run check` can stop at random there too (it may hang on the page's clock as `shot-live` did: M152's cure).
- **From M149's Results (20 Dec; not CJ's words):** `attack` loses 0.3 after 2.5 s (`attackStuck`, src/bot.js) also while he is bringing the ball up and getting nearer, where he is not stuck.
- **From the night of 19 Dec (not CJ's words):** real basketball's 8 seconds to get over half way are not in the game (docs/rules.md). M149 mends the cause without it; the rule itself is CJ's to want or not.
- **From M146's Results (20 Dec):** in 2v2 the passer reads the lane to where his man stands, not to where he will step (`mateLane`, src/bot.js), and looks only at his own guard.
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
- **The sim close to the game (CJ, 19 Dec 16:21, yes 16:34):** the plan of that name; M137, M138, M135.

## Mediator handoff (the next Mediator reads this after CLAUDE.md, DECISIONS and the rules above)

Taken over: 21 Dec 2026, 11:52
Handed over: 21 Dec 2026, 11:45

`docs/STATE.md` "Now" holds only what waits for a review (rule 8). The Status lines here and the archive decide.

**In the middle of:**
- **The loose ball, still the one thing that is live and worse than before.** M158 is Done: a hand decides who gets it. Bots still lose it about twice as often as before M153, all of it from running the ball into bodies (its verdict). M159 is built (Ready for review); its check M162 may start, and counts it against the table in M158's verdict and CJ's case: "they seem to bounce it on the defenders foot every time they're facing you" (21 Dec 04:29). Review them together. CJ can set `dribbleTouch` to 0 in the panel meanwhile.
- **The order:** M159, then M161 (CJ asked for it 21 Dec; its fresh look first), then M155 (its fresh look first), M154 (had it), M111; one at a time, they share src/bot.js or the panel.
- **Then about 2 hours of games by day** (some 700; CJ starts them: the ZBall window, Play games, Calm), not a whole night only to have one (CJ, 20 Dec 22:04). They give the sim its numbers again (M150's way: one half for the numbers, the mirror on the other) and check M149 and M102 over many games. What was expected of them before M153 is in `mediator/HISTORY.md`: write it anew. `python3 mediator/checks/night-read.py <folder> <seeds>` and `backcourt-passes.py` read them.

**Fresh looks (rule 26, on trial; after five, show CJ these lines):**
- M153 (20 Dec 21:55): half a minute, 119,000 tokens. Caught: the promise was not true while the timed poke stays; a timed poke could have been counted as a touch; nothing tested that he keeps the ball after a light touch, nor that a guard still matters. All four changed the task. Right or wrong: right on what it named (a brush is kept, pokes are counted apart), and it missed what sank the task: the wait inside `knockLoose` (it opens no code, so it could not see it).
- M154 (20 Dec 21:55): half a minute, 119,000 tokens. Caught: "swarmed" was not staged; the layup's own risk was not asked for; it could pass with nothing different on court; nothing in it learns. All four changed the task. Right or wrong: open.
- M158 (21 Dec 00:09): a quarter of a minute, 109,000 tokens. Caught: nothing said what a person does who stands beside the ball; no poke was staged; pokes and touches were not counted apart; that the ball comes loose as often as before was nowhere said. All four changed the task. Right or wrong: right: the staged poke on a person showed that without his 0.2 s every poke came straight back.
- M161 (21 Dec, 14:40): a quarter of a minute, 110,000 tokens. Caught: CJ's "a rule that they have to be moving" was never asked to be found; nothing tied it to his 1 to 3%; no line counted feet set in real games or shots over a real closeout. Those three changed the task. Rejected: that the closeout misread was not asked for (DECISIONS: "an open man judges rightly how open he is"). Right or wrong: open.
- M159 (21 Dec, 03:02): a quarter of a minute, 109,000 tokens. Caught: it tested that he sees the man, not that he does anything about it; swapping back and forth, and giving it up whenever a man is near, could have passed; losses were not split by cause. All changed the task. Right or wrong: open.

**Ready for review:** M159 (with its check M162, which may start), M168 (looks, no check). **Next after M159:** M161 and M170 still need their fresh look (rule 26) before they say start. Each build from M159 on has its check: M159 M162, M161 M163, M154 M164, M155 M165, M122 M166, M111 M167, M170 M171. A check says `start` by itself when its build lands. **Waiting:** M159, M161, M155, M154 and M111 (after M159, the order above), M122 (a whole night, later), M123 (he wanted to talk the movement plan through first).

**Owed to CJ (the console chat's change, agreed 21 Dec 16:23):** after the next three verdicts, tell him whether those tasks were still Done the first time, now that an Agent can stop reading at its own rules.

**Checks (rule 18; after five, tell CJ: minutes of the review, what the check caught):** M162 (of M159), 21 Dec: about 15 minutes for both; it caught that square on and facing each bounce is no safer, that "went on" still meets a man one in five, and bodies overlapping for a moment. To measure against: M158's review without one took about 48 minutes.

**Not sure of:**
- Why bots that try other choices scored more last night (0.91 normal, 1.08 at a half). Part is the ring of passes M149 took out, part is that tries break the defence (0.012 points a try, 36 decisions a possession). How much each is, nobody has shown.
- 5v5 after M159: 47 turnovers a game against 24 before M153, 48 balls a game off bodies. If M159 does not carry it, look at how crowded the ten stand.
- A shooter whose arm is still up when somebody else takes the ball drops it in one picture (seen in M157's review): old, small, on the asked-for list.
- Passes lost: 1.8% before M149, about 3.5% now, on few games. Likely only that the safe ones are gone.
- **All dead dribbles beyond 12 m rose with M149, 14.7 to 20.8 a game.** M102 is made for a third of them. If he says again that they pick the ball up at full court, the rest is the next task.
- Nothing of M148 has run on Windows.

**Only this chat knew:**
- **Research swarms, 21 Dec from 11:30, in CJ's own director project, outside ZBall:** it has no access to the repo (CJ: "air tight would just be giving me the files"); it got files made from `QUEUE.md` on `overnight` and the code at 15955a0 (`docs/PROJECT-INSTRUCTIONS.md`, Director). Swarm 1: I1 to I6, I8 to I12, then I7 (the design brief of a model of every interaction, his passing idea) and CI7, CI12. Swarm 2: G1, G2, B1, D1, U1, N1, F1, E1, J1, K1, with CB1, CD1, CN1. Their reports come back to CJ as files; on "Read the I briefs" or "Read the second batch": put them on `overnight` under their "Write:" names, set the Status lines, read them, move them to `REVIEWED.md` (rule 22, 28). No task from I7, B1, D1, N1 or I12 before its check is Done. E1, J1, K1 are options for CJ to choose from, no task until he chooses. A progress page the director made: https://claude.ai/artifact/6uPRuVN3NFu68HaEvWQHvQ (read only; the files count). Its early finding: a poke lands at 0.26 s whatever the ratings, which is M155. **Swarms are a one-off (CJ, 21 Dec 15:48):** "we wont be doing many of them anymore once my usage resets. will see how we go on friday depending on how useful it ends up being": don't plan on more; judge X1 by what it gives. **Cost, for sizing the next one (CJ, 21 Dec 15:54):** swarm 1 about 200 million tokens, swarm 2 about 160, swarm 3 (X1) about 299: 659 million in all, 629 of it cache reads; every agent ran on Opus, probably heavier than needed. With all his other projects that day it took his week to 56% (after an upgrade that reset it on 19 Dec). X1 is done (`all`, 15:28): off equals today's game; `shotNoWait` breaks the shot-arm checks (`REVIEWED.md`). **Where the reports land (21 Dec 11:55):** on CJ's PC, `C:\Games\Claude\ZBallSwarm\<brief>\` (a report and a zip of scripts each) for swarm 1, `C:\Games\Claude\ZBallSwarm2\reports\` for swarm 2 (`STATUS.md` there lists what is in); ask once for read access to those folders, stage, put them on `overnight`. The briefs themselves stand in `REVIEWED.md` "With the director", not in `QUEUE.md`, so his dashboard does not list them as research waiting (CJ, 21 Dec 11:54); a read report moves to "Reviewed" there. 13:35: I6, I12, CI12 read; I7 and CI7 read (I7 holds with CI7's five fixes, which the director is making; its section 8 holds 12 choices for CJ, asked one at a time, A23 first). CI7's numbers went to the build swarm's BRIEF. Before that, read (12:25): I1 to I5, I8 to I11, and all of swarm 2 with its checks (CB1, CD1, CN1: B1, D1 and N1 hold up, so tasks may now come from them). Still to come: I6, I12, then I7, CI7, CI12. E1, J1, K1 and U1 are options for CJ to choose from. Raw game logs over 200 KB stayed on his PC (`ZBallSwarm2\work\`). The swarm folders on his PC stay while their data is used; no deleting them (CJ, 21 Dec 16:10: "the data stays while we use it, no rush to delete that stuff").
- **The Checker** has not judged M148, M151, M152, M156, M157 (CJ may ask it).
- CJ, 21 Dec 11:37: he has usage to spend today; he would rather have work worth doing than be told there is none.
- CJ, 21 Dec 02:07, as the Mediator traced the causes of M160 and M161 for half an hour: "feels like you're doing work that should've been a task". Tracing a cause is the Agent's: look for a few minutes at most, then write the task with finding the cause as its first step.
- A count in a review that moves by more than a quarter wants a reason before Done. M105's own games had fallen from 85 possessions to 61 and the verdict only wrote it down: that was the ring of passes.
- For a review of the sim: `pip install --break-system-packages torch`; pack the seeds on CJ's PC into `stall-runs/to delete`, at most 400 MB a file and 500 MB a call, stage, unpack. The mirror on 350 games takes 11 minutes on two cores, `check.py` about 8 to 15.
- More than two heavy programs at once on the two cores and a browser page does not open within 60 s: that is the machine, not a fault (M157's review). The dashboard calls "Not done" "sent back".
- CJ's PC as a workshop: in the device shell four games at once run in about two minutes, in calls under 180 s; whatever is started there dies with the call. Take the code there as a .tgz through `stall-runs/`. Big folders: pack, then stage (`stall-runs/to delete` is the place for what can go; he empties it himself, quickly).
- In the workspace a program needs `run_in_background`; the launcher's test wants the browser playwright asks for, so link its folder to the one that is there.

**Data on his PC:** `stall-runs/2026-12-19` whole (4.7 GB, the "before" for M149, and the games M150 was made from and judged on), `2026-12-18` lists and stats (0.4 GB). Once the next night is read, the logs and tracks of 19 Dec may go to `to delete`.

**Learning:** the way there (told to CJ 20 Dec 22:10): the false rules out of the game (M158, M159, M155, M154, M111); the sim close (M150 Done: rebounds, shots and passes are close on unseen games; then numbers from the new batch); the bridge; short learning rounds. No learning night until the sim is close (CJ, 19 Dec 16:34). After that, one task still to write: what the sim learned plays against the bots of today in the real game, behind a switch. The button stays held by `launcher/runs.json`.

**Offered to CJ, not to be pushed:** the movement plan (M123), a private repo, the waiting list's online check (he should not play online before it).

**How CJ likes it** (beyond the rules): short answers, the finding first; he starts chats himself and trusts the wording; no folders or files to open, read results off his PC; say plainly when an estimate was wrong. He is often doing several things at once: take what you can off his list instead of asking again. He leans on a chat that knows him and lets it run for days, and asked to be pushed to change it. He plays at night. The long runs on his PC stay calm: 8 at once, 80 degrees was fine, 95 was not.

**Reviewing, what works:** a worktree in /tmp with `node_modules` linked from the clone; `CHROMIUM_PATH` set to the headless shell under `/opt/pw-browsers/`. Off-check of a switch: the baseline from before its commit (`git show <commit>~1:tools/baseline.txt`), then `node tools/regression.js --node --set <switch>=0`. The regression has no 5v5 in it. The long runs are the check tasks' since 21 Dec (rule 18). Verdicts with `mediator/checks/verdict.py`, the time from `date`. Commit as "ZBall Mediator", straight to main. Never run a tool with `--help` to see its options: `stall-hunt.js` starts a whole night.

## Parked, backlog, owed

Moved to `mediator/HISTORY.md` (21 Dec, to keep the first reading short): "Parked, backlog, owed (from the handoffs of 18 and 19 Dec)".

## Waiting on CJ, not a task

## Worth a look (never blocks)

One line each, newest first; the Mediator clears a line once he has said anything about it, or after a week.

- M160: Watch 5v5, at a catch: hands to the ball, elbows bent, ball in. About once a game an arm still points at nothing (M168).
- M158: knock the ball loose, or lose it: you can go straight back for it, and a man bends and takes it with his hand. Bots still lose it far too often until M159.
- M145 and M146: Watch 5v5: they go as they catch and step to meet the ball. Known and being mended: open men who do not shoot (M161).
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

## M169: His hands go out to the ball before it gets there
Status: Ready for review        Issue: -        Opened: 21 Dec 2026        Branch: main        Size: 45 minutes (35 building, 10 running)        For: looks only, so no check task
Owner: agent
Result: done | His hands go out toward the pass 0.20 to 0.22 s after the passer begins, at a hand's speed, chest high with the elbows bent, and the ball comes into them; a loose ball he goes for is not done.
Area: src/skeleton.js, src/tuning.js, src/panel.js, tools/catch-arms.js, docs/movement-animation.md
CJ: -
Roadmap: line 2, fix what learning reveals
Born from: the review of M160; CJ's words
Why: CJ, 20 Dec 00:22: "also they remain perefctly still while receiving a pass, so it looks extremely rigid". CJ, 21 Dec 04:41, on putting the hands out: "yup agree. hands out with reaction time, not snapping to the ball. so 200ms, he puts his hands out". Today they wait at his waist until the ball is there.
Question it answers: does he look as if he sees the pass coming?
Could never produce: a change in who catches what (fumbles are a question to CJ, and a task of their own).
Passes if: about 200 ms after the passer begins, the man the pass is for puts his hands out toward the ball, at a hand's speed, and it comes into them; they never snap to it.
Spec: (1) The clock is the one the game has: he reacts 0.2 s after the passer begins (M129, M145). Until then his arms do what they did. (2) Then both hands go from where they are to where the ball will reach him, as far out as he can comfortably take it, elbows bent, at a hand's own speed, as he runs, steps or stands (M146). (3) If the ball is there sooner, the hands are still on their way: M160 takes over from where they are. (4) The same for a person's man and for a loose ball he goes for, if it can be done in the same way; if not, say so.
Not allowed: hands that track the ball from the passer's hand on; arms held out stiff.
Must not change: anything in play; M160 from the catch on; the jump shot's arms.
Switch: `catchHandsOut`, 1 by default; with it off the regression equals the baseline, and on as well.
Pass lines:
1. The regression equals the baseline off and on; `npm run check` exit 0.
2. Two games each of 5v5 and 2v2, every pass caught: when the hands start, from the passer's beginning (no sooner than 0.2 s); how far the nearer palm is from the ball at the catch, off and on; a hand over its speed limit: 0; arms straight before the catch, of the pictures.
3. Ten catches as strips from the passer's beginning on, off above on: short and long passes, running, standing, a shot off the catch. Looked at.
Reading rule: line 1 exact. Stop condition: it looks like a sleepwalker (both arms out stiff for long): stop and show it.
Expected in CJ's game: hands come up for the pass a moment after it is thrown, and the ball lands in them.
Results (Agent):
Commit to look at: `dc02b6c` (main). Seeds: 5v5 and 2v2 1 and 2 (counts), 2v2 seed 1 and 5v5 seed 3 (strips).

**What it does** (`src/skeleton.js` `skelOutPass`, `skelOut`; switch `catchHandsOut`, 1, Dribble > Hands out for a pass; it needs `catchArms`, whose hand speed it uses):
(1) The clock: the passer's first picture of the wind-up (`ctl.pending`, a pass to the team-mate, a pass out of a shot too), or for the team-mate's pass to you its release (`ctl.incoming`: it has no wind-up). He reacts `meetReact` (0.2 s, M146's clock for his feet) after it. Until then his arms are as they were: the team-mate's planted-gait pose no longer puts his catching hand at the hold while the ball flies (`src/anim.js` `ballHand`, one line, outside the Area).
(2) Then both palms go toward where the ball will reach him, either side of it: before the release toward the passer's hands at that kind of pass's height (chest 1.2 m, bounce `bounceArrive`, lob 2 m); after it along the ball's own flight from its place and speed (gravity, the floor's bounce) to where it first comes within 0.55 m of him, as he runs. 0.72 of his arm out from between his shoulders (first tried 0.78: the elbows were nearly straight), no lower than 0.64 of his height (at the 1.2 m a chest pass is aimed at, a tall man's hands hung down and forward), at most 80 degrees round from his front, and the hand across his body no further from its own shoulder than that (without it the far arm went straight across his chest for a ball from the side). From the passer's beginning to the catch both hands move at a hand's speed every picture (M160's carry, `skelCarryOn(..., out)`), so a high ball's reach (src/reach.js) eases too.
(3) At the catch M160 takes over from where they are (nothing in M160 changed).
(4) A person's man: the same, both for you when you are the 2v2 man off the ball (you are drawn as the team-mate) and for the team-mate's pass to you in free play (checked in a staged page: the pass at 0.758 s, hands out at 0.967 s, caught 1.083 s). **A loose ball he goes for: not done.** There is no passer's beginning, and the men who go for one are drawn by several parts of the game (the help seat, 5v5 spots, the team-mate); proposed as a follow-up.
Files: `src/skeleton.js`, `src/tuning.js`, `src/panel.js`, `src/anim.js` (outside the Area, the one line above), `src/bugroots.js` (regenerated: the new `SKEL_OUT`), `tools/catch-arms.js` (`--pass`), `tools/catch-out-sheet.js` (new, outside the Area: the strips), `docs/movement-animation.md`, `CLAUDE.md`, `docs/STATE.md` (register row, Now bullet), `mediator/evidence/m169-hands-out.jpg`.

**Pass line 1.** `node tools/regression.js` (browser and headless, switch on): "same as baseline" both. `node tools/regression.js --node --set catchHandsOut=0`: same as baseline (the regression script's `--set` reaches the headless sim only; the switch draws only, so the browser run cannot differ). `npm run check`: exit 0 (4 min 42 s; pose check in it passes). Baseline not re-recorded: nothing changed. `npm run sheet`: 6 sheets written, sheets 1 and 4 looked at, nothing odd (none of the viewer's scenes has a pass coming to a man).
**Pass line 2.** `node tools/catch-arms.js --pass --seeds 1,2 --secs 120 --set catchHandsOut=0|1`, 2-minute games. The game's sum is the same off and on in every game.
| game | passes caught | hands out in | out from the beginning (s, least/middle/most) | caught from the beginning | nearer palm to ball, last picture before the catch, off -> on (least/middle/most, m) | hand over its limit, off -> on | straight arms (over 165 deg) beginning to catch, off -> on, of them not hanging at his side |
|---|---|---|---|---|---|---|---|
| 5v5 s1 | 39 | 37 | 0.20/0.21/0.22 | 0.19/0.36/0.96 | 0.09/0.44/1.07 -> 0.16/0.32/0.62 | 2 (2.90) -> 0 | 111 -> 287 of 1948 hand-pictures; 3 -> 0 |
| 5v5 s2 | 35 | 32 | 0.20/0.21/0.22 | 0.13/0.33/0.90 | 0.16/0.33/1.01 -> 0.15/0.29/0.71 | 2 (2.87) -> 0 | 103 -> 282 of 1686; 2 -> 3 |
| 2v2 s1 | 35 | 34 | 0.20/0.21/0.22 | 0.18/0.32/0.62 | 0.09/0.40/1.07 -> 0.12/0.29/0.61 | 1 (3.37) -> 0 | 46 -> 116 of 1484; 0 -> 0 |
| 2v2 s2 | 26 | 23 | 0.20/0.21/0.22 | 0.17/0.37/0.66 | 0.22/0.54/1.09 -> 0.21/0.34/0.68 | 1 (1.05) -> 0 | 29 -> 79 of 1122; 0 -> 0 |
Never sooner than 0.2 s. The ones not sent out were caught before 0.2 s (as soon as 0.13 s): M160 takes them as before. Hands over the limit: 0 with it on; the 6 off are M160's own (a high ball's reach jumping, the same passes), gone because the hands are limited from the passer's beginning. Straight arms: more pictures on, but they are the arms hanging straight at his sides (palm 0.73 to 0.89 m up) for the 0.2 s before he reacts, where off the hold pulled one hand up at the release; arms straight and up or out: 5 off, 3 on, all in one 5v5 pass (44.10 s, a ball over his head, both hands up to it; off it was 2).
**Pass line 3.** `node tools/catch-out-sheet.js OUT --size 2 --seed 1` and `--size 5 --seed 3`, ten strips in `mediator/evidence/m169-hands-out.jpg` (off above on, a frame every 1/30 s from the passer's beginning to 0.13 s after the catch): short (1.8 to 2.8 m) and long (10.4, 14 m), standing and running (up to 6.7 m/s), two shots off the catch. Looked at: on, the arms stay as they were to +0.20 s, then both hands come up and out toward the ball at chest height, elbows bent, and the ball comes into them; off, a hand came up in front at the release (+0.07 s) already. A ball from the side: both hands go to that side, the far arm bent across. On the 14 m and 12 m passes his hands are out about 0.85 s: chest high, bent, running with them; not stiff, but the longest held pose, worth CJ's eye (stop condition not met by what I saw). Not watched moving, only strips.
**Seen, not mine:** in the 2v2 shot off the catch (strip 4) the off row has both arms straight up from +0.18 s (the hold marker raised by the reach for a high ball); on, it is gone before the catch, but at the catch both rows show one arm straight out for two pictures as the shot starts (M160's take into the shot). The online guest gets no `ctl.pending`, `mate.receiving` or `ctl.incoming` in the snapshot, so on the guest's screen the hands are not put out (drawing only; nothing desyncs).
**Proposed follow-ups:** hands out for a loose ball a man goes for (needs one place that draws every chaser); the straight arm at a shot off the catch.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M161: An open man shoots off the catch when that is his best play
Status: Ready for review        Issue: -        Opened: 21 Dec 2026        Branch: main        Size: 65 minutes (60 building, 5 running)        For: had its fresh look 21 Dec 14:40
Owner: agent
Result: done | A man running at the shooter is now read where he can really get to (within 0.1 m staged, where the old read was 0.5 to 1 m short), and a receiver can stay with his feet set; whether open men shoot more in 5v5 two games cannot say: that is M163's.
Area: src/bot.js, src/teammate.js, src/tuning.js, src/panel.js, docs/bot-iq.md, tools/stall-find.js (`NIGHT_OFF`)
CJ: -
Roadmap: line 2, fix what learning reveals
Born from: CJ's words (21 Dec 01:04); his yes to the task: "yes task, if you can explain what it would achieve", 21 Dec 01:30
Why: CJ, 21 Dec 01:04: "M146 said that standing still catching a pass fell to 1-3%. that seems like we wrote in a rule that they have to be moving, so catch and shoot was essentially eliminated". In 2v2 it lives: open behind the arc (nobody within 1.8 m) he shoots within 1.5 s in 51 of 64 catches. In 5v5 in 9 of 31 (`node mediator/checks/catch-shoot.js`, seeds 41 to 44 and 41 to 42).
Question it answers: is catch and shoot there when it is the right play?
Could never produce: a set share of catch-and-shoot shots.
Passes if: a man who catches the ball open sees how open he really is, and shoots when that is worth more than driving or passing; and he may wait for the ball with his feet set, if that is his best way to get it.
Spec: (1) **A man running at him is not yet on him.** `decide` (src/bot.js, `dRel`) takes the defender's speed now times 0.45 s off the distance, as if he never braked: a man 3 m away comes out at 0 m or less, the open man counts as smothered, and his shot is worth 0.35 of itself (`smother`). 18 of the 31 open catches were read so and 2 were shot; of the other 13, 7. In 2v2 it happened twice. Ask where the defender can really be when the ball leaves the hand, braking as a body must if he is to contest it, and what his hand does to the shot there, by the game's own contest and block. Those are already in the shot's worth: say in the Results whether the flat 0.35 counts the same hand twice. (2) **Staying is a choice.** For a pass on its way he may also stay where he stands, feet set and turned to shoot, weighed beside running, stepping to it and the hop (`meetPlan`, src/teammate.js) by the same facts: does the ball reach him, how soon can he let it go, what is the shot worth. CJ thinks a rule makes them move ("that seems like we wrote in a rule that they have to be moving"): first find whether anything in `meetPlan` or after it keeps staying from ever winning, and say what it is in the Results.
Not allowed: a bonus for shooting or for standing, a share to reach (Agent rule 16).
Must not change: how basketball IQ blurs what he reads; the shot itself; a defender who really gets there still bothers it; a person's shot.
Switch: `catchShoot`, 1 by default; regression with it off equals the baseline. Into `NIGHT_OFF` until the verdict.
Pass lines, before the push (Agent, about 5 minutes of running in all):
1. `catchShoot` 0: the regression equals the baseline. `npm run check` exit 0.
2. Staged, an open man behind the arc, with what each choice was worth: the defender runs at him from 4, 3, 2 and 1 m, and once stands at 1 m. How near he judges the man will be at the release, beside how near he is. The choice worth most is the one he takes.
3. Staged: feet set, facing the rim, a pass straight to him, nobody in the lane; then a man in the lane: what each way of getting it was worth, and what he did.
4. Two games each of 5v5 and 2v2, off and on: how near he thought the man would be at the release, against how near he was; of all catches, the share made standing still (M146's 1 to 3%) and how often he chose to stay; shots off the catch with a man within 1 m at the release.
Its check: M163
Reading rule: line 1 exact; the rest the spread over games. Stop condition: they shoot over men who are there: stop and show it.
Expected in CJ's game: in 5v5 an open man lets it go more often instead of putting it on the floor; one who has a man on him still drives or passes; some wait for the pass with their feet set.
Results (Agent): built 21 Dec, 14:45 to 15:28 (about 45 minutes of work, the rest waiting on games). Code commit: af5e9fb; the check tests **75dc69f** (the same, after M169 landed beside it and the baseline was recorded again from the merged code: browser and headless the same, and with `catchShoot` 0 the headless regression equals main's baseline). Seeds used: staged seed 1; games 41 and 42 (5v5 and 2v2), so M163's 51 to 60 are fresh.
- **Files:** src/bot.js (`catchShootOn`, `BOT_SHOT_HOLD`, `botNearAt`, `nearOf`, `nearAtRelease`; `decide`'s `dRel`; `contestHere` and `blockHere` read the closeout through it), src/teammate.js (`meetPlan`: the read, a `stay` choice, the time charged, the walk; `meetPlan.last` for the tool), src/tuning.js and src/panel.js (`catchShoot`, Teammate folder), src/bugroots.js (regenerated: new top-level names; outside the Area, as the bug log needs), tools/stall-find.js (`NIGHT_OFF` gets `catchShoot: 0`), tools/catch-shoot.js (new; outside the Area: lines 2 to 4 need it), tools/baseline.txt (recorded again with it on), docs/bot-iq.md, docs/STATE.md (register and my "Now" bullet), CLAUDE.md (Bots line).
- **What was wrong (Spec 1).** `dRel` took the man's speed at the shooter now x 0.45 s off his distance, as if he never braked; the contest (`contestLead` + speed x 0.35) and the block (`blockLead` + speed x 0.35) did the same. Now `botNearAt` moves him as the game moves a guard (`guardStep`, src/bot.js 141: to his place `defGuard` 1.3 m off, his own top speed, his way changing no faster than `realDecel` 6 m/s²) for the shot's own time to the release (meter fill x green, 0.48 s, as `blockHere` has it); one who comes too fast to stop brakes all the way and is where that leaves him, never through the shooter. That distance is the smother's, and the contest's and block's where it is nearer than their measured leads (a man standing still is read as before).
- **Does the flat 0.35 count the same hand twice? Yes.** Staged, a man 2 m off at 5 m/s: the contest already takes the shot from 2.15 points to 0.97 (contest 0.625, block 0.07), and the smother then multiplies that by 0.35 again, to 0.32. I left it in (the Spec asks only to say so): with the read mended it fires only for a man really within 0.75 m at the release. Proposed follow-up: take `smother` out, or put it into the contest model, so a man near the release is counted once.
- **What kept staying from winning (Spec 2), found in `meetPlan`:** (a) there was no "stay": `set` always hops toward the ball (0.8 m/s drift); (b) the score charged `offWalk` 0.15 a second for the flight only, not for the stop and turn a meet leaves before he can shoot, so with an open shot the shorter flight of a meet always won by a hair (staged: meet 2.728, set 2.727); (c) it charged the way to the rim (`far`, about 0.2 points) even when his value was the shot he would take there; (d) the men's closeout was read at full speed with no braking (`meetCover`), so his shot looked contested and `set` was skipped under 0.95 points. Now (on): a `stay` choice (stop or stand, feet set, turned to the rim, no hop); the time charged runs to when he can let it go; the way to the rim only when the possession is what he is worth; the men read by `botNearAt` to his release. There is no rule that makes them move; these four together tipped every near tie to moving.
- **Line 1:** `node tools/regression.js --node --set catchShoot=0`: "same as baseline" (before the baseline was recorded again). With it on the log differs (bot choices); `npm run check:update` recorded it from the browser; then browser and headless both "same as baseline". `npm run check`: every step passed, in two runs: the first stopped at `traj-check` on a page that took 113 s to start while a 5v5 game ran beside it (`net::ERR_FAILED`, the machine, not the build); the rest of the chain from `traj-check` on, alone: exit 0.
- **Line 2** (`node tools/catch-shoot.js --staged`, 7.6 m out, the man between him and the rim; read at the release old / new, then where he really was 0.48 s later, the game playing his defender):
  | man | now | old read | new read | really | takes (on) | shoot worth |
  |---|---|---|---|---|---|---|
  | 4 m, 6 m/s at him | 4.0 | 1.30 | 1.84 | 1.81 | shoot | 2.46 over attack 1.00 |
  | 3 m, 6 m/s | 3.0 | 0.30 | 0.84 | 0.81 | shoot | 1.56 over attack 1.00 (off: the 0.30 read smothers it) |
  | 2 m, 5 m/s | 2.0 | -0.25 | 0.71 | 0.62 | attack | 0.32 (smothered, rightly) |
  | 1 m, 3 m/s | 1.0 | -0.35 | 1.00 | 0.63 | attack | 1.00 against attack 1.10 |
  | 1 m, standing | 1.0 | 1.00 | 1.31 | 1.30 | attack | 1.00 against attack 1.10 |
  Each time the choice worth most is the one he takes. The new read is within 0.1 m of where the man really was, but for the man already at 1 m coming at 3 m/s (1.00 against 0.63: he runs on past his place to the shooter's body; `bodyStops` holds the read at 1.0).
- **Line 3** (same tool; a man standing 7.4 m out, feet set, facing the rim, a chest pass from 8.5 m; each way: worth, his shot there, the nearest man at his release, seconds the defence misses the ball by): nobody in the lane: **stay 2.721**, set 2.711, meet 2.674 and 2.490 (shot 2.79 for stay and set, gap 3.7 and 3.3 m; meet 2.79 and 2.64): he stays. Off, before (b) was mended: meet 2.728 over set 2.727. A man in the lane: every way is beaten to the ball (safe -0.09 to -0.10 s, all worth 0.27 to 0.35): stay 0.345 is the least bad; in play the passer does not throw that one (`fivePassRead`).
- **Line 4** (`node tools/catch-shoot.js --size 5|2 --seeds 41-42 [--set catchShoot=0]`; "still": under 0.3 m/s through the second half of the flight, as M146 counted; "really": the nearest man 0.48 s after the shot began):
  | | 5v5 off | 5v5 on | 2v2 off | 2v2 on |
  |---|---|---|---|---|
  | catches | 246 | 232 | 152 | 160 |
  | stood still for it | 22 (9%) | 37 (16%) | 4 (3%) | 10 (6%) |
  | run / meet / set / stay | 45 / 114 / 87 / 0 | 26 / 139 / 53 / 14 | 53 / 69 / 30 / 0 | 37 / 89 / 27 / 7 |
  | open behind the arc, shot within 1.5 s | 46 of 144 | 35 of 139 | 63 of 124 | 74 of 139 |
  | covered behind the arc, shot | 41 of 84 | 46 of 79 | 9 of 16 | 7 of 17 |
  | shots off the catch | 90 (46, 44 a game) | 88 (51, 37) | 80 | 83 |
  | of them a man within 1 m at the release | 37 | 38 | 13 | 15 |
  | read against real, mean miss (m): old / new | 0.51 / 0.49 | 0.52 / 0.50 | 0.73 / 0.70 | 0.62 / 0.64 |
  Per shot (seed, way, distance at the shot, old read, new read, real) the tool lists every one; not kept here.
- **Not as hoped, plainly:** in 5v5 the open men shot no more often on these two games (35 of 139 against 46 of 144) and the covered ones as often; the two games differ more between themselves (51 and 37 shots off the catch) than off from on, so two games cannot say which way it goes: M163's ten games will. In real games the new read beats the old by only 0.02 to 0.03 m on average: most men at a catch are not running hard at the shooter; the big misreads are the closeouts, which the staged line shows. **Shots over men who are there** (the stop condition): 37 and 38 of about 90 in 5v5 with a man within 1 m at the release, off and on: not made by this build, so I did not stop; it is there with the switch off. Proposed: M163 also counts those by who the man was (his guard or a helper) and what the shooter read.
- **Not done or not checked:** no strips or stills (nothing drawn changes but where a receiver stands); the online snapshot needs nothing (a host setting, bots only); IQ blurs as before (untouched); a person's shot untouched (only `Bot` reads change).
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M163: Check M161: do open men shoot off the catch, and covered men not
Status: Ready for review        Issue: -        Opened: 21 Dec 2026        Branch: main        Size: 60 minutes (20 writing, 40 running)        For: changes nothing in `src/`
Owner: agent
Result: done | In 5v5 open men now shoot off the catch nearly twice as often (23% to 43%), but covered men three times as often (11% to 32%), and over half those shots go up with a man within 1 m; the new read is no nearer than the old except for men closing hard; 2v2 barely moves.
Area: tools/check-m161.js (new, if it needs one)
CJ: -
Roadmap: as M161
Born from: M161, its check (Mediator rule 18)
Why: CJ, 21 Dec 01:04: "that seems like we wrote in a rule that they have to be moving, so catch and shoot was essentially eliminated".
Question it answers: is catch and shoot there when it is the right play, and only then?
Could never produce: a set share of catch-and-shoot shots.
Passes if: every line below has its number, from the commit M161 names and from games its builder did not use.
Spec: `catchShoot` off and on, ten games each of 5v5 and 2v2, seeds 51 to 60. 10-minute games, IQ 100, `explore` 0, the same seeds off and on. `node mediator/checks/catch-shoot.js` counts the open catches.
Pass lines:
1. Catches behind the arc, open and not: how many are shot within 1.5 s, and how many of those go in, beside the other jump shots.
2. How near he thought the man would be at the release, against how near he was.
3. How he went to get the ball (stayed, stepped, ran, hopped), and what came of each.
4. Off and on, a game: shots off the catch, blocks, threes, drives, passes lost, points a possession. One that moves by over a quarter: the reason, if you can find it.
5. Ten catch-and-shoots and five that he turned down although open, as strips, looked at.
Reading rule: the spread over games. Report it at once if they shoot over men who are there.
Results (Agent): checked 21 Dec, 16:05 to 17:10, on **75dc69f** (the commit M161 names), in a worktree; seeds 51 to 60 (M161 used 41 and 42). Tools: `tools/check-m161.js` (one game as JSON; `--sum DIR` prints the tables below) and `tools/check-m161-sheet.js` (line 5's strips), both new, commit 105cc69; nothing in `src/` changed. Each game: `node tools/check-m161.js --size 5|2 --seed N [--set catchShoot=0]`, 10 minutes, IQ 100, `explore` 0, the same seeds off and on. "Behind the arc": `isThreeSpot` and under 9.5 m, as `mediator/checks/catch-shoot.js`; "open": nobody within 1.8 m at the catch; "shot": a jump shot begun within 1.5 s of the catch (after a dribble too).
- **A fault in M161's own tool, found first:** `tools/catch-shoot.js` counts any `ctl.pending` as a shot, and a pass under way is one too. In a 2v2 game (seed 51) it gave 58 "shots off the catch" where 16 were shots, so M161's line 4 table counts passes among its shots. Mine counts only `pending.kind === 'shot'`; every one of those then matched a shot in the stats record.
- **Line 1, catches behind the arc** (all ten games; per game in brackets):
  | | 5v5 off | 5v5 on | 2v2 off | 2v2 on |
  |---|---|---|---|---|
  | open, shot within 1.5 s | 30 of 130 (23%; 2 to 4 a game) | 66 of 154 (43%; 5 to 9) | 130 of 178 (73%) | 117 of 167 (70%) |
  | ... went in | 15 (50%) | 32 (48%) | 97 (75%) | 85 (73%) |
  | covered, shot within 1.5 s | 54 of 499 (11%; 3 to 7) | 111 of 345 (32%; 5 to 15) | 0 of 7 | 2 of 4 |
  | ... went in | 24 (44%) | 53 (48%) | - | 2 |
  | other jump shots, threes / twos, in | 41, 49% / 37, 49% | 81, 36% / 53, 49% | 76, 80% / 74, 64% | 121, 69% / 99, 60% |
  In 5v5 open men shoot off the catch nearly twice as often, but **covered men three times as often**: with it on, of 177 shots off a catch behind the arc 111 are by covered men. 2v2 hardly moves (open men there already shot 73%).
- **Line 2, the read against the man at the release** (mean miss in m; the reading 0.48 s after the shot began, as M161's tool; reads under 0.6 m taken as 0.6):
  | | 5v5 off | 5v5 on | 2v2 off | 2v2 on |
  |---|---|---|---|---|
  | all shots off the catch: old / new | 0.30 / 0.34 (99) | 0.38 / 0.43 (208) | 0.69 / 0.68 (150) | 0.74 / 0.76 (152) |
  | man closing at 2 m/s or more: old / new | 0.31 / 0.26 (28) | 0.51 / 0.45 (88) | 0.76 / 0.74 (79) | 0.88 / 0.89 (80) |
  | slower: old / new | 0.30 / 0.37 (71) | 0.27 / 0.41 (120) | 0.62 / 0.62 | 0.59 / 0.62 |
  | per game, new, low to high | 0.21 to 0.52 | 0.24 to 0.63 | 0.55 to 0.82 | 0.59 to 0.87 |
  The new read is nearer only for men closing hard in 5v5 (by 0.05 to 0.06 m); for the rest it is further off than the old, and over all shots it is no better than the old in any of the four. Where a man really was within 1 m at the release, the new read put him on average 0.37 m further away in 5v5 on (old: 0.04 m nearer), 0.88 m further in 2v2 on: of 114 such shots in 5v5 on, it read 50 as within 1 m. Men who get there are mostly not the one the read follows (a helper, or a guard who does not stop at his 1.3 m place); I counted this, I did not trace each one.
- **Shots over men who are there** (reported to CJ in chat at once, 21 Dec): a man within 1 m at the release, 5v5: off 46 of 99 shots off the catch (2 to 7 a game), on **114 of 208** (5 to 16 a game); 2v2: 18 of 150 and 19 of 152. With it on, 29 of the 114 were open at the catch. Odd, and not mine to mend: in 5v5 those shots go in about as often as the free ones (on: threes within 1 m 49 of 110, 45%; 1 m or more 47 of 94, 50%), so a man that near costs little; in 2v2 he costs a lot (9 of 19 against 102 of 133).
- **Line 3, how he went to the ball** (passes meant for that way; what came of the catches; "points": his team's from the catch to the next possession):
  | 5v5 off / on | passes | caught | lost | stood still | shot | drove | passed on | points |
  |---|---|---|---|---|---|---|---|---|
  | run | 259 / 216 | 237 / 202 | 15 / 9 | 0 / 0 | 15 / 39 | 201 / 144 | 80 / 48 | 1.02 / 1.09 |
  | meet | 731 / 731 | 697 / 703 | 28 / 24 | 16 / 15 | 14 / 53 | 619 / 604 | 185 / 158 | 0.97 / 1.09 |
  | set (hop) | 564 / 317 | 539 / 294 | 14 / 18 | 138 / 59 | 70 / 84 | 387 / 169 | 172 / 73 | 1.19 / 1.24 |
  | stay | 0 / 80 | 0 / 74 | 0 / 3 | 0 / 68 | 0 / 32 | 0 / 36 | 0 / 18 | - / 1.34 |
  | 2v2 off / on | passes | caught | lost | stood still | shot | drove | passed on | points |
  | run | 374 / 351 | 350 / 338 | 15 / 7 | 0 / 0 | 8 / 13 | 272 / 254 | 137 / 148 | 1.31 / 1.04 |
  | meet | 569 / 511 | 544 / 484 | 11 / 14 | 17 / 10 | 18 / 8 | 374 / 334 | 267 / 250 | 1.20 / 1.14 |
  | set (hop) | 194 / 191 | 191 / 183 | 2 / 6 | 3 / 13 | 124 / 100 | 62 / 70 | 21 / 32 | 1.92 / 1.83 |
  | stay | 0 / 41 | 0 / 40 | 0 / 1 | 0 / 33 | 0 / 31 | 0 / 7 | 0 / 5 | - / 1.88 |
  ("drove" and "passed on" overlap: a man who dribbles and then passes is in both.) Stood still for the catch, all catches: 5v5 10% off, 11% on; 2v2 2% off, 5% on. Stay was chosen for 74 of 1273 catches in 5v5 and 40 of 1046 in 2v2, and those catches scored the most of any way (1.34 and 1.88 a catch).
- **Line 4, a game** (mean ± spread over the ten, low to high in brackets):
  | | 5v5 off | 5v5 on | 2v2 off | 2v2 on |
  |---|---|---|---|---|
  | shots off the catch | 9.9 ± 2.6 | **20.8 ± 3.0** | 15.0 ± 3.9 | 15.2 ± 3.9 |
  | blocks | 6.6 ± 2.2 | 5.2 ± 2.3 | 11.8 ± 4.0 | **8.7 ± 2.1** |
  | threes tried / in | 11.1 / 5.9 | **25.4 / 11.4** | 20.6 / 16.6 | 24.8 / 17.9 |
  | drives (bot choices) | 80.2 ± 4.7 | **60.0 ± 10.7** | 151.6 | 150.2 |
  | passes / lost (to the other team) | 155 / 5.7 | 135 / 5.4 | 114 / 2.8 | 110 / 2.8 |
  | points a possession | 0.86 ± 0.12 (0.68 to 1.09) | 0.94 ± 0.13 (0.74 to 1.15) | 1.07 ± 0.14 | 1.15 ± 0.15 |
  Over a quarter: 5v5 shots off the catch x2.1 and threes x2.3 (the stay choice plus the mended read; covered men shoot too, line 1); 5v5 drives -25% (shots take their place: dunks 257 to 186 over ten games); 2v2 blocks -26% (dunks 273 to 209, and most blocks are of dunks: 103 to 78). Points a possession rose by less than the spread.
- **Line 5, strips, looked at** (`mediator/checks/m163/`, 5v5 on, seeds 51 and 52, drawn in the page; the caption's "open by" is the nearest man at the catch): ten shots off a catch behind the arc and five open men who did not shoot. Of the ten shots only two were open at the catch (s51-shot-04, 2.2 m, and shot-06, 4.2 m after a dribble); in s51-shot-03 he catches with a man 0.6 m off, hand up, and shoots a three over him; shot-02 likewise (0.9 m); shot-07 dribbles into four men and shoots from the paint. Of the five turned down, four look right: a man closes from 2.1 to 0.6 m within 0.3 s (s52-open-01), or the lane opens and he drives to an empty rim (s52-open-03); s52-open-00 (2.6 m, 8.4 m out, nobody within 1.9 m for 0.3 s, then dribbles into the help) looked like a shot he left.
- **Not done or not checked:** the strips are one game each, the counts are not watched; strips only for 5v5; raw game files not kept (the tool and the seeds give them again, about 40 minutes for all forty games on two cores); I did not trace which man the read followed against the one who arrived.
Verdict (Mediator): -

## M170: A pass that comes before his hands are up is fumbled
Status: Open        Issue: -        Opened: 21 Dec 2026        Branch: main        Size: 65 minutes (60 building, 5 running)        For: gets its fresh look (rule 26) before it says start
Owner: agent
Result: -
Area: src/teammate.js, src/handling.js, src/bot.js, src/tuning.js, src/panel.js, docs/rules.md, tools/fumble.js (new), tools/stall-find.js (`NIGHT_OFF`)
CJ: wait | - | After M161 and M169 are closed: the same files.
Roadmap: line 2, fix what learning reveals
Born from: CJ's words
Why: CJ, 21 Dec 04:41: "hands out with reaction time, not snapping to the ball. so 200ms, he puts his hands out. under 200ms, he fumbles the pass. or at least based on handles rating, this time may increase or decrease. add it as a decision and one of our first gameplay skill adjustments in days". 04:50, on the rule that only another player takes the ball off you: "Yes because you never had possession, so you can't "lose" it by fumbling".
Known: from the passer's beginning (0.07 s wind-up, then the flight) to the catch, 20 of 156 caught passes in 5v5 and 5 of 101 in 2v2 took under 0.2 s (two 5-minute games each, seeds 81 and 82).
Question it answers: does a hard pass from too near cost something, and do better hands help?
Could never produce: a set number of fumbles.
Passes if: a pass that reaches a man sooner than his hands can be up comes off them and is loose for anybody; with time enough he catches it as today; a man with better handles needs less time; the same for you and for bots.
Spec: (1) His hands' time, from the moment the passer begins: 0.20 s at handles 75, shorter above, longer below: 0.15 s at 99 and 0.25 s at 50 to begin with (the Mediator's numbers, inside the 150 to 300 ms of people; sliders). It is read from the man's own kit (M144). (2) The ball gets there sooner: it comes off his hands, with the way and speed that it has and a soft bounce, and is loose; who gets it then is M158's. There later: caught. No dice, nothing in between. (3) Every pass to a team-mate, throw-ins and passes out of a shot too, in every mode. A loose ball, a rebound and a steal are no passes. (4) A bot who weighs a pass knows this, as he knows the rest of the pass (a man he would throw it too hard at is worth less), through the same time; a person gets no help. (5) Stats: a fumble is the passer's team's turnover if the others get it, with a count of its own.
Not allowed: a chance, a share to reach, a minimum distance for a pass (Agent rule 16).
Must not change: what happens to a pass that comes in time; the pass's speed; who may steal it.
Switch: `fumbles`, 1 by default; regression with it off equals the baseline. Into `NIGHT_OFF` until the verdict.
Pass lines, before the push (Agent, about 5 minutes of running in all):
1. `fumbles` 0: the regression equals the baseline. `npm run check` exit 0.
2. Staged: the same pass from 1, 1.5, 2, 3 and 5 m to a man with handles 50, 75 and 99, a bot and a person's man: when it arrives, his hands' time, caught or not. Every one by the rule.
3. Two games each of 5v5 and 2v2: how many are fumbled, from how far, who has it then. Three as strips, looked at: you see why he did not hold it.
Its check: M171
Reading rule: lines 1 and 2 exact. Stop condition: more than one pass in ten is fumbled in 5v5 although bots know the rule: stop and say why.
Expected in CJ's game: fire it at a man standing next to you and it bounces off his hands; an ordinary pass is caught as before.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M171: Check M170: are only the passes fumbled that came too soon, and what does it do to the game
Status: Open        Issue: -        Opened: 21 Dec 2026        Branch: main        Size: 50 minutes (15 writing, 35 running)        For: changes nothing in `src/`
Owner: agent
Result: -
Area: tools/check-m170.js (new, if it needs one)
CJ: wait | - | After M170 is built.
Roadmap: as M170
Born from: M170, its check (Mediator rule 18)
Why: CJ, 21 Dec 04:41: "under 200ms, he fumbles the pass. or at least based on handles rating, this time may increase or decrease".
Question it answers: is every fumble one that he could not have held, and is the game still good?
Could never produce: a set number of fumbles.
Passes if: every line below has its number, from the commit M170 names and from games its builder did not use.
Spec: `fumbles` off and on, ten games each of 5v5 and 2v2, seeds 91 to 100. 10-minute games, IQ 100, `explore` 0, the same seeds off and on.
Pass lines:
1. Every pass that reached its man: its time against his hands' time; caught or fumbled: how many against the rule (0).
2. Fumbles by distance and by handles; who has the ball then; how often it happens twice in a row.
3. Do bots throw fewer hard short passes than with it off?
4. Off and on, a game: passes, turnovers, catch-and-shoots, points a possession. One that moves by over a quarter: the reason, if you can find it.
5. Ten fumbles as strips, looked at.
Reading rule: line 1 exact, the rest the spread over games.
Results (Agent): -
Verdict (Mediator): -

## M154: A bot sees how risky his dunk is, and chooses with that
Status: Open        Issue: -        Opened: 20 Dec 2026        Branch: main        Size: 65 minutes (60 building, 5 running)        For: -
Owner: agent
Result: -
Area: src/bot.js, src/botiq.js, src/tuning.js, src/panel.js, docs/bot-iq.md, tools/dunk-block.js, tools/stall-find.js (`NIGHT_OFF`)
CJ: wait | - | After M159 is closed: the same file.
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
Its check: M164
Reading rule: the spread over games. Stop condition: after (1) and (2) the groups still do not differ: his guesses hold nothing to judge by; stop and say so.
Expected in CJ's game: with a big man waiting he more often pulls it back, passes or lays it up, and he still goes at him when that is the best he has.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M164: Check M154: is the risk he sees before a dunk the risk there is
Status: Open        Issue: -        Opened: 21 Dec 2026        Branch: main        Size: 60 minutes (20 writing, 40 running)        For: changes nothing in `src/`
Owner: agent
Result: -
Area: tools/check-m154.js (new, if it needs one)
CJ: wait | - | After M154 is built.
Roadmap: as M154
Born from: M154, its check (Mediator rule 18)
Why: CJ, 20 Dec 21:46: "are you just proposing we add that into what they're capable of doing": yes.
Question it answers: when he sees much risk, is he blocked more often?
Could never produce: a set share of dunks, blocks or passes.
Passes if: every line below has its number, from the commit M154 names and from games its builder did not use.
Spec: `dunkRisk` off and on, ten games each of 5v5 and 2v2, seeds 61 to 70. 10-minute games, IQ 100, `explore` 0, the same seeds off and on. `tools/dunk-block.js` reads the dunks.
Pass lines:
1. The dunks in groups by the risk he saw: the more he saw, the more were blocked, and what he saw is about what happened. The same for the layups and the passes out that he chose instead.
2. Off and on, a game: dunks, layups, passes out of a dunk, blocks, points a possession, and what he does instead. One that moves by over a quarter: the reason, if you can find it.
3. Ten dunks he called off or turned into a pass, looked at: was there a man?
Reading rule: the spread over games; say how many dunks stand in each group.
Results (Agent): -
Verdict (Mediator): -

## M155: A steal off the dribble is a hand on the ball
Status: Open        Issue: -        Opened: 20 Dec 2026        Branch: main        Size: 65 minutes (60 building, 5 running)        For: gets its fresh look (rule 26) before it says start
Owner: agent
Result: -
Area: src/defender.js, src/reach.js, src/pdefense.js, src/bot.js, src/tuning.js, src/panel.js, docs/rules.md, tools/stall-find.js (`NIGHT_OFF`)
CJ: wait | - | After M159 is closed: the same files.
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
Pass lines: 1. Off, the regression equals the baseline; `npm run check` exit 0. 2. Two games each of 5v5 and 2v2: at every poke the hand is at the ball in that step, 0 without. 3. Staged: a careless dribble in front of him is taken, the same dribble on the far side is not; strips looked at.
Its check: M165
Reading rule: lines 1 and 2 exact. Stop condition: hands almost never get there: stop and show why, before anything is made faster.
Expected in CJ's game: you see the hand take it. Standing near is not enough.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M165: Check M155: is every steal off the dribble a hand on the ball
Status: Open        Issue: -        Opened: 21 Dec 2026        Branch: main        Size: 50 minutes (15 writing, 35 running)        For: changes nothing in `src/`
Owner: agent
Result: -
Area: tools/check-m155.js (new, if it needs one)
CJ: wait | - | After M155 is built.
Roadmap: as M155
Born from: M155, its check (Mediator rule 18)
Why: CJ, 20 Dec 21:46: "when he loses the ball, is it a result of dribbling or the opponent being in his space, i noticed that a lot".
Question it answers: did he really get a hand on it, every time, and what became of steals?
Could never produce: a set number of steals.
Passes if: every line below has its number, from the commit M155 names and from games its builder did not use.
Spec: `pokeHand` off and on, ten games each of 5v5 and 2v2, six of 1v1, seeds 71 to 80. 10-minute games, IQ 100, `explore` 0, the same seeds off and on.
Pass lines:
1. At every poke: is the hand at the ball in that step? How many without.
2. Hands that went for it: how many got there, from where, against which dribblers (handling, shield, side).
3. Off and on, a game: steals, balls lost off the dribble and who has them then, turnovers, points a possession. One that moves by over a quarter: the reason, if you can find it.
4. Ten pokes and five misses as strips, looked at: can you see the hand take it?
Reading rule: line 1 exact, the rest the spread over games. Report it at once if hands almost never get there.
Results (Agent): -
Verdict (Mediator): -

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
Status: Open        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 60 minutes (45 building, 15 running)        For: -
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
Pass lines: 1. Off: regression same as baseline; `npm run check` passes; re-recorded with it on if it differs. 2. The table, and beside it how often each kind is chosen, off and on, in 4 games.
Order (rule 18): both before the push. The games of its check run on CJ's PC by a .cmd you leave ready (about an hour).
Its check: M166
Reading rule: M166's line 1 must beat its own 95% spread. If the team with it does not win there, the switch goes to 0 with the verdict, and M166's Results say what a single try could not show (everybody doing it at once; defences that adjust). No second set of numbers by hand.
Expected in CJ's game: 5v5 bots take the open shot more often and drive into a crowd less; fewer dunks than now (a third of all shots), more jump shots; passes when there is something in it.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M166: Check M122: does the team with the night's prices beat the team with ours
Status: Open        Issue: -        Opened: 21 Dec 2026        Branch: main        Size: 40 minutes, then about an hour on CJ's PC        For: changes nothing in `src/`
Owner: agent
Result: -
Area: tools/check-m122.js (new, if it needs one)
CJ: wait | - | After M122 is built.
Roadmap: as M122
Born from: M122, its check (Mediator rule 18)
Why: CJ, 18 Dec 22:01: "a night of exploring is better than a night of our opinions".
Question it answers: do bots win more when the price of a drive and a pass comes from results and not from us?
Could never produce: a better way to drive or to pass.
Passes if: every line below has its number, from the commit M122 names and from games its builder did not use.
Spec: `nightWorth` for one team, the other without it, the sides changed every other seed, `explore` 0, at least 600 games on seeds the fit did not use. They run on CJ's PC by the .cmd M122 leaves ready: ask him to start it (Waiting for CJ), then read them.
Pass lines:
1. Points a possession of the one team less the other, with the spread from drawing games again.
2. The same games: shot mix, turnovers, possession length, balls carried out; and drive-and-kick plays still there (CJ loved one, 18 Dec 20:19; `pass-fate.js` counts them).
Reading rule: line 1 must beat its own 95% spread; if not, say so plainly.
Results (Agent): -
Verdict (Mediator): -

## M111: A shot from behind the backboard is worth what it is really worth, and goes over the board
Status: Open        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 90 minutes        For: its calibration is a long run: the chat says what it takes first
Owner: agent
Result: -
Area: src/shotmodel.js, src/shooting.js, src/bot.js, tools/calibrate.js, tools/stall-find.js
CJ: wait | - | After M159 is closed: the same file.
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
Pass lines: 1. Off: "same as baseline"; on: re-recorded; `npm run check` passes. 2. From behind the board, five spots, 100 shots a spot: shown against real within 5 points. The calibration itself is building, not testing: say what it takes before starting it.
Its check: M167
Reading rule: 100 shots a spot give about 5 points either way. Stop condition: 2 hours.
Expected in CJ's game: under and behind the board the number is low, bots look for something else, and a shot from there loops up over the board.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M167: Check M111: does the number shown from behind the board come true
Status: Open        Issue: -        Opened: 21 Dec 2026        Branch: main        Size: 50 minutes (15 writing, 35 running)        For: changes nothing in `src/`
Owner: agent
Result: -
Area: tools/check-m111.js (new, if it needs one)
CJ: wait | - | After M111 is built.
Roadmap: as M111
Born from: M111, its check (Mediator rule 18)
Why: CJ, 19 Dec 01:18: "the baseline is during a watch session, the bot doesn't go for a shot behind the backboard and it shows 80% and the trajectory is as if the backboard doesnt exist".
Question it answers: is the chance he is shown the real one, and do bots act on it?
Could never produce: a way over the board where none is.
Passes if: every line below has its number, from the commit M111 names and from games its builder did not use.
Spec: `boardShot` on, and off beside it in line 3. Seeds 1 to 10 for the games.
Pass lines:
1. 558 planned shots from in front (`node tools/calibrate.js --verify-only`, under a minute): as before.
2. From behind the board, the whole grid of spots, 100 shots a spot: shown against real within 5 points in every spot group; how many spots have no way over.
3. 5v5, off and on: shots from behind the board, shown and real; points a possession.
4. Five shots from back there as strips, looked at: do they go over the board?
Reading rule: 100 shots a spot give about 5 points either way.
Results (Agent): -
Verdict (Mediator): -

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

