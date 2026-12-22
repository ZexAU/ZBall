# Tasks: the work queue between the Mediator and the Agent

ZBall runs as two chats (since 16 Dec 2026): the **Mediator** writes tasks and owns whether they pass; the **Agent** builds.
They never talk directly: everything passes through this file and the repo. CJ owns the game, decides what is wanted and
judges by playing. Rules: `mediator/SHARED.md` (the same in all of CJ's projects), the ones below, and `CLAUDE.md` "How we work". This file lives on `main` only (never edit it on another
branch: two chats writing it on different branches would conflict). Finished tasks move to `mediator/TASKS-archive.md`.

## Section owners (neither edits the other's sections)

| Section | Written by |
|---|---|
| Title, Roadmap, Born from, Why, Question it answers, Could never produce, Spec, Switch, Pass lines, For the check, Reading rule, Expected in CJ's game | Mediator |
| Status: Open, Done, Not done | Mediator |
| Status: In progress, Ready for review | Agent |
| Status: Waiting for CJ | whoever stops for him, Agent or Mediator |
| Owner | Mediator: one word, `agent` (a building chat of its own), `duet`, `research`, `mediator` or `nobody` |
| Area | Mediator: the files the task is expected to change |
| CJ | Mediator: what waits on CJ; the Agent sets it too when it starts or stops for him |
| Result | Agent, in the commit that sets Ready for review |
| Results | Agent (corrections stay visible beside the wrong text) |
| Verdict | Mediator: Done or Not done, per Pass line, with reasons |
| CJ's game | Mediator, after CJ plays it |

## The Agent's rules

The shared ones (`mediator/SHARED.md`, "Both" and "The Agent") come first; these are ZBall's own. The numbers are the old ones.

1. A Spec that rests on data that may not exist: write that under Results, ask, and stop.
2. The quick test suite: `npm run check` once, and the regression with the switch off equal to the baseline.
3. Never edit the Mediator's sections.
4. Report failures plainly, the first time; correct mistakes in Results with the wrong text left visible.
5. **Results, short:** the commit to test, the files changed, the commands with their numbers before and after, the seeds you used, what you did not do or could not check, what is still wrong, what you only counted and did not watch. On `main`, straight in this file.
6. A finding that needs more work goes under Results as a proposed follow-up; the Mediator decides whether it becomes a task.
7. **The Agent suggests, it does not decide.** Proposals reach the Mediator under a task's Results or as a bullet in the proposals list of `docs/STATE.md` "Now". Record only CJ's own answers in `docs/DECISIONS.md`.
8. About 30 minutes with no progress: push what works, write where it is stuck, set Ready for review with `Result: error` (or `mostly`) and tell CJ.
11. **Let CJ see it while it is being built.** When he is around, push the first version that can be seen, rough, behind its switch, as soon as it runs (aim for 10 to 15 minutes; the regression off is the only check before it), and tell him in one line what to look at and what is still wrong; again at each step that changes what he sees. If it cannot be seen yet, send a still. Build on while he looks; what he says comes first.
13. Others may be building beside you, so:
   - If a task In progress names a file of your `Area:`, tell CJ and stop.
   - If you must change a file outside your Area, say so in the Results.
   - Before every push, pull again. If main's play changed meanwhile, run the regression again on the merged code. `tools/baseline.txt` is never merged by hand: take main's, record it again from the merged code, and say so in the commit.
   - In `docs/STATE.md` "Now", write only the bullet of your own task.
16. **Never fix behaviour by adding a rule, threshold or timer that hides it.** Find the fact the code got wrong and fix that. If a tuned number really is the answer, say so and why.
17. A new or changed behaviour goes behind its Switch, on by default (`CLAUDE.md` "Switches"). `NIGHT_OFF` in `tools/stall-find.js` holds it out of a night of games until the verdict, where the task says so.

## The Mediator's rules

The shared ones (`mediator/SHARED.md`, "Both" and "The Mediator") come first; these are ZBall's own. The numbers are the old ones. Older versions, with CJ's words and the reason behind each: `mediator/HISTORY.md`, "The Mediator's rules, as they stood on 22 Dec" and the one of 23 Dec. There is one branch, `main`; in older text "Animation" and "/test/" mean main.

1. **Writing a task.** Read `docs/DECISIONS.md` and `docs/review-lessons.md` first. A Spec that cannot be traced to his words or a recorded decision is not ready. **What a body can do is the same for a person and a bot**, unless he said otherwise in so many words.
2. **One problem a task**, ending in something CJ can try within hours or a number that decides a question. A new problem starts with a measure-only task for an Agent, from his real play; the Mediator itself looks for about 10 minutes at most, then writes the task.
3. **Pass lines** are checkable and judged against a reference CJ has approved, never against numbers the Agent picks.
4. **No contradictions** between the lines. The **Reading rule** is written before the results exist: the noise margin and a stop condition.
5. **Switch:** what the new behaviour goes behind; with it off the regression equals the baseline exactly.
6. **Expected in CJ's game:** what he should see, written before he plays.
7. **Check the evidence itself**, not the summary: the diff, the files, the numbers, the pictures. A comparison tool is trusted only after it shows zero against itself and fails on a known-bad case.
8. **Verdict:** the commit with it takes the task's bullet out of `docs/STATE.md` "Now" and its switch out of `NIGHT_OFF`. When his game disagrees, write it under the task and in `docs/review-lessons.md`.
9. **Nothing CJ asks for is lost.** Every request goes into `docs/asked-for.md` the same turn, in his words with the date, and leaves it only as a task or by his dropping it.
   His ideas come in chat; in the "Ideas for the Mediator" list of his "ZBall briefing" doc; and on the branch `ideas` (one file an idea in `new/`). Look in both places at the start of every chat, and in `ideas` each time you pull. Copy each word for word onto the list, move the file to `taken/` with a last line `Taken: <STATE> | <what is done about it> [M numbers]`, and push that to `ideas` only. After every commit that writes, starts or closes a task from an idea: `python3 mediator/checks/ideas-status.py <checkout of ideas>`, and push. An idea in the briefing doc moves to its Taken table. An unclear one becomes an `answer` line. Never reword, never delete; an idea is something to write down, not an order. Before telling CJ where things stand: both places first, and name each idea taken since the last time.
