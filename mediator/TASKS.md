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
   words with the date. A Spec that cannot be traced to his words or a recorded decision is not ready. **What a body can do is the same for a person and a bot** (CJ, 22 Dec 00:43, after M66 left his own dunks skimming: "in what case would a bot be applied a fix but not the player"): a task gives it to one only if CJ said so in so many words; "bots" in his words is not that. If part of what he asked for is put off, that part gets its own task the same turn.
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
   What waits on him and is not a task stands under "Waiting on CJ, not a task", a `### <name>` and its CJ line. Such an entry may carry text for him to copy, in a block fenced with `~~~` under its CJ line; a line `After: the research queue` holds it back until no research is running or ready (CJ, 22 Dec 01:28; the format: part 2 of "Connecting a project to the agent console", https://claude.ai/artifact/Mv6NBmkNJNXjUTh5q1xCXS). `Ready for review` needs no CJ line: it always means "Review M<n>." to the Mediator, and for a build with a check "Review M<n> and M<k>." once both are.
   The texts he copies, always with the name first, so the chat is named after it:
   - start: `M<n>: <title>` on a line of its own, then: `Use your add_repo tool: owner ZexAU, repo ZBall, access "push". Pull main and build M<n> only. Read CLAUDE.md, the Agent's rules at the top of mediator/TASKS.md, then the task. Push when it's ready, set it Ready for review, tell me in one line, and stop.` (The add_repo sentence since 20 Dec 17:16, CJ's yes: a BOTBREAK chat was refused the repo when only its project's instructions asked for it.)
   - look: `M<n>: looks right, go on.` answer: `M<n>: ` and what he types. review: `Review M<n>.`, or `Review M<n> and M<k>.` for a build and its check.

22. **When a task's chat may be deleted.** (CJ, 19 Dec 13:14: the dashboard will move "an agent chat to a "to delete" state ... archiving as a system doesn't work properly. so that part will need your approval".) Approved, read from the repo with no new field: **a chat may go once its task stands in `mediator/TASKS-archive.md` on `main`**, Done or Not done, because the verdict is in and rework is a new task in a new chat. Never before: not at Ready for review, not while Waiting for CJ, not between stages. CJ deletes it himself; the dashboard only shows it. Chats of the old system (main, second, third) go when CJ says so; the Mediator's, the Checker's and the research chats are not covered.
   **A research topic** (since 22 Dec, rule 28): the console shows a topic whose checker is Done as waiting for a review until the line `Read by the Mediator: <date, time>` stands under its heading in `QUEUE.md` (branch `lab`). A job that says `Stuck: <why>` is the Mediator's to sort out, then `python3 job.py free <job>` sets it Open again.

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
   - **The new one:** takes the `### New Mediator` line off and writes `Taken over:` with the time in the handoff, in one commit, before anything else; that also tells the old one it is over. Then both idea places (rule 9), then tells CJ. CJ deletes the old chat once that answer is right; not before. What it has to ask him that the repo should have held goes into the handoff's form. It also deletes the handoff's `Mediator chat:` line the turn it takes over; CJ gets its new link from the console's chat (CJ, 22 Dec 16:31).

26. **A fresh look before `start` (on trial).** (CJ, 20 Dec 15:09: "agree, assuming "a little usage" doesn't end up meaning task delays, more wrong inputs and a little more than a little usage".)
   - **When:** once, as the Mediator writes a task that changes how the game plays. Not for tools, docs, measuring or check tasks; the lines of its check go with the build's text.
   - **How:** start one helper. Give it CJ's own words on the subject and the task text, nothing else. It opens no code, runs nothing, edits nothing and does not message CJ.
   - **It answers three things:** what did CJ ask for that is missing? What was added that he didn't ask for? What could pass and still annoy him?
   - Every point must quote his words or the line of the task it is about; ignore any that doesn't. It may not add wishes of its own. The Mediator decides what changes, and asks CJ only if his words don't settle it.
   - One pass, with no second look after the fixes. If it takes over 5 minutes, or a helper cannot be started, go on without it and say so. It never holds up a task.
   - **One line per check in the handoff:** task, minutes, usage if shown, what it caught, and whether it was right. A new Mediator keeps those lines when it rewrites the handoff.
   - After five tasks, show CJ those lines. Recommend dropping it if it caught nothing real, sent the Mediator wrong or slowed tasks down. He decides.

27. **The Checker is a job on `lab`** (on trial here before BOTBREAK and ZBowling get it; not the check tasks of rule 18). (CJ, 22 Dec 16:57: "of its 5 findings, 3 were real faults that became work ... But it runs only when I ask and by copy-paste both ways ... So it moves into the director ... It reviews and stops: no ideas, no rules.") The old text: `mediator/HISTORY.md`, "The Checker, before 22 Dec".
   - **When:** after every five verdicts (Done or Not done) since the last one put up, the Mediator adds a topic on `lab` the same turn: a brief `briefs/NN-verdicts.md` and one job, `NN-checker`, with Needs `-`. No researcher row. Copy topic 01's brief: the five tasks by number with the full commit each was closed on; Known: none; Find out: for each, whether its "Passes if" is met in the game at that commit, judged from its Spec and "Passes if" and from running the game before the verdict is read, then whether the verdict agrees and why not, and anything it would have sent back; Read: those tasks in `mediator/TASKS-archive.md` on main and the game's code, never the Mediator's notes, `docs/review-lessons.md` or earlier checks. How the thread does it: HANDBOOK.md on `lab`, "A verdict check".
   - **What comes back:** `results/NN-check.md` and nothing else. When the job is Done, the Mediator answers every finding the same turn under "Checks" at the end of `docs/review-lessons.md` (the date, the tasks judged, each finding, and fixed, made task M<n>, or rejected with the reason; right or wrong once that is known), and then adds `Read by the Mediator: <date, time>` under the topic's heading: the console shows it as Landed and moves it to Reviewed from that line.
   - **Judged so far, in the archive's order:** through M153 by the old project; topic 01 has M148, M151, M152, M156, M157. **Next, five at a time, once topic 01 has shown the form works:** 02: M150, M158, M160, M168, M159; 03: M162, M169, M161, M163, M176; 04: M174, M173, M172, M177, M175. Then every five new verdicts. Keep this line right.
   - The ZBall Checker project retires when topic 01 has landed: tell CJ then, he deletes it; its instructions come out of `docs/PROJECT-INSTRUCTIONS.md` and the first lines of `CLAUDE.md` the same turn.

28. **Research runs on the branch `lab`, by the ZBall Director.** (CJ, 22 Dec 01:30, on moving to the way of part 1 of "Connecting a project to the agent console": "yes, it's exactly the same as swarm, just however part 2 sets it up. i noticed that swarm never asks me for permissions, but chat research will ping me with 50 website requests (which can't be automated, we tried)".) The old briefs on `overnight` and this rule's old text: `mediator/HISTORY.md`, "Research, before 22 Dec".
   - A research question becomes a topic on `lab`: a brief in `briefs/NN-name.md` (CJ's words with the date; Known; Find out, numbered; Read: the files of main it may open), and a topic in `QUEUE.md` with a researcher row and a checker row (`NN-researcher`, `NN-checker`, Needs `NN-researcher`). A job only CJ can do, such as a run on his own computer, goes under "Waiting on CJ, not a task" instead, not in the queue. Nothing that decides what gets built goes in a brief: it would steer the thread.
   - CJ gives the director its go from the console (it reads `lab` with the ZBall Director since 22 Dec 14:40; the director's first message is in `docs/PROJECT-INSTRUCTIONS.md`); the director starts one thread per ready job and never sees findings. No research runs as a chat CJ opens by hand.
   - Whenever the Mediator pulls, it looks at `QUEUE.md` on `lab`. When a topic's checker is Done, it reads `results/NN-check.md` (and the data and conclusion), tells CJ what it means, updates the tasks that wait for it, and adds directly under the topic's heading the line `Read by the Mediator: <date, time>`, word for word, because the console moves the answer to Reviewed when it sees it. No findings in `QUEUE.md`: every thread sees it.
   - Nothing is built from a research answer until its check is Done. If the check found a real problem, ask CJ whether to run the topic again.
29. **Park and pick up** (CJ, 22 Dec 19:17).
   - When he writes "park", put an entry under "Waiting on CJ, not a task", push it, reply "Parked." and stop: `### Parked: <the topic, a few words>`, then `CJ: answer | mediator | <one line: what we agreed and what's still open>`. One entry per topic: parking the same topic again updates its entry.
   - When he writes "Picking up: <topic>" or "where were we?", catch him up in a few lines: what we decided, what's still open, and the recommendation for the next step. Take the Parked entry off once he has picked it up.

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
- **From M177:** both follow-ups are tasks since CJ's yes of 22 Dec 20:38: M179 (the new guard's old picture), M181 (where the men will be). **From M175:** in a bot's 2v2 pass a quick give-back still bounces off the man who has just passed (`bindFor`, 0.4 s; mended for a person's pass only).
- **A bot at a check ball (22 Dec):** he acts at once on where everybody stood before the whistle: `NEWS` (src/bot.js) is not emptied by `rulesPlaceYou` (src/rules.js). ZBallSwarm found it (job 5, `placeSee`, branch `r3-5-shot-sense`); the Mediator ran its staged case on `main` at 9238c3f, 2v2, seeds 31 and 32: his man misjudged by over half a metre at 36 of 37 check balls, a shot first at 32 of them. The fix is one line; its check there: holds up with a warning (he sometimes drives into a blocked dunk instead: 12 of 67 made). CJ's yes: "go for it", 22 Dec 20:47: M183, its check M184.
- **New legs from the one-shot motion sandbox (branch `motion-oneshot`, bdc3ce6; CJ, 22 Dec 14:43: "motion chat is done, please read and advise").** Checked by the Mediator 22 Dec, on seeds that chat did not use: `check.js` reproduces its drill table at 1.9 m, and passes at 1.75 m; at 2.21 m (CJ's body) one drill misses (a guard sliding with him, legs cross in 6 of 480 pictures). `game-check.js`, the game's own bodies drawn both ways, today -> new: legs of two men meet 34 -> 0 a minute (2v2, seed 201), 22 -> 3 (2v2, 203), 76 -> 2 (5v5, 202); planted feet that slid over 5 cm 10% -> 0, 4% -> 0, 23% -> 0 (worst single one 12.6 cm, 5v5). Scratch count, not kept: the step rate is the same as today's at every speed (3.2 to 3.4 a second at a jog), so its higher stance count is today's sliding stances breaking up, not busier feet; ankles faster than 18 m/s against the body (a foot that jumps) 62 to 106 per man a minute -> 2 to 3. Sheets looked at (cut180, pair, finish, frontPivot, slide, sprint); nobody has watched it move. Not in its report: the front pivot bends a joint over 5 deg past its limit in 63 pictures at 1.9 m. It draws legs and a plain arm swing only: no dribble, shot, catch or dunk arms. The brief's "36 to 69 cm" was the Mediator's mistake (the old classic gait; the game plays the planted one).
  **CJ, 15:39, after steering it: "tried it, it feels crazy good. not perfect, and likely misses a couple "game" steps, but if i was building an olympics simulator, i'd start from this": M178, waiting for the specifics he is adding (15:40). The port takes the whole body the sandbox draws, not only legs and hips as first advised (the T30 lesson).** Advice: bring the legs and hips into the game as one task (drawing only, so the regression must equal the baseline with it on too), behind one switch, the arms, shots, catches and dunks staying today's. It would also answer M174's follow-up (a). First CJ's eye on the sandbox (entry "New legs"). CJ, 22 Dec 15:38: "if it's still wrong then it should go back to the sandbox right? or to a research swarm to figure out what we can do, and then back to the sandbox". So: what he sees wrong is mended on `motion-oneshot` first, never in the game; a `lab` topic only where nobody knows what right looks like or two tries missed. Known faults for that round: the front pivot's joint, the 2.21 m man beside a sliding guard, plant feet down too briefly at 135 and 180 deg, half the 45 deg cuts on the inside foot, a man's own shins brushing.
- **The research rules are out of date (CJ, 22 Dec 01:29):** "btw this exists because the current research system is out of date. not sure if the brief covers that part" (the copy text and `After: the research queue`, rule 21). Rules 22 ("A research brief", `QUEUE.md` on `overnight`) and 28 (a C-brief checks it) still describe the old queue; the console doc's example is a "New director" entry. Part 1 of the console doc (22 Dec) has the new way: a branch `lab` (README, HANDBOOK.md, QUEUE.md, `job.py` from BOTBREAK's `lab`, briefs/, results/, work/), a topic is a researcher job and a checker job, run by a director (a Claude Code project with threads, "ZBall Director", no repo of its own); Mediator rules 12 to 14 there replace our 22 (research part) and 28; the "Read by the Mediator: <date, time>" line; a "New director" entry with copy text and `After: the research queue`. CJ, 01:30: yes. Done 22 Dec: `lab` set up (13c4b32), rules 22 and 28 rewritten (old text in HISTORY), the director's first message in `docs/PROJECT-INSTRUCTIONS.md`, two entries under "Waiting on CJ, not a task", taken off 22 Dec 14:41 (the console reads `lab` with the ZBall Director since 14:40; the director set up by CJ at 14:34). The old queue was empty (no brief left on `overnight`); CJ, 01:45: the old ZBall Research project can go.
- **From M174 (22 Dec, Done; the follow-up of CJ's feet tangling, one allowed without him, but it changes the look: feel check first):** (a) a drawn ankle reaches up to 0.53 of a man's height from his hips in every game, far past a real stride, and puts each man's feet inside the other when bodies touch; (b) after the check-ball reset the drawn feet stay away from the body for about 0.6 s; (c) the swarm build's replay crashes when restored from a later checkpoint (`helpMove`). **From M176 (22 Dec):** `npm run check:dunk` fails on main ("RIM steered along the rim: 2 of 128", air dunks of the big man; there before M176) and `dunk-window-check.js` crashes outside `npm run check`'s settings: mend or retire those two lines.
- **Your own dunk as high as you can (CJ, 22 Dec 00:38 to 00:41):** M176.
- **Swarm build, P5 (CJ, 22 Dec 00:41):** "physics wont let you get the hsot in if you move a lot during the wind up. ie. jump in a direction, hold the stick to shoot, green it, it'll fall short almost every time". With P5 when its turn comes: a green release on the move must allow for the body's own way (passes already aim off for it, src/passing.js 144).
- **Square always to the team-mate (CJ, 22 Dec 00:37):** M175.
- **A rebound jump aide (CJ, 22 Dec 00:35):** "need a slight jumping aide when going for a rebound. if you're coming in at pace, you'll jump, get the rebound, then fly metres past the base line". Fits his Rebound aide (DECISIONS "Bots and IQ", 21 Dec 23:47) and the take-off rule of dunks (M131: the take-off keeps his way only as far as one plant foot can turn and slow him). 00:37: the swarm build; "it's basically just give players a bit of a deceleration assist if they're jumping towards a lose ball towards the basket"; a bug log if he can. Then a measure-only task (in the swarm build bodies run faster at the top, 8.5 m/s).
- **Feet tangling (CJ, 22 Dec 00:18 to 00:21):** M174.
- **Shots by physics, calibrated (CJ, 22 Dec 00:27; DECISIONS "Design and feel"):** with the swarm's P5 when its turn comes: the spread set so real rates come out, the % measured from it and checked, misses tuned by eye ("a 17% bad miss can't always mean brick city").
- **The slow step into a shot is a special move, not every shot (CJ, 22 Dec 00:14 to 00:15, playing the swarm build):** "they really love their 1-2 slow step leading into shots"; "to be fair it's awesome, just not realistic that it's every shot. like giannis' special is through the chest, slow step then up. he's one of the only players in existence than can do it cause the athleticism and strength required. these guys do it like it's nothing". Wanted: kept, but rare, and only for bodies with the athleticism and strength for it. On main it was never seen, because the ball was lost before (CJ, 00:18), so main cannot tell whether it is a swarm piece or M147's strides: a measure-only task finds where it comes from.
- **I7's answers (CJ, 21 Dec 18:28 to 23:47; DECISIONS "Design and feel" and "Bots and IQ"), each a task when its turn comes:** passes in a cone narrowed by Passing and widened by pressure, the rating also changing the ball; Quickness physical only, a passing-lane IQ; Rebound and Block kept as a player aide (sooner off the floor, hands drawn to the ball); bots see only what is in front of them; an Earlier badge; percentages only after the play, the log shot attempts only; catch or tip by the hand, one-hand interceptions rare; nerve and the heat check as personality and tendencies. The catch model goes into M170.
- **After M156 (20 Dec; not CJ's words):** four more checks run on the classic look nobody plays: `shot-compare`, `traj-check`, `dribble-scale-check`, `crossover-hand-check`. His yes was for the jump shot only; M156 moved one in 18 minutes and found a real fault by it (Done 20 Dec): ask him for the rest once that fault is mended.
- **From the I briefs of swarm 1 (21 Dec, not CJ's words; they feed I7, which decides, so no task before CI7 is Done unless CJ says):** (a) a defender's quickness is never read: every guard and off-ball man speeds up and stops alike (`P.defAccel` 30 m/s², about four times a body, I2; I1, I3); (b) a jump shot lets go about 0.6 m higher than measured people, and the same legs jump 1.08 m shooting against 0.70 m defending, so jump shots are hardly ever blocked and dunks take most blocks (I4); (c) a contest costs a three about 25 points against about 9 in the NBA, and the block or perimeter rating does more than the body (I4); (d) defenders switch men about twice a possession in 5v5 with no screens (I10); (e) fouls exist only round the ball, and free throws are a roll, 9 in 10 in (I10); (f) no screens at all (I10); (g) a person defending has no swipe a bot has (`reachIn`, I1).
- **Left over from M159 (21 Dec, verdict; not CJ's words, its follow-up needs his yes):** (a) square on and facing a man, each bounce he sees would meet still meets him about as often as before (28 to 31%): he meets the case less, the bounce is no safer; (b) "went on" with a bounce seen to meet still meets a man one time in five (about 4 a game in 5v5), "another way" one in six; (c) most balls that still meet a man came off bounces seen as clear; (d) M162: dribbler and man overlap by half a body for 0.1 to 0.2 s (3 of 10 strips); (e) `dribbleAway` is still in `NIGHT_OFF` of `tools/stall-find.js`, to come out with the next task that touches that file.
- **From M169 (21 Dec, not CJ's words):** (a) hands out for a loose ball a man goes for (no passer's beginning; one place must draw every chaser); (b) at a shot off the catch one arm goes straight out for two pictures (M160's take into the shot); (c) the online guest does not see the hands go out (drawing only).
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

Taken over: 21 Dec 2026, 17:43
Handed over: 21 Dec 2026, 18:05 (as written; the commit is 17:40)

`docs/STATE.md` "Now" holds only what waits for a review (rule 8). The Status lines here and the archive decide. The handoff before this one: `mediator/HISTORY.md`, "Handoff of 21 Dec 11:45".

**In the middle of:**
- **22 Dec 00:29: the walk-through is over; back to basics (DECISIONS "How we work"). M172 and M174 say start. The swarm pieces come in one at a time later, each with its own check.** Before: CJ paused the tasks (21 Dec 17:39) to walk through the research with the new Mediator first. Nothing is being built and nothing waits for a review. M172 is written and had its fresh look; its CJ line says wait for that walk-through. When he says go on: M172 (and its check M173), then M170 (fumbles, after M172: shared files; A24 is its open question), then M155, M154, M111 (all share `src/bot.js`; M155 and M154 had or need their fresh look, see "For:").
- **The research to walk through, in this order (CJ: "walk through the research"):**
  0. **Walk-through so far (21 Dec, 23:45):** I7 questions 2 to 10 and 12 answered (DECISIONS Part B, "Bots and IQ"); question 1 stands (the cone, plus the rating changing the ball); the other chat's catch model answered (23:47). I7 is settled. Left: the swarm build, then the second batch.
  1. **I7, the design brief** (`docs/research/overnight/I7-brief.md` on `overnight`; revised after CI7, all five fixes in): a model of every interaction as a race between ball and body, no dice. **Its section 8 has 12 choices for CJ; question 11 is answered** (DECISIONS: real get-going, top speed raised, 13:32). Ask the rest one at a time, most important first: 1 (can a pass go off its aim: recommend a fixed lean you can see), 2 (what a person sees before passing: recommend the reach of the hands), 3 (reaction a rating or the head: recommend a small part inside Quickness, reading in IQ), then 4 to 10, 12. Record each in DECISIONS the same turn.
  2. **The build swarm X1, in `ZexAU/ZBallSwarm`** (its own repo; the Mediator has push access with add_repo, owner ZexAU, repo ZBallSwarm). `start` is the game at ae294f0; `all` has every piece behind its switch (`reports/SWITCHES.md`, `reports/STATUS.md`): P1 defender's own body (`defOwnBody`), P2 read the pass from the wind-up (`passRead`), P3 turns at a body's rate (`turnRateOn`), P4 the contest is the hand (`contestHand`), P5 shots by physics, no roll (`shotPhys`), P6 shot starts on the tilt (`shotNoWait`), goaltending (`goaltend`), crash or get back by the read (`crashRead`). Every checker said holds up (some with a warning). The Mediator's sanity pass (16:05): every switch off equals `start` to the digit; with all on 20 of 22 checks pass and `shotNoWait` broke the shot-arm checks. **Round 2 (16:06 to 16:22, branches from `all`):** `r1-shot-arm` mends that (both checks pass; the hips sink as the legs load, `src/anim.js`); `r2-measure` (`reports/R2.md`): P1 is the biggest single piece (5v5 points a trip 1.45 with it, 1.15 without), P4 second, and in opposite directions in 5v5 and 2v2; `r3-ball-body` (`ballOwnBody`, first cut, no checker): the man with the ball gets P1's body too. With everything on 5v5 scores about 30% more than today and open shots go in about 90%. **Nobody has played any of it.** CJ said he would play `all` with everything on first, then one piece at a time if it falls apart. Two of his calls are open there: how hard shooting is (`shotPhysTimeSpeed` 0.28; at 0.5 threes go in 35 to 42%), and whether the ball handler's body (R3) goes in. A piece he likes becomes a task in ZBall, copied from its code.
     **21 Dec 23:53:** CJ did not know of the swarm build ("i didnt know we had swarm build"); it has no GitHub Pages link (zexau.github.io/ZBallSwarm/ is 404). The Mediator made a claude.ai artifact of `r1-shot-arm` (b86f981: `all` with the shot-arm mend; not `r3-ball-body`) for him to play: https://claude.ai/artifact/BVocqJfFGbVmr3ZTQ8xoRd (private to him; no online play there). Republish it from that repo the same way if a branch changes. **CJ playing it, 22 Dec 00:14:** "they really love their 1-2 slow step leading into shots" (bots, it seems). First suspect P3 (`turnRateOn`: a shot leaves only once he faces the rim, an about-face 0.45 s), then P1's `offOwnBody` (an attacker off the ball starts slowly after the catch); asked him to switch P3 off to see. 00:18: "feet get stuck on each other so often in this" (asked: two men locked together, or a man's own feet); and on main the slow step was never seen "because they would lose the ball whenever they faced an opponent", so whether it is a swarm piece or M147's strides is open. 00:21: two men tangled, "their feet look identical for a time" (bodies overlapping, cf. M162's half-body overlap). Overall: "the game feels very similar, more grounded, i dislike the lack of % make" (P5): A29. The artifact now has the downloads capability, so Export bug log works there (plain .json).
     **Round 3 (22 Dec, 17:04, CJ: "the zball research swarm #3 had follow ups that couldn't happen due to usage, but they can now so i asked it to pick it back up").** Its proposal: `proposals/round-3.md` on `claude/project-thread-jhl7zq`. Signed off with changes in that repo's BRIEF.md, "Round 3": the shot spread set to real rates (his decision of 22 Dec 00:27, which the director did not know), the ball handler's body on, his three playing notes as job 6 (a green on the move falls short; the slow step into every shot; the rebound jump past the baseline), one fix a job, each measured alone and together, 4 hours. Running: CJ sent it before 17:22 (first push of the round); at 19:16 jobs 1 to 6 all had branches (`all2`, `r3-2-plan-body` to `r3-5-shot-sense`, `r6a` to `r6c`); it stops by about 21:20. Nobody tells the Mediator when it ends: look at `reports/round3.md` on that repo's `main` at every pull. Comes back as `reports/round3.md` and the branch `all3`; the Mediator makes the play link. Pieces still come into ZBall one at a time.
  3. The second batch's options for CJ, no hurry: E1 (getting better and older), J1 (injuries), K1 (chemistry), U1 (showing why it happened). The Mediator recommended U1 first.
- **22 Dec evening: swarm round 3 is back** (`reports/round3.md` on ZBallSwarm `main`; branch `all3`). CJ's play link (artifact 5500f0ff-e33d-47fa-bef2-c3bdc42b0bf4) holds `all3` since then. In it, new: `shotAllow`, `reboundPlant`, `planBody`, `placeSee`. Its own warning: 5v5 has too many open dunks with `planBody` (29% to 46% of shots); nobody has watched or played it. Failed and not in: the empty rim (`defShotSee`).
- **The order of the tasks that share src/bot.js** (the Mediator's, 22 Dec): M155's review, M183 (the check ball), M179, M181, M154, M170 (rewritten first), M111; one at a time.
- **No round 4 (the Mediator's advice, 22 Dec 20:50):** the swarm's build stands on the game of 21 Dec and `main` has moved on; what is left there (the empty rim, too many open dunks) hangs on how bots judge a shot, which M181 is changing; and nobody has played `all3`. The next piece comes from what CJ feels when he plays it, never in bulk. CJ (20:47): "i'll delete the swarm project when you're ready": told him it may go: every branch, report and check is in the repo ZexAU/ZBallSwarm (looked at 20:50), which stays, and so does the play link.
- **Swarms are a one-off for now** (CJ, 15:48): "will see how we go on friday depending on how useful it ends up being". Costs: swarm 1 about 200 million tokens, swarm 2 about 160, swarm 3 about 299; every agent on Opus.

**Fresh looks (rule 26, on trial; after five, show CJ these lines):**
- M179 and M181 (22 Dec, evening): three quarters of a minute, 123,000 tokens, one helper for both. Caught: M179's "Passes if" and its Spec said opposite things about a man he was already watching; nothing tested CJ with the ball or CJ as the guard; the shooter was told the guard's plan, not what he sees; standing and moving shooters were not counted apart; nothing told CJ that 2v2 may go the other way. All in. Rejected: that M179 is wider than a catch (the same list, the same fault). Right or wrong: open. **There are more than five lines now: show CJ, with a recommendation, at the next quiet moment.**
- M183 (22 Dec, 20:50): a third of a minute, 118,000 tokens. Caught: the known blocked dunks could come in whole and pass; a covered shot a second later would have passed; nothing said other bots keep their old picture; other restarts could have been changed unseen; no number for a freeze. All in. Right or wrong: open.
- M176 (22 Dec, 00:44): a quarter of a minute, 110,000 tokens. Caught: nothing checked that the bots' version itself goes high (CJ: "still doesnt work"); no count of how often a real approach falls back to skimming; the clearance had no number to read; his own body not among the builds. All in line 3. Not taken: the online friend's dunk (one rule for every person). Right or wrong: open.
- M175 (22 Dec, 00:40): a quarter of a minute, 110,000 tokens. Caught: nothing said a far team-mate is reached (a pass flies `passRange` m); no line with the stick held for a move as Square is pressed. Both added. Not taken: the bounce and lob buttons and free play were not named (they are passes: a lob into space is the same complaint); the 1.5 m hand-off (a beside man is still "your ally"); a dead Square in 1v1 ("never ... into space"; told CJ). Right or wrong: open.
- M153 (20 Dec 21:55): half a minute, 119,000 tokens. Caught: the promise was not true while the timed poke stays; a timed poke could have been counted as a touch; nothing tested that he keeps the ball after a light touch, nor that a guard still matters. All four changed the task. Right or wrong: right on what it named (a brush is kept, pokes are counted apart), and it missed what sank the task: the wait inside `knockLoose` (it opens no code, so it could not see it).
- M154 (20 Dec 21:55): half a minute, 119,000 tokens. Caught: "swarmed" was not staged; the layup's own risk was not asked for; it could pass with nothing different on court; nothing in it learns. All four changed the task. Right or wrong: open.
- M158 (21 Dec 00:09): a quarter of a minute, 109,000 tokens. Caught: nothing said what a person does who stands beside the ball; no poke was staged; pokes and touches were not counted apart; that the ball comes loose as often as before was nowhere said. All four changed the task. Right or wrong: right: the staged poke on a person showed that without his 0.2 s every poke came straight back.
- M170 (21 Dec, 17:52): a quarter of a minute, 111,000 tokens. Caught: "a soft bounce" was a feel choice where the physics should decide; a man with his back to the passer not covered; no stop line for 2v2; an ordinary short pass to poor hands could be fumbled (asked of CJ). Rejected: "add it as a decision" (DECISIONS has it), the bots knowing the rule and the stat (CJ: "add it as a decision"; turnovers must count). Right or wrong: open.
- M172 (21 Dec, 17:50): a quarter of a minute, 111,000 tokens. Caught: no line showed open catch-and-shoot survives or how often he stays; a read that expects every helper to come could kill open shots again. Both changed line 3. Rejected: two games too few (its check has ten); the tool fix and taking out the smother not asked for (both found in M161's review, needed for the counts and for "counts once"). Right or wrong: open.
- M161 (21 Dec, 14:40): a quarter of a minute, 110,000 tokens. Caught: CJ's "a rule that they have to be moving" was never asked to be found; nothing tied it to his 1 to 3%; no line counted feet set in real games or shots over a real closeout. Those three changed the task. Rejected: that the closeout misread was not asked for (DECISIONS: "an open man judges rightly how open he is"). Right or wrong: open.
- M159 (21 Dec, 03:02): a quarter of a minute, 109,000 tokens. Caught: it tested that he sees the man, not that he does anything about it; swapping back and forth, and giving it up whenever a man is near, could have passed; losses were not split by cause. All changed the task. Right or wrong: open.

**Ready for review:** none. **CJ lines:** M172 wait (paused); every other open task wait.

**Checks (rule 18; after five, tell CJ: minutes of the review, what the check caught):** M162 (of M159), 21 Dec: about 15 minutes for both; it caught that square on and facing each bounce is no safer, that "went on" still meets a man one in five, and bodies overlapping for a moment. M163 (of M161), 21 Dec: about 15 minutes for both; it caught covered men shooting three times as often over a man within 1 m, a read no better than the old in games, and a fault in M161's own counting tool: M161 Not done on it. To measure against: M158's review without one took about 48 minutes.

**Not sure of:**
- In 5v5 a three with a man within 1 m goes in about as often as an open one (45% against 50%, M163); in X1's `all` open shots go in about 90%. Whether shooting is too easy is CJ's call (A7, X1's `shotPhysTimeSpeed`), and M172 cannot mend it: a bot that sees the man will still shoot if the shot is worth it.
- Why covered men shoot off the catch three times as often with M161: M163 counted that the men who arrive are mostly helpers or a guard who does not stop at his place; not traced one by one. M172 is built on that reading.
- Whether X1's pieces play as well as they count: nothing watched.

**Only this chat knew:**
- **Research swarms, 21 Dec, in CJ's own director projects, outside ZBall.** Swarm 1 (I1 to I12, I7, CI7, CI12) and swarm 2 (G1, G2, B1, D1, U1, N1, F1, E1, J1, K1, CB1, CD1, CN1) are finished and every report is on `overnight` in `docs/research/overnight/`, read, in `REVIEWED.md` "Reviewed" (their briefs left `QUEUE.md` so CJ's dashboard does not list them: they never ran there). Their raw folders stay on his PC while used (`C:\Games\Claude\ZBallSwarm`, `ZBallSwarm2`; CJ 16:10: "no rush to delete that stuff"); getting at them needs a read-only folder request. Both director chats may be deleted (told CJ 16:05).
- The build swarm's director may come back with more; its files are in its repo, not on his PC (the zips in `stall-runs\swarm3\` are a spare copy). X1 is in `REVIEWED.md` "With the director".
- CJ: usage was no issue on 21 Dec ("builders can be opus still if it'll help, usage still no issue", 16:03); his week was at 56%.
- `tools/regression.js` and the sim read only the first `--set`: give every key in one, comma-separated (X1 found it; M159's `NIGHT_OFF` note on the asked-for list too).
- **The Checker** runs on `lab` since 22 Dec (rule 27): topic 01 is up.
- CJ, 21 Dec 02:07, as the Mediator traced the causes of M160 and M161 for half an hour: "feels like you're doing work that should've been a task". Tracing a cause is the Agent's: look for a few minutes at most, then write the task with finding the cause as its first step.
- A count in a review that moves by more than a quarter wants a reason before Done. M105's own games had fallen from 85 possessions to 61 and the verdict only wrote it down: that was the ring of passes.
- For a review of the sim: `pip install --break-system-packages torch`; pack the seeds on CJ's PC into `stall-runs/to delete`, at most 400 MB a file and 500 MB a call, stage, unpack. The mirror on 350 games takes 11 minutes on two cores, `check.py` about 8 to 15.
- More than two heavy programs at once on the two cores and a browser page does not open within 60 s: that is the machine, not a fault (M157's review). The dashboard calls "Not done" "sent back".
- CJ's PC as a workshop: in the device shell four games at once run in about two minutes, in calls under 180 s; whatever is started there dies with the call. Take the code there as a .tgz through `stall-runs/`. Big folders: pack, then stage (`stall-runs/to delete` is the place for what can go; he empties it himself, quickly).
- In the workspace a program needs `run_in_background`; the launcher's test wants the browser playwright asks for, so link its folder to the one that is there.

**Data on his PC:** `stall-runs/2026-12-19` whole (4.7 GB, the "before" for M149, and the games M150 was made from and judged on), `2026-12-18` lists and stats (0.4 GB). Once the next night is read, the logs and tracks of 19 Dec may go to `to delete`.

**Learning:** the way there (told to CJ 20 Dec 22:10): the false rules out of the game (M158, M159, M155, M154, M111); the sim close (M150 Done: rebounds, shots and passes are close on unseen games; then numbers from the new batch); the bridge; short learning rounds. No learning night until the sim is close (CJ, 19 Dec 16:34). After that, one task still to write: what the sim learned plays against the bots of today in the real game, behind a switch. The button stays held by `launcher/runs.json`.

**Offered to CJ, not to be pushed:** the movement plan (M123), a private repo, the waiting list's online check (he should not play online before it). New on 21 Dec: the BOTBREAK brief on online play was given in chat only (nothing to keep).

**A push that failed in silence (22 Dec, 01:06 to 04:00):** this Mediator's pushes were rejected after M173's chat pushed first, and the error was thrown away (`2>/dev/null`), so the verdicts of M176 and M174 and the research move sat in its own copy for three hours while it told CJ they were done. Mended 04:05 by a rebase (44e452f). Never hide a push's errors; after each push, `git status -sb` must not say "ahead".

**The Mediator's chat link (22 Dec, 04:06):** a chat cannot see its own address: `CLAUDE_CODE_SESSION_ID` is not the chat's ID (`claude://claude.ai/chat/<that id>` fell back to the new-chat screen). The desktop app opens `claude://claude.ai/chat/<conversation-id>` and `claude://claude.ai/project/<project-id>` (support.claude.com article 14729294); the ID has to come from CJ's side. CJ, 04:14: the console finds the Mediator's chat itself ("the console can grab all of mine cause it has access to all my projects through the sign in ... ill assign it back to the console"); the director brief and `mediator/CHAT.md` of 04:10 to 04:13 were taken out again.

Mediator chat: https://claude.ai/chat/b7fae905-66cb-3a38-a3de-78d565722f02

**A one-shot test of a new model (22 Dec, 13:01):** CJ asked for a brief to hand a new Claude model: a motion sandbox in ZBall's style that fixes legs, turns and pivots ("it'll be a one shot request for testing, and it'll likely fail"). The brief (in this chat) sends it to a branch of its own, `motion-oneshot`, never main; nothing in the game changes unless a task takes it later.

**How CJ likes it** (beyond the rules): no start texts for Agent chats in the Mediator's chat: the dashboard has them (22 Dec 00:44: "no need to quote the bot chat here, i've got it in the dashboard, saves you a paste"); just say which task says start. he expects research to settle what it can and hand him only real choices (21 Dec 18:28, on I7's twelve questions: "this sort of stuff i was hoping to clear out and lock down in the research"): a research brief ends with the few questions only he can answer, the rest decided on its recommendation. short answers, the finding first; he starts chats himself and trusts the wording; no folders or files to open, read results off his PC; say plainly when an estimate was wrong. He is often doing several things at once: take what you can off his list instead of asking again. He leans on a chat that knows him and lets it run for days, and asked to be pushed to change it. He plays at night. The long runs on his PC stay calm: 8 at once, 80 degrees was fine, 95 was not. He played on the main link while the swarms ran; he pastes text for other chats himself, so give it ready to paste.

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

## M178: The sandbox's body in the game: the footwork of 22 Dec drawn on every player
Status: Open        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 90 minutes (80 building, 10 running)        For: drawing only, so no check task (a game's result must not move at all, and its lines cover what is drawn); its fresh look (rule 26) once CJ's specifics are in
Owner: agent
Result: -
Area: src/motion.js (new), src/anim.js, src/skeleton.js, src/boot.js, src/bugroots.js, tools/motion-oneshot/ (new on main), docs/movement-animation.md
CJ: wait | - | You are adding specifics; the Mediator puts them in, then it says start.
Roadmap: line 2, fix what learning reveals (his feet notes of 22 Dec).
Born from: CJ's words.
Why: CJ, 22 Dec 13:01: "a similar sandbox, but adaptable to our game, that uses our idea (skeleton type, style) but fixes our legs, turns, pivots, etc."; 15:39, after steering it: "tried it, it feels crazy good. not perfect, and likely misses a couple "game" steps, but if i was building an olympics simulator, i'd start from this". Before: "feet get stuck on each other so often"; "two players getting tangled where their feet look identical for a time" (00:18, 00:21).
CJ's specifics (22 Dec, from 15:40; he is still adding):
- 15:41, arms: "arms like to swing a lot regardless of the step, because it implies i'll start running in a direction, he goes into full arm mode, instead of the "hands ready" or small movements with the legs, slow/small movements with the arms". Why (read in the code): the arms follow one run flag that a hard start turns on within 0.22 s, and the swing is at full size from 1.4 m/s, whatever the step. Wanted: arm size follows the real speed and how long he has been running; a short step, a shuffle or the first step of a start keeps the hands ready in front, moving little and slowly with the legs; the full pump only once he is really running.
Known: the Mediator's check of the branch is on "Asked for, not yet a task". `Motion.pose(S, dt)` (branch `motion-oneshot`, tools/motion-oneshot/motion.js) takes what the game knows and returns every joint; it wants 120 calls a second, the game draws once a picture (`updateAnim`, src/anim.js). It draws feet, legs, hips, trunk lean and a plain arm swing; it has no dribble, catch, shot, block or dunk arms. The switches of drawing live in `AP` (src/anim.js) with their own panel folder there.
Lesson (docs/review-lessons.md, the T30 row): a port that brought over only "feet do not slide" was sent back, because CJ expected the sandbox as it looks. Judge this one beside the whole sandbox.
Question it answers: do the players in my game move like the man I steered in the sandbox?
Could never produce: a body that starts, stops or turns differently (the game still moves the bodies); better dribble, shot or dunk arms.
Passes if: when a man runs, stops, cuts, turns, slides, pivots, gathers or jumps in the game he moves as in the sandbox: planted feet stay put, turns happen on the feet and two men's legs keep out of each other; his hands still do what they do today with the ball, a shot, a catch, a block and a dunk; and no game is played any differently.
Spec: (1) `motion.js` comes to `src/` as it is on the branch, and the sandbox comes to main loading that one file (one system, not two). (2) With the switch on, everything `Motion.pose` draws is what the game draws for every man on the floor (you, team-mate, defender, helper, 5v5's six, an online friend's screen too): feet, legs, hips, trunk lean, free arms. Hands the game already places (the ball, a dribble, a catch, a reach, a shot, a block, a dunk) go on top, as today. (3) It is stepped at a fixed 120 a second whatever the screen draws, so 30, 60 and 144 pictures a second draw the same feet; paused and slow motion hold. (4) A layer that has the legs today (the jump shot's capture, a dunk or layup in the air) keeps them, and hands them over with no jump, both ways. (5) A restart, a check ball or any teleport starts the feet under the body in the same picture (M174's second cause). (6) The faults the Mediator found stay as they are and are listed in the Results as seen in the game; mending them is the next task.
Not allowed: writing any game state from it, `Math.random`; changing how a body moves; mending the module's own look here beyond what the game needs to feed it.
Switch: `AP.newBody`, 1 by default, in the Animation folder of src/anim.js; 0 draws as today.
Pass lines, before the push (about 10 minutes of running in all):
1. Regression with it off and on: the same as the baseline both times, and the baseline is not recorded again. `npm run check` exit 0, or each step that fails named with whether it fails on main without this.
2. What the game itself draws (not what the module returns), 60 s watched, off and on, seeds 211 (2v2) and 212 (5v5): legs of two men meeting a minute; planted steps that slid over 5 cm; ankles over 18 m/s against the body, a man a minute. On: at most 5, 1% and 5. (The Mediator's figures on other seeds: 22 to 76 today and 0 to 3; 4 to 23% and under 0.5%; 62 to 106 and 2 to 3.)
3. While no other layer has the legs, the ankles drawn are within 1 cm of the module's own.
4. Each handover (run to jump shot and back, gather to dunk and back, catch, pivot to dribble, block, check-ball reset): no joint moves further in one picture than it does with the switch off, five of each.
5. The same run drawn at 30, 60 and 144 pictures a second: the footprints agree within 2 cm.
6. Strips at 10 pictures a second, sandbox and game side by side, for a jog, a sprint, a stop, a 90 and a 180 cut, a defensive slide, both pivots and a finish, and CJ's log of 19 Dec 00:38 (`mediator/buglogs/2026-12-19-0038-5v5-skate.json.gz`) off and on; looked at, and what still differs from the sandbox said in words.
7. The time a picture takes in 5v5, off and on.
Reading rule: lines 1 and 3 exact. Stop condition: if the game's result moves at all, or the arms cannot sit on the new body without breaking the shot (check:shotref), stop and show it.
Expected in CJ's game: every player moves like the man in the sandbox; hands, shots and dunks as today.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M183: After a check ball a bot looks at the floor as it is now before he acts
Status: Open        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 35 minutes (25 building, 10 running)        For: the first piece from ZBallSwarm; had its fresh look 22 Dec
Owner: agent
Result: -
Area: src/bot.js, src/rules.js, src/tuning.js, src/panel.js, docs/bot-iq.md, tools/check-ball-case.js (new), tools/stall-find.js (`NIGHT_OFF`)
CJ: wait | - | After M155 is reviewed: the same file (src/bot.js). It goes first of those.
Roadmap: line 2, fix what learning reveals
Born from: ZBallSwarm round 3, job 5 (`placeSee`); CJ's yes: "go for it", 22 Dec 20:47
Why: CJ, 22 Dec 20:47, "go for it" to "May the check ball fix be the first swarm piece to come into the real game?". CJ, 22 Dec 00:29: "let's just go back to basics": one piece at a time, each with its own check.
Known: the bot who is handed the ball at a check ball acts on his first step on what he remembers of the floor before the whistle: `NEWS` (src/bot.js) is not emptied when `rulesPlaceYou` (src/rules.js) puts everybody in place. The Mediator ran the swarm's staged case on `main` at 9238c3f (2v2 half court, seeds 31 and 32): he misjudged his man by over half a metre at 36 of 37 check balls and shot first at 32. The swarm's fix is one function and one call: branch `r3-5-shot-sense` of ZexAU/ZBallSwarm, `newsPlaced`; its case is `tools/check-ball-case.js` there. On its own build, 16 games of 2v2: shots within 1 s of the check went from 522 to 0, points per 100 trips up 12. Its checker (`checks/CR3-5.md` there): holds up with a warning: at about one check in ten a bot now drives into a dunk that is blocked (98 dunks, 8 made).
Question it answers: after a check ball, does he see who is in front of him before he decides?
Could never produce: a bot who never shoots early after a check; if he is really open he may.
Passes if: at a check ball the bot with the ball judges his man where he now stands, a reaction and a decision late, as after any other news, and no longer throws up a shot over a man in front of him because he took him to be far away, at once or a second later.
Spec: (1) Bring in the swarm's fix as it is, by hand onto today's code (theirs is built on an older game with other pieces in it; take nothing else). (2) The call sits in `rulesPlaceYou`, which also sets up a free throw: say what changes there. Any other restart with the same fault is reported, not changed. This is the bot with the ball only; the guard's and the others' old pictures are M179's. (3) Count what he does instead in the first 3 s: shot (over a man or open), drive, pass, dunk, blocked, lost.
Not allowed: a pause added after the check; a bar on early shots; mending the blocked dunks here (M154 is that task).
Must not change: anything between two restarts, but for what follows from the restart itself; a person with the ball.
Switch: `placeSee`, 1 by default; regression with it off equals the baseline.
Pass lines, before the push (Agent, about 5 minutes of running in all):
1. Switch off: the regression equals the baseline. `npm run check` once.
2. `tools/check-ball-case.js`, 2v2, seeds 31 and 32, off and on: his man misjudged by over half a metre at how many checks, how long before his first choice, and what he chose. On: none but by what a man moves in his reaction time.
3. The same with a person's player as his guard, standing in front of him: the same.
4. One game each of 2v2 and 1v1, half court, off and on: the first 3 s after a check (Spec 3), and how long he stands still, in seconds, beside his reaction and decision time (about 0.4 s together).
Its check: M184
Reading rule: lines 1 and 2 exact; the rest the spread over games. Stop condition: he stands still longer than his reaction and decision time, shots over a man in the first 3 s do not fall, or blocked dunks come at one check in ten, as on the swarm's build: stop and show it, do not tune. (Then the Mediator puts M154, the risk of a dunk, straight after it.)
Expected in CJ's game: at a check ball the bot looks for a moment and then plays; no more instant three with your hand in his face. He may now and then drive into a blocked dunk instead.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M184: Check M183: what do bots do with a check ball now
Status: Open        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 40 minutes (10 writing, 30 running)        For: changes nothing in `src/`
Owner: agent
Result: -
Area: tools/check-m183.js (new, if it needs one)
CJ: wait | - | After M183 is built.
Roadmap: as M183
Born from: M183, its check (Mediator rule 18)
Why: as M183
Question it answers: is the instant shot gone, and is what came in its place any better?
Could never produce: a set number of points after a check.
Passes if: every line below has its number, from the commit M183 names and from games its builder did not use.
Spec: `placeSee` off and on, ten games each of 2v2 and six of 1v1, half court, and four of 5v5; seeds 111 to 120. 10-minute games, IQ 100, `explore` 0, the same seeds off and on.
Pass lines:
1. Shots within 1 s and within 3 s of a check, off and on: how open each was, and how many went in.
2. The first 3 s after a check, off and on: shot, drive, pass, dunk, blocked, lost; points of that possession.
3. How long he stands still after a check, in seconds; over his reaction and decision time (about 0.4 s) counts as a freeze: how many.
4. A game: points a possession, passes, steals, turnovers, shots by kind. One that moves by over a quarter: the reason, if you can find it.
5. Six checks as strips, off beside on, looked at; with any blocked dunk among them.
Reading rule: the spread over games. Report it at once if possessions after a check bring clearly less than before, or if one check in ten ends in a blocked dunk.
Results (Agent): -
Verdict (Mediator): -

## M179: A bot who becomes the guard sees the floor as it is now, not as it was the last time he guarded
Status: Open        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 35 minutes (25 building, 10 running)        For: had its fresh look 22 Dec; first of the two from M177: it changes where guards get to, which M181 reads
Owner: agent
Result: -
Area: src/bot.js, src/tuning.js, src/panel.js, docs/bot-iq.md, tools/catch-why.js, tools/stall-find.js (`NIGHT_OFF`)
CJ: wait | - | After M183 is built: the same file (src/bot.js), one at a time.
Roadmap: line 2, fix what learning reveals
Born from: the Results of M177; CJ's yes: "Bots shooting over men: Yes", 22 Dec 20:38
Why: CJ, 22 Dec 20:38, "Yes" to "It comes with a small one for guards who act on an old picture just after a catch". CJ, 20 Dec 16:47: "the stats and physics of the situation should make the result".
Known (M177, read in the code by the Mediator): a bot keeps a short list of where the man on the ball was (`this.hist`, src/bot.js) so that he reacts late, as a person does. `defenceMove` adds to it and acts on its oldest entry. Only a dead ball empties it, and `view()` puts the defender's place into the same list while he attacks. So a bot who becomes the guard on the ball acts for his first 0.18 s on a picture from another moment: over six 2v2 games it was over half a second old at 993 of 1292 changes of the ball, 3.5 to 4 s on average. Followed step by step once (seed 81, 117.2 s): he steers to the side, plants, turns back, plants again.
Question it answers: when the ball changes hands, does his guard go to where the man is?
Could never produce: a guard who always gets there in time.
Passes if: a bot who has just become the guard on the ball never moves on where that man was at some earlier time; what he sees is what he could really have seen of him, a reaction late, never sooner. It holds with CJ on the ball too.
Spec: (1) Find every way a bot's job changes (a pass, a steal, a rebound, 5v5's re-binding, the ball going over, a restart that puts everybody in place: M183 mends only the bot with the ball there) and every list of past places he reads (`hist`, `histO`, `hist5`, and any other), and say for each whether it can hold a moment from another job or another man. (2) Mend those that can: from the change on he knows what he could really have seen of that man, as late as his reaction has it. A man he was watching off the ball a moment ago is not new to him: if the game holds that man's past places, use them; else he starts from the first he could have seen, and till then goes on as he was going. (3) `--guard` of `tools/catch-why.js` counts the picture's age off and on.
Not allowed: seeing the present with no delay; a pause added; a chance or a timer that decides it (Agent rule 16).
Must not change: how late he sees (`react`, the IQ lag); where a guard's place is; a defender whom a person plays.
Switch: `freshEyes`, 1 by default; regression with it off equals the baseline.
Pass lines, before the push (Agent, about 5 minutes of running in all):
1. Switch off: the regression equals the baseline. `npm run check` once.
2. `--guard`, one game each of 2v2 and 5v5 (seed 81), off and on: how old the picture is at each change of the ball. On: never older than his own reaction and IQ lag; and for each picture taken over from another job, that he had that man in view then.
3. The case of seed 81, 117.2 s, staged off and on: his path in the first 0.6 s, and how far he is from the man at the release. Then the same with a guard who was already watching that man: he must not be later than off. Then with a person's player catching the ball and a bot becoming his guard: the same.
4. One game each off and on: how near the guard is 0.6 s after a catch, how often he plants in that time, and how many open men behind the arc shot off the catch.
Its check: M180
Reading rule: lines 1 and 2 exact; the rest the spread over games. Stop condition: guards get there later on average than before, or open shots off the catch all but go: stop and show it, do not tune.
Expected in CJ's game: after a pass, the man who picks up the ball handler goes straight at him, without a step the wrong way first.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M180: Check M179: does a new guard go to where the man is
Status: Open        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 35 minutes (10 writing, 25 running)        For: changes nothing in `src/`
Owner: agent
Result: -
Area: tools/check-m179.js (new, if it needs one)
CJ: wait | - | After M179 is built.
Roadmap: as M179
Born from: M179, its check (Mediator rule 18)
Why: as M179
Question it answers: does his guard really go to the man, and what did that do to the game?
Could never produce: a set number of stops.
Passes if: every line below has its number, from the commit M179 names and from games its builder did not use.
Spec: `freshEyes` off and on, eight games each of 2v2 and 5v5, seeds 91 to 98. 10-minute games, IQ 100, `explore` 0, the same seeds off and on.
Pass lines:
1. At every change of the ball: how old is the picture he acts on, off and on. How many older than his own lag.
2. His first 0.6 s: how much of his way goes toward where he should be, how often he plants or turns back, how near he is at 0.6 s and at the release of a shot off the catch.
3. Off and on, a game: shots off the catch, open and covered, by men standing and men moving; steals; drives past him; points a possession. One that moves by over a quarter: the reason, if you can find it.
4. Six changes of the ball as strips, off beside on, looked at.
Reading rule: line 1 exact, the rest the spread over games.
Results (Agent): -
Verdict (Mediator): -

## M181: Before he shoots he sees where the men around him will be, not only how near
Status: Open        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 65 minutes (55 building, 10 running)        For: had its fresh look 22 Dec; the second follow-up of M172, with CJ's yes; after M179, because it reads where guards get to
Owner: agent
Result: -
Area: src/bot.js, src/tuning.js, src/panel.js, docs/bot-iq.md, tools/catch-why.js, tools/stall-find.js (`NIGHT_OFF`)
CJ: wait | - | After M179 and its check: the same file, and it reads what M179 changes.
Roadmap: line 2, fix what learning reveals
Born from: the Results of M177; CJ's yes: "Bots shooting over men: Yes", 22 Dec 20:38
Why: CJ, 22 Dec 20:38, "Yes" to "may I write the fix for bots shooting over men?". CJ, 21 Dec 01:04: "that seems like we wrote in a rule that they have to be moving, so catch and shoot was essentially eliminated": the fix must not bring that back. CJ, 20 Dec 16:47: "the stats and physics of the situation should make the result".
Known (M177, seeds 81 to 86): in 5v5 about six shots a game go up over a man who smothers them. He expects a hand of 0.45 there and it is 0.67; he thinks 51% go in and the game gives them 26%. With the real hand seen, 4 of the 38 would still have been his best choice. On all other shots his read is right on average. `botManAt` (src/bot.js) works out where each man will be when the ball leaves, gives back only how near, and `contestHere` then takes the side he stands on now, less a flat 0.7 m (`contestLead`). It also takes only his own guard as jumping; since M127 other men near go up too (`shotJumpNow`). In 2v2 it errs the other way: 16 of 67 reads saw a man within 1 m who was really 2 m or more off, 12 of them his guard, who goes to the place he guards from and not to the shooter's chest. ZBallSwarm found the same two things on its own build (its `reports/R3-5.md`, "the side"): the side explains the smothered shots; over all shots it is that a man far off is taken to come nearer whatever he does.
Question it answers: before he shoots, does he see the hand that will really be there?
Could never produce: a set share of shots; no shot over a man at all (a good shooter may still take one that is worth it).
Passes if: the hand he expects on a shot is the hand of the men where they will be as the ball leaves; on the smothered ones he expects about what really comes, he takes clearly fewer of them, and an open man still lets it go off the catch as often as before.
Spec: (1) `botManAt` gives back the place, and `contestHere` takes nearness and side from that one place, for every man he sees; the flat lead goes where the place is known. (2) Who goes up is read as the game has it now (`shotJumpNow`, the guard's own jump), as late as he could see it, for every man near. (3) His own guard is expected to stop at the distance a guard stands off, as anybody would expect, unless he sees him coming too fast to stop there; then he is coming. It is read from how the man moves, never from his plan, so it is the same when CJ is the guard. (4) The strongest hand counts, as in the game, not the sum. (5) The same read wherever a shot is weighed with `contestHere`; say where another formula is used instead (`contestThere`, `meetPlan`), leave it, and count how often he sets up for a shot before the catch and then takes something else at the catch.
Not allowed: the smother put back in any form (M177: open men behind the arc shoot 29% to 11%); a bonus or penalty for shooting; a distance he must keep; reading where a man really will be (he knows only what he sees, as late as he sees it); tuning until a share comes out (Agent rule 16).
Must not change: how IQ blurs what he reads; what a contest costs a shot (CJ's choice, A7); the block read; a person's shot; M161's stay.
Switch: `contestPlace`, 1 by default, inside `catchShootAll`; regression with it off equals the baseline.
Pass lines, before the push (Agent, about 5 minutes of running in all):
1. Switch off: the regression equals the baseline. `npm run check` once.
2. Staged, off and on: a man beside him who will be in front at the release; one in front who will have run past; a guard 3 m off who stops at his place; the same guard flying at him, once as a bot and once as a person's player; three men closing. The hand he expects beside the hand that came, and what he chose.
3. `node tools/catch-why.js --sum` and `--read` on two games each of 5v5 and 2v2 (seeds 87 and 88), off and on: how well the seen hand goes with the real one (0.53 as it was; 0.91 is a ceiling nobody can reach); on shots really smothered, seen beside real and how many a game; the 2v2 men he saw who never came.
4. From the same games: open men behind the arc who shot off the catch, standing and moving apart, off and on; how often he set up for a shot and pulled out; and what he did instead of a smothered shot (drive, pass, held it) and what it brought.
Its check: M182
Reading rule: line 1 exact; the rest the spread over games. Stop condition: open men, or men standing still, shoot off the catch less than before by more than the spread: stop and show it, do not tune.
Expected in CJ's game: a bot with men closing round him passes or drives instead of throwing it up over their hands; an open one still shoots as he catches it, feet set or not. In 2v2 he may shoot more, not less: there he now passes up shots for a guard who stops short.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M182: Check M181: is the hand he expects the hand that comes
Status: Open        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 55 minutes (15 writing, 40 running)        For: changes nothing in `src/`
Owner: agent
Result: -
Area: tools/check-m181.js (new, if it needs one)
CJ: wait | - | After M181 is built.
Roadmap: as M181
Born from: M181, its check (Mediator rule 18)
Why: as M181
Question it answers: does he stop shooting over men he should have seen, without passing up open shots?
Could never produce: a set share of shots.
Passes if: every line below has its number, from the commit M181 names and from games its builder did not use.
Spec: `contestPlace` off and on, ten games each of 5v5 and 2v2, seeds 101 to 110. 10-minute games, IQ 100, `explore` 0, the same seeds off and on. In 2v2, shots within 1 s of a check ball are counted apart: there he acts on where men stood before the whistle, another fault (ZBallSwarm, job 5; seen on `main` by the Mediator, 22 Dec).
Pass lines:
1. Seen against real hand, all shots and by how smothered they really were; the make he expected against the make that happened.
2. Smothered shots a game, off and on; what he did instead, and points of those possessions.
3. Open men: how often they shoot off the catch, off and on, behind the arc and inside, standing and moving apart; how often he set up for a shot and pulled out. It must not fall by more than the spread.
4. The men he saw who never came, 2v2.
5. Points a possession, passes, turnovers, drives, dunks. One that moves by over a quarter: the reason, if you can find it.
6. Five smothered shots still taken and five passed up as strips, looked at.
Reading rule: the spread over games; line 3 decides against it whatever line 2 says.
Results (Agent): -
Verdict (Mediator): -

## M170: A pass that comes before his hands are up is fumbled
Status: Open        Issue: -        Opened: 21 Dec 2026        Branch: main        Size: 65 minutes (60 building, 5 running)        For: had its fresh look 21 Dec 17:52; before handing over, rewrite with CJ's answers of 21 Dec 23:47 (DECISIONS "Bots and IQ": the late catch and its settle time, "ball!" from behind, where he looks); that also answers A24
Owner: agent
Result: -
Area: src/teammate.js, src/handling.js, src/bot.js, src/tuning.js, src/panel.js, docs/rules.md, tools/fumble.js (new), tools/stall-find.js (`NIGHT_OFF`)
CJ: wait | - | The Mediator rewrites it first with your catch answers of 21 Dec 23:47; it also shares src/bot.js with M155.
Roadmap: line 2, fix what learning reveals
Born from: CJ's words
Why: CJ, 21 Dec 04:41: "hands out with reaction time, not snapping to the ball. so 200ms, he puts his hands out. under 200ms, he fumbles the pass. or at least based on handles rating, this time may increase or decrease. add it as a decision and one of our first gameplay skill adjustments in days". 04:50, on the rule that only another player takes the ball off you: "Yes because you never had possession, so you can't "lose" it by fumbling".
Known: from the passer's beginning (0.07 s wind-up, then the flight) to the catch, 20 of 156 caught passes in 5v5 and 5 of 101 in 2v2 took under 0.2 s (two 5-minute games each, seeds 81 and 82).
Question it answers: does a hard pass from too near cost something, and do better hands help?
Could never produce: a set number of fumbles.
Passes if: a pass that reaches a man sooner than his hands can be up comes off them and is loose for anybody; with time enough he catches it as today; a man with better handles needs less time; the same for you and for bots.
Spec: (1) His hands' time, from the moment the passer begins: 0.20 s at handles 75, shorter above, longer below: 0.15 s at 99 and 0.25 s at 50 to begin with (the Mediator's numbers, inside the 150 to 300 ms of people; sliders). It is read from the man's own kit (M144). (2) The ball gets there sooner: it comes off his hands as the physics makes it (its own way and speed against his hands), and is loose; who gets it then is M158's. There later: caught. No dice, nothing in between. (3) Every pass to a team-mate, throw-ins and passes out of a shot too, in every mode. A loose ball, a rebound and a steal are no passes. (4) A bot who weighs a pass knows this, as he knows the rest of the pass (a man he would throw it too hard at is worth less), through the same time; a person gets no help. (5) Stats: a fumble is the passer's team's turnover if the others get it, with a count of its own.
Not allowed: a chance, a share to reach, a minimum distance for a pass (Agent rule 16).
Must not change: what happens to a pass that comes in time; the pass's speed; who may steal it.
Switch: `fumbles`, 1 by default; regression with it off equals the baseline. Into `NIGHT_OFF` until the verdict.
Pass lines, before the push (Agent, about 5 minutes of running in all):
1. `fumbles` 0: the regression equals the baseline. `npm run check` exit 0.
2. Staged: the same pass from 1, 1.5, 2, 3 and 5 m to a man with handles 50, 75 and 99, a bot and a person's man: when it arrives, his hands' time, caught or not. Every one by the rule. And once to a man with his back to the passer: say what happens (his hands' time runs from the passer's beginning; a man who cannot see it is the "what a player can see" plan's, not this task's).
3. Two games each of 5v5 and 2v2: how many are fumbled, from how far, who has it then. Three as strips, looked at: you see why he did not hold it.
Its check: M171
Reading rule: lines 1 and 2 exact. Stop condition: more than one pass in ten is fumbled in 5v5 or in 2v2 although bots know the rule: stop and say why.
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
CJ: wait | - | After M181 and its check: the same file (src/bot.js), one at a time.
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
Status: Ready for review        Issue: -        Opened: 20 Dec 2026        Branch: main        Size: 65 minutes (60 building, 5 running)        For: gets its fresh look (rule 26) before it says start
Owner: agent
Result: done | A dribble is now only poked away when a defender's hand goes to the ball and gets there, bots and your own man alike, and you can see the hand take it; about as many are poked as before.
Area: src/defender.js, src/reach.js, src/pdefense.js, src/bot.js, src/tuning.js, src/panel.js, docs/rules.md, tools/stall-find.js (`NIGHT_OFF`)
CJ: -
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
Results (Agent): built 22 Dec, about 2 hours (over its size: mostly games and two wrong versions, below). **Commit to test: f19e218.** Seeds I used: 1 and 2, in 5v5 and 2v2.
- **What it does** (`src/defender.js`, `stepPokeHand` and what stands above it). No clock, no 0.8 m, no chance. Every defender has two hands that start from where they are. When, from the dribble as he saw it his reaction ago (`dunkLag`, as at a dunk), a hand can be at the ball, it goes: `dunkHandSpeed` by height, up to speed as at a dunk, on his own arm. He expects the ball to go on as he saw it; a stop, turn or hand change he has not seen yet makes the hand miss. Knocked loose only in a step where that hand is on the ball (2 cm of its skin at most, the game's own "palm on the ball"). In the dribbler's hand the two push against each other as in M128 (weight, strength, speed); the weaker is thrown off. The ball leaves at `defPokeForce` as before, but away from the hand.
- **One reading of the Spec to check: how far a hand goes by itself.** First I let it go for anything an arm can get to, bending included. A man standing still with the built-in guard at 1.3 m then lost it 10 times of 10 within 0.7 s (today: 0 of 10 in 10 s), and 5v5 pokes went from 16 to 36 a game: every guard was reaching all the time, and "when a bot decides to reach" must not change. So now: by itself a hand goes for what he gets to as he stands, shoulders up; going down and out after the ball is a reach, which a bot decides as before (`reachIn`: same moments, same cost of a miss), and then he bends, no faster than a man falls. No number in it: a longer arm goes further. The same standing man: 0 of 10.
- **What a miss costs:** as today. A bot's chosen reach that gets nothing slows him 0.4 s; a hand that went by itself costs nothing, as the clock cost nothing. If you meant that every miss should cost, that is not built: about 150 to 190 hands a game go and do not get there, and a person's man would be slowed for something he did not press.
- **Line 1, met.** `node tools/regression.js --node --set pokeHand=0`: "same as baseline" against the baseline from before. Recorded again with it on; browser and headless agree. `npm run check` exit 0. `npm run sim:test`: three FAILs (L2 stance twice, 2v2 help on a pad), the same three on main without this.
- **Line 2, met.** `node tools/poke-hand.js --games --size 5|2` (two 10-minute games each, IQ 100; the hand is measured by the tool, not by the code that decides):
  | two games | pokes | hand at the ball | without | through a body | hands that went | steals a game | points a possession | who had it then: himself / team-mate / the others |
  |---|---|---|---|---|---|---|---|---|
  | 5v5 on | 35 | 35 | 0 | 0 | 415 | 26.5 | 0.94 | 10 / 5 / 20 |
  | 5v5 off | 32 | 0 | 32 | - | - | 22.5 | 0.94 | 12 / 6 / 14 |
  | 2v2 on | 35 | 35 | 0 | 0 | 359 | 21.5 | 1.19 | 10 / 5 / 20 |
  | 2v2 off | 44 | 0 | 44 | - | - | 22.5 | 1.12 | 23 / 4 / 17 |

  So hands do get there (about 1 in 11): the stop condition is not met. The furthest ball was 2 cm from the hand; no hand faster than a hand. The ball was 0.42 to 1.04 m from his middle. The dribbler's hand held on once in four games. Two games say little about steals: M165.
- **Line 3, met.** `node tools/poke-hand.js` (exit 0), 10 starts each, a person dribbling on the spot, the man held 1.0 m off: in front of the ball 10 of 10 taken, after 0.10 to 0.35 s; the same on the far side 0 of 10, and no hand goes; his back to the ball 0; a person's man, no button, 10 of 10; 2.2 m off 0, no hand goes. For knowing: at 1.2 m 10, at 1.4 m 0; 60 degrees round 10, 90 degrees 0; he protects (L2) 0.
- **Strips looked at** (`node tools/poke-hand-sheet.js OUT --staged`, `OUT --size 2`, `OUT --size 5 --miss --n 3`): both staged ones, five pokes of 2v2, two misses of 5v5. The hand goes out, the palm or the fingers are on the ball as it comes loose; a miss is a hand that goes out and comes back. In an earlier version the hand got there early, swung past and came back, and the drawn palm was a hand's width off the ball: it now slows down and waits for the ball. Stills, not seen in motion, and not played with a pad.
- **What changed that the Spec does not name.** (1) Three things only stretched the clock, so with it on they do nothing: `protectPokeTime` (L2 took 2.5 times as long), handling in a front crossover (`handleExposePerPoint`), `botStealStrike`. L2 works through the body between and the ball held away; of 35 pokes in 5v5 7, in 2v2 5 of 35, came while he protected (off: 0 of 32, 1 of 44). Handling only counts through the speed he keeps. The panel and the player menu say so. **Proposal:** decide whether a better handler should see the hand coming and take the ball away from it. (2) His perimeter rating does not move the hand, as at a dunk: reaction (IQ), reach, weight and strength do. (3) A man who has just poked still waits `defPokeCooldown` (1.5 s), as today; it is an old timer on the next poke. (4) The faint ring round the guard is now the length of his arm.
- **Not in it:** your own right-stick poke at the passing team-mate in practice (`pdefense.js`: no dribble, not touched). An online friend's screen does not show the reaching hand, as it shows no reach today. Not run: 1v1 games, fouls on (the call is asked at the touch as before; not staged), online with two machines.
- **Files:** src/defender.js, reach.js, bot.js (comments), tuning.js, panel.js; outside the Area: dribble.js (a loose ball starts from where the hands are), menu.js (one sentence on handling; no spec change), bugroots.js (generated), baseline.txt; new tools/poke-hand.js, poke-hand-sheet.js; stall-find.js (`NIGHT_OFF`); docs rules, reach, design-principles, bot-tuning, STATE, README, CLAUDE.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M165: Check M155: is every steal off the dribble a hand on the ball
Status: Ready for review        Issue: -        Opened: 21 Dec 2026        Branch: main        Size: 50 minutes (15 writing, 35 running)        For: changes nothing in `src/`
Owner: agent
Result: done | Every one of 619 pokes had a hand on the ball; steals are as before in 5v5 and 2v2 but about half as many again in 1v1, and more dribbles are still stolen after bouncing off a man's body than after a hand.
Area: tools/check-m155.js (new, if it needs one)
CJ: -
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
Results (Agent): run 22 Dec on a worktree of **f19e218**, 10-minute games, IQ 100, `explore` 0, the same seeds off and on: 5v5 and 2v2 seeds 71 to 80, 1v1 71 to 76, 52 games, all played to the end. Beyond the Spec, to find reasons: ten more seeds of 1v1 (81 to 90, off and on) and eight 2v2 games with unequal ball handling. About two hours, nearly all of it games.
- **In short:** every poke has a hand on the ball, in 619 of 619. In 5v5 and 2v2 steals are as before; **in 1v1 there are about half as many again (9.9 to 15.4 a game)**, reason under line 3. And **a poke is still the smaller half of CJ's question**: more dribbles are stolen after the ball bounced off a man's body than after a hand (line 3).
- **Line 1.** The tool works the hand out itself (his feet, facing, height, arm), not with the code that decides; with the hand moved 10 cm off the ball it counts 17 of 17 as "without", as it must.
  | on | pokes | hand at the ball | without | furthest hand from the skin | through a body | his body between | faster than a hand |
  |---|---|---|---|---|---|---|---|
  | 5v5, 10 games | 137 | 137 | 0 | 1.9 cm | 0 | 0 | 0 |
  | 2v2, 10 games | 182 | 182 | 0 | 2.0 cm | 0 | 0 | 0 |
  | 1v1, 6 games | 105 | 105 | 0 | 2.0 cm | 0 | 0 | 0 |
  | 1v1, the 10 more | 195 | 195 | 0 | 2.0 cm | 0 | 0 | 0 |

  Off, 224 of 446 pokes (half) took a ball that was further off than a straight arm as he stands.
  **From behind: 2 of 619** took a ball just past the line of M136 (22 and 24 cm behind his middle; the line is 20 cm; 2v2 seed 74 at 481.92 s, 1v1 seed 74 at 349.97 s). The line is asked where he expects to meet the ball, not where he then meets it.
- **Line 2.** Hands that went, a game / got there: 5v5 213 / 13.7 (6%), 2v2 159 / 18.2 (11%), 1v1 99 / 17.5 (18%). Not "almost never": the stop condition is not met.
  | got there, share of the hands that went | 5v5 | 2v2 | 1v1 |
  |---|---|---|---|
  | he stands in front of the dribbler (within 45 deg of his way) | 4% of 1011 | 5% of 481 | 8% of 154 |
  | beside him (45 to 120) | 10% of 732 | 17% of 690 | 29% of 177 |
  | behind him (over 120) | 7% of 389 | 9% of 419 | 15% of 265 |
  | the ball 0.7 to 1 m from his middle when the hand sets off | 12% | 18% | 26% |
  | the ball over 1.3 m off | 4% of 1383 | 7% of 646 | 10% of 161 |
  | the dribbler protects (L2) / does not | 4 / 7% | 7 / 12% | 5 / 19% |
  | the ball changes hands or a move starts while the hand is out | 3% of 178 | 10% of 169 | 11% of 27 |
  | a reach the bot chose / by itself | 6 / 6% | 11 / 12% | 13 / 19% |
  | his own guard / another man | 8 / 5% | 12 / 10% | - |

  On the ball's side or on the far side of the dribbler makes little difference (5v5 6, 7, 7% for 0 to 45, 45 to 90, over 90 deg round from the ball; 2v2 10, 12, 12; 1v1 16, 21, 14). What ended the others: the ball or he went another way than the hand expected (about half), his body came between (a quarter), a hand change, he went up for a shot.
  **Handling:** every player in these games has 75, so I set one team to 95 and the other to 50 (2v2, seeds 81 to 88, sides swapped each game). Pokes per 100 s of dribbling: on, 4.6 at 95 and 5.1 at 50 (67 and 78 pokes; hands got there 10 and 11%); off, 5.3 and 6.4 (77 and 96). That is within chance: **I could not measure that ball handling helps against a poke** (M155's Results say why it hardly can).
  **In the dribbler's hand:** the ball was in his hand at 63 pokes (the 26 games with it on), and 6 times more he held on. With equal builds the defender nearly always wins that push.
- **Line 3.** A game, off / on, mean ± spread over games; the change with its standard error, pair by pair:
  | | 5v5 | 2v2 | 1v1 (16 seeds) |
  |---|---|---|---|
  | steals | 25.1 ± 3.5 / 23.3 ± 6.2 (-1.8 ± 2.3) | 20.3 ± 3.4 / 20.4 ± 4.4 (+0.1 ± 1.2) | **9.9 / 15.4 (+5.5 ± 1.2; more in 14 of 16)** |
  | turnovers | 28.7 / 26.7 (-2.0 ± 2.3) | 25.4 / 25.2 (-0.2 ± 1.9) | **13.0 / 18.6 (+5.6 ± 1.5)** |
  | points a possession | 0.95 / 1.04 (+0.09 ± 0.05) | 1.10 / 1.12 (+0.02 ± 0.04) | 1.47 / 1.37 (-0.09 ± 0.04) |
  | dribbles poked | 16.0 / 13.7 (-2.3 ± 1.6) | 20.3 / 18.2 (-2.1 ± 2.1) | **14.5 / 18.8 (+4.3 ± 1.3)** |

  | then has it (1v1: the six seeds of the task) | 5v5 | 2v2 | 1v1 |
  |---|---|---|---|
  | poked: himself | 5.3 / 5.1 | 7.4 / 7.1 | 5.8 / 5.7 |
  | poked: a team-mate | 1.9 / 1.4 | 0.8 / 0.3 | - |
  | poked: the man who poked it | 4.2 / 5.0 | 7.4 / 7.8 | **3.7 / 7.3** |
  | poked: another of the others | 2.1 / 1.9 | 0.8 / 0.7 | - |
  | poked: nobody, it goes dead | **2.5 / 0.3** | **3.9 / 2.3** | 4.3 / 4.5 |
  | off a body: himself or a team-mate | 10.4 / 11.0 | 6.2 / 6.4 | 3.0 / 2.5 |
  | off a body: the others | 14.8 / 12.1 | 9.7 / 10.1 | 6.2 / 8.3 |
  | off a body: dead | 4.1 / 5.2 | 2.9 / 1.7 | 2.7 / 3.0 |

  - **What steals come from, on, all games of the task:** after a poke 69, 85, 46 (5v5, 2v2, 1v1); after the dribble bounced off a man's body 121, 101, 51; off a pass 43, 18, 0. So when a dribble is stolen, a hand knocked it loose in 36, 46 and 47% of them; in the others the ball had come off a body first (M153) and a hand then picked it up. No steal off a dribble came without one or the other.
  - **Why 1v1 has more steals, found:** (a) the ball leaves a poke softer and flatter. Off, it was always thrown away from the defender's middle and up (middle value 3.6 m/s away from him, 2.4 m/s up). On, it leaves away from his palm: 1.5 m/s away from him and flat, and when his hand came round the ball it goes toward him (65 of 211). A ball that stays with him he has next in 43 of 92; one that leaves fast in 8 of 50. In 1v1 nobody else is there to get it. (b) More pokes, mostly at a man driving past at over 5 m/s (10.2 to 12.7 a game): a hand now takes a ball 0.73 m from his middle (middle value; 0.52 off) and needs no quarter of a second near it. Such pokes also went up in 5v5 (4.9 to 8.1), but there the slow ones fell by more (11.1 to 5.6), and 1v1 has few slow ones.
  - **Why fewer poked balls go dead in 5v5 and 2v2:** probably the same softer ball; I measured its speed in 1v1 and three games of 2v2 only.
  - **Moved with it:** a poke straight after the ball had come off a body: 5.6 to 1.8 (5v5), 5.7 to 1.9, 4.2 to 2.7. Off, the clock ran on through that bounce.
  - The other lines that moved by over a quarter are counts of under 2 a game, inside the spread.
- **Line 4, looked at** (`mediator/checks/m165/`; `ten-pokes-at-the-touch.jpg` has all ten at the touch; `tools/check-m155-sheet.js`, five pokes and three misses each of 2v2 seed 72 and 5v5 seed 73, in the order they came, none left out; the game drawn is the game counted). In 7 of 10 you can see the hand on the ball, in the game's own angle or from the side (2v2 poke 2 and 5; 5v5 poke 1 to 5). In 3 (2v2 poke 1, 3, 4) a body hides the ball at the touch from both; the drawn hand measures 3, -1 and 2 cm from it. The six misses: a hand goes out, does not get there and comes back; none touches the ball.
  **How it looks:** nearly all are two men running side by side, a hand out for 0.1 to 0.3 s, and the ball often rolls on beside them, hardly knocked away: easy to miss at full speed. In one miss (5v5 miss 3) the hand only twitches, with the ball 1.8 m off. Stills only, not seen in motion.
  Over all games the drawn hand was more than 2 cm off the ball at 19 of 424 pokes (4 to 7.6 cm): hands out for about 0.1 s, not yet drawn all the way.
- **Odd, not asked:** (1) 40 to 48% of the hands that go and miss are out for under 0.1 s, about 80 a game in 5v5: a twitch. (2) 5 to 8 times a game a hand is on the ball and nothing comes of it, mostly because hand and ball are already parting; the game asks for a push (by its rule; looked up in 4 minutes each of 5v5 and 2v2, 4 of 4, with a throwaway script, not kept).
- **Not checked:** a person's own man and a person dribbling, fouls on, online. Counted, not watched: everything but the strips.
- **Proposal** (one, for you to weigh): 1v1 is where a poke now mostly ends as a steal by the same man. Whether that is right is CJ's to judge, not a count's.
- **Files:** `tools/check-m155.js`, `tools/check-m155-sheet.js` (outside the Area, for line 4), `mediator/checks/m165/` (strips, index.txt with the commands, all games). Nothing in `src/`.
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
CJ: wait | - | After M170 is built: the same file (src/bot.js), one at a time.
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

