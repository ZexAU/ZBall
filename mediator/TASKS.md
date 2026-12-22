# Tasks: the work queue between the Mediator and the Agent

ZBall runs as two chats (since 16 Dec 2026): the **Mediator** writes tasks and owns whether they pass; the **Agent** builds.
They never talk directly: everything passes through this file and the repo. CJ owns the game, decides what is wanted and
judges by playing. Rules for both: below, and `CLAUDE.md` "How we work". This file lives on `main` only (never edit it on another
branch: two chats writing it on different branches would conflict). Finished tasks move to `mediator/TASKS-archive.md`.

## Section owners (neither edits the other's sections)

| Section | Written by |
|---|---|
| Title, Roadmap, Born from, Why, Question it answers, Could never produce, Spec, Switch, Pass lines, For the check, Reading rule, Expected in CJ's game | Mediator |
| Status: Open, Done, Not done | Mediator |
| Status: In progress, Ready for review | Agent |
| Status: Waiting for CJ | whoever stops for him, Agent or Mediator (Mediator rule 19) |
| Owner | Mediator: one word, `agent` (a building chat of its own), `duet`, `research`, `mediator` or `nobody` |
| Area | Mediator: the files the task is expected to change |
| CJ | Mediator: what waits on CJ; the Agent sets it too when it starts or stops for him (Agent rule 14) |
| Result | Agent, in the commit that sets Ready for review (Agent rule 12) |
| Results | Agent (corrections stay visible beside the wrong text) |
| Verdict | Mediator: Done or Not done, per Pass line, with reasons |
| CJ's game | Mediator, after CJ plays it |

## The Agent's rules

Read these with `python3 mediator/task.py M<n>`: it prints them, the rules for both and your task. You don't need the rest of this file.

1. Before building, compare CJ's quoted words with the Spec. If building it wouldn't give him what he said, or it is unclear, wrong or rests on data that may not exist: write that under Results, ask, and stop. Build only what the Spec says.
2. **Prove what the "Passes if" needs, and no more** (CJ, 23 Dec 00:49: "the agent builds, the mediator confirms, the checker does the long crap"):
   - the action done once the way CJ would do it, at the size that matters;
   - one test that fails before your change and passes after it;
   - the quick test suite: `npm run check` once, and the regression with the switch off equal to the baseline;
   - the one or two older tests that share the code you changed.
   No grid of sizes, modes and older tests, no whole matches, no overnight runs, unless the task is about exactly that. What the task lists under "For the check" is not yours to run.
3. Never edit the Mediator's sections. Never set Done or Not done. Set In progress when starting, Ready for review when finished, Waiting for CJ when the work stands still until he has looked or answered.
4. Report failures plainly, the first time; correct mistakes in Results with the wrong text left visible.
5. **Results, short:** the commit to test, the files changed, the commands with their numbers before and after, the seeds you used, what you did not do or could not check, what is still wrong, what you only counted and did not watch. On `main`, straight in this file.
6. A finding that needs more work goes under Results as a proposed follow-up; the Mediator decides whether it becomes a task.
7. **The Agent suggests, it does not decide.** Proposals reach the Mediator under a task's Results or as a bullet in the proposals list of `docs/STATE.md` "Now". Record only CJ's own answers in `docs/DECISIONS.md`.
8. **Keep to the size.** A small task takes its Size, not three times it. Well past it, or about 30 minutes with no progress: push what works, write where it is stuck, set Ready for review with `Result: error` (or `mostly`) and tell CJ.
9. **Report a hitch the moment it starts:** one line to CJ as soon as you know it will cost more than about 10 minutes, with what you try next. (CJ, 18 Dec 00:03: "it should report back as soon as it hits an extended hitch".)
10. **Push as soon as your lines hold, put the check up, and stop.** After the push that sets Ready for review, run `python3 mediator/check-up.py M<n>`: it puts a blind check of your build in the director's queue (branch `lab`). Say what it printed. If it fails, say so and leave it to the Mediator. CJ can play the build meanwhile.
11. **Let CJ see it while it is being built.** When he is around, push the first version that can be seen, rough, behind its switch, as soon as it runs (aim for 10 to 15 minutes; the regression off is the only check before it), and tell him in one line what to look at and what is still wrong; again at each step that changes what he sees. If it cannot be seen yet, send a still. Build on while he looks; what he says comes first.
12. **The Result line**, in the commit that sets Ready for review: `Result: done | <one plain sentence>`. `done`: every line that was yours is met. `mostly`: it works and is pushed, but a line is missed or a part left out, and the sentence says which. `error`: stuck, broken or stopped, and the sentence says where. A commit changes the status of one task only.
13. **One chat, one task:** the M number CJ gave you. Others may be building beside you, so:
   - Before starting, pull. If your task is neither Open nor In progress from your own earlier stage, or a task In progress names a file of your `Area:`, tell CJ and stop. Then push In progress at once.
   - If you must change a file outside your Area, say so in the Results.
   - Before every push, pull again. If main's play changed meanwhile, run the regression again on the merged code. `tools/baseline.txt` is never merged by hand: take main's, record it again from the merged code, and say so in the commit.
   - In `docs/STATE.md` "Now", write only the bullet of your own task.
   - Once it is Ready for review, stop. Answer what is asked about it there; take no second task.
14. **CJ reads the dashboard, not your chat.** When you set In progress, set `CJ: -`. When you stop for him, set Waiting for CJ and, in the same commit, `CJ: look | its chat | <what to try and what to look for>` or `CJ: answer | its chat | <the whole question, with your recommendation>`; push, then say the same in chat. Once he has answered: In progress and `CJ: -`.
15. **Your chat will be deleted after the verdict.** Before Ready for review, everything worth keeping is pushed or in the Results.
16. **Never fix behaviour by adding a rule, threshold or timer that hides it.** Find the fact the code got wrong and fix that. If a tuned number really is the answer, say so and why.
17. A new or changed behaviour goes behind its Switch, on by default (`CLAUDE.md` "Switches"). `NIGHT_OFF` in `tools/stall-find.js` holds it out of a night of games until the verdict, where the task says so.

## The Mediator's rules

The rules as they stood until 22 Dec, with CJ's words and the reason behind each, are in `mediator/HISTORY.md`, "The Mediator's rules, as they stood on 22 Dec". There is one branch, `main`; in older text "Animation" and "/test/" mean main.