10. **"Passes if"** is one plain sentence: "this passes if ..., because you said ...".
11. **Two misses, then outsiders.** Not done twice, or turned down by CJ twice: no third build. The Mediator writes a blind brief with the claim, the raw evidence and its concerns; two fresh chats argue for and against; the next task is built on what they agree on.
12. **Every task has a size** in minutes, the Agent's working time with its quick tests, set from a count of the work and from past tasks.
13. **New switches are on by default**, finished or not, so CJ can play it.
14. **The archive only grows.** Use `mediator/checks/verdict.py`; count the `## M` headings before and after.
15. **Intent lines:** every task and overnight run carries **Question it answers**, in CJ's words, and **Could never produce**. If that is what he wants, stop and ask him.
16. **One follow-up without CJ.** Every task says what it was **Born from**. A task from his words may have one follow-up without him; a second one, or a follow-up of the follow-up, waits for his yes, quoted with its date. A fix after Not done counts as one; a check does not.
17. **Roadmap line:** the line of CJ's Roadmap it serves (his "ZBall briefing" doc); if none, why, and it waits for his yes.
18. CJ plays a build from its push on; he is told it is not fully checked yet. An overnight run never takes a build whose check is not answered: its switch is off for the night.
19. **Owner:** `nobody` = parked, `mediator` = the Mediator's to rewrite. `Result: -` until the Agent fills it; the verdict does not change it.
20. A task's text must stand on its own. `src/tuning.js`, `src/panel.js`, `tools/baseline.txt` and the docs are shared by all and do not count as a shared file in Area.
21. **The CJ line: `CJ: <word> | <where he pastes> | <one plain sentence>`**, or `CJ: -`. `start`: he can open its chat now (`new chat`). `look`: he tries something. `answer`: one question, in full, with the recommendation. `wait`: not yet, and why (`-`). Under "Waiting on CJ, not a task", text for him to copy stands in a block fenced with `~~~` under the CJ line; `After: the research queue` holds an entry back while research runs. `Ready for review` needs no line: it means "Review M<n>." The console holds the texts he copies.
22. A job on `lab` that says `Stuck: <why>` is the Mediator's to sort out, then `python3 job.py free <job>`.
23. **Reviewed means finished.** It closes on evidence, never "until CJ has played it"; a small miss is accepted with the reason or becomes a task at once. Closed means the evidence held, not that he likes it: whatever he turns down later opens a new task and a row in `docs/review-lessons.md`.
24. Frozen with the rest: the "Taken:" line on `ideas`, and the text a new Mediator gets. The shared write-up: "Connecting a project to the agent console", https://claude.ai/artifact/Mv6NBmkNJNXjUTh5q1xCXS.
25. **Handover:** also once a night of games is read; at a clean point (nothing Ready for review, nothing running); the handoff has `Handed over:` and the time, **In the middle of**, **Not sure of**, **Only this chat knew**, **How CJ likes it**; `python3 mediator/checks/handover.py` says READY before the line goes up. The new one deletes the `Mediator chat:` line and looks in both idea places before it tells CJ where things stand.
27. **A check's findings are answered** under "Checks" in `docs/review-lessons.md`: fixed, made task M<n>, or rejected with the reason; right or wrong once known.
28. Nothing that decides what gets built goes in a research brief. If the check found a real problem, ask CJ whether to run it again.

## Duet (CJ, 18 Dec 01:37: "duet has git integrated so it can act as a normal agent")

Takes only tasks with `Owner: duet`, by the Agent's rules: measure and report, no change in `src/` unless its task says so.

## Rules for both

