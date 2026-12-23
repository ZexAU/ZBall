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

Handed over: 23 Dec 2026, 04:35 (the one before, whole: `mediator/HISTORY.md`, "Handoff kept from 21 to 23 Dec")
Taken over: 23 Dec 2026, 04:39

**In the middle of:** M191 (the new body) is Ready for review since 23 Dec, on `motion-oneshot`: its review comes when CJ sends it. M187 is Done (23 Dec 21:32); its check found that Blue's bot throws away a third of his check balls, and M194 waits for CJ's yes to mend that. M189 was Not done (23 Dec), the second miss on a guard who arrives; topic 09 on `lab` found the cause, and M192 is written on it, with CJ's yes and his way of doing it (he presses L2 to stop and guard, 23 Dec 14:54). M193 is built and with CJ: L2 itself helps a person stop, in four settings he feels and picks from; M192 starts as soon as he has picked. The research of 23 Dec (topics 04 to 08) is read; what each later move takes from it stands in the order below.
- **The new body (what he cares about most).** On 23 Dec 02:41 he feared "another infinite loop of "not good try again" because our comparison data is nonexistent"; since M188 there is a real player, and "M188 has made me feel hopeful again". The recordings take our man's place in the sandbox, one move a task, on the branch `motion-oneshot`; the formula man is not shaped once more. Each is steered and judged by CJ in its own chat, which worked better than any check. The order:
  1. M190, the jog: **Done**, 23 Dec ("near perfect"). Standing and starting are a plain fade there.
  2. **M191 (start): start, stop, turn round, and his rule for a step.** It shows him six new clips first.
  3. Tight turns and sharp cuts. Of the old ones only 102_03 is plain movement. New (topic 05): 16_42 and 16_41 (left 90), 16_44 (right 90), calm even arms, slow to 1.6 to 1.8 m/s; 127_15 and 127_11 (left 50 to 60 at 4.2 m/s and more), 16_52 and 16_51 (left 90), 16_54 (right 74), all bends over two to four steps. No cut on one hard step in CMU; ACCAD's "Run turn left/right 45, 90, 135" are the next to open (its site answers now).
  4. The run. New (topic 04): ACCAD Male1 C3 "Run" (5.0 m/s, two whole strides, a man near our size, first), Female1 C3 (5.5, wide arms), Male1 C22 (5.7, holds a box: legs only); up to speed 127_06, 104_54, 127_03. **Nothing free holds 6 m/s or more**: a sprint has to be stretched from these, recorded or bought (his call when it comes).
  5. Stance, slide and defensive zig zag. New (topic 06): 102_28 stays best (begins, changes side three times, stops, rises), 102_23 for in and out; ready stance 140_07 and 140_06 (low hands); hips opening from backwards ACCAD Male1 and Female1 C9 (right), Male2 C9 (left).
  6. The feint and the flicked stick (FG1 to 3), with a goal for his eyes, so that a flick moves him across and does not turn him round. CJ: "our man has no context of purpose".
  7. The pivot. Feint clips 5 and 6 as catch, look, bring across, go (likely catches; topic 07). Right foot: 102_15 in reverse, else a mirror of 102_29. With the ball in the recording (BallPlay-M, may be sold): catches 013, 017, 016, on the move rebound_11; a chest pass `016pickle_chestpass`; lay-up 013_008 (both hands). Catch into a shot only 86_14, standing. No dunk, no block, no step into a shot.
     Traps: person 139 (= 77) is recorded at 60 pictures a second, like 141 and 143; 88 most likely too.
  8. M178, the port into the game, rewritten for the new body first.

  What each clip is good for, in his words: M188 in the archive, "CJ, move by move"; his ideas for later: `docs/asked-for.md`. Pages: https://claude.ai/artifact/6Poj2zzWRfz5BDHN5rbgTU (real beside ours; M190 publishes there), the old sandbox https://claude.ai/artifact/YKvRhPiESZ7ob19jEePaQg.