1. **Writing a task.** Read `docs/DECISIONS.md` and `docs/review-lessons.md` first. **Why** quotes CJ's own words with the date; a Spec that cannot be traced to his words or a recorded decision is not ready. **What a body can do is the same for a person and a bot**, unless he said otherwise in so many words. If part of what he asked for is put off, that part is written down the same turn.
2. **One problem a task**, ending in something CJ can try within hours or a number that decides a question. A new problem starts with a measure-only task for an Agent, from his real play; the Mediator itself looks for about 10 minutes at most, then writes the task.
3. **Pass lines** are checkable and judged against a reference CJ has approved, never against numbers the Agent picks. They ask only for what "Passes if" needs (Agent rule 2). What takes long goes under "For the check".
4. **No contradictions** between the lines. The **Reading rule** is written before the results exist: the noise margin and a stop condition.
5. **Switch:** what the new behaviour goes behind; with it off the regression equals the baseline exactly.
6. **Expected in CJ's game:** what he should see, written before he plays.
7. **Check the evidence itself**, not the summary: the diff, the files, the numbers, the pictures. A comparison tool is trusted only after it shows zero against itself and fails on a known-bad case. The Mediator does not run the Agent's tests again, nor the long ones (rule 18).
8. **Verdict:** against CJ's words in the Why first, the Pass lines second. Done or Not done, with reasons. A count that moves by more than a quarter has a reason before Done. The commit with the verdict takes the task's bullet out of `docs/STATE.md` "Now" and its switch out of `NIGHT_OFF`. A fix is a new task. When his game disagrees, write it under the task and in `docs/review-lessons.md`.
9. **Nothing CJ asks for is lost.** Every request goes into `docs/asked-for.md` the same turn, in his words with the date, and leaves it only as a task or by his dropping it.
   His ideas come in chat; in the "Ideas for the Mediator" list of his "ZBall briefing" doc; and on the branch `ideas` (one file an idea in `new/`). Look in both places at the start of every chat, and in `ideas` each time you pull. Copy each word for word onto the list, move the file to `taken/` with a last line `Taken: <STATE> | <what is done about it> [M numbers]`, and push that to `ideas` only. After every commit that writes, starts or closes a task from an idea: `python3 mediator/checks/ideas-status.py <checkout of ideas>`, and push. An idea in the briefing doc moves to its Taken table. An unclear one becomes an `answer` line. Never reword, never delete; an idea is something to write down, not an order. Before telling CJ where things stand: both places first, and name each idea taken since the last time.
10. **"Passes if"**: one plain sentence, "this passes if ..., because you said ...". CJ confirms or corrects it; opening the task's chat is his yes.
11. **Two misses, then outsiders.** Not done twice, or turned down by CJ twice: no third build. The Mediator writes a blind brief with the claim, the raw evidence and its concerns; two fresh chats argue for and against; the next task is built on what they agree on.
12. **Every task has a size** in minutes, the Agent's working time with its quick tests, set from a count of the work and from past tasks. The verdict records the actual time beside it.
13. **New switches are on by default**, finished or not, so CJ can play it.
14. **The archive only grows.** Use `mediator/checks/verdict.py`; count the `## M` headings before and after.
15. **Intent lines:** every task and overnight run carries **Question it answers**, in CJ's words, and **Could never produce**. If that is what he wants, stop and ask him.
16. **One follow-up without CJ.** Every task says what it was **Born from**. A task from his words may have one follow-up without him; a second one, or a follow-up of the follow-up, waits for his yes, quoted with its date. A fix after Not done counts as one; a check does not.
17. **Roadmap line:** the line of CJ's Roadmap it serves (his "ZBall briefing" doc); if none, why, and it waits for his yes.
18. **Proving is split three ways.** (CJ, 23 Dec 00:49: "the agent builds, the mediator confirms, the checker does the long crap cause it's autonomous inside the R/D chat".)
   - **The Agent** proves only what the "Passes if" needs (its rule 2), pushes, and puts the check up. CJ plays it from that push on; he is told it is not fully checked yet.
   - **The Mediator confirms by using it like a player**, before it passes anything. It does not re-run the Agent's tests or the long ones. BOTBREAK's rule 19, word for word: "Use it before you pass it (23 Dec 2026). On 22 Dec the Mediator passed M49, whose held ball slid 40 cm by itself, and M68, which put the whole loading wait in CJ's face; he found both within minutes of playing. Both reviews had run the Agent's tests again and looked at its pictures, and nobody had done what a player does. So for anything he touches: do the action yourself in the browser, then hold still, let go early, press a little off, close it and open it again. Measure what moves that shouldn't, and how long he waits, before and after. A number in the Results that allows a slip or a delay ("within 18%") is a question to answer, not a pass."
   - **The director's checker does the long part** (rule 27): grids, every size, whole matches, test games.
   - **The verdict comes once the check has landed and its findings are answered.** What it finds that the build doesn't fix becomes a new task. Asked for a review before that: do the player's part, say what is still out, and wait.
   - **A task that changes the same files waits until that check has landed and been answered**, so nothing is built on an unchecked build. (CJ, 00:56: "the checker gets the grace period to look over the files before more are changed. it gives a similar lock out period, but ensures i get access to test it".) An overnight run never takes a build whose check is not answered: its switch is off for the night.
   - There are no "Check M<n>" tasks any more (until 22 Dec they were tasks of their own).