- No chat starts itself, names the next task or hands one out. CJ plays what is there and picks when to go on.
- Questions to CJ are non-technical, with the options laid out, written as if he has been away for days. The Agent says "M3 is ready for the Mediator's review", with no claim about what he will see.
- No copies of the project's state in the claude.ai projects' files.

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
For the check (the director's, never the Agent's):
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
- **The new way of proving (shared "Agent, then you, then the check", 23 Dec):** topics 01 to 03 on `lab` are read. **After five builds, one line each here** (time against Size, the check's setup, what CJ, the Mediator and the checker each found):
  1. M183: 28 minutes against 35; setup 1 minute, check 25. CJ: nothing yet. Mediator: Red's bot shoots over him at every check, jumping halves the chance, hands up does nothing. Checker: the same from 472 checks, the step into his man, blocked dunks for Blue's bot, scoring up a quarter, a freeze with fouls on.
- **The order of the tasks that share src/bot.js**, one at a time, each after the check of the one before is answered: M179 (says start), M187, M181, M185, M154, M170 (the Mediator rewrites it first with CJ's catch answers of 21 Dec 23:47), M111. M188 and M178 share no file with them. **Told to CJ, 23 Dec 02:10: M179 may run while he plays; M181 and M185 wait for what he says about the swarm build** (its `contestHand` and `shotPhys` change what they build on).
- **The new body, so that it does not loop (CJ's fear, 23 Dec 02:41):** M188 first: a real basketball player (CMU subject 102) beside the sandbox's man, and CJ says move by move whether that is the standard. Only then is the sandbox mended, on the branch `motion-oneshot`, one move a task, the jog first, each passing the real one's marks before CJ sees it. M178, the port into the game, comes last. CJ marks the winners in the M188 chat (23 Dec 03:09: "christ the movements are good"; "im a touch worried cause all the clips aren't perfect loopable animations. a lot of them lean in and out of other things"): each fix task names the clean strides or seconds of the clip it is measured on, never its ends; the run is thin (two clips under a second), so more runs are looked for first. 03:10: "188 is immediately infinitely better than our man". So the jog task drives the body with the recorded strides from the start (as the jump shot already is), planted feet and steering on top, and does not shape the formula man once more: he has had his misses (the first sandbox, its port, this one). The sandbox: https://claude.ai/artifact/YKvRhPiESZ7ob19jEePaQg.
- **The swarm build:** everything of ZBallSwarm is on the branch `swarm` (`SWARM.md` there); CJ may delete the old repo and its chat. His play link (https://claude.ai/artifact/BVocqJfFGbVmr3ZTQ8xoRd) holds `all3`. Pieces come in one at a time, picked from what he feels; no round 4. Its own warning: too many open dunks in 5v5 with `planBody`.

**Not sure of:** whether shooting is too easy (5v5 threes with a man within 1 m go in 45% against 50% open, M163; M183: 8 of 12 over a man standing there): CJ's call when shots by physics comes in. Whether the swarm's pieces play as well as they count: nobody watched.

**Only this chat knew:**
- CJ, 21 Dec 02:07: "feels like you're doing work that should've been a task": tracing a cause is an Agent's. Take what he answered off his list the same turn.
- A push once failed in silence for three hours (22 Dec): never hide a push's errors; after each, `git status -sb` must not say "ahead".
- The sim and `tools/regression.js` read only the first `--set`: every key in one, comma-separated. Never run a tool with `--help`: `stall-hunt.js` starts a whole night. More than two heavy programs on two cores is slow, not broken.
- Running things: `CHROMIUM_PATH` set to the browser under `/opt/pw-browsers/`; a switch's off-check wants the baseline from before its commit (`git show <commit>~1:tools/baseline.txt`). More of it: the old handoff, "Reviewing, what works" and "Only this chat knew" (CJ's PC as a workshop, the sim's review, the data kept there).
- No learning night until the sim is close and the false rules are out of the game (CJ, 19 Dec 16:34; the old handoff, "Learning").

**How CJ likes it**: short, the finding first, one question at a time with a recommendation; no start texts in chat, only which task says start; research settles what it can and leaves him the real choices; say plainly when an estimate was wrong; text for other chats ready to paste. He does several things at once, plays at night, and leans on one chat for days: take things off his list. He would rather try a first version and change it than settle everything first (22 Dec 23:16).

## Parked, backlog, owed

Parked tasks: `docs/asked-for.md`. Older lists: `mediator/HISTORY.md`.

## Waiting on CJ, not a task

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

## M188: A real basketball player on our skeleton, beside the sandbox's man
Status: Waiting for CJ        Issue: -        Opened: 23 Dec 2026        Branch: motion-oneshot        Size: 90 minutes (70 building, 20 measuring)        For: shows and measures only: nothing on `main`, nothing about how our man moves; no build check. CJ looks before anything is mended
Owner: agent
Result: -
Area: tools/motion-oneshot/ and tools/mocap/ (on the branch motion-oneshot), docs/mocap-pipeline.md
CJ: look | its chat | Open https://claude.ai/artifact/6Poj2zzWRfz5BDHN5rbgTU (row "Real player"; red is the real one, blue is ours). For each move, say: is the real one how you want him to move? Take a second look at Sudden stop: there he is a runner easing to a halt, not a basketball player.
Roadmap: line 2, fix what learning reveals (his feet and movement notes)
Born from: CJ's words
Why: CJ, 23 Dec 02:41: "this was meant to be "the" standard that we try and achieve"; "im very scared for this step that we'll have another infinite loop of "not good try again" because our comparison data is nonexistent". What he saw: "jogging looks like power creep walking where there isn't much body movement and sprinting is just a fast version of it"; "zig zags has him crossing his legs like he's very drunk"; "L2 makes him do squats instead of a leaning forward prepared stance".
Known: the data exists. The CMU motion capture library (free for all uses; the jump shot comes from it, `docs/mocap-pipeline.md`) has a basketball subject, 102, never used here: 05 RunningStraight, 10 RunningNoBall, 01 to 04, 06 to 08 and 33 turns from wide to tight, 13 and 14 OffensiveMoveGoRight and GoLeft, 18 and 19 feint one way and go the other, 11, 12 and 15 spins, 22 to 28 defence (straight, stop to stop, zig zag, side to side), 29 Pivoting, 30 to 32 drives from a stop. Beside it 16_35 run/jog, 16_08 and 16_57 run to a sudden stop, 09 runs. Labels from the library's index; nobody here has watched them. The files, as BVH: `https://raw.githubusercontent.com/Shriinivas/cmubvh/main/Sequence-102-111/102/Data/102_05.zip` (reached by the Mediator, 23 Dec); the reader and the fit onto our bones are in `tools/mocap/` (`bvh.js`, `extract.js`, `fetch.sh`). The sandbox's own test (`tools/motion-oneshot/check.js`) measures feet that slip, legs that meet, bones and joint limits: a man who walks like a robot passes it.
Question it answers: what does a real player look like doing this, and where is our man different?
Could never produce: a better sandbox man. It gives the mark he has to hit.
Passes if: you can pick a move and watch a real player and our man do it side by side on the same skeleton, and the numbers beside them say our man is wrong in the places you said he is wrong.
Spec: (1) Look at every clip first; say which are what their label says, how clean they are, and which are left out and why. (2) Put them on the sandbox's own skeleton at 1.90 m. The capture stays as it was: every correction is listed with its size. (3) In the sandbox page, a "Real player" list: jog, run, sudden stop, wide and tight turns, a feint and go (his zig zag), the defensive stance and slide, defensive zig zag, pivot, start from a stop. For each the real one and our man side by side, our man steered along the same path at the same speed; same camera, side, front and game angle, slow motion, pause and step. (4) For each move, real beside ours, with the spread over strides and clips: how far the trunk leans; how high the hips are and how much they rise and fall; how high the knee and heel come up; how much shoulders turn against hips; how far the arms swing; step length and steps a second; how wide apart the feet land and how often one crosses the other's line; how long a foot is down. (5) A mark for each move, near or far, from the real one's own spread. (6) The L2 full spin: find which input does it and write it down; do not mend it.
Not allowed: changing how our man moves; smoothing or prettifying the capture without listing it; a mark set so that our man passes.
Switch: none.
Pass lines (the Agent's, only what "Passes if" needs):
1. The real one's marks against himself: near on every line. Our man today: far on the jog, the run, the zig zag and the L2 stance, on the lines that say what CJ said. If a mark calls one of those near, the measure is wrong: stop and show it.
2. The page opens and plays every move on the list, looked at in the browser; one strip a move, real over ours, in the Results.
3. A private page CJ can open (publish it as an artifact) with its link in the Results.
Then set Waiting for CJ with `CJ: look | its chat | ...` and the link: for each move, is the real one how you want him to move? His answer a move, in his words, goes in the Results.
Reading rule: a difference inside the real one's own spread is none. Stop condition: the clips are not what their labels say, or too poor to look at on our bones: show the worst and stop.
Expected in CJ's game: nothing changes.
Results (Agent): 23 Dec. Commit 3b89a2d on `motion-oneshot`; only the status on `main`.
- **Page** (private to CJ): https://claude.ai/artifact/6Poj2zzWRfz5BDHN5rbgTU. Strips, real over ours, side and front: [jog](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/real-jog.jpg), [run](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/real-run.jpg), [stop](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/real-stop.jpg), [wide turn](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/real-wide.jpg), [tight turn](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/real-tight.jpg), [feint and go](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/real-zig.jpg), [zig zag, stick flipped](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/real-flip.jpg), [stance and slide](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/real-slide.jpg), [defensive zig zag](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/real-defzig.jpg), [pivot](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/real-pivot.jpg), [start](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/real-start.jpg).
- **Clips** (looked at one by one, as strips): all are what their label says and clean enough. 35 used; which, what is left out and why, and every correction with its size: `docs/mocap-pipeline.md`, "Whole-body clips". No smoothing, no time changed. The jog and the sudden stop are runners (subjects 16 and 09): the basketball player has no jog and no plain stop.
- **Pass line 1, `node tools/motion-oneshot/real-check.js`.** The real one against his own spread: near on 536 of 536. That is nearly certain by how the spread is made; the harder test, each clip against his other clips only, gives 426 of 514. Our man: near on 79 of 147. Where CJ said he is wrong (real, his spread, ours):
  - Jog, "not much body movement", "walking": hips rise and fall 9.5 cm (7.8 to 10.8), ours 4.4, far; trunk leans 16° (11 to 18), ours 9, far; a foot stays down 0.19 s (0.18 to 0.22), ours 0.24, far; hips 99 cm up, ours 92, far. Two lines do not say it: shoulders against hips are near (20°, ours 19) and our hands swing more, not less (30 cm, ours 62).
  - Run, "a fast version of it": hips rise and fall 8.0 cm (6.8 to 8.2), ours 3.9, far; lean 21° (17 to 25), ours 10, far; shoulders 35° (33 to 43), ours 24, far. Only two clips, 0.8 and 0.9 s, 3 to 8 values a line.
  - L2, "squats instead of a leaning forward stance": hips equally low (79 cm, ours 79), trunk leans 52° (44 to 58), ours 14, far; feet 73 cm apart, ours 29, far.
  - Zig zag, "crossing his legs": **on the real one's own path he hardly does it** (1 step of 21, 11 cm across; far, but on one step). His path only bends by 16 to 65°. So I added one row that is not in the Spec, "Zig zag, stick flipped" (45° left, 45° right, every 0.6 s): there 20% of our steps land across the other foot, by up to 65 cm; the real one never by more than 5 in his feints. The crossing comes with the sharp cut, not with the zig zag. There is no capture of a cut that sharp with the ball. The 0.6 s is my guess at how CJ flips it.
- **Pass line 2:** opened in Chromium at PC and phone size, every move plays, the step buttons, a clip button and the cameras used, no script errors. I looked at the 11 strips and stills of the page, not at it running at full speed.
- **Judge:** it finds the feet that are down from the joints alone; on four of our man's runs it agrees with his own record to 0.02 s. Our man's old test still meets all its targets (`check.js`); `motion.js` and `body.js` unchanged.
- **L2 full spin (Spec 6):** hold L2, go **back, then push forward**: his hips turn 360° while the game asks for 0 (`node tools/motion-oneshot/spin.js`, all 56 pairs of directions). Forward then back: 168° and back. The cause is written in the doc. Not mended.
- **My choices to check:** the run's numbers leave out the two runner clips 16_45 and 16_46 (they can be watched); with them in, lean and shoulders were near, because that man runs upright. A step counts as across from 10 cm, a shoe's width. In the pivot our man is put on the real one's path, not steered, as the stick cannot follow it.
- **Known to lean one way:** the basketball player is small (leg 0.78 m) and drawn 21% bigger at his own timing; a man of 1.90 m would step about 10% slower. Allowing for it, "steps a second" turns far on the jog, run, wide turn and flipped zig zag, and near on the start. No other line changes its mark.
- **Weak:** pivot and defensive zig zag have one clip each, the stop two, and those of a runner who eases down over a second.
- **CJ on the page, 23 Dec 03:04:** "there's like a half second pause before it starts again", "so it just looks like stutter". The pause at the end of each loop is out; the recordings are as they were. He also asked why some clips are so short: the recordings are, he crosses the capture area in a second or so.
- **CJ, move by move** (his words; the number is the clip button on the page; still going):
  - Jog 1 (16_35, about 3.2 m/s): "Good, relaxed/slow". Jog 2 (16_36, 3.0 m/s): "Good, slight variation". Jog 3 (09_01, 4.0 m/s): "Good, more intentional". Jog 4 (09_04, 4.0 m/s): "average-good". Jog 5 (09_07, 3.8 m/s): "unusual but parts lok really good" (asked which parts).
  - Run 1 (102_10, 5.5 m/s, 0.8 s): "Good but the clip isn't long enough to get a full stride in, it looks like a transition to something else". Run 2 (102_05, 5.3 m/s): "is goofy, like someone is coming to a halt with all their limbs going floppy". Run 3 (16_45, 4.5 m/s): "almost identical to a jog, which it may be suitable for". Run 4 (16_46, 4.7 m/s): "same". He is right about Run 2: the player slows from 5.6 to 4.7 m/s and his hands go out to half a metre at his sides. **So the run's numbers rest on one short clip he accepts (Run 1); do not mend against them yet.** Added for him to look at, not in the numbers: Run 5 to 7 (143_01, 127_08, 127_07) and Sudden stop 3 and 4 (127_05, 143_02), other people, not basketball players; no run over 5 m/s that I opened lasts longer than about a second (`docs/mocap-pipeline.md`).
  - Run 5 (143_01): "is in fast forward, slowing it to half speed is good but it's a jog, not a run". Run 6 (127_08): "is a fantastic launch and the end is a great run". Run 7 (127_07): "seems to continue from R6 as the back end of a full sprint back into a jog". After hearing that Run 7 speeds up (4 to 5 m/s), 03:24: "you're right, R7 is a similar take off but a lean into a casual run, R6 first half is the deliberate sprint one". So two ways to take off: into a sprint (Run 6, first 0.4 s) and into a casual run (Run 7); neither is in the numbers, both are already moving at about 4 m/s when the clip begins.
  - Sudden stop 1 (16_08): "good a bit unbalanced". 2 (16_57): "very casual coming from a slow jog, like a jog back into a huddle at practice". 3 (127_05): "is like full sprint into oh shit there's a tiger in front of me" (I asked: the stop from a full sprint like this one with calmer arms, exactly like it, or like Stop 1? The game brakes at 6 m/s², this man at 5.4, Stop 1 at 2.8. His answer, 03:27: "yeah SS3 into a body turn into a sprint would make a good 180 pivot type thing. it looks very similar to a steph curry coming into an on the run catch and shoot if the arms weren't flailing". I read that as: Stop 3 without the flailing arms). 4 (143_02): "is goofy as a stop, he lands in on both feet that could be repurposed for a two feet jump move that i HIGHLY doubt we'll ever implement".
  - Wide turn 1 (102_06): "good, very casual high bounce with the right hand". 2 (102_07): "very good, cross over from right bounce to left side of body (right hand)". 3 (102_02): "a better more focused version of WT2, closer to a push off to start running". 4 (102_01): "another super casual one, but looks more athletic looks like at the very end he swaps over to left hand". All: "these are all very good examples". (He reads a dribble in the hands: the player had a ball, the capture does not show it, and our man beside him has none.)
  - Tight turn 1 (102_03): "Good". 2 (102_04): "looks like he's bouncing around an opponent rather than making a movement decision". 3 (102_08): "is not tight but fits a good wide, it just changes direction half way" (moved: now Wide turn 5). 4 (102_33): "good, another active dribble move rather than general movement". So for a tight turn as plain movement he has named only one clip, 102_03; 2 and 4 are still in the numbers. Proposal: 2, 4 and the wide turns could show a dribble through a turn as well.
  - Feint and go 1 (102_16): "fantastic, a little body fake hop". 2 (102_14): "same, quicker response than the first". 3 (102_13): "great". 4 (102_17): "great but a touch slow, something you'd do around a screener". 5 (102_18): "worlds worst pump fake into a good fast jog right hand bounce pass to left hand bounce - good transition example, not a pump fake/FG though". 6 (102_19): "same as above but somehow slower and worst pump fake". 5 and 6 are out of the numbers, still on the page. Then, 03:38: "oh wait that's a catch i'd say", 03:39: "yeah 5 6 are definitely catches then starting a normal dribble". So he wants them as a catch into a normal dribble. (The library calls them FeintLeftMoveRight and FeintRightMoveLeft, and the palms are a ball's width apart, 18 to 20 cm, from the first picture, before the hands go up: the player most likely has the ball already. As a picture of catch, bring it down, go, it can still serve.)
    - 03:41, his reading: "in 5 the right hand widens, suggesting the left is loose in position anticipating the catch"; "6 is definitely a catch, his head turns to look at it, as the ball woud be coming in his head turns towards his new direction, exactly as you would when you know the ball will be received as you anticipate, cause the head turns, then there's a brief delay, then he brings it across his body to start the dribble".
    - Measured after that, and his order of events in 6 (102_19) is exactly there: hands up at 1.53 m and nearly still at 0.20 s; the head swings 64° to the new way from 0.00 to 0.30 s while the chest stays turned the old way; hands come down and across from 0.35 to 0.60 s; they part for the dribble from 0.65 s. 5 (102_18) does the same, the head from 0.20 to 0.40 s. So **use both as catch, look, bring across, go, with the ball arriving at about 0.20 s.** Not proven that a ball arrived: a sold feint has the same head turn, and in 6 the palms stay 18 to 19 cm apart while they rise at 4 to 5 m/s, as if on a ball. In 5 they widen from 20 to 24 cm, as they also do in the pump fake 102_20, where he holds it. For the game it does not matter.
  - Zig zag, stick flipped, our man: "yes our man is very drunk, but im glad he had a good evening". So the row shows what he saw, and the mark (20% of steps across the other foot, up to 65 cm) is right to call it far. What it should look like: "FG2 and 3 would be good for this purpose, FG1 for a more angular one perhaps". Their paths bend by about 24° (FG2, 102_14), 16° (FG3, 102_13) and 48° (FG1, 102_16); the flipped stick asks for 90°, sharper than any of them. How he flips the stick himself (I guessed 45° each way, every 0.6 s, at a jog) he has not said.
    - His reason, 03:58: "i think it's 90 because our man has no context of purpose. left to right on the stick is technically a 180, but only the ball moves, the body pivots slightly, because he's focused on the basket direction". Measured on the clips he picked (how far each turns in all: way he goes / hips / chest / head): FG1 59 / 53 / 86 / 24°, FG2 35 / 37 / 75 / 19°, FG3 27 / 36 / 36 / 27°. Our man with the flipped stick: 91 / 90 / 90 / 89°; on FG1's own path 57 / 58 / 57 / 57°. So he is right about the purpose: the real one's **head** stays on where he is going, and he never leaves that way by more than about 40°; our man has no such thing, everything on him turns with the stick. The **hips** do turn, about as much as the way he goes. Where the basket was is not in the capture; that the head points at it is a guess. Proposal: the sandbox's man gets a goal to look at (the game already has one, `stanceOn`: guarded and not sprinting he faces the basket), and a side flick of the stick while he has the ball moves him across that way instead of turning him round to it. FG4 (102_17) is different, he looks round: head 105°.
    - 04:00: "this part in particular is likely going to need a million more research components and pentuple checkers to catch things like that. cause i can tell you the obvious, but measurements between input intention blending physics ratings, are literally impossible for me to suggest". So he should not be asked for numbers: he says what looks wrong, the Agent finds the number on the recordings, and it becomes a line in `real-check.js`. Proposal, the first such line: how far the head turns against the way he goes (it was missing; none of the 14 lines could see what he saw). What no recording can give (the change-your-mind moment, the 70%, how fast a blend runs) is a slider he sets by feel.
    - 04:01: "so how do we expand our tools. if 5 checkers agreed, perhaps none of them were asked to argue, is there a program we can use to check expected results or suggested results or something else im not smart enough to think of". **Tried at once** (`node tools/motion-oneshot/spot.js`, a trial, no marks): nobody picks the measure, about 80 plain facts of the whole body are compared, real against ours on the same paths, and put in order of how surely they give our man away. Without being told, on the 12 turns and feints: the head came 7th (its nod varies by 5.5°, ours by 0.02: his head is frozen) and 9th (it turns about by 12°, ours 4), in all 12 clips. What it did **not** find is CJ's reason: "the head follows only a third of the way he turns" was 33rd, and on the 4 feints alone 56th. It also gives false alarms. So it finds symptoms, not purpose.
      Proposal, three parts, in this order: (1) that list for every move, read before anyone chooses lines; (2) one helper, not five, who sees only the two men side by side and CJ's words, never the numbers or the marks, and has to argue: name what is wrong that the numbers miss, in a way that can be measured; tested first by hiding a known fault and seeing whether he finds it; (3) before a run is measured, write down what should come out (this is a jog, so about 3 to 4 m/s): Run 5 at 7.7 m/s would have stopped me.
  - His ideas for later, from Stop 3 (proposals, nothing built): the same low, wide stop turned round into a sprint as the 180° turn; and the same stop as the way into a catch and shoot on the run. Clips not opened yet that may hold the first: 127_17 to 127_20 "Run Stop Run", "Run Quick Stop Run", 127_15 and 16 "Run Turn Left/Right".
- **Correction after CJ's words (23 Dec 03:20).** He was right, and I was wrong when I told him Run 5 was a sprint at 7.7 m/s and Sudden stop 4 a stop from 6.6: that person's files say 120 pictures a second but were recorded at 60. Put right: a jog at 3.9 m/s (now Jog 6) and an easy stop from 3.4. The test that would have caught it is now in `real-build.js`: how fast each person falls while in the air (143: 44 m/s² before, 11 now; the other four people on the page 9 to 11, so their speed is right). Person 127's floor was not level either; levelled, listed in the doc.
- **The run's numbers now rest on what he accepts:** Run 1 and the end of Run 6; Run 2, 3, 4, 7 are only to look at. So the run figures under Pass line 1 are old. Now: lean 25° (19 to 33), ours 12, far; hips rise and fall 7.1 cm (4.3 to 8.0), ours 3.9, far; knees come up to 66 cm (57 to 68), ours 77, far; shoulders 32° (14 to 35), ours 24, near. Still only 3 to 6 values a line. The jog with Jog 6 in: the same lines far, but for the sideways lean. All moves: near on 81 of 147; the real one against his other clips only 438 of 528.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M178: The sandbox's body in the game: the footwork of 22 Dec drawn on every player
Status: Open        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 90 minutes (80 building, 10 running)        For: drawing only, a game's result must not move at all; its fresh look (rule 26) once CJ's specifics are in
Owner: agent
Result: -
Area: src/motion.js (new), src/anim.js, src/skeleton.js, src/boot.js, src/bugroots.js, tools/motion-oneshot/ (new on main), docs/movement-animation.md
CJ: wait | - | First a real player to compare with (M188), then the sandbox is mended against him, then this.
Roadmap: line 2, fix what learning reveals (his feet notes of 22 Dec).
Born from: CJ's words.
Why: CJ, 22 Dec 13:01: "a similar sandbox, but adaptable to our game, that uses our idea (skeleton type, style) but fixes our legs, turns, pivots, etc."; 15:39, after steering it: "tried it, it feels crazy good. not perfect, and likely misses a couple "game" steps, but if i was building an olympics simulator, i'd start from this". Before: "feet get stuck on each other so often"; "two players getting tangled where their feet look identical for a time" (00:18, 00:21).
CJ's specifics (22 Dec, from 15:40; he is still adding):
- 15:41, arms: "arms like to swing a lot regardless of the step, because it implies i'll start running in a direction, he goes into full arm mode, instead of the "hands ready" or small movements with the legs, slow/small movements with the arms". Why (read in the code): the arms follow one run flag that a hard start turns on within 0.22 s, and the swing is at full size from 1.4 m/s, whatever the step. Wanted: arm size follows the real speed and how long he has been running; a short step, a shuffle or the first step of a start keeps the hands ready in front, moving little and slowly with the legs; the full pump only once he is really running.
- 23 Dec 02:41, steering the sandbox again ("im going to jot all my thoughts because this was meant to be "the" standard that we try and achieve"):
  - "jogging looks like power creep walking where there isn't much body movement and sprinting is just a fast version of it"
  - "zig zags has him crossing his legs like he's very drunk"
  - "L2 makes him do squats instead of a leaning forward prepared stance"
  - "certain inputs while holding L2 can making him do a full spin"
  - "im very scared for this step that we'll have another infinite loop of "not good try again" because our comparison data is nonexistent"
- **So this task waits.** The sandbox is not the standard yet; its test only measured feet that slip, never whether he moves like a person. First M188 (a real player to compare with, which CJ approves), then the sandbox mended against it, one move at a time, then this.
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

## M179: A bot who becomes the guard sees the floor as it is now, not as it was the last time he guarded
Status: Ready for review        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 35 minutes (25 building, 10 running)        For: had its fresh look 22 Dec; first of the two from M177: it changes where guards get to, which M181 reads
Owner: agent
Result: mostly | A bot who becomes the guard on the ball now goes by where that man was his reaction ago and sets off straight at his place, but at a full run he goes past it; left out: 5v5's defenders off the ball still read the floor from before a restart for 0.09 s.
Area: src/bot.js, src/tuning.js, src/panel.js, docs/bot-iq.md, tools/catch-why.js, tools/stall-find.js (`NIGHT_OFF`)
CJ: -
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
Results (Agent): built 23 Dec on **1b3b951** (`freshEyes`, on). Counts and positions only, headless: I watched nothing moving.
- **What was wrong, and it was more than the list.** Three things carried the last job into the new one: (a) `hist`, as M177 found; (b) the body's own list (`def.hist`, src/defender.js), which sets where he faces, and is all that Red 1 guards by in a person's game (the built-in guarding, no bot's stick); (c) his stick from the last time he guarded: a catch hands him the job inside a step, after the sticks were read, and that one step of the old stick turned him and cost the plant foot. With (a) and (b) mended and not (c), the path of seed 81, 117.2 s was the same to the centimetre.
- **Spec 1, every list and whether it can hold a moment of another job or man:**

| list | can it | now |
|---|---|---|
| `hist`, as the guard (`defenceMove`) | yes: a pass, a steal, a rebound, 5v5's re-binding, a trade of men, a restart | made again from where that man really was (`NEWS.floor`), a reaction and IQ lag late |
| `def.hist` (the guard's body) | yes, the same ways; after a steal it started from the present | the same, `defReaction` late; bots only |
| `hist`, with the ball (`view`) | after a break in his looking; a catch already filled it (M129) | the same as above |
| `histO` (the others, M172) | yes: from his last time with the ball | the same as above |
| `hist5` (5v5) | no; but a new spell that no catch filled starts from the present, with no delay | not touched |
| `NEWS.floor`, the dribble a hand pokes at, the dunk a hand meets | no | not touched |
| `OD.hist` (5v5, defenders off the ball) | yes, only at a restart, for 0.09 s: 44 of 6625 reads in a 4-minute game with fouls on | **left as it is**: nobody on the ball reads it, and it is outside the Area |

  A man who was put somewhere else he has not seen yet: till a reaction has gone by the guard goes on as he was going. Everybody is taken to have watched everybody, as M129 has it: nobody asks whether he faced that way.
- **Line 1, met.** `node tools/regression.js --node --set freshEyes=0` against the old baseline: only the line that lists the settings differs (the new name in it). `npm run check` exit 0. Baseline recorded again with it on.
- **Line 2, met.** `node tools/catch-why.js --guard --staged 117.0 --size 2 --seed 81 --set placeSee=0,pokeHand=0,passAlwaysMate=0` (the three switches that came after M177, off, or the game is another one by then; `freshEyes` 0 up to half a second before, then off or on). home2 was helping, away2 catches:

| after the catch | off: his picture | off: wants to go | off: from his place | on: his picture | on: wants to go | on: from his place |
|---|---|---|---|---|---|---|
| 0 s | 4.0 s old | 53 deg off the way | 1.97 m | 0.18 s | 3 deg | 1.97 m |
| 0.1 s | 4.1 s | 68 deg | 1.70 m | 0.19 s | 1 deg | 1.48 m |
| 0.2 s | 0.19 s | 1 deg | 1.54 m | 0.19 s | 0 deg | 0.79 m |
| 0.3 s | 0.19 s | 1 deg | 1.43 m | 0.19 s | 0 deg | 0.10 m |
| 0.6 s | 0.19 s | 0 deg | 0.70 m short | 0.19 s | 0 deg | **0.66 m past it**, 0.67 m from the man |

  0.19 is 0.18 and up to one step of the game, as for a guard who was there all along. A plant foot at +0.23 s off; on, the first is at +0.43 s, where he stops.
- **Line 3, met.** A person's player catches (`--person`, he runs at the rim), Red 1 was helping on him: seed 81, 23.5 s: body's picture 10.5 s old off, 0.20 s on; 61 deg off the way at 0.2 s against 12; from his place 0.57 m against 0.35 at 0.3 s. At 11.8 s he stood nearly there: the same within 0.01 m up to 0.3 s. The guard who already watched that man is line 2's.
- **Line 4.** `node tools/catch-shoot.js --staged`: exit 0, the same choices and the same reads; but in its M172 scenes the guard is 1.93 m off at the release where he was 1.2 m: the scene puts everybody in place, and he used to start on the present with no delay.
- **Spec 3, `--guard`**, seed 81, one game each (IQ 100, `explore` 0), at every change of the ball:

| | 2v2 off | 2v2 on | 5v5 off (4 min) | 5v5 on |
|---|---|---|---|---|
| changes | 190 | 212 | 87 | 101 |
| picture over 0.5 s older than his lag | 145 | **0** (at most 0.012 s) | 80 | **0** (0.012 s) |
| the body's over 0.5 m off | 156 | 0 | 76 | 0 |
| wants to go over 45 deg off the way to his place in his first 0.2 s | 118 | 44 | 53 | 18 |
| from his place at 0, 0.3, 0.6 s | 2.07, 1.93, 1.82 m | 1.93, 1.36, 1.55 | 6.41, 6.07, 5.12 | 5.96, 5.08, 3.90 |
| a plant foot in 0.5 s | 104 (55%) | **140 (66%)** | 48 (55%) | 43 (43%) |

- **Still wrong: he runs past his place.** He comes at a full run and does not brake for it (2v2: nearer at 0.3 s, further again at 0.6 s; more plant feet). How a guard arrives was so before, for every guard, and the old step the wrong way hid it. Not tuned.
- Not traced: the 44 and 18 that still set off another way (his picture is right in all of them; running back, the rim, a loose ball and going round a body all count here).
- Not checked: other seeds, whole games' points and shots, low IQ, online, anything looked at.
- Outside the Area: src/defender.js (the body's list and the old stick are there), tools/baseline.txt, and one line each in CLAUDE.md and docs/STATE.md. Took about 55 minutes against 35: the old stick, and a first version that took a push between two bodies for a restart.
- **Proposed follow-ups:** (1) a bot guard brakes for his place as a body must (what `realDecel` allows), so he arrives instead of running past. (2) A person who becomes the guard has the same old stick for one step (read in the code, not measured; the Spec says his defender must not change).
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M187: He looks up at the ball without walking into his man
Status: Open        Issue: -        Opened: 23 Dec 2026        Branch: main        Size: 30 minutes        For: small; the follow-up of M183
Owner: agent
Result: -
Area: src/bot.js, src/tuning.js, src/panel.js, docs/bot-iq.md, tools/catch-still.js
CJ: wait | - | After M179 and its check: the same file (src/bot.js).
Roadmap: line 2, fix what learning reveals
Born from: the Results of M183 and its check (its one follow-up)
Why: CJ, 22 Dec 20:47, "go for it" to the check ball fix, after "bots act on where everyone stood before the whistle". With it the bot looks for about 0.4 s first, and in that time he steps 0.37 m toward the rim (middle value) and walks into the man in front of him. Nobody asked for that step.
Known: it is the squaring up after a catch (`seeBall`, src/bot.js, the M145 line with `catchDribbleStick`): the stick that should only turn him to the rim also moves him. The check of M183 (`lab`, 03, finding 4): with a person 1.0 m off the gap closes to 0.6 or 0.7 m and the bodies touch.
Question it answers: does he look first, or walk into me first?
Could never produce: a bot who stands still when he has somewhere to go.
Passes if: a bot who only looks up and squares to the rim, at a check ball or after a catch made standing, turns where he stands; one who catches on the run still runs on.
Spec: (1) Find why the stick meant to turn him moves him, and mend that. (2) The same after a catch made standing and at a check ball. If a live ball needs a step to turn at all, say so and stop.
Not allowed: a pause; holding him still by a timer; a change in how long he looks.
Must not change: a catch on the run (M145, M146); a person's man; the pivot foot's rules.
Switch: `lookStill`, 1 by default; regression with it off equals the baseline.
Pass lines (the Agent's, only what "Passes if" needs):
1. Switch off: the regression equals the baseline. `npm run check` once.
2. The one that fails before and passes after: a check ball with a person standing 1.0 m in front of him (`tools/check-ball-case.js --person`): how far he moves before his first choice. Off about 0.4 m, on none but by turning.
3. A catch made standing, and one on the run: the first turns where he stands, the second as before. Older test: `node tools/catch-still.js`.
For the check (the director's, never the Agent's):
a. `lookStill` off and on, eight games of 2v2 and four of 1v1, half court, and four of 5v5; seeds 131 to 138; 10 minutes, IQ 100, `explore` 0.
b. At every check ball and every catch: how far he moves before his first choice, by how fast he was going as he got the ball; how often he touches his man.
c. How long he stands still; travels; what he does first; points of those possessions.
d. A person 1.0, 1.3 and 2.0 m in front of him at a check, on Blue's side and on Red's.
e. Six checks as strips, off beside on, looked at.
Reading rule: line 1 exact; the rest the spread over games. Stop condition: he stands longer than before, or travels more often: stop and show it.
Expected in CJ's game: at a check ball he squares up and looks where he is; no more half step into your chest.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M181: Before he shoots he sees where the men around him will be, not only how near
Status: Open        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 65 minutes (55 building, 10 running)        For: had its fresh look 22 Dec; the second follow-up of M172, with CJ's yes; after M179, because it reads where guards get to
Owner: agent
Result: -
Area: src/bot.js, src/tuning.js, src/panel.js, docs/bot-iq.md, tools/catch-why.js, tools/stall-find.js (`NIGHT_OFF`)
CJ: wait | - | After M187 and its check: the same file, and it reads what M179 changes.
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