- **The tasks that share src/bot.js**, one at a time, each after the check of the one before is answered: M192 (the guard, after CJ's pick in M193), M194 (his first bounce, after his yes; after M192, because it reckons how a guard moves), M181, M185, M154, M170 (rewrite it first with CJ's catch answers of 21 Dec 23:47), M111. M179 and M189 are both Not done and both live: a guard sees right and stops at a man who stands, but catching and driving at once beats him most times (109 of 140 on topic 09's starts; about half before the two). Red 1's own guarding is beaten too, wide: my count missed that. M181 and M185 also wait for what he says about the swarm build: its `contestHand` and `shotPhys` change what they build on.
- **The swarm build (`all3`).** Everything is on the branch `swarm` (`SWARM.md`); CJ may delete the old repo and its chat. He plays it at https://claude.ai/artifact/BVocqJfFGbVmr3ZTQ8xoRd and jots thoughts; they are saved in `docs/asked-for.md`. Pieces come in one at a time, picked from what he feels; no round 4. My pick for the first: real bodies together with `planBody` (the cool passing and the hard stops he liked). Its own warning: too many open dunks in 5v5 with `planBody`. The question for him before shots by physics: does a miss feel fair?
- **After five builds checked the new way, one line each** (time against Size, the check's setup, what CJ, the Mediator and the checker each found):
  1. M183: 28 minutes against 35; setup 1 minute, check 25. CJ: nothing yet. Mediator: Red's bot shoots over him at every check, jumping halves the chance, hands up does nothing. Checker: the same from 472 checks, the step into his man, blocked dunks for Blue's bot, scoring up a quarter, a freeze with fouls on.
  2. M187 (check up 23 Dec, 15:20): Mediator, seeds 5, 6, 71, 72: a person who stands (0.8, 1.3, 2.0 m off), steps up, side-steps or backs off at the check: he moves 0.00 m on against 0.36 off, faces the rim, looks as long (0.38 s); pressed, he passes 7 times in 13 where he always shot. After catches 10 of 258 stand still over 0.1 s (2 of 280 off), at most 0.26 s, first act no later: no freeze. (`mediator/checks/check-ball-person.js`.) 28 minutes against 30; setup 1 minute, check 36. CJ: nothing yet. Checker: Blue's bot loses the ball at a third of his checks (3% before), which neither the Agent nor the Mediator had seen: **a use against a person says nothing about bots against bots, so a change to a bot's ball also gets one bots-only game off and on before "it holds".**
  - M179 and M189 failed in the Mediator's own use, so no check was spent: 55 minutes against 35. M188 only measured, M190 is the sandbox's: no check.

**Not sure of:**
- Whether shooting is too easy (5v5 threes with a man within 1 m go in 45% against 50% open, M163; M183: 8 of 12 over a man standing there): CJ's call when shots by physics comes in.
- Whether the swarm's pieces play as well as they count: nobody watched.
- Whether Red 1 is now too easy to beat with a quick first step (the lane open 22 of 82 times against 3 before M179, on a script): I took it for a real closeout. Topic 09: he is beaten wide; M192 takes him in.

**Only this chat knew:**
- Tracing a cause is an Agent's work (CJ, 21 Dec 02:07: "feels like you're doing work that should've been a task"). Using M179 took me over half an hour, most of it runs that were too long: stage the same moment twice (`mediator/checks/new-guard.js`), not whole games.
- That script plays CJ's give-and-go at the check ball; `BD=1` is a guard on a bot's stick (Red 2, his team-mate), `BD=0` Red 1's own guarding. The two are different code: try both.
- For the sandbox: `git worktree add --detach <dir> origin/motion-oneshot`, link `node_modules`, `node tools/motion-oneshot/real-check.js`. Its page draws in a browser here with `mediator/checks/steer-page.js` (it serves the 3D library itself).
- A push once failed in silence for three hours (22 Dec): never hide a push's errors; after each, `git status -sb` must not say "ahead".
- The sim and `tools/regression.js` read only the first `--set`: every key in one, comma-separated. Never run a tool with `--help`: `stall-hunt.js` starts a whole night. More than two heavy programs on two cores is slow, not broken.
- `CHROMIUM_PATH` is the browser under `/opt/pw-browsers/`. A switch's off-check wants the baseline from before its commit (`git show <commit>~1:tools/baseline.txt`). More: the older handoffs, "Reviewing, what works" and "Only this chat knew" (CJ's PC as a workshop, the sim's review, the data kept there).
- No learning night until the sim is close and the false rules are out of the game (CJ, 19 Dec 16:34).

**How CJ likes it**: short, the finding first, one question at a time with a recommendation; no start texts in chat, only which task says start; say plainly when you were wrong; text for other chats ready to paste. On movement never ask him for a number: ask what looks wrong, also the obvious ("so obvious to me that i didnt feel it important to mention it"), and believe his eye, which was right three times against the numbers in M188. He does several things at once, plays at night, and leans on one chat for days: take what he answered off his list the same turn. He would rather try a first version and change it than settle everything first (22 Dec 23:16).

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

## M178: The sandbox's body in the game: the footwork of 22 Dec drawn on every player
Status: Open        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 90 minutes (80 building, 10 running)        For: drawing only, a game's result must not move at all; its fresh look (rule 26) once CJ's specifics are in
Owner: agent
Result: -
Area: src/motion.js (new), src/anim.js, src/skeleton.js, src/boot.js, src/bugroots.js, tools/motion-oneshot/ (new on main), docs/movement-animation.md
CJ: wait | - | After the new body has his moves in the sandbox (M190, the jog, is Done); the Mediator rewrites this one then.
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

## M191: You steer the real player: he starts, stops, turns round, and finishes his step
Status: Ready for review        Issue: -        Opened: 23 Dec 2026        Branch: motion-oneshot        Size: 90 minutes (75 building, 15 measuring)        For: big; the second move of the new body; only the sandbox, nothing on `main`; no build check. CJ steers it and says what is wrong, in its chat, as with M190
Owner: agent
Result: mostly | he starts, stops and turns round from recordings, but CJ sees too many issues that sliders cannot fix and asks the Mediator for a thorough check; the baby steps at a start are cured, not confirmed by him
Area: tools/motion-oneshot/ and tools/mocap/ (on the branch motion-oneshot), docs/mocap-pipeline.md
CJ: -
Roadmap: line 2, fix what learning reveals (his feet and movement notes)
Born from: CJ's words
Why: CJ, 23 Dec 03:12: "a human can't really change his mind a third through a step though, so we may just need to do speed ups slow downs based on the input"; 03:13: "then we only speed the blending. if an input changes, it continues as normal until say 70% of the way through, then we pick the blend and speed the transition to match whatever metric we decide feels good"; "short buffer at the start where you can change your mind is good. otherwise a tiny tap would lock you into 70% of a step"; 04:59, steering M190: "yeah any flicking causes cross overs. thats the animation blending and input commitment steps that'll sovle that"; 16 Dec, his complaint about turning back: "the character slows down until zero, then spins, then runs the other way like normal".
Known:
- M190 (archive) made the jog: `real-man.js`, strides picked at each landing, planted feet, lean. Standing is one still picture; starts, stops and sharp turns are a plain fade. Left over: flicks of the stick cross his feet by up to 29 cm; W straight to S turns his upper body half round in about 0.1 s (`node mediator/checks/steer-use.js <checkout>`, on main, shows it: up to 45° in 1/120 s, the old man 8).
- Clips he accepted (M188): starts 102_30 and 102_32 ("are great"); stop 16_08 ("good a bit unbalanced"); a stop from a full sprint like 127_05 "if the arms weren't flailing".
- New from research (`lab`, topics 04 and 05, checked; all CMU, all at 120 pictures a second but 143, at 60). Starts from a real stand: 104_06, 104_08 (into a jog of about 3.1 m/s and on, two strides). Stops: 127_20 (4 to 1 m/s in about 0.6 s and 1.5 m, upright, ends standing by 1.5 s, then walks on), 127_18 (softer, ends feet together), 127_19 (as hard, one hand flies up). Right round: 143_42, pictures 151 to 436 (in at 3.2 m/s, both feet down 0.5 s, turns 184°, out at 3.4; under 1 m/s for about 0.8 s: a stop and a turn, not a fast pivot; nothing faster was found). CJ has seen none of the six.
- How others do it (`lab`, topic 08, checked): the leftover between two clips is spread over a short time; the step under way is let finish by most; players took a steady delay of up to 0.3 s without harm, an uneven one harms.
- The sandbox's body (`body.js`) reaches 4.4 m/s in 0.11 s; no recorded start does that. CJ decided on real starts: about 7 m/s² from standing (`docs/DECISIONS.md`, 21 Dec 13:32). It brakes at 6 m/s², close to 127_20.
Question it answers: does he start, stop and turn round like a real player, and does he finish the step he is in?
Could never produce: a sprint; a fast 180 out of a sprint; a sharp turn on the run or a feint as good as the recorded ones: those are the next moves. Until then a held sharp turn (W, then D held) is a stand-in: a braking step, a turn over the planted foot, off again. Say so on the page.
Passes if: from standing you push and he steps off as the real one does, you let go and he brakes and stands, you pull back and he turns round over his feet, and however you flick the stick he finishes his step, answers soon, and never tangles his legs.
Spec:
(1) First, within about 15 minutes: the six new clips on the page as new buttons under Start, Sudden stop and a new Turn round, the real one beside our man, as in M188. Set Waiting for CJ: which are good, which not, in his words. Build on meanwhile with the accepted ones; a clip he turns down is not used.
(2) Standing: a quiet stance that is alive, not a still picture, from the stand at the beginning of the starts or the end of the stops.
(3) Start: from standing, his first steps are the recorded ones, joined to the jog at a landing. In the sandbox the body gets going at the rate CJ decided (7 m/s², a slider), so that the steps fit it. Either foot first, whichever is free; to the side or behind him he turns into it with his first steps.
(4) Stop: let go and the next landings are the recorded braking steps, then the stand. Arms calm. From a slow jog a small stop, not the hard one. A start, a stop and a turn are cut at their landings like the jog: he can leave each at any step, by rule (5), and at once whenever both feet are down and he hardly moves (the end of a stop, the middle of a turn round). He never sits out a clip.
(5) His rule for a step (`docs/DECISIONS.md`, "The new body"), for the man and for the body that carries him. It holds for a change of move: go, stop, turn round, a sharp turn. Bending his run and pushing a little more or less stay as free as in M190. At the start of a step there is a short moment in which a change counts at once; after it the step goes on at its own speed; at 70% the next move is picked by the stick as it is then, the blend into it begins there, and its first landing is where the blend ends; only the blend is hurried. Three sliders on the page, with first values that are guesses: the moment 25% of the step, 70%, the blend 1.2 times as fast. A button "at once" beside them, so CJ can feel the difference. The longest wait at a jog, from the stick to the first thing he sees change, is to stay under 0.25 s; if it cannot, say so.
(6) Pull straight back: he brakes, turns round over planted feet and goes, from 143_42 if CJ takes it, else from the stop, a turn in steps, and the start. The upper body turns no faster than the recorded one. It should feel quick, not like his complaint of 16 Dec: say how long W to S takes in all, beside today and beside the clip.
(7) Write down what should come out before each run, then measure.
Not allowed: shaping the pose by formula where a recording has it; a timer in place of the step's own progress; hiding a crossing by lifting a foot over the other; smoothing beyond the join.
Must not change: the jog of M190 (its lines come out the same); the old man; the real-beside-ours rows.
Switch: none (the sandbox).
Pass lines (the Agent's, only what "Passes if" needs):
1. The one that fails before and passes after: `steer-use.js`. W then S: his shoulders turn no faster in one 1/120 s than in the recorded turn (today 45°); let go: he stands still within the time of the recorded stop, counted from his first braking step, and nothing drifts after. The same for W to a held D and to W and D together: no snap, no lean of the whole man at once (CJ, 04:56: "any sort of transition he tilts 45 degrees immediately").
2. Start and stop beside their clips, `real-check.js` with the lines it has: none far. Write the lines for the turn round before you run them.
3. The stick flicked left and right and W with D tapped, every 0.12 to 1 s: steps across the other foot no further than in his feints (5 cm; today up to 29). A key tapped for 0.1 s from standing: he shifts and settles, no whole step; for 0.2 s one small step. Changing his mind: push again in the middle of a stop, let go in the middle of a start, pull to the side in the middle of a turn round, start to the side and behind: no snap, no crossed feet.
4. How long from the stick to the first thing that moves and to the new way, at five moments of a step, with the sliders as delivered and at "at once": say the least and the most.
5. Older test: `node tools/motion-oneshot/jog-check.js`, the same marks. Looked at: strips of a start, a stop, a turn round and a flick, side and front, real over steered where there is one; the page played for ten seconds.
Then publish the page to the same address (https://claude.ai/artifact/6Poj2zzWRfz5BDHN5rbgTU), set Waiting for CJ with `CJ: look | its chat | ...`, and write his words under Results. Ask what looks or feels wrong, never for a number.
Reading rule: a difference inside the real one's own spread is none. Stop condition: a start or stop cannot be joined to the jog without his feet sliding or his body snapping: show the worst and stop. If finishing his step makes him feel late to CJ, that is a finding about the sliders, not a failure.
Expected in CJ's game: nothing yet. In the sandbox: he stands and breathes, steps off, brakes and stands, turns round without the spin, and a flicked stick no longer ties his legs.
Results (Agent): 23 Dec, built and steered by CJ three times; only the status on `main`. Commit to test: 2e70826 on `motion-oneshot`. **Newest first: where two bullets differ, the upper one holds;** from "Page" down the numbers are 326347e unless this block says otherwise.
- **CJ, steering b221288, 23 Dec 22:51: he sends it back to the Mediator.** "there's a bug currently, starting to run he does tiny baby steps. can't exactly replicate it."; "honestly cant tell a huge difference between 70% 60%, 1.2 or 1.0, i feel there's too many obvious issues that can't be adjusted with sliders. last time we got stuck chasing numbers, we had to do a research task to brute force past it, which lead to our current skeletons. so it may need to go back to the mediator for a thorough check". **This replaces his "well enough to pass" of 15:34.** He has not said which issues he means; ask him, or watch him steer.
- **The baby steps: a bug of mine that fits his words, cured (2e70826, on the page; not confirmed by him).** A start took its size from the stick in the first 1/120 s. A pad's stick takes about a tenth of a second to go over, so he got the start for a slight push and stayed in it: 29 cm steps, 4 m/s after 2.0 s (a key 0.64). It came and went with how fast he pushed. Now a start or turn follows the stick: 0.66 to 0.73 s ahead. `go-check.js` part 7 is new (fails on b221288 on all three ways, now ok on two; to the side, eased over 0.4 s, 0.82 s, 0.12 over the line); every other line of `go-check.js` the same, `jog-check.js` 21 ok. **All my checks threw the stick over in one picture; no person does.**
  - Still there: let go for 0.1 to 0.5 s and push off to the side or back: one to three short steps (9 to 40 cm) before he runs, in about 20 of 108 such runs.
- **Why sliders do not reach it (my reading, for the Mediator to weigh):** the whole man has one recorded turn (143_42, slow, played 2.5 times as fast), three starts and four stops. Everything between them is made by formula: the speed-up, the sharp turn, the extra step, how feet are kept from crossing. Each cure today moved a fault elsewhere (politeness, then small steps, then dragging). `TUNE` holds about 30 such numbers. **Suggestion:** no more tuning here; a research task first, on (a) more recorded material of quick changes of direction by a player, and (b) how a man is best driven from many recordings (motion matching or a learned one) instead of hand-joined clips, with strips or film judged by CJ.
- **CJ, steering d4ea29b, 23 Dec 15:34:** "yes now he's taking dainty little steps but the timing and feel are much better. yes the start and stops have a couple hitches where the blending isn't that smooth, but well enough to pass this step i would think. what sliders do you suggest i try first". I read that as a yes to starts and stops, and to the turn's timing; **he has not seen the cure for the dainty steps below.**
- **Changed for it (b221288, on the page):** the small steps were the recording's own stutter before the turn, played 2.5 times as fast (0.08 s apart). Now its braking steps run at most 1.3 times as fast and he begins them later. W to S: 2.8 steps before he goes back (was 4.8), the shortest 0.15 s; W to a held D 2.3, 0.11 s.
  - Time, from the stick: W to S going back after 0.35 to 0.69 s, 4.2 m/s after 1.13 to 1.37 s (the old man 0.62 and 0.81); W to a held D 0.76 to 1.01 s; from standing, S 1.05 s. A new way in the middle of a turn: 3 m/s after 0.85 s at most; let go there, he stands after 1.07 s at most.
  - A planted foot his leg cannot reach now takes a short step instead of dragging: worst drag 6 cm in 38 runs of flicks (9 on d4ea29b, 33 with the longer steps alone). **It is drawn by formula, not recorded** (49 such steps in those 38 runs, none in a plain W to S).
  - **Over the line still:** shoulders in 1/120 s: W to S 3.8 and D 3.6 (recorded 1.6; faster on his word), W and D 2.1, let go 2.2 (line 1.7). Crossing: W with D tapped 0 0 0 0 0 8 10; A and D 0 0 0 13 11 11 15; W then D and A 0 0 0 13 12 12 9; W then S and W 1 5 0 12 13 10 12; W, let go, W 0; a new way in the middle of a turn 6 to 13; start to the side or behind 6. Fastest joint 25 m/s (line 20). Beside the clips near on 41 of 48 lines.
  - As before: taps, the answer (0.01 to 0.17 s), stand, `jog-check.js` 21 ok, the old man's `check.js`, no script error on the page.
- **The hitches, measured** (the biggest jump in a joint's speed, m/s; his jog alone about 3): as delivered start 6.1, stop 4.3, worst 6.0. Picked at 60% instead of 70: 3.5, 3.0, worst 4.3, he stands as soon. The blend, braking and starting sliders do less. So I told CJ to try 60% first; **the page still starts at 70%, his own number.**
- **CJ, steering 326347e, 23 Dec 15:18:** "the runs and the transitions are good, but once it starts the actual turn animations he looks like he's being really polite at a restauraunt"; "if you start a turn, then adjust the stick, he has to circle at the same speed and wont start the new one until the repeated loop has finished. so the transitions need to be much much faster and less polite."
- **Changed for it (d4ea29b, on the page):** the turn runs 2.5 times as fast as recorded (new slider, 1 to 4), and all through a turn he hears the stick at once, not only at the start and at 70% of a step. **This leaves two lines of the Spec, on his word:** (5) for the turn, and (6) "no faster than the recorded one": his shoulders reach 3.8° in 1/120 s (recorded 1.6).
  - W to S: going back after 0.54 to 0.79 s (was 1.0 to 1.3), 4.2 m/s after 1.20 to 1.46 s (was 2.1 to 2.4; the old man 0.81). W to a held D: 4.1 m/s after 0.9 to 1.2 s (was 1.7 to 2.4). From standing, S: 1.0 s (was 1.8).
  - A new way in the middle of a turn: 3 m/s that way after 0.93 s at most (was up to 1.8), the first thing moves within 0.13 s (`go-check.js` part 6).
  - **Worse:** crossing in flicks of A and D or W and S at 0.3 and 0.45 s, 12 to 15 cm (was 10 at most), a toe at up to 27 m/s, and the turn beside its clip far on 6 lines of 16, as it must be when it no longer runs at its speed. W with D tapped, start, stop, stand and `jog-check.js` (21 ok) as before.
- **Page** (private to CJ, same address): https://claude.ai/artifact/6Poj2zzWRfz5BDHN5rbgTU. Six new clips under (new): Start 5 (104_06), 6 (104_08); Sudden stop 5 (127_20), 6 (127_18), 7 (127_19); Turn round 1 (143_42). On the steered man: the sliders for the moment, the 70%, the blend, how hard he starts and brakes, and "Change at once".
- **Not as the Spec says:** I built on with clips CJ has not judged yet (104_06, 104_08, 127_20, 127_18, 143_42; of the accepted ones 16_08), not only with the accepted ones, and he was told so. The accepted start 102_30 runs bent forward by about 60° and snapped into the jog (shoulders 4.8° in 1/120 s, a hand at 23 m/s); 102_32 runs a curve and was not tried. If he turns 143_42 down, the turn round and the stand have to be made again.
- **New:** `real-cuts.js` (the clips cut at their landings), `go-check.js` (the lines below). Changed: `real-man.js`, `body.js` (his steps carry the body in a start, stop and turn; the old man's path through it is the same), `steer.js`, `real-check.js`, `real-moves.js`, `real-build.js`, `sheet.js`, `index.html`, `tools/mocap/real.js`, `fetch-real.sh`, `docs/mocap-pipeline.md` (every correction with its size). Lots 31, 77, 2024.
- **Line 1, W to S and the like at 4.5 m/s.** Shoulders in one 1/120 s: W then S 1.6° (the recorded turn 1.6, before 45); **W then D held 2.6, W and D 2.1, let go 2.2: over the line**. `steer-use.js` run on an earlier commit: 1.6, 2.4, 2.1. Let go: under 0.2 m/s 0.71 to 1.04 s after his first braking step (the recorded stops 1.32 to 1.43), 1.4 to 2.8 m from the stick, then his feet move 0.0 cm.
- **W to S in all:** he goes the other way after 1.0 to 1.3 s and is at 4.2 m/s after 2.1 to 2.4 s. The old man 0.6 and 0.8. The clip, from its landing, 1.25 s, and 1.9 s to 2.6 m/s. So it is a good second slower than today; its middle cannot go faster without his shoulders turning faster than recorded.
- **Line 2, beside their clips** (`real-check.js start stop back --steered`): near on 47 of 48. The one far is the furthest step across in the turn round, 4 cm in both, far by rounding: it rests on one value.
- **Line 3, flicks** (cm across the other foot, at 0.12, 0.2, 0.3, 0.45, 0.6, 0.8, 1 s; the line is 5, the real one's most in his feints and turns 7.7 by the same measure):
  - W with D tapped 0 0 0 0 0 **8 10**; A and D from standing 0 0 0 5 **9** 5 **10**; W then D and A all 0; W then S and W 1 5 0 5 5 5 **6**; W, let go, W 0 to 1. Before (the same measure, M190): up to 30 on W with D, 35 on W then D and A. **So mostly inside the line, not everywhere.**
  - In flicks his shoulders still reach 3.5 to 6.7° in 1/120 s (before 6 to 71), and in one case a joint 21 m/s.
  - Tap 0.1 s: no step; 0.2 s: one step, 20 cm. Push again in a stop, let go in a start: no crossing. **To the side in the middle of a turn round 9 cm; start to the side or behind 7 cm.**
- **Line 4, from the stick to the first thing that moves by 2 cm:** 0.01 to 0.17 s as delivered, 0.01 to 0.07 at once (asked at 5, 30, 50, 68, 90% of a step). To the new way: let go, half his speed gone 0.5 to 0.7 s; W and D 0.5 to 0.7; S, going back 1.0 to 1.3; D 1.6 to 1.8 (the stand-in).
- **Line 5:** `jog-check.js` ok on all 21 lines. Not the same to the digit: the 3 m curve leans 1 to 2° less (27 and 28°, before 28 and 30), and its part 4 (changes of direction) is new behaviour. `real-check.js jog --steered` as in M190 (its one far line too). Old man's `check.js`: all targets met.
- **Looked at:** strips, real over steered: [start](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/go-start.jpg), [stop](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/go-stop.jpg), [turn round](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/go-back.jpg), [flick, over the old man](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/go-flick.jpg). The page driven by keys for about ten seconds, no script errors, seen as stills. **How smooth it is at full speed I did not see; pad and thumb stick not tried.**
- **What crossed his feet was the lean,** not only the change of mind: both feet are thrown outward by it, and the inside foot landed first. Now a bend starts off the outside foot, which comes down wide. I found the numbers for it by sweeps over the flicks; they are `TUNE` in `real-man.js`, not on the page.
- **My choices to check:** steering off by under 30° counts as bending his run, over 60° at a jog as a sharp turn. When 70% of a very short step leaves under 0.07 s for the blend, the change waits for the first moment of the next step. A stop or start is drawn by lot among those that fit nearly as well. 104's toes were lost in the swing and are filled in; CJ saw them filled only from the second version of the page on.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M193: L2 on defence helps you stop in front of your man, tried two ways
Status: Waiting for CJ        Issue: -        Opened: 23 Dec 2026        Branch: main        Size: 45 minutes (35 building, 10 running)        For: CJ tries it in his own hands and picks; had its fresh look 23 Dec
Owner: agent
Result: -
Area: src/defender.js, src/movereal.js, src/tuning.js, src/panel.js, docs/stance-and-movement.md, tools/ (the staged run), tools/baseline.txt
CJ: look | its chat | On defence, run out at the man with the ball, hold L2 and keep the stick at him. Pause > L2 on defence has the four settings: As before, Lock on, Harder stop, Both. Run at him ten times with each. As before you always end in his chest; with Lock on you stop in front of him if you press L2 about 3.5 m out or more, with Both about 3 m; Harder stop only helps once you let the stick go. To close in after the stop, let the stick go and push again. Which feels like help, and does any feel like a leash?
Roadmap: line 2, fix what learning reveals (his feet and movement notes)
Born from: CJ's words
Why: CJ, 23 Dec 14:57: "i believe L2 should give a slight lock on/deceleration assist. this let's people run to a spot without overshooting and feel like the game is fighting against them. unless the deceleration is really not as bad as i read from your message. can we try it both ways and see the results"
Known (the Mediator, on a script: `node mediator/checks/l2-stop.js`, main at 306aa71; a defender of 75 quickness runs out at 4.9 m/s at a man who stands with the ball):
- Stopping takes 0.77 s and 2.0 m, with L2 or without: L2 does not brake. So to end at the guarding distance (`defGuard`, 1.3 m) he has to press L2 and let the stick go 3.3 m before his man, which nobody can judge. At 2.5 m or less he ends chest to chest (0.62 m), every time.
- With the stick kept at the man, L2 never stops him: always chest to chest. L2 also does not take him back out once he is too near.
- What L2 does today: `defStanceStick` (hips square, the stick moves him round the man, only within 4 m, `defStanceRange`, and in front of him) and `defStayAssist` (bends the stick toward the guarding spot; "it steers: a pull against your stick never slows you").
- The brake, 6 m/s² (`realDecel`, more or less with quickness), is about the best average of a real stop; the hardest moments measured are 8.5 (Harper 2022). From 4.9 m/s that would be 1.4 m and 0.6 s.
- The shape of the brake needs no work here: the recorded stops (127_20, 127_19, 127_18, 16_08, from about 4.3 m/s) lose speed almost steadily, at most a fifth of the top speed off a steady brake, and take 0.8 to 1.2 s, longer than the game does from the same speed (0.6). Keep it steady.
- CJ's rule for assists (`docs/design-principles.md`): they bend an input a little, never take it over, never make a body faster or higher than it is, and a slider can turn them off.
Question it answers: can I run out at my man, press L2 and end up in front of him, and does that feel like help or like a leash?
Could never produce: a guard glued to his man; a stop in no distance; help without L2.
Passes if: a person who runs out at the ball and presses L2 stops in front of his man instead of in his chest, whenever a body can still stop in time; it never pushes against his stick; and CJ can switch between today, lock on, a harder stop and both, and sees what each does in numbers.
Spec: (1) Two helps, apart from each other, each with a slider that can be 0. **Lock on** (`defLock`, 0 to 1, how much of it): while L2 is held and he is running at his man, the game sees when his body must brake to end at guarding distance in front of him, and brakes for him then, also with the stick still pushed at the man. **A harder stop** (`defLockBrake`, 6 to 8.5 m/s² for a body of 75 quickness, scaled as the brake is): while L2 is held and he is slowing, by himself or by the lock, he brakes that hard. (2) One choice to flip between them, easy to reach in a game with the pad: today / lock on / harder stop / both. (3) The lock only takes away speed toward the man, and only when his way would run into him: a run aimed past the man, beside him to cut him off, or round him stays his own and is not bent. (4) It never works against his stick: no drift back out while he pushes at the man; with the stick let go he may settle to guarding distance as today's L2 does (`defStayAssist`). (5) After the lock has stopped him, letting the stick go and pushing again at the man closes in; the same push held on does not. (6) It works from as far out as he needs to brake, so the 4 m may have to grow for this; the round-the-man frame itself stays within its 4 m. (7) It lets go as the stance does: the man is by him, passes, shoots, or L2 is released. R2 with L2 runs, as today. (8) He goes down into the stance as he brakes. The log says the speed and the distance.
Not allowed: moving him where he did not steer; more speed than today in any direction; help against a man who drives past; anything for bots yet (M192 takes it over).
Not in this task, and CJ is told: L2 away from the man with the ball (running to a spot off the ball, or to a shooter before the pass is there). If he likes this, that comes next.
Must not change: defence without L2; L2 with the ball; L2 off the ball; pokes, jumps and contests out of it; the guest online plays by the host's setting.
Switch: `defHelp` 0 today, 1 lock on, 2 harder stop, 3 both; 1 by default (the harder stop is more than a bot's body gets until M192, so it is not the default). At 0 the regression equals the baseline.
Pass lines (the Agent's, only what "Passes if" needs):
1. `defHelp` 0: the regression equals the baseline. `npm run check` once.
2. The one that fails before and passes after: the staged run-out, L2 pressed 4, 3.5, 3, 2.5, 2 and 1.5 m before a man who stands, stick let go and stick kept at him, at 0 to 3. How near he came at all, where he stands, how long until he stands. With the lock he never comes nearer than guarding distance (1.3 m, 0.15 either way) when his body can still stop there, and otherwise no nearer than the distance his brake needs leaves him; the presses that are too late for a body are named. This table is what CJ gets to see, in plain words: from how far out you can press and still be in front of him.
3. The same with a man who comes at him at a jog, and one who goes across: where he ends, no stop and start as the distance changes, his speed never changing faster than that setting's brake. A run aimed 1 m beside the man with L2 held: its way and speed as at 0.
4. After the stop the man goes at once, to either side, 24 starts: how often he gets by at 0 to 3; at 1 no more than a quarter less often than at 0 from the same place. The person lets the stick go and pushes again: he closes in. He lets L2 go: nothing holds him.
5. `npm run check:snapshot`. Looked at: strips of one run-out at 0 to 3.
Then push, set Waiting for CJ with `CJ: look | its chat | ...`: where the choice is, the table of line 2 in one or two sentences, and to run out at the ball ten times with each. Write his words under Results. Ask how it feels, never for a number.
For the check (the director's, never the Agent's):
a. `defHelp` 0 to 3 with a person on a script on defence, half-court 1v1 and 2v2, seeds 151 to 156: how often he is passed, how near he is at shots, pokes, fouls with fouls on.
b. Bodies of 1.75, 1.95 and 2.15 m, quickness 40, 75 and 99.
c. L2 pressed and let go quickly, L2 with R2, L2 as the man passes, shoots, picks up the ball; two men near each other.
Reading rule: line 1 exact. Stop condition: a man who drives is stopped clearly more often at 1 than at 0 by the assist and not by the place he stands in: say so and stop.
Expected in CJ's game: run at the man with the ball, press L2 when it feels right, and you end up in front of him in your stance.
Results (Agent): built, with CJ to try. Commit 605299a. Files: src/defender.js (`defHelps`, `defBrake`, `defLockStep`, `l2Tell`), src/movereal.js (the brake is handed in), src/tuning.js, src/panel.js, src/bugroots.js (generated), tools/l2-stop.js (new), docs. Outside the Area: src/menu.js, tools/menu-test.js and docs/menu-spec.md (the choice is a live row of the pause menu, Quick Game and online host; the spec says so as an exception), README, CLAUDE.md, STATE.
Settings: `defHelp` 1, `defLock` 1, `defLockBrake` 8.5 (6 = adds nothing), and one of my own, `defLockAim` 0.8 m: how far past his man the stick may point and still be a run at him.
1. `defHelp` 0: regression equals the baseline; at 1 it does too (the script has no person on L2), so the baseline is not re-recorded. As that proves little, four staged run-outs with L2 held (man stands or drives, stick let go or kept) were also compared with the code before: every place and every log line the same but the printed settings. `npm run check` once: passed, `check:snapshot` in it.
2. `node tools/l2-stop.js stand` (seed 7, 4.9 m/s), nearest he came, m:
   | L2 pressed at | 4 | 3.5 | 3 | 2.5 | 2 | 1.5 |
   |---|---|---|---|---|---|---|
   | stick kept at him, as before (the harder stop alone is the same) | 0.64 | 0.63 | 0.64 | 0.64 | 0.63 | 0.63 |
   | stick kept, lock on | 1.30 | 1.30 | 1.00 | 0.64 | 0.63 | 0.64 |
   | stick kept, both | 1.30 | 1.30 | 1.30 | 1.10 | 0.64 | 0.63 |
   | stick let go, as before and lock on | 1.32 | 1.32 | 1.00 | 0.62 | 0.62 | 0.66 |
   | stick let go, harder stop and both | 1.33 | 1.32 | 1.32 | 1.09 | 0.62 | 0.62 |
   Stick kept: stands after 0.95, 0.84, 0.77 s (lock on, from 4, 3.5, 3 m), 0.84, 0.73, 0.63 s (both); as before never stands. Too late for a body: under 3.3 m at 6 m/s², under 2.7 m at 8.5. Hardest braking 6.0 to 6.2 and 8.4 to 9.0 (today's code shows the same small excess at 0).
3. `move` (L2 at 4 m): a man who comes at 2.4 m/s reaches him in all four, there is no room to stop first; he meets him at 1.5 m/s with the lock and about 0 with both, against 4.9. Goes across: ends 1.37 m from him (lock on), 1.34 (both), 0.63 as before. Goes away: 1.46, 1.37, 0.64. No stop and start across; behind the man who goes away he eases to 3.9 and picks up to 4.1 once. `beside`: aimed 1 m beside him, way and speed exactly as at 0; at 0.9 m not (up to 0.36 m off with lock on, 1.0 with both).
4. `by`, he goes at once, 24 starts: from the same place he gets by 4, 4, 2, 2 times (at 0 to 3); straight out of the run-out 5, 9, 7, 5. So the lock does not stop drives; out of a run-out he was beaten more often with it, not less (small numbers, one script). `again`: held on 3 s he stays at 1.30; let go and pushed again he closes in to 0.63; L2 let go, the same stick runs into him: nothing holds him.
5. Looked at: `node tools/l2-stop.js sheet OUTDIR`, one run-out from 3.5 m at 0 to 3: he brakes and stands in his stance in front of his man at 1 and 3, chest to chest at 0 and 2. The stance is the one the game has, no lower. The pause menu row looked at too.
How it works where the Spec left it open: his man is read where he saw him 0.2 s ago, gone on as he was going; a man going across needs less braking, since he opens the gap himself; a new push counts as closing in only if it starts within 0.3 m of his place, standing.
Still wrong: a stick 10 degrees off his man still stops at 1.30, 15 degrees off at 1.08, 20 degrees off ends in his chest. The L2 frame turns any stick within 25 degrees (`defStanceSnap`) straight into the man inside 4 m, so at 0 even a run aimed 1 m beside him ends against his body; the lock leaves that alone because the Spec says a run beside him is his own. Proposal: settle what a stick 10 to 25 degrees off means, after CJ's try.
Also: the harder stop brakes harder before a cut too, as the Spec reads ("while he is slowing").
Not done: a real pad, whole games, 2v2, online with two browsers, other bodies, a run-out at 7 m/s. Only counted, not watched: lines 3 and 4.
CJ's words: -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M192: A guard runs out at you, presses L2 in time to stop low in front of you, and guards you from there
Status: Open        Issue: -        Opened: 23 Dec 2026        Branch: main        Size: 75 minutes (60 building, 15 running)        For: the third try at a guard who arrives (M179, M189), built on topic 09 of `lab` and on CJ's own idea of how; had its fresh look 23 Dec
Owner: agent
Result: -
Area: src/bot.js, src/defender.js, src/tuning.js, src/panel.js, docs/bot-iq.md, tools/ (the staging), tools/baseline.txt
CJ: wait | - | After you have picked how L2 stops in M193: the guard uses the same L2.
Roadmap: line 2, fix what learning reveals
Born from: the Results of M179 and M189, and topic 09; CJ's yes: "go for it", 23 Dec 14:54
Why: CJ, 23 Dec 14:54, on the plan that he slows down before he reaches you: "go for it. should be that he uses L2 to force the quick stop and initiate proper guarding, rather than just slowing down in time to reach the spot. dont you think?" And 22 Dec 20:38, "Yes" to guards who no longer act on an old picture after a catch.
Known (topic 09 on `lab`, researcher and checker, main at 9e3b863):
- **The cause, which the checker tried to break and could not:** he is still running out at his man, at 2.5 to 3 m/s, when he first sees him go (about 0.46 s after the catch). Only his speed toward the man counts: with that taken away he is passed 0 and 2 times in 36. 0.6 m more room at the same speed does nearly as much. So: too fast for how near he is.
- He plans his run to stop only just at his place, as if he saw at once what the man does (`guardArrives`, `src/bot.js`; `want`, `src/defender.js`, the same in Red 1's own guarding). He sees it 0.19 s late.
- **Bots never press L2 on defence** (`l2Stance` in `src/bot.js` is for studies only); Red 1's own guarding has no stick at all. What L2 does today for a person (`defStanceStick`, `defStayAssist`, `src/defender.js`): hips square to the man and never open, the stick moves him round the man, a slide at 65% of top speed (up to 10% more by perimeter rating), within 4 m of the man and while in front of him; past him it lets go. **It does not brake harder:** the brake is a body's hardest either way (6 m/s², Harper 2022), so from 3 m/s a stop takes about 0.5 s and 0.75 m. Pressed late, L2 cannot save him; so the moment he presses it is the point.
- Second, only once he comes slower: he reaches for the ball as he arrives, and is beaten by that. Not part of this task: count it (how often he reaches in the first second and is passed), and propose it if it matters.
- No causes: his plant foot; the extra room for a driver; his eyes alone. Softer brakes alone do not cure it (68 of 70 past him).
- `mediator/checks/new-guard.js` counts wrongly: it calls a guard "ahead" who stands 1.5 to 1.8 m to the side of the way to the rim, and a ball lost off a body in the first 0.6 s "stopped". Red 1's own guarding is beaten too, wide. Use the checker's staging (`lab`, `work/09-checker/stage.js`: 70 different starts, three ways to drive; its "wide or behind").
- A man who picks his line and ignores the guard got by 15 to 29 times in 36 with every cause taken out. That is fine: nobody wants a guard who cannot be beaten.
Question it answers: when I catch and go, is he still flying at me, or does he come under control and go with me?
Could never produce: a guard nobody beats off the dribble; a guard who stays back and gives the shot away.
Passes if: a guard runs out at a man with the ball, presses L2 in time to stop low and square in front of him, and guards from there: in front of one who stands, sliding with one who goes; a man who goes at once, while he still runs, gets by in about half the tries.
Spec: (1) The guard uses the person's own button. He runs out as fast as today, then holds L2: hips square, the stop, and from there the slide with his man. He gets nothing from it that a person does not get. (2) When he presses comes from facts he has: how fast he comes, how hard he can brake, how far off the man is, and that he sees the man go his reaction late. So he presses early enough that he can still answer when he sees it. (3) This holds from the moment he runs out at a man with the ball until that man is by him, passes or shoots: one press at the stop, held while he is in front, let go once to run when the man is getting by. No bobbing up and down. Guarding that did not begin with a run-out, off the ball and in transition stays as it is. (4) Both guards: one on a bot's stick (Red 2) and Red 1's own guarding, which has no stick today: give him the same stop at the same moment, and say how. (5) The facts win over the count: if they give 2 in 10 or 9 in 10, do not tune the moment until it fits; show it and say why. (6) It must be seen: he drops into the stance at the stop, as your own man does with L2. If L2 itself turns out to add nothing over planning the stop that early, say so plainly; it stays because CJ wants him to guard that way, but he is told. (7) The checker's staging becomes a tool in `tools/`.
**L2 is changing (CJ, 23 Dec 14:57; M193):** the guard gets the L2 CJ picks there, with the same help and the same brake as a person. If he picks a harder stop, measure this task with it and with today's brake.
Not allowed: a harder brake or a faster slide than a person's L2 gives; a fixed pause or slower legs; L2 held all the way out, or while running back in transition (CJ, 17 Dec 15:18); braking for a man who has no ball and gets none; more room for its own sake.
Must not change: how fast he can run, brake and see; a person's man; pokes by a guard who is set; `freshEyes`; standing still in front of a man who stands (M189).
Switch: `guardStance`, 1 by default; regression with it off equals the baseline.
Pass lines (the Agent's, only what "Passes if" needs):
1. Switch off: the regression equals the baseline. `npm run check` once.
2. The one that fails before and passes after, for both guards, on 36 starts not used on `lab` (not 101 to 140, 201 to 240, 931 to 933): the man goes after 0.1, 0.25, 0.5 and 1 s, to each side, by the checker's rule and with a line he picks himself. "Past him or wide" of all tries, balls lost in the first 0.6 s counted apart. Going at once: off nearly always, on between about 3 and 7 in 10. After 1 s: at least a quarter fewer than going at once. No moment in between at which he always gets by.
3. The man stands: run past him 0 times, as M189; the guard ends in front of him, square, no further off than his guarding distance is today.
4. The man shoots at once, after 0.5 and after 1 s: how near the guard is and what his hand is worth, off and on. No worse by more than a quarter.
5. The stance as he will see it: one press a run-out; how fast he goes and how long he is low above slide speed outside that stop (none); L2 while he still runs out before it, while he runs back, or with the man past him (none). On beside a guard who plans his stop as early but never presses L2. Older test: `node tools/catch-why.js --guard`. Strips of three catches a guard looked at.
For the check (the director's, never the Agent's):
a. `guardStance` off and on, eight games of 2v2, four of 1v1, four of 5v5; seeds 141 to 148; 10 minutes, IQ 100, `explore` 0.
b. The staged catch on 70 starts of its own, off and on: goes at once, after 0.5 and 1 s, stands, shoots at once; a guard on a bot's stick and Red 1's own.
c. A game: open drives after a catch, how open the shots after a catch are, points of both, pokes, balls lost, blocks, help.
d. What M183's check left open: his read a little too near at a check ball, turnovers in 1v1.
e. Six catches as strips, off beside on, looked at.
Reading rule: line 1 exact; the rest the spread over starts. Stop condition: a man who goes at once gets by in fewer than 3 or more than 7 of 10, or a shot after the catch is clearly freer: stop and show it, with the reason.
Expected in CJ's game: Red 1 and Red 2 run out at you, drop into their stance a step before you and slide with you. Go while he is still running and you often get by; wait and he is in front of you.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): topic 09 on `lab`, 23 Dec 2026: a researcher and a checker who tried to refute him agree on the cause.
CJ's game: -

## M194: He does not send his first bounce into the man in front of him
Status: Open        Issue: -        Opened: 23 Dec 2026        Branch: main        Size: 45 minutes (30 building, 15 running)        For: found by the long check of M187 (`lab`, 10, finding 1); the cause is measured, so start from it
Owner: agent
Result: -
Area: src/bot.js, src/tuning.js, src/panel.js, docs/bot-iq.md, tools/stall-find.js (only `NIGHT_OFF`), tools/baseline.txt
CJ: answer | mediator | Your team-mate and the bots you watch on Blue throw the ball away at about a third of their check balls: they sprint off the dribble straight into their man. The bot you play against hardly does it. May I have it mended, after the guard (M192)? I recommend yes.
Roadmap: line 2, fix what learning reveals
Born from: the Results of M187 and its check; a follow-up of a follow-up (M183, M187), so it waits for CJ's yes: -
Why: CJ, 22 Dec 20:47, "go for it" to bots who judge a check ball rightly. They now look rightly and then lose the ball by how they begin.
Known (main at 4e52fe2, `mediator/checks/check-ball-start.js`, bots only, seeds 73 to 75, and `results/10-check.md` on `lab`):
- Blue's bot at a check, his man 1.30 m off: he begins his dribble at a sprint straight at the rim (87 of 95) and loses the ball off his man's body in 29 of 95. In whole games 34% of his checks in 2v2, 30% in 1v1.
- **His look ahead is wrong about the man, not about himself.** At the first bounce he is within 0.01 to 0.17 m of where he reckoned to be and the ball within 0.11 m. The man is 0.45 m from where he reckoned: he takes him to move 0.15 m and he moves 0.6 m. So `roomy` (M102, `bounceDies`, `guardStep` in `src/bot.js`) finds room every time and never picks another way.
- The step M187 took away hid it: 0.95 m from his man he was inside `protectDist` (1.25 m) and began with his body between (L2). Forced to begin with L2 (`NEAR=1.6` in the script), with `lookStill` on: 4 of 47 lost. With `lookStill` off: 1 of 52. With L2 the man moves 0.14 m, where he reckons 0.22.
- With `guardArrive` and `freshEyes` off it is there too (12 of 26), so it is not M179's or M189's.
- Not checked: whether it happens at other starts of a dribble (after a catch, a rebound) with a man that near. Count it first.
Question it answers: does he see that his man will be in the way, or does he sprint into him?
Could never produce: a bot who cannot lose his dribble; a bot who always backs in.
Passes if: a bot who begins his dribble with a man right in front of him begins it where the first bounce has room (round him, slower, his body between), or passes or shoots; he sprints straight on only when the man really is out of the way.
Spec: (1) Find why the man goes 0.6 m, and toward the ball, when somebody sprints at him, and why `guardStep` does not know it. (2) Mend what the bot reckons there, from what a guard does, so that the ways he already weighs (`starts`, `aheadOf`) come out right. The choice stays his.
Not allowed: a rule "always L2 near a man" or a larger `protectDist` as the cure; a pause; a rule for check balls only; a change in the guard.
Must not change: M187 (he looks where he stands); a person's dribble; how the guard moves; a ball lost to a hand that gets there.
Switch: `startRoom`, 1 by default; regression with it off equals the baseline. Into `NIGHT_OFF` until the verdict.
Pass lines (the Agent's, only what "Passes if" needs):
1. The regression with the switch off equals the baseline; `npm run check` once.
2. `node mediator/checks/check-ball-start.js 73 1 1` and `74 1 2`: before 23 of 69 lost off his man's body, after at most 1 in 20; where he reckons his man at the bounce and where he is: within 0.2 m in the middle.
3. The same at his other starts with a man within 1.5 m: counted off and on, no worse. Older tests: `node tools/dribble-room.js`, `node tools/check-ball-case.js --person --look --gap 1.0`.
For the check (the director's, never the Agent's):
a. `startRoom` off and on, eight games of 2v2, four of 1v1, half court, four of 5v5; seeds 151 to 158; 10 minutes, IQ 100, `explore` 0. Blue and Red apart, and games with a coin for who begins.
b. Every start of a dribble with a man within 2 m: how he begins, how often the ball meets that man, and what becomes of the possession.
c. Turnovers, points a possession, drives, passes and shots at the check, how long he takes to begin.
d. A person in front of him who stands, who walks into him from 1.3 m, and who steps to the ball, on both sides.
e. Six starts as strips, off beside on, looked at.
Reading rule: line 1 exact; the rest the spread over games. Stop condition: he drives less than three quarters as often, or stands with the ball longer than before: stop and show it.
Expected in CJ's game: after a check your team-mate dribbles round his man or covers the ball, and no longer runs it into his man's shins.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M181: Before he shoots he sees where the men around him will be, not only how near
Status: Open        Issue: -        Opened: 22 Dec 2026        Branch: main        Size: 65 minutes (55 building, 10 running)        For: had its fresh look 22 Dec; the second follow-up of M172, with CJ's yes; after M179, because it reads where guards get to
Owner: agent
Result: -
Area: src/bot.js, src/tuning.js, src/panel.js, docs/bot-iq.md, tools/catch-why.js, tools/stall-find.js (`NIGHT_OFF`)
CJ: wait | - | After M192 (the guard) and M194 and their checks: the same file, and it reads where guards get to.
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