19. **Owner, Result, Waiting for CJ.** Directly under the Status line of every task: `Owner: <one word>` (`nobody` = parked, `mediator` = the Mediator's to rewrite) and `Result: -` until the Agent fills it; the verdict does not change it. A commit changes the status of one task only, the move to the archive included.
20. **One chat per task.** Its text must stand on its own. Rework is a new task. **`Area:`** names the files it is expected to change; two tasks that share a file do not run at the same time. `src/tuning.js`, `src/panel.js`, `tools/baseline.txt` and the docs are shared by all and not listed.
21. **The CJ line: `CJ: <word> | <where he pastes> | <one plain sentence>`**, or `CJ: -`. `start`: he can open its chat now (`new chat`). `look`: he tries something. `answer`: one question, in full, with the recommendation. `wait`: not yet, and why (`-`).
   `start` goes only on tasks that may all run at once: no file shared with each other, with one In progress or Waiting for CJ, or with a build whose check is not answered. Go through all the CJ lines at every verdict, new task and answer. A line goes the same turn he answers.
   What waits on him and is not a task stands under "Waiting on CJ, not a task": `### <name>` and its CJ line; text for him to copy in a block fenced with `~~~` under it; `After: the research queue` holds it back while research runs. `Ready for review` needs no line: it means "Review M<n>." The console holds the texts he copies.
22. **When a chat may be deleted:** once its task stands in the archive on `main`, Done or Not done. CJ deletes it himself. A topic on `lab` is shown as waiting for a review until `Read by the Mediator: <date, time>` stands under its heading in `QUEUE.md`; a job that says `Stuck: <why>` is the Mediator's to sort out, then `python3 job.py free <job>`.
23. **Reviewed means finished.** It closes on evidence, never "until CJ has played it"; a small miss is accepted with the reason or becomes a task at once. A task waits for him only if his answer changes what is built next, or only he can do the step. No chat starts itself. What he might like to see goes under "Worth a look". Closed means the evidence held, not that he likes it: whatever he turns down later opens a new task and a row in `docs/review-lessons.md`.
24. **The form is frozen; CJ is told before it changes:** the Status words; the Owner, Result, Area and CJ lines; "Passes if"; the section headings of this file; the "Taken:" line on `ideas`; the text a new Mediator gets. The shared write-up: "Connecting a project to the agent console", https://claude.ai/artifact/Mv6NBmkNJNXjUTh5q1xCXS.
25. **A new Mediator from the dashboard.**
   - **When:** after about 6 to 8 reviews, or once a night of games is read. At a clean point: nothing Ready for review, nothing running. The Mediator sees the time itself and says so.
   - **Before:** the handoff rewritten, never added to, with `Handed over:` and the time, **In the middle of**, **Not sure of**, **Only this chat knew**, **How CJ likes it**; the old one moved to `mediator/HISTORY.md`; all pushed; `python3 mediator/checks/handover.py` says READY.
   - **The line:** `### New Mediator` under "Waiting on CJ, not a task", and `CJ: start | new chat | Good time for a new Mediator: everything is written down.` The console holds the text he pastes. After that the old one writes nothing more.
   - **The new one:** takes that entry off, writes `Taken over:` with the time in the handoff and deletes its `Mediator chat:` line, in one commit, before anything else; then both idea places; then tells CJ where things stand. CJ deletes the old chat once that answer is right.
26. **A fresh look before `start` (on trial).** Once, for a task that changes how the game plays: one helper gets CJ's words and the task text, nothing else, and says what he asked for that is missing, what was added, and what could pass and still annoy him, each point quoting his words or a line. One pass, 5 minutes at most; the Mediator decides. One line a look in `mediator/HISTORY.md`, "Fresh looks", with whether it was right.
27. **The Checker is a job on `lab`, one build at a time.** (CJ, 23 Dec 00:49: "that way i get a build ASAP, i can look at it and point them in the right direction. a quick message to R/D confirms it and reports back accordingly".)
   - **When:** as soon as a build is Ready for review. The Agent puts it up with `python3 mediator/check-up.py M<n>`; the Mediator looks at every pull that it is there, and puts it up itself if not. The script writes a brief that says only what was asked, the commit, and the task's "For the check" lines: no findings, no opinions. Measure-only tasks get none.
   - **How the thread does it:** HANDBOOK.md on `lab`, "A build check". Its results start with one line: how many minutes the setup took before checking began. It reviews and stops: no ideas, no rules.
   - **When it is Done:** the Mediator reads `results/NN-check.md`, answers every finding the same turn under "Checks" in `docs/review-lessons.md` (fixed, made task M<n>, or rejected with the reason; right or wrong once known), gives the verdict (rule 18), and adds `Read by the Mediator: <date, time>` under the topic's heading.
   - **After five builds this way**, put in the handoff for each: how long it took against its Size, and what CJ, the Mediator and the checker each found.
28. **Research runs on `lab`, by the ZBall Director.** A question becomes a topic: a brief `briefs/NN-name.md` (CJ's words with the date; Known; Find out, numbered; Read: the files of main it may open) and a researcher row and a checker row in `QUEUE.md`. Nothing that decides what gets built goes in a brief, and no findings in `QUEUE.md`. CJ gives the director its go. When the check is Done: read it, tell CJ what it means, update the tasks that wait for it, add the "Read by the Mediator" line. Nothing is built from an answer whose check is not Done; if the check found a real problem, ask CJ whether to run it again.
29. **Park and pick up.** "park": an entry `### Parked: <topic>` under "Waiting on CJ, not a task" with `CJ: answer | mediator | <what we agreed and what's still open>`, push, reply "Parked." and stop; one entry a topic. "Picking up: <topic>" or "where were we?": catch him up in a few lines with the recommendation, then take the entry off.

## Duet (CJ, 18 Dec 01:37: "duet has git integrated so it can act as a normal agent")

Takes only tasks with `Owner: duet`, by the Agent's rules: measure and report, no change in `src/` unless its task says so.

## Rules for both

- **One task at a time.** No chat starts itself, names the next task or hands one out. CJ plays what is there and picks when to go on.
- Pull, then re-read the Status and CJ lines of this file before telling CJ the state; never answer from chat memory.
- **Counting can't show how something looks or feels.** Say what you watched, or that you only counted. (M129 passed on counts, and CJ saw bots freeze.)
- Talk to CJ in plain words: non-technical questions, the options laid out with a recommendation, written as if he has been away for days. The Agent says "M3 is ready for the Mediator's review", with no claim about what he will see.
- All state lives in the repo; no copies in the claude.ai projects' files.
- **Branches:** whoever makes one deletes it once its work is in main; better make none. One that cannot be deleted goes on "Branches that can go" in `docs/old-branches.md`.

## Task template (the Mediator copies it)

```
## M<n>: <title>
Status: Open        Issue: -        Opened: <date>        Branch: main        Size: <minutes, building and quick tests>        For: <what to know before handing it over, or ->
Owner: agent | duet | research | mediator | nobody (one word)
Result: -
Area: <the files it is expected to change>
CJ: start | look | answer | wait, then | <new chat, its chat, mediator or -> | <one plain sentence>; or just -
Roadmap: line <n>, <its name> | none, because <...>; CJ's yes: "<his words>", <date>
Born from: CJ's words | the Results of M<n> (its one follow-up) | the Results of M<n>; CJ's yes: "<his words>", <date>
Why: CJ, <date>: "<his words>"
Known: <facts with their place>
Question it answers: <in CJ's words>
Could never produce: <a result this Spec could never give; if CJ wants that result, stop and ask him>
Passes if: <one plain sentence>
Spec: <what to build or measure>
Not allowed: / Must not change: <...>
Switch: <setting>, on by default; regression with it off equals the baseline.
Pass lines (the Agent's, only what "Passes if" needs):
1. The regression with the switch off equals the baseline; `npm run check` once.
2. <the action done once as CJ would, at the size that matters; it fails before and passes after>
3. <the one or two older tests that share the code>
For the check (the director's, never the Agent's; nothing here that is a finding or an opinion):
a. <grids, sizes, whole games off and on, seeds the builder did not use>
Reading rule: noise margin <measured how>; stop condition <...>.
Expected in CJ's game: <what he should see>
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -
```

## Asked for, not yet a task (Mediator)

CJ's requests, the plans (movement, what a player can see, the sim, passing, roles) and the parked tasks: `docs/asked-for.md`.

## Mediator handoff (the next Mediator reads this after CLAUDE.md, DECISIONS and the rules above)

Taken over: 21 Dec 2026, 17:43
Handed over: 21 Dec 2026, 18:05 (that one, whole, is in `mediator/HISTORY.md`, "Handoff of 21 Dec 18:05, with its additions to 23 Dec")
Mediator chat: https://claude.ai/chat/b7fae905-66cb-3a38-a3de-78d565722f02

**In the middle of:**
- **The new way of proving (rules 18 and 27, 23 Dec):** M183 is the first build to go through it, topic 03 on `lab`. Topic 02 (five closed tasks, the old way) finishes as it is and is the last of that kind. **After five builds, one line each here:** time against Size, and what CJ, the Mediator and the checker each found.
- **The order of the tasks that share src/bot.js**, one at a time, each after the check of the one before is answered: M183, M179, M181, M185, M154, M170 (the Mediator rewrites it first with CJ's catch answers of 21 Dec 23:47), M111. M178 shares no file with them.
- **M178** waits for CJ's notes on the motion sandbox (https://claude.ai/artifact/YKvRhPiESZ7ob19jEePaQg; he was playing it again on 23 Dec, 00:14). When he says "that's it": sort them in, the fresh look, `start`.
- **The swarm build:** everything of ZBallSwarm is on the branch `swarm` (`SWARM.md` there); CJ may delete the old repo and its chat. His play link (https://claude.ai/artifact/BVocqJfFGbVmr3ZTQ8xoRd) holds `all3`. Pieces come in one at a time, picked from what he feels; no round 4. Its own warning: too many open dunks in 5v5 with `planBody`.
- **The fresh looks (rule 26)** have had twelve lines since 20 Dec; asked of CJ on 23 Dec whether they stay.

**Not sure of:** whether shooting is too easy (5v5 threes with a man within 1 m go in 45% against 50% open, M163; M183: 8 of 12 over a man standing there): CJ's call when shots by physics comes in. Whether the swarm's pieces play as well as they count: nobody watched.

**Only this chat knew:**
- CJ, 21 Dec 02:07: "feels like you're doing work that should've been a task": tracing a cause is an Agent's. Take what he answered off his list the same turn.
- A push once failed in silence for three hours (22 Dec): never hide a push's errors; after each, `git status -sb` must not say "ahead".
- The sim and `tools/regression.js` read only the first `--set`: every key in one, comma-separated. Never run a tool with `--help`: `stall-hunt.js` starts a whole night. More than two heavy programs on two cores is slow, not broken.
- Running things: `CHROMIUM_PATH` set to the browser under `/opt/pw-browsers/`; a switch's off-check wants the baseline from before its commit (`git show <commit>~1:tools/baseline.txt`). More of it: the old handoff, "Reviewing, what works" and "Only this chat knew" (CJ's PC as a workshop, the sim's review, the data kept there).
- The ZBall Mediator project's own instructions still name the ZBall Checker project, which is gone (rule 27).
- No learning night until the sim is close and the false rules are out of the game (CJ, 19 Dec 16:34; the old handoff, "Learning").

**How CJ likes it:** short, the finding first, one question at a time with a recommendation; no start texts in chat, only which task says start; research settles what it can and leaves him the real choices; say plainly when an estimate was wrong; text for other chats ready to paste. He does several things at once, plays at night, and leans on one chat for days: take things off his list. He would rather try a first version and change it than settle everything first (22 Dec 23:16).

## Parked, backlog, owed

Parked tasks: `docs/asked-for.md`. Older lists: `mediator/HISTORY.md`.

## Waiting on CJ, not a task

### Fresh looks
CJ: answer | mediator | Before a gameplay task starts, a helper compares it with your words. It has changed nearly all 12 tasks it read, at about a minute each. Keep it? I recommend yes, but only for big tasks.

## Worth a look (never blocks)

One line each, newest first; the Mediator clears a line once he has said anything about it, or after a week.

- M155: dribble in front of a man, or guard one: a hand has to reach the ball now. In 1v1 the man who pokes it often keeps it.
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
Status: Open        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 90 minutes (80 building, 10 running)        For: drawing only, a game's result must not move at all; its fresh look (rule 26) once CJ's specifics are in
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
Pass lines (the Agent's, only what "Passes if" needs):
1. Regression with it off and on: the same as the baseline both times, and the baseline is not recorded again. `npm run check` once, or each step that fails named with whether it fails on main without this.
2. The one that fails before and passes after: what the game itself draws (not what the module returns), 60 s of 2v2, seed 211, off and on: legs of two men meeting a minute, planted steps that slid over 5 cm, ankles over 18 m/s against the body. On: at most 5, 1% and 5 a man a minute.
3. While no other layer has the legs, the ankles drawn are within 1 cm of the module's own.
4. CJ's own man with a scripted stick: a sprint, let go, a 180, a slide, a pivot, a jump shot off the run, a dunk. A strip of it, sandbox and game side by side, looked at; what still differs from the sandbox said in words.
5. Older tests: `npm run check:pose` and `npm run check:shotref`.
For the check (the director's, never the Agent's):
a. The counts of line 2 on ten minutes of 5v5 and of 2v2, on seeds of your own, off and on.
b. Each handover (run to jump shot and back, gather to dunk and back, catch, pivot to dribble, block, check-ball reset): no joint moves further in one picture than it does with the switch off, five of each.
c. The same run drawn at 30, 60 and 144 pictures a second: the footprints agree within 2 cm.
d. Strips at 10 pictures a second, sandbox and game side by side: jog, sprint, stop, a 90 and a 180 cut, a defensive slide, both pivots, a finish; bodies of 1.75, 2.05 and 2.21 m; CJ's log of 19 Dec 00:38 (`mediator/buglogs/2026-12-19-0038-5v5-skate.json.gz`) off and on.
e. The time a picture takes in 5v5, off and on.
Reading rule: lines 1 and 3 exact. Stop condition: if the game's result moves at all, or the arms cannot sit on the new body without breaking the shot (check:shotref), stop and show it.
Expected in CJ's game: every player moves like the man in the sandbox; hands, shots and dunks as today.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M183: After a check ball a bot looks at the floor as it is now before he acts
Status: Ready for review        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 35 minutes (25 building, 10 running)        For: the first piece from ZBallSwarm; had its fresh look 22 Dec
Owner: agent
Result: mostly | A bot now sees where everybody stands at a check ball before he acts, but with a man standing in front of him he often still shoots over him, now knowing he is there: a stop line of the task, shown and not tuned.
Area: src/bot.js, src/rules.js, src/tuning.js, src/panel.js, docs/bot-iq.md, tools/check-ball-case.js (new), tools/stall-find.js (`NIGHT_OFF`)
CJ: -
Roadmap: line 2, fix what learning reveals
Born from: ZBallSwarm round 3, job 5 (`placeSee`); CJ's yes: "go for it", 22 Dec 20:47
Why: CJ, 22 Dec 20:47, "go for it" to "May the check ball fix be the first swarm piece to come into the real game?". CJ, 22 Dec 00:29: "let's just go back to basics": one piece at a time, each with its own check.
Known: the bot who is handed the ball at a check ball acts on his first step on what he remembers of the floor before the whistle: `NEWS` (src/bot.js) is not emptied when `rulesPlaceYou` (src/rules.js) puts everybody in place. The Mediator ran the swarm's staged case on `main` at 9238c3f (2v2 half court, seeds 31 and 32): he misjudged his man by over half a metre at 36 of 37 check balls and shot first at 32. The swarm's fix is one function and one call: commit 78342675 on this repo's branch `swarm` (`git fetch origin swarm`), `newsPlaced` in src/bot.js; its case is `tools/check-ball-case.js` at that commit. On its own build, 16 games of 2v2: shots within 1 s of the check went from 522 to 0, points per 100 trips up 12. Its checker (`checks/CR3-5.md` there): holds up with a warning: at about one check in ten a bot now drives into a dunk that is blocked (98 dunks, 8 made).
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
For the check (the director's, never the Agent's):
a. `placeSee` off and on, ten games of 2v2 and six of 1v1, half court, and four of 5v5; seeds 111 to 120; 10-minute games, IQ 100, `explore` 0, the same seeds off and on.
b. Shots within 1 s and within 3 s of a check ball: how many, how open each was, how many went in.
c. The first 3 s after a check, off and on: shot, drive, pass, dunk, blocked, lost; points of that possession; how long he stands still, in seconds (his reaction and decision time together are about 0.4 s).
d. A game: points a possession, passes, steals, turnovers, shots by kind.
e. Six checks as strips, off beside on, looked at; a person standing right in front of the bot at the check, and a person 2 m off.
Reading rule: lines 1 and 2 exact; the rest the spread over games. Stop condition: he stands still longer than his reaction and decision time, shots over a man in the first 3 s do not fall, or blocked dunks come at one check in ten, as on the swarm's build: stop and show it, do not tune. (Then the Mediator puts M154, the risk of a dunk, straight after it.)
Expected in CJ's game: at a check ball the bot looks for a moment and then plays; no more instant three with your hand in his face. He may now and then drive into a blocked dunk instead.
Results (Agent): 22 Dec 2026, 23:25 to 23:53. **To be tested: the commit that sets this Ready for review.** Seeds used: 31, 32, 33 (and 31 to 33 with fouls on).
**The stop condition was met, so nothing was tuned: with a person's player standing in front of him, shots over a man in the first 3 s do not fall (10 of 10 check balls off, 12 of 12 on).** The fault the task names is mended: he no longer takes that man to be far away. He looks for 0.4 s, sees him, and shoots over him by his own sums. `placeSee` stays on (Mediator rule 13). It is not what CJ was told to expect ("no more instant three with your hand in his face").
*Built:* `newsPlaced` (src/bot.js) and its one call in `rulesPlaceYou` (src/rules.js), as on `r3-5-shot-sense`; `placeSee` in src/tuning.js and src/panel.js (Bot IQ); `tools/check-ball-case.js` (rewritten from theirs: seeds, `--size`, `--person`, `--list`); `NIGHT_OFF` in tools/stall-find.js; docs/bot-iq.md. **Outside the Area:** src/bugroots.js (generated again; one flag of `reaches`, an accessor the capture skips), tools/baseline.txt, README.md, CLAUDE.md, docs/STATE.md (register and bullet).
*Line 1, met.* `node tools/regression.js --node --set placeSee=0` against the old baseline: "same as baseline: behaviour unchanged" (the browser run takes no `--set`). Baseline written again with it on: browser and headless the same. `npm run check` once: every step passed but the last (`gen-bugroots --check`: out of date); file generated, that step passes, and `replay-check.js` run again (2v2, 1v1) passes. The whole chain was not run a second time. Playwright 1.66 did not fit this workspace's browser: 1.63 used, not saved in package.json.
*Line 2* (`node tools/check-ball-case.js --list`, 2v2, bots, seeds 31, 32, 2 minutes), off -> on: check balls 37 -> 36; misjudged by over 0.5 m 36 -> 13, and not explained by how far the man moved since the moment the bot saw him 35 -> 0; first choice after 0.03 -> 0.38 s (0.33 to 0.44); first choice shoot 32, drive 3, attack 2 -> shoot 19, attack 17.
*Line 3* (`--person`: Blue 1 stands where he was put), off -> on: 10 -> 12 check balls; misjudged 10 -> 0; first choice shoot 10 of 10 -> 12 of 12, all jump shots (made 8 -> 8). Nearest man at the release 1.30 -> about 0.93 m (the bot steps toward the rim while he looks), contest 0.28 -> 0.31; he expected 0.24 -> 0.54.
*Line 4* (seed 33, 10 minutes each), the first 3 s after a check:
| | 2v2 off | 2v2 on | 1v1 off | 1v1 on |
|---|---|---|---|---|
| check balls to a bot | 70 | 72 | 67 | 87 |
| first choice: shoot | 61 | 34 | 60 | 43 |
| jump shots, nearest man at the release under 1.2 m (made) | 49 (13) | 2 (1) | 57 (15) | 5 (3) |
| 1.2 to 1.8 m (made) | 14 (9) | 47 (23) | 5 (4) | 58 (35) |
| further (made) | 5 (4) | 14 (6) | 1 (1) | 13 (10) |
| with a contest of 0.4 or more | 64 | 39 | 61 | 56 |
| mean contest: he expected / it was | 0.18 / 0.62 | 0.50 / 0.40 | 0.10 / 0.64 | 0.51 / 0.43 |
| shots within 1 s / 1 to 3 s | 61 / 7 | 34 / 30 | 60 / 3 | 43 / 37 |
| dunks, blocked dunks | 0, 0 | 1, 0 | 0, 0 | 0, 0 |
| layups / passed / drove / lost | 0 / 7 / 3 / 0 | 0 / 19 / 3 / 1 | 0 / 0 / 5 / 0 | 4 / 0 / 12 / 2 |
| stands still (longest), s | 0.02 (0.17) | 0.17 (0.18) | 0.02 (0.18) | 0.17 (0.18) |
Contested shots do fall between bots, much in 2v2 (64 -> 39), little in 1v1 (61 of 67 -> 56 of 87 check balls). Part of the "further off" is the guard backing away in that 0.4 s, not the bot finding room. No freeze: he moves (0.15 m) well before his reaction and decision time (0.38 s) is over, never past it. Blocked dunks, the swarm's warning: none in 207 check balls with the switch on.
*Why he still shoots* (a scratch script, not kept: the scores of his first choice, `--person`, seeds 31, 32, three check balls each): `shoot` 1.29, `attack` 1.10, `drive` 0.25 to 0.50. He expects a contest of 0.54 and still reckons 39% on the three, 1.18 points. The same with `catchShoot` and `catchShootAll` off, so not M161 or M172. He is not wrong by the game's numbers: over a man who only stands there 8 of 12 went in. All of these are Red's first player (balanced, three 75); Blue's bot opened with `attack` at the check balls listed in line 2.
*Spec 2, `rulesPlaceYou` elsewhere.* It also sets up the opening ball (every mode) and free throws. Full court 2v2 with fouls, seeds 31 to 33: off and on are the same from the opening ball past the first free throws; the free throws themselves are the same (time and result); play parts 5 to 15 s after one (at 101, 96 and 126 s), and with the call left out at free throws the same moment, so the free throw is the cause. My reading, not traced: the memory is sampled 30 times a second and now starts at another moment. After a make with nobody placed (`keepAfterMake`, only with the live throw-ins off) the function returns before the call: unchanged; not looked at whether it has the fault. The live throw-ins do not use `rulesPlaceYou`.
*A person with the ball:* nothing in the change holds him back; not measured apart.
*Odd:* (a) on the first step after the check the guard starts toward the bot (his own old picture, M179); the bot carries that on for 0.4 s and takes him to be 0.9 m off when he is 1.3 to 1.5 (once 2.45). That is the 13 of 36. (b) While he looks he steps about 0.4 m toward the rim, with the stick that should only square him up (M145).
*Not done:* no strips and nobody watched it (M184 line 5); one game a side in line 4, so no spread; 5v5 not run apart from `npm run check`.
*Proposed, for the Mediator:* whether a three over a standing man should be worth more than playing on is M181's ground (how bots judge a shot) or a shooting question (a contest of 0.31 for a man 0.9 m away with his hands down); a pause or a bar on early shots would only hide it.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M179: A bot who becomes the guard sees the floor as it is now, not as it was the last time he guarded
Status: Open        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 35 minutes (25 building, 10 running)        For: had its fresh look 22 Dec; first of the two from M177: it changes where guards get to, which M181 reads
Owner: agent
Result: -
Area: src/bot.js, src/tuning.js, src/panel.js, docs/bot-iq.md, tools/catch-why.js, tools/stall-find.js (`NIGHT_OFF`)
CJ: wait | - | After M183 and its check: the same file (src/bot.js).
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
Pass lines (the Agent's, only what "Passes if" needs):
1. Switch off: the regression equals the baseline. `npm run check` once.
2. The one that fails before and passes after: seed 81, 117.2 s staged (`tools/catch-why.js --guard`), 2v2, a pass and a new guard: how old the picture is that he acts on, and his path in the first 0.6 s. On: never older than his own reaction and IQ lag, no step the wrong way first.
3. The same once with a person's player catching the ball and a bot becoming his guard, and once with a guard who was already watching that man: he is not later than off.
4. Older test: `node tools/catch-shoot.js --staged`.
For the check (the director's, never the Agent's):
a. `freshEyes` off and on, eight games each of 2v2 and 5v5, seeds 91 to 98, 10 minutes, IQ 100, `explore` 0.
b. At every change of the ball: how old the picture is he acts on; how many older than his own lag; for each taken over from another job, whether he had that man in view then.
c. The new guard's first 0.6 s: how much of his way goes where he should be, how often he plants or turns back, how near he is at 0.6 s and at the release of a shot off the catch.
d. A game: shots off the catch, open and covered, by men standing and men moving; steals; drives past him; points a possession.
e. Six changes of the ball as strips, off beside on, looked at.
Reading rule: lines 1 and 2 exact; the rest the spread over games. Stop condition: guards get there later on average than before, or open shots off the catch all but go: stop and show it, do not tune.
Expected in CJ's game: after a pass, the man who picks up the ball handler goes straight at him, without a step the wrong way first.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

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
Pass lines (the Agent's, only what "Passes if" needs):
1. Switch off: the regression equals the baseline. `npm run check` once.
2. The one that fails before and passes after, staged: a man beside him who will be in front at the release, and three men closing: the hand he expects beside the hand that came, and what he chose.
3. The other way: an open man still lets it go off the catch, feet set and moving; a guard 3 m off who stops at his place is not read as on him.
4. Older tests: `node tools/catch-shoot.js --staged --m172`, and `node tools/catch-why.js --read` on one kept game.
For the check (the director's, never the Agent's):
a. `contestPlace` off and on, ten games each of 5v5 and 2v2, seeds 101 to 110, 10 minutes, IQ 100, `explore` 0. In 2v2, shots within 1 s of a check ball counted apart.
b. The hand he expected against the hand that came, all shots and by how smothered they really were; the make he expected against the make that happened (`tools/catch-why.js --sum`, `--read`).
c. Smothered shots a game; what he did instead, and the points of those possessions.
d. Open men: how often they shoot off the catch, behind the arc and inside, standing and moving apart; how often he set up for a shot and pulled out. A fall by more than the spread is a finding whatever the rest says.
e. The men he saw who never came, 2v2; a guard flying at him as a bot and as a person's player.
f. Points a possession, passes, turnovers, drives, dunks.
g. Five smothered shots still taken and five passed up as strips, looked at.
Reading rule: line 1 exact; the rest the spread over games. Stop condition: open men, or men standing still, shoot off the catch less than before by more than the spread: stop and show it, do not tune.
Expected in CJ's game: a bot with men closing round him passes or drives instead of throwing it up over their hands; an open one still shoots as he catches it, feet set or not. In 2v2 he may shoot more, not less: there he now passes up shots for a guard who stops short.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M185: A better ball handler gives a hand less to reach for (first version)
Status: Open        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 60 minutes (45 building, 15 running)        For: had its fresh look 22 Dec; a first version CJ tries, then we change it
Owner: agent
Result: -
Area: src/stance.js, src/handling.js, src/dribble.js, src/tuning.js, src/panel.js, src/menu.js (the handling sentence), docs/rules.md, tools/poke-hand.js, tools/stall-find.js (`NIGHT_OFF`)
CJ: wait | - | After M181 and its check: shared files, one at a time.
Roadmap: none, because M155 took away what ball handling did against a steal; CJ's yes: "yeah go for it", 22 Dec 23:16
Born from: the Results of M155 and M165; CJ's yes: "yeah go for it", 22 Dec 23:16
Why: CJ, 22 Dec 23:11: "ball handling is dribble moves and not getting the ball stolen ... how do we enforce "pull the ball away quicker" without invalidating steals due to the physics ... either you have good ball handling, and you can react to a steal, move it away, and it never gets stolen. or the opponent has poor ball handling and is never quick enough to pull it away from a steal." 23:16, on "fewer hands reach the ball, but a quick one from close still gets it": "yeah go for it ... we can try something and check the data and if it sounds reasonable, send it, i try it, and we just iterate."
Known: since M155 a dribble is lost to a hand that gets to the ball. Handling now only keeps speed through a move (`moveCost`, src/stance.js); at 95 against 50 pokes per 100 s of dribbling were 4.6 and 5.1, inside chance (M165). A hand is out 0.11 to 0.4 s, mostly 0.25. How high he dribbles (`dribbleHeight`, 0.95 m), how far out to the side and how fast a hand change goes are the same for everybody. Nobody can move the ball while it is between his hand and the floor. Measured players: in a speed dribble skilled hands keep the ball longer, 0.39 s against 0.28 s (`dribble-speed.json`, hirata2011); in the game it is 0.07 s for all (`handContact`).
Question it answers: does being a good ball handler help me keep the ball, without making me safe?
Could never produce: a handler nobody can steal from, or one who loses it every time.
Passes if: a better handler's dribble is harder for a hand to get to and his moves are quicker, both of which you can see, so fewer hands get there against 95 than against 50; a quick hand from close still takes it from 95, and most reaches still miss 50.
Spec: (1) A better handler dribbles tighter: lower and nearer his body, so the ball is out of his hand for less time; a poor one higher and wider (so under 75 he loses more than today: CJ is told). If a longer touch fits the bounce, say what it would do; do not build it unasked. (2) A better handler's hand changes are quicker: the ball crosses faster, once it is in his hand to be moved. The bounce stays real (gravity, `restitution`). (3) At 75 everything is as today. How far 50 and 95 are from it comes from `data/reference/dribble-*.json` where a number is there; else it is a slider, named as a choice. (4) The same for people and bots, from his own kit (`ownOff`), not from whoever is on the ball. A bot's look ahead at his own dribble (src/bot.js reads the same anchors) must see the same bounce; if that needs a change in src/bot.js, stop and say so. (5) The player menu says what it does now. (6) First version: a bot does not yet make a move because he sees a hand coming, and fouls wait (they are off); both are on the asked-for list.
Not allowed: a chance, a clock or a rating that decides a steal (Agent rule 16); the ball moved by itself out of a hand's way for a person (his stick makes the move); a dribble that ignores the bounce; tuning until a number of steals comes out.
Must not change: the hand of M155; how soon anybody sees anything; a handler of 75.
Switch: `handleTight`, 1 by default; regression with it off equals the baseline. With it on and everybody at 75 it equals it too. Into `NIGHT_OFF` until the verdict.
Pass lines (the Agent's, only what "Passes if" needs):
1. Switch off, and switch on with everybody at 75: the regression equals the baseline. `npm run check` once (`check:crossover` and `check:dribblescale` run beside it if they are not in it).
2. The one that fails before and passes after, staged: the guard's hand sets off, 0.2 s later the stick calls a crossover, at handling 50 and at 95, from ten points of the bounce each: how often the ball is saved, and how often the flick had to wait for the ball to come back up. Off: the same for both. On: more often at 95, and neither never nor always.
3. A guard standing in front of the ball at 0.8 and at 1.2 m, ten starts each at 50 and 95: from close 95 still loses it.
4. A strip of the same crossover at 50 and 95, looked at: the hand stays on the ball and it looks like a dribble. Older test: `node tools/poke-hand.js`.
For the check (the director's, never the Agent's):
a. At handling 50, 75, 95: how high and how far out the ball is, how long it is out of his hand in a bounce, how long a front crossover takes.
b. Staged, the guard in front at 0.8 to 1.4 m in steps of 0.1 (5 cm where it goes from ten taken to none), and the flick 0.1, 0.2 and 0.3 s after the hand sets off: taken or saved.
c. 2v2 and 1v1, one team at 95 and the other at 50, sides swapped each game, ten games each (seeds 121 to 130), off and on; four of 5v5 with everybody as he is.
d. Of 100 hands that went, how many got there against 50 and against 95; pokes per 100 s of dribbling; dribbles lost off a man's body. Under 1 in 50 against 95, or over 1 in 2 against 50, is a finding.
e. Steals, turnovers, points a possession, drives.
f. A person dribbling (scripted stick) at 50 and 95: standing in front of a bot guard, driving at him, a crossover as the hand comes; and a person's man guarding a bot of 50 and of 95.
g. Four pokes and four misses as strips, looked at.
Reading rule: lines 1 and 2 exact. Stop condition: at 95 nothing is ever taken, or at 50 everything is, or the flick saves no more balls at 95 than at 50: stop and show it.
Expected in CJ's game: with a good handler the ball sits lower and closer and a crossover snaps across; stand right in front of a man and he can still take it. A big man with poor handling (the Big is 55) loses it more than today.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M154: A bot sees how risky his dunk is, and chooses with that
Status: Open        Issue: -        Opened: 20 Dec 2026        Branch: main        Size: 65 minutes (60 building, 5 running)        For: -
Owner: agent
Result: -
Area: src/bot.js, src/botiq.js, src/tuning.js, src/panel.js, docs/bot-iq.md, tools/dunk-block.js, tools/stall-find.js (`NIGHT_OFF`)
CJ: wait | - | After M185 and its check: shared files, one at a time.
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
Pass lines (the Agent's, only what "Passes if" needs):
1. `dunkRisk` 0: the regression equals the baseline. `npm run check` once.
2. The one that fails before and passes after, staged: a big man set under the ring, with a team-mate left free: he sees much risk and takes the choice worth most; with nobody near he sees next to none and dunks. Show what each choice was worth.
3. Older test: `node tools/dunk-block.js`.
For the check (the director's, never the Agent's):
a. `dunkRisk` off and on, ten games each of 5v5 and 2v2, on seeds of your own, 10 minutes, IQ 100, `explore` 0.
b. The dunks in three groups by the risk he saw, and how many of each were blocked.
c. Staged: the same big man a step late; two men who close in after he has gone, with a team-mate free and with nobody free.
d. What he did instead of the risky ones and what it brought; whether the layup and the shot beside it were weighed with their own risk.
e. Dunks, layups, shots, passes, points a possession.
f. Six dunks turned down and six risky ones taken as strips, looked at.
Reading rule: the spread over games. Stop condition: after (1) and (2) the groups still do not differ: his guesses hold nothing to judge by; stop and say so.
Expected in CJ's game: with a big man waiting he more often pulls it back, passes or lays it up, and he still goes at him when that is the best he has.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M170: A pass that comes before his hands are up is fumbled
Status: Open        Issue: -        Opened: 21 Dec 2026        Branch: main        Size: 65 minutes (60 building, 5 running)        For: had its fresh look 21 Dec 17:52; before handing over, rewrite with CJ's answers of 21 Dec 23:47 (DECISIONS "Bots and IQ": the late catch and its settle time, "ball!" from behind, where he looks); that also answers A24
Owner: agent
Result: -
Area: src/teammate.js, src/handling.js, src/bot.js, src/tuning.js, src/panel.js, docs/rules.md, tools/fumble.js (new), tools/stall-find.js (`NIGHT_OFF`)
CJ: wait | - | After M154 and its check; the Mediator rewrites it first with your catch answers of 21 Dec 23:47.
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
Pass lines (the Agent's, only what "Passes if" needs):
1. `fumbles` 0: the regression equals the baseline. `npm run check` once.
2. The one that fails before and passes after, staged: the same pass from 1 m and from 4 m to a man with handles 50 and 99, a bot and a person's man: fumbled or caught, by the rule.
3. One game of 2v2: how many are fumbled and who has it then; one as a strip, looked at: you see why he did not hold it. Older test: `node tools/meet-check.js`.
For the check (the director's, never the Agent's):
a. `fumbles` off and on, ten games each of 5v5 and 2v2, on seeds of your own, 10 minutes, IQ 100, `explore` 0.
b. Every pass: its time against the man's hands' time; how many are not by the rule, in 1000. From how far, off which hands, who has the ball then.
c. Staged: 1, 1.5, 2, 3 and 5 m, handles 50, 75 and 99, a bot and a person's man; once to a man with his back to the passer.
d. Passes a possession, turnovers, points a possession.
e. Ten fumbles as strips, looked at.
Reading rule: lines 1 and 2 exact. Stop condition: more than one pass in ten is fumbled in 5v5 or in 2v2 although bots know the rule: stop and say why.
Expected in CJ's game: fire it at a man standing next to you and it bounces off his hands; an ordinary pass is caught as before.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M111: A shot from behind the backboard is worth what it is really worth, and goes over the board
Status: Open        Issue: -        Opened: 19 Dec 2026        Branch: main        Size: 90 minutes        For: its calibration is a long run: the chat says what it takes first
Owner: agent
Result: -
Area: src/shotmodel.js, src/shooting.js, src/bot.js, tools/calibrate.js, tools/stall-find.js
CJ: wait | - | After M170 and its check: the same file (src/bot.js).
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
Pass lines (the Agent's, only what "Passes if" needs):
1. `boardShot` 0: the regression equals the baseline. `npm run check` once.
2. The one that fails before and passes after: a shot from one spot behind the board, taken by a person and by a bot: the number shown, the flight over the board, and 100 shots from there against the number, within 5 points. (The calibration itself is building: say what it takes before starting it.)
3. The same spot mirrored in front: number and shot as before. Older test: the shot model's own check in `npm run check`.
For the check (the director's, never the Agent's):
a. Five spots behind and beside the board, 200 shots a spot, three bodies: shown against real.
b. Ten games of 5v5 and 2v2 off and on: how many shots and dunks begin behind the board, what was shown, how many went in.
c. Shots from in front in every tenth of the shown chance: shown against real, off and on.
d. Four shots from behind the board as strips, looked at.
Reading rule: 100 shots a spot give about 5 points either way. Stop condition: 2 hours.
Expected in CJ's game: under and behind the board the number is low, bots look for something else, and a shot from there loops up over the board.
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
Pass lines (the Agent's, only what "Passes if" needs):
1. Off: the regression equals the baseline; `npm run check` once.
2. The table of prices; and one spot staged where the night's price turns the choice round: the choice off and on.
For the check (the director's, never the Agent's; the games run on CJ's PC by a .cmd the Agent leaves ready, about an hour):
a. The team with the night's prices against the team with ours, sides swapped, enough games that the 95% spread is under the difference.
b. How often each kind is chosen, off and on.
Reading rule: line a of the check must beat its own 95% spread. If the team with it does not win there, the switch goes to 0 with the verdict, and the check says what a single try could not show (everybody doing it at once; defences that adjust). No second set of numbers by hand.
Expected in CJ's game: 5v5 bots take the open shot more often and drive into a crowd less; fewer dunks than now (a third of all shots), more jump shots; passes when there is something in it.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -
