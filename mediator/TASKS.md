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
7. **Check the evidence itself**, not the summary: the diff, the files, the numbers, the pictures. A comparison tool is trusted only after it shows zero against itself and fails on a known-bad case. **For movement it must also pass what CJ called good** (24 Dec 01:10): a test that finds a fault in Pivot 1 or in a clip he praised is wrong until shown right.
8. **Verdict:** the commit with it takes the task's bullet out of `docs/STATE.md` "Now" and its switch out of `NIGHT_OFF`. When his game disagrees, write it under the task and in `docs/review-lessons.md`.
9. **Nothing CJ asks for is lost.** Every request goes into `docs/asked-for.md` the same turn, in his words with the date, and leaves it only as a task or by his dropping it.
   His ideas come in chat; in the "Ideas for the Mediator" list of his "ZBall briefing" doc; and on the branch `ideas` (one file an idea in `new/`). Look in both places at the start of every chat, and in `ideas` each time you pull. Copy each word for word onto the list, move the file to `taken/` with a last line `Taken: <STATE> | <what is done about it> [M numbers]`, and push that to `ideas` only. After every commit that writes, starts or closes a task from an idea: `python3 mediator/checks/ideas-status.py <checkout of ideas>`, and push. An idea in the briefing doc moves to its Taken table. An unclear one becomes an `answer` line. Never reword, never delete; an idea is something to write down, not an order. Before telling CJ where things stand: both places first, and name each idea taken since the last time.
10. **"Passes if"** is one plain sentence: "this passes if ..., because you said ...".
11. **Two misses, then outsiders.** Not done twice, or turned down by CJ twice: no third build. The Mediator writes a blind brief with the claim, the raw evidence and its concerns; two fresh chats argue for and against; the next task is built on what they agree on.
12. **Two ways before a big build.** Where nobody here has built such a thing before and there is more than one known way, two rough trials go up on `lab` first, he steers both, and only then a task is written (M191 cost a day on the first way that came to mind; Trial A was there in half an hour; 24 Dec 00:14). **A way turned down for a reason comes back the day the reason is gone:** this one was turned down on 14 Dec for want of recordings, they were there on 15 Dec, and it was tried on the 23rd. So whoever turns a way down writes the reason, and whoever changes what it rests on looks for it. **Every task has a size** in minutes, the Agent's working time with its quick tests, set from a count of the work and from past tasks.
13. **New switches are on by default**, finished or not, so CJ can play it. **He gets no sliders and no list of settings to find the right one in** (23 Dec 23:40; `docs/DECISIONS.md`): one finished thing, or A and B that clearly differ. **A page he plays** goes into his folder ZBall > Play now as it is published (`move_to_folder`, id 24abe636-8cc7-4d99-ad8f-8d7460c96209), a new version over the old one; once he has judged it the Mediator moves it to ZBall > "Trials, done" (f919e1e3-1f53-477c-babe-3b83742eb951). (24 Dec 01:49: "the artifacts dont have a home, so the ones i use get filled in with the ones each of the tasks generates")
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

**In the middle of:** **CJ's first aim, 24 Dec 01:19: "even if we have to pause half the game to get this man in in some capacity, we'll do it".** The new man (**Trial A3**, M197, Done 24 Dec: branch `motion-oneshot`, `tools/motion-oneshot/man-a/`, commit 882d6f1; **since 02:46 Trial A4**, commit a9f5156, with the **ordered** 180, M196 Done; its ball is M199 (start); the ball from topic 23 (**trial F, the one that waits**, CJ 24 Dec 02:34; next task after M196 and the check of topic 23: F's ball on A4, with A3's tags so the crab walk goes, his long strides kept, and what F is weak in measured there: side to side every 0.45 s it answered 68% of the throws, E 82%, C 77%; his hand change that waits for a good moment stays, he likes it, but in the code a second press before the change takes the first one back (`swap` toggles `b.want`), so mashing cancels itself: 44 of 64 done at four presses in a row; say what happens there and let him feel it); topic 24 was begun on A2, so A3's tags still have to go into what it finds) goes into the game before anything else; topic 24 on `lab` finds the shortest way and tries the first step (Practice, CJ alone). Until then nothing is started that is about how men move: M192, M194 and the bot tasks behind them are held, M195 (running) may finish. M178, the old port, is rewritten from topic 24. M191 (the new body: start, stop, turn round) is **Not done** (23 Dec 23:02): too polite, a stick thrown side to side does nothing, and most of what shows between two moves is a sum. Topics 11, 12 and 13 on `lab` come first, and no build of the body before them. M187 is Done (23 Dec 21:32); its check found that Blue's bot throws away a third of his check balls, and M194 mends that (CJ's yes, 24 Dec 00:49), after M192. M189 was Not done (23 Dec), the second miss on a guard who arrives; topic 09 on `lab` found the cause, and M192 is written on it, with CJ's yes and his way of doing it (he presses L2 to stop and guard, 23 Dec 14:54). M193 (L2 helps a person stop) is Not done, 23 Dec: Both feels best and is taken, but he creeps on after the stop and nothing in his body says stop; M195 (start) mends that, then M192. His "floaty" is wider than L2: he starts at about 30 m/s² and stops at 6 (`docs/asked-for.md`, first line); at Braking 9 it is "still floaty" (23:45): a movement has to do the stop, not a brake (`docs/DECISIONS.md`). M195 only ends the creep; it will not cure that. The research of 23 Dec (topics 04 to 08) is read; what each later move takes from it stands in the order below.
- **The new body (what he cares about most).** On 23 Dec 02:41 he feared "another infinite loop of "not good try again" because our comparison data is nonexistent"; since M188 there is a real player, and "M188 has made me feel hopeful again". The recordings take our man's place in the sandbox, one move a task, on the branch `motion-oneshot`; the formula man is not shaped once more. Each is steered and judged by CJ in its own chat, which worked better than any check. The order:
  1. M190, the jog: **Done**, 23 Dec ("near perfect"). Standing and starting are a plain fade there.
  2. **M191: start, stop, turn round: Not done**, 23 Dec (verdict in the archive, with his three points counted). My mistake was the order: quick changes were put off (3 and 6 below) and played by a stand-in made of one calm turn. **So 3 and 6 are no longer later moves: quick changes, the feint and a low ready stance come together with start, stop and turn.** How: topics 11 (the computer searches all recordings for the best next piece) and 12 (hand-picked moves joined only by recorded ones), each with a page he steers without being told which is which; 13, more recordings. He picks by feel, then I write one task. **State, 23 Dec 23:55:** 11 is done and checked, 12 and 13 too; he steers A and B now and is not told which is which. Both lack the same thing, a man who plants and goes back: they brake upright and turn. **So the first move of the next build is his 180** (23 Dec 23:45). 13 found it, free with the source named: ACCAD Female1 C17 "run turn around" (in 3.4, out 3.8 m/s, hips down to 60 cm, the leg out in front: his words, looked at by me), Male1 C17 (2.7 in, 3.6 out, one foot down 0.53 s), the 135s of Male1 C16 and C13 and Male2 C13; the football set, legs only, in at 5.5 and out at 4.3 for how deep and how long at speed. For cuts and side pushes Male2 C14 and C11, Male1 C24 and C25. **24 Dec, 00:20: all three checks are in and hold up with warnings (times in 13 are not the file's own; Male1's leg lengths wander). M196 is written on it and waits for the swarm on set moves, topics 14 (into it), 15 (out of it), 16 (what stays calculated, who leads) and 17 (for, against, referee), which CJ asked for at 00:10.** When `results/17-verdict.md` is there: go over M196's Spec, put it to start; side to side comes right after it, by the same way. **14, 15 and 16 are in and checked (24 Dec 01:00); the referee (17) is next, and CJ steers both pages without being told how A, B and C work or which one the researchers like.** What M196 takes from them so far: get in on a foot, not on a clock; the game leads while he brakes, the recording from the leg going out to the push, then the game again; head and arms may stay calculated; the foot he stands on is held on the way out; while he is locked only head and shoulders answer the stick. **CJ on the way out (page of 15), 24 Dec 01:07: "first impressions, no overthinking, A ranks first, B ranks second, and C is like runner up instead of a true third. the differences are likely smaller than that, but that's the pure vibe check".** A is the plain mix over a quarter of a second, which its researcher called out for the sliding foot (26 to 56 cm) and its checker for a hand that flies up; C holds the foot and is slower. So: A's movement and timing, with the standing foot held and the hand mended, quickness before a perfect foot. 01:07, on all three: **"the transitions in each feel crazy good though. you can wiggle in between a choice and it feels like it comes out of it when it should"**: the moments at which he holds on and lets go (15 and 70%) are right, keep them. 01:13, on the ways in (page of 14): "they all feel identical except in B, he appears to decide quicker out of an animation. he'll start a middle t ransition animation instead of launching into the full one": B is the mixed last step, a recorded step between the jog and the turn; topic 22 brings it to A2's man. 01:08: "A gets stuck in a defensive crab walk as the major flaw", then "actuall they all do if i enforce it. C just did an awesme back spin out of a crab walk" (keep that spin): the slide clips again, M197's tags are for that; its review tries for it. **The referee (17) is in, 24 Dec 01:10:** a set move for the 180, yes; for every hard change, no (starts and side cuts already work in Trial A, the rest has no recording); not quicker than Trial A, and with a pad's stick 0.25 s late until mended; open: does the search find the 180 by itself, or does a rule order it. Topic 22 builds both behind letters, with his way out and the foot held; its result rewrites M196. **RoboMoCap is no use** (21, its check still to come): slow, upright, careful people. What is left for more recordings: record the list of topic 20, or the paid basketball pack (topic 13); his call once he has steered A2. To settle: with a pad's stick (0.1 s) the 180 came 0.3 s later than with a key and the window before 15% was only about 0.05 s; nothing was tried on getting into it from A's own pool; no way in was tried on A's man by topic 14. **RoboMoCap is open to the research chats since 24 Dec 00:56** (CJ approved the environment the director asked for); topic 20 was done a minute before, so topic 21 opens it: Trial A3. Topic 20 (its check still to come): ACCAD's turns take poor joins in the turn back from 24 to 3%, side to side only partly; page "Trial A2", https://claude.ai/artifact/53eE9kzfAZLTpiqaCpzc6m; **CJ, 24 Dec 01:11: "trial A2 is pretty much better in every way than Trial A": A2 is the man from here on;** a list of ten recordings, all by one person, is in its conclusion. **For any site a research chat needs: the director asks for it, CJ approves on the prompt.** **The ball: C's way** (CJ, 24 Dec 01:15: "ball trial C wins. he would probably get caught for carrying though"; "trial D is good at being twitchy, although he double dribbles a ton"): body searched, ball and arm worked out. Topic 23 mends the carrying and lets the ball have a say, in two versions he steers (E and F). **Also up (24 Dec 00:40): 18 and 19, two ball trials he steers without being told how they differ (rule 12), and 20, A with more recordings.** M197's pool takes over what 20 finds. **CJ on Trial A, 24 Dec 00:14: "huh yeah trial A is kinda sick. why didn't we do that before our garbage task".** Then, B steered too, 00:15: "trial A, no question". **The new body is A's man from here on** (`lab`, `work/11-researcher/`: every recording in one pool, the best next piece looked for many times a second); M191's hand-joined man is history, his clips stay useful. **M197 (start) comes first: the pieces get tags that lean the search and never shut anything out (CJ, 00:21), so that he does not run about in the L2 stance;** it also brings A's man into the sandbox. What A lacks: results 11 and its check (upright 180; standing up tall in side to side at 0.6 to 1 s; a stop that does not end ready).
  3. Tight turns and sharp cuts. Of the old ones only 102_03 is plain movement. New (topic 05): 16_42 and 16_41 (left 90), 16_44 (right 90), calm even arms, slow to 1.6 to 1.8 m/s; 127_15 and 127_11 (left 50 to 60 at 4.2 m/s and more), 16_52 and 16_51 (left 90), 16_54 (right 74), all bends over two to four steps. No cut on one hard step in CMU; ACCAD's "Run turn left/right 45, 90, 135" are the next to open (its site answers now).
  4. The run. New (topic 04): ACCAD Male1 C3 "Run" (5.0 m/s, two whole strides, a man near our size, first), Female1 C3 (5.5, wide arms), Male1 C22 (5.7, holds a box: legs only); up to speed 127_06, 104_54, 127_03. **Nothing free holds 6 m/s or more**: a sprint has to be stretched from these, recorded or bought (his call when it comes).
  5. Stance, slide and defensive zig zag. New (topic 06): 102_28 stays best (begins, changes side three times, stops, rises), 102_23 for in and out; ready stance 140_07 and 140_06 (low hands); hips opening from backwards ACCAD Male1 and Female1 C9 (right), Male2 C9 (left).
  6. The feint and the flicked stick (FG1 to 3), with a goal for his eyes, so that a flick moves him across and does not turn him round. CJ: "our man has no context of purpose".
  7. The pivot. Feint clips 5 and 6 as catch, look, bring across, go (likely catches; topic 07). Right foot: 102_15 in reverse, else a mirror of 102_29. With the ball in the recording (BallPlay-M, may be sold): catches 013, 017, 016, on the move rebound_11; a chest pass `016pickle_chestpass`; lay-up 013_008 (both hands). Catch into a shot only 86_14, standing. No dunk, no block, no step into a shot.
     Traps: person 139 (= 77) is recorded at 60 pictures a second, like 141 and 143; 88 most likely too.
  8. M178, the port into the game, rewritten for the new body first.

  What each clip is good for, in his words: M188 in the archive, "CJ, move by move"; his ideas for later: `docs/asked-for.md`. Pages: https://claude.ai/artifact/6Poj2zzWRfz5BDHN5rbgTU (real beside ours; M190 publishes there), the old sandbox https://claude.ai/artifact/YKvRhPiESZ7ob19jEePaQg.
- **The tasks that share src/bot.js**, one at a time, each after the check of the one before is answered: M192 (the guard, after M195, which is defender.js), M194 (his first bounce; after M192, because it reckons how a guard moves), M181, M185, M154, M170 (rewrite it first with CJ's catch answers of 21 Dec 23:47), M111. M179 and M189 are both Not done and both live: a guard sees right and stops at a man who stands, but catching and driving at once beats him most times (109 of 140 on topic 09's starts; about half before the two). Red 1's own guarding is beaten too, wide: my count missed that. M181 and M185 also wait for what he says about the swarm build: its `contestHand` and `shotPhys` change what they build on.
- **The swarm build (`all3`).** Everything is on the branch `swarm` (`SWARM.md`); CJ may delete the old repo and its chat. He plays it at https://claude.ai/artifact/BVocqJfFGbVmr3ZTQ8xoRd and jots thoughts; they are saved in `docs/asked-for.md`. Pieces come in one at a time, picked from what he feels; no round 4. My pick for the first: real bodies together with `planBody` (the cool passing and the hard stops he liked). Its own warning: too many open dunks in 5v5 with `planBody`. The question for him before shots by physics: does a miss feel fair?
- **After five builds checked the new way, one line each** (time against Size, the check's setup, what CJ, the Mediator and the checker each found):
  1. M183: 28 minutes against 35; setup 1 minute, check 25. CJ: nothing yet. Mediator: Red's bot shoots over him at every check, jumping halves the chance, hands up does nothing. Checker: the same from 472 checks, the step into his man, blocked dunks for Blue's bot, scoring up a quarter, a freeze with fouls on.
  2. M187 (check up 23 Dec, 15:20): Mediator, seeds 5, 6, 71, 72: a person who stands (0.8, 1.3, 2.0 m off), steps up, side-steps or backs off at the check: he moves 0.00 m on against 0.36 off, faces the rim, looks as long (0.38 s); pressed, he passes 7 times in 13 where he always shot. After catches 10 of 258 stand still over 0.1 s (2 of 280 off), at most 0.26 s, first act no later: no freeze. (`mediator/checks/check-ball-person.js`.) 28 minutes against 30; setup 1 minute, check 36. CJ: nothing yet. Checker: Blue's bot loses the ball at a third of his checks (3% before), which neither the Agent nor the Mediator had seen: **a use against a person says nothing about bots against bots, so a change to a bot's ball also gets one bots-only game off and on before "it holds".**
  - M179 and M189 failed in the Mediator's own use, so no check was spent: 55 minutes against 35. M188 only measured, M190 is the sandbox's: no check. M191 the same, Not done: about 105 minutes against 90; its Agent's checks threw the stick over at once and never set him beside the feints, so they passed what CJ felt in a minute. M193, Not done: 16 minutes against 45; CJ: floaty; Mediator: he creeps on for 1 to 2 s after the stop.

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

## M198: Trial pages write down CJ's pick themselves
Status: Ready for review        Issue: -        Opened: 24 Dec 2026        Branch: motion-oneshot        Size: 40 minutes (30 building, 10 trying)        For: a tool, only for trial pages; nothing on `main`, no build check. Can run beside other tasks: new files
Owner: agent
Result: mostly | The buttons work and a marked moment comes back exactly; only the real presses on claude.ai are left, because no script may press there.
Area: tools/motion-oneshot/trial/ (new, on the branch motion-oneshot; how to use it stands at the top of its file, because M199 has docs/mocap-pipeline.md)
CJ: -
Roadmap: none, because it is how every next step of the new man gets judged; CJ's yes: "if you think it's worth it. i like what we've done here with varying trials", 24 Dec 02:41
Born from: CJ's words
Why: CJ, 24 Dec 02:40: "you know i just realised im doing this exact same thing with my tank model. we built "this or that" and i've been going through that, then it writes some results"; 02:41: "you have the data, and you haev the points you're trying to fill in, i just press the button like a good monkey and watch data go up"
Known:
- What trial pages gave on 23 and 24 Dec: two or three men behind letters, first feel in a line, typed in a chat. That decided Trial A, A2, the ordered 180 and ball trial F. What was lost each time: which moment he meant. "hands up trying to be skinny to pass through a screener" took the Mediator a search through strips and a guess (102_22, right in the end).
- A published page can keep data (`describe_capabilities`, `db`), and a chat with the artifact tools can read it (`db_query`). Not tried in ZBall yet.
- The men are stepped 120 times a second from the stick alone and give the same picture for the same stick (`page-same.js`), so a saved stick is a saved moment.
- He plays with a pad; button 0 swaps the ball's hand on ball pages, L2 is the stance. In the game the touchpad marks a glitch.
- "In the game 1" died on claude.ai and ran everywhere else (24 Dec 02:14): try it as it is served there.
Question it answers: can I just play and press, and you know what I meant?
Could never produce: a reason why; numbers for how good a man is.
Passes if: CJ plays two men without knowing which is which, presses, and the Mediator reads his pick and sees the marked moment again, without a word typed.
Spec:
(1) One small file a page includes, given a list of men (name, how to make him, how to step him). It draws: the letters, "This one", "That was weird", and one line for words if he wants to. On the pad: left and right on the cross change man, up is "This one", the touchpad click is "That was weird". Small, out of the picture's way, nothing to set.
(2) Letters are drawn by lot once a page and kept with its data. Nothing on the page tells which is which; the reading tool does.
(3) "This one" saves the letter, the time, how long he had each man and how often he changed. He can change his mind; the last one counts, all are kept.
(4) "That was weird" saves the man, his state 6 s back and the stick (and buttons) of those 6 s, 120 a second. A short "saved" shows on the page.
(5) A reading tool: from the saved data, the picks with names, and for each weird moment the strip (`strips.py`) with the recording's name under each picture.
(6) Without the store (no answer, not signed in) nothing breaks: he plays on, and the page offers the same data as text to copy.
Not allowed: sliders, scores, a rating of one to ten, a question that stops him while he plays; saving anything but what (3) and (4) name.
Must not change: how any man moves.
Switch: none (a tool).
Pass lines (the Agent's, only what "Passes if" needs):
1. A private test page with Trial A3 and A4, published, opened as claude.ai serves it with `RTCPeerConnection` taken away: every button and pad button pressed by script; the picks and two weird moments read back with the artifact tools. If the store cannot be reached from a script, say so and let CJ press once.
2. A saved moment played again: 0 joints apart from what was on the screen.
3. The strip of one weird moment, looked at.
Reading rule: line 2 exact. Stop condition: over 60 minutes, push what works: (1), (2) and (3) are worth having without (4).
Expected in CJ's game: nothing. The next trial page has the buttons.
Results (Agent): commit `715219e` on `motion-oneshot`, new files in `tools/motion-oneshot/trial/` (`trial.js` the file a page includes, `men.js`, `build.js`, `page.html`, `read.js`, `check.js`, `pages/test-a3-a4.json`, `example-weird.jpg`); how to use it is at the top of `trial.js` (it stood in `docs/mocap-pipeline.md` in `3fe01b0` for a few minutes; taken out again, as M199 has that file). No man's file touched.
- **The test page:** "This or that", private, A3 and A4 behind letters: https://claude.ai/artifact/3j9snnYYu4BGAhPQTR8gEN (slug `1614fc49-2f1d-46eb-922c-7d0633d62b1b`). To read it: `db_list`, collection `trial`, `as_file`; then on `motion-oneshot`, in `trial/`: `node read.js pages/test-a3-a4.json THAT-FILE OUT-FOLDER`. The file's `order` tells who is who, so let CJ pick first.
- **Line 1, partly.** On claude.ai itself, signed in on CJ's computer: the page opens and runs, and its lot was written to the store and read back with `db_list`. No press was made there: Claude's browser tools may not click on claude.ai. Every button, mouse and pad, was pressed by script in the local copy of claude.ai's viewer with its stand-in store and `RTCPeerConnection` taken away: 2 picks, 3 weird moments, the words and the lot kept, 0 errors, all read by `read.js` with the men's names. **Left: CJ plays and presses once on the page above, and the Mediator reads it.** The pad's touchpad click as button 17 is from the standard list, not tried on his pad.
- **Line 2, met.** `check.js`, six weird moments (three plays, both men, 3.9 to 6.1 s, 12,798 to 19,899 joints each): 0 joints apart from what was on the screen, played again in a fresh Chrome. The judge can fail: the stick 0.001 off in one place puts over 10,000 apart. In node instead of Chrome they are off by at most 6e-13 cm (its sine and power differ in the last bit), so `read.js` uses Chrome where there is one. If CJ's browser is another version than ours the same tiny difference is possible; a record cannot show that.
- **Line 3, looked at:** `example-weird.jpg`, 60 pictures, the recording's name under each side picture, the front view below it; the stops and turns can be followed.
- **Without a store** (none, and one that refuses): he plays on, "Not saved: copy as text" gives the same lines, `read.js` reads them.
- **As built, where the Spec left room:** a moment starts 6 to 6.25 s back, or where he took that man, if that is later. The other man comes on where the first one stood, facing the same way, from a stand. The page waits up to 3 s for the store on the first visit, for the lot. A moment is 2 to 9 KB.
- **Not done:** the game's checks (`npm run check`, the regression), as nothing on `main` changed. A page with a ball was not tried: it has to give `trial.step` all the man's inputs. Nobody has felt the buttons with a pad in hand; I looked at stills only.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M199: The ball on Trial A4: trial F's dribble in the man CJ picked
Status: Ready for review        Issue: -        Opened: 24 Dec 2026        Branch: motion-oneshot        Size: 90 minutes (70 building, 20 measuring)        For: big; the last piece before he goes on the real court; only the sandbox, nothing on `main`; no build check. CJ steers it in its chat
Owner: agent
Result: mostly | The ball is in A4 and stays with him, the 180 too; he still loses it now and then on a wild stick, and at a throw every 0.8 s he answers fewer than F.
Area: tools/motion-oneshot/man-a/ (on the branch motion-oneshot; the ball in files of its own), docs/mocap-pipeline.md
CJ: look | its chat | Trial A5, https://claude.ai/artifact/YK7BThaVqSf86gkDXzN9zf (private to you). Dribble about, spam the hand change, throw it right back, try to lose it; then take the ball away (B, or O on the pad) and run. Something looks off: touchpad click, or "That was weird". Is this the man, with the ball, that you want on the real court?
Roadmap: line 2, fix what learning reveals (his feet and movement notes)
Born from: CJ's words
Why: CJ, 24 Dec 02:34, on two ball trials behind letters: "E is slinky as hell, and F likes to do long strides, they both get into crab walks a bit, but i think i prefer F overall"; 02:39: "yeah if we remove the crab walk it's heavy leaning F"; "if i consisntely press A to swap hands during moves, it just automatically smooths itself out. he wont swap until it seems reasonable to do so". 02:46, on Trial A4, which has no ball: "there's a few dribble move animations thrown in there still where his hand is clearly dribbling". 01:15, on trial C: "he would probably get caught for carrying though"
Known:
- The man: Trial A4, commit a9f5156, `tools/motion-oneshot/man-a/` (tags in `clips.js`, the 180 in `man.js`).
- The ball: branch `lab`, `work/23-researcher/`: `hand.js`, `ball-trial-ef.html` (F is version b, `wait`), `make-man3.js` (the ball's say, `nearCost`; seven pieces of real dribbling, `pool3.js`). Results 23 and its check. The body is searched, the ball and the arm on it are worked out; the hand can push only, never pull.
- Both E and F are built on A2, where the crab walk is from; A3's tags took it out without cutting a piece.
- Why the hand dribbles air: player 102 had a ball that was not recorded. His feints and starts are pieces CJ calls "great" and "fantastic": the body of them is wanted, only the ball arm gives it away. With a ball in his hand that same arm is right.
- **Faults of F the check found:** after a cut or a stop the ball comes up to chest or shoulder height for 0.3 to 0.5 s and goes along with him, highest 1.33 m (the real player 1.24 to 1.26, in a run only); with a hand change pressed every 0.3 to 0.8 s a forearm is over 1 cm too long 6.9% of the time, 8 cm at most; hidden help bends about 1 flight in 5 there, 84 of 1,163 by over 30 cm and 23 by over a metre; the ball now and then through a shin or thigh.
- F answers fewer throws side to side every 0.45 s than E (115 against 148 of 192). CJ was told, and kept F. Not to be mended at the price of the long strides.
- `swap`: a second press before the change takes the first one back; four presses in a row gave 44 of 64 changes.
- Help is allowed, small, capped and unseen (`docs/design-principles.md`, 11).
- The 180 is started by a rule and holds the search for about half a second. Nobody has tried it with a ball.
Question it answers: is this the man, with the ball, that I want on the real court?
Could never produce: a shot, a pass, a defender, a sprint; a ball another player can touch.
Passes if: with the ball CJ finds F's dribble in A4's body, no crab walk, his long strides, and a 180 that keeps the ball; without it nobody dribbles air.
Spec:
(1) F's ball, hand and say into A4, as files of their own, with the seven dribbling pieces, tagged as the rest are; without the ball those seven are dear, and rule (2) holds for them too. **His long strides stay:** they are why CJ took F. The page has a button that takes the ball away and gives it back.
(2) **The ball arm belongs to us, always.** With the ball: as in F. Without it: wherever the piece on the screen shows a dribbling arm, that arm swings as a free arm does at that speed (the other arm, half a stride on, or what suits better), let in and out as a turn, as A4's arms are. The body, legs and other arm of the piece stay. No piece is cut or made dear for this, unless the arm cannot be mended in it.
(3) The 180 with the ball: thrown right back he keeps his 180, plant and all, and the ball goes along: in the hand or one bounce, never left behind. He may start it later for the ball, by F's way of waiting, at most 0.3 s after the stick.
(4) Without L2 the slide stays out, with the ball as well as without.
(5) The hand change is F's, to the letter: it waits, is never forced, and a second press takes the first back. CJ likes how it plays.
(6) After a cut or a stop he does not carry it along: the ball stays under his shoulder, and is not held over 1 m high for more than 0.2 s while he moves on. No arm is drawn longer than it is: the hand lets go or the trunk goes with it.
(7) Help no larger than F's; no flight that is not as good as lost bent by over 30 cm.
(8) His easy stand no longer starts the same half second over and over (F1_C18, 127_17): a longer piece, or he stays in it.
Not allowed: sliders; E's leaning in place of F's waiting; tuning A4's starts, jogs, cuts.
Must not change: A4 without the ball, but for (2) and (8).
Switch: none (the sandbox).
Pass lines (the Agent's, only what "Passes if" needs):
1. Before any change of his: F's ball in A4 beside F's own page, the same stick: what is lost, helped, answered. This is the "before" of the rest.
2. With the ball, 20 minutes of random stick with a hand change every 0.3 to 0.8 s, and the cases of topic 23: lost no more than F (1 in 40 tries of 20 s); pull under 2%; no down and up in the hand; sideways travel without L2 (counted from the drawn body: hips over 0.5 m/s, 50 to 130 degrees off the way they face, `work/23-checker` and 22-check have such counts) no more than in A4 without the ball plus 3 points, no stretch over 0.5 s. Length of his steps in a run and in side to side beside F's, same stick: no shorter than 5%.
3. 60 throws right back with the ball: plants at least 55; ball kept 60 of 60; how long he waits for the ball, at most 0.3 s; halt and 3.5 m/s at most that much after A4's without a ball (0.70 and 1.36).
4. Without the ball: strips of every piece of player 102, and of the seven, that comes up under an easy and a quick stick, before and after: no hand pumps. `pool-joins.js` no worse than A4 (1.05, 2.15, 3.34) by more than 0.15.
5. After cuts and stops: highest ball under his shoulder, held over 1 m for at most 0.2 s; longest arm at most 1 cm over; flights bent over 30 cm only where the ball was as good as lost, with their number. What does not get there stands in the Results with its size.
6. Looked at: strips of side to side, thrown back, a stop, a start, with and without the ball; ten seconds with keys.
Then the page "Trial A5", private to CJ, in ZBall > Play now, with the buttons of M198 if they are in, else as it is; `CJ: look | its chat | ...`: dribble about, spam the hand change, throw it right back, try to lose it; then take the ball away and run. His words under Results.
Reading rule: random sticks need the same seeds before and after. Stop condition: if the 180 cannot keep the ball in 60 minutes of trying, he turns with the ball as F does today (no ordered 180 while he has it), the Results say so first, and CJ steers it like that: then the 180 with the ball is a task of its own.
Expected in CJ's game: nothing yet. In the sandbox: A4 with a ball he handles the way F did. If CJ likes it, he goes on the real court next.
Results (Agent): 24 Dec. Commit `88ad46a` on `motion-oneshot` (`031b5b9` only names it for the reader); nothing on `main` but this text and my line in `docs/STATE.md`. In `tools/motion-oneshot/man-a/`: new `ball.js`, `clips-ball.js`, `pool-ball.js`, `arms.js` and what builds and checks them; `man.js`, `page.html`, `build-page.js` changed; `docs/mocap-pipeline.md`, last section, says how it works. Page: Trial A5, https://claude.ai/artifact/YK7BThaVqSf86gkDXzN9zf (ZBall > Play now), with M198's buttons. Strips, looked at: [with the ball, F on top](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/a5-ball.jpg), [arms before and after](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/a5-arms.jpg).
"Random" is 60 tries of 20 s with a hand change every 0.3 to 0.8 s, the stick of 23-checker (seeds 9001 + 613 i, i 0 to 59); "cases" are topic 23's, 176 tries. My own count from the picture (`ball-check.js`), the same for all, so F's numbers differ a little from its check. "Before" is F's ball in A4 with nothing else changed (line 1).

| | F's page | before | A5 | A4, no ball |
|---|---|---|---|---|
| lost, random / cases | 1 of 60 / 0 of 176 | 2 / 0 | **2 / 1** | - |
| the hand would have to pull, random | 1.6% | 1.3% | 1.5% | - |
| down and up in the hand, random and cases | 0 | 0 | 0 | - |
| flights helped, random / cases | 22 / 4.3% | 27 / 6.2% | 8.5 / 1.4% | - |
| bent over 30 cm though not lost, random / cases | 52 of 1,756 / 0 | 66 / 3 | **16 of 1,709 / 2** | - |
| the same, as good as lost | 83 / 5 | 103 / 18 | 43 / 6 | - |
| held over 1 m for more than 0.2 s while he moves, random / cases | 43 / 347 times | 46 / 413 | 0 / 0 | - |
| highest ball in the hand | 1.33 m | 1.37 | 1.08 | - |
| an arm over 1 cm too long, random | 6.6%, 11 cm | 7.6%, 14 cm | 0 | 0 |
| sideways without L2, random / cases | 13.6 / 10.1% | 8.8 / 8.9% | 8.0 / 8.4% | 7.3 / 6.8% |
| stretches of it over 0.5 s, random | 79 | 12 | **12** | 11 |
| step in a run, random / cases | 1.27 / 1.37 m | 1.26 / 1.36 | 1.27 / 1.36 | 1.25 / 1.36 |
| throws answered, side to side 0.45 / 0.8 s | 135 of 224 / 108 of 112 | 133 / 83 | 135 / **77** | 200 / 92 |
| to 3.5 m/s, starts / all cases | 0.57 / 0.68 s | 0.56 / 0.68 | 0.56 / 0.71 | 0.56 / 0.63 |

- **Line 2, mostly.** On 120 tries he lost it 2 times, both in the first 60 (F in its 60: 1): the line of 1 in 40 holds on the 120, not on the 60. Each time the ball lay within half a metre of him and he was too slow to it. **Not met:** no sideways stretch over 0.5 s; A4 without a ball has as many (11). Side to side every 0.45 s he goes sideways 21.5% of the time (F 28.4, A4 12.5), more than 3 points over A4 in that one stick. Steps side to side: 1.08 m at speed against F's 1.12 (3% shorter), 0.85 in all against 0.87.
- **Why he answers fewer throws at 0.8 s than F:** most of those are 180s now, and A4 alone answers 92.
- **Line 3, passed** (`check-180/ball.js`, the 60 throws of M196, pad / key): plants 60 / 60, ball kept 60 / 60, one bounce in the middle, 0 and 2 flights helped (one by 0.73 m). He begins the 180 0.18 / 0.16 s after the throw, 0.33 / 0.25 at most (without a ball 0.09 / 0.01). Halt 0.79 s, 3.5 m/s after 1.45 (0.70 and 1.36 without). A joint leaps over 15 cm in 2 and 1 of 60 (0 without; 15.7 and 17.6 cm in the two I looked at).
- **Line 4:** strips of all 23 recordings of player 102 that dribble, and of the seven (of 06_13's 40 s only 6): no hand pumps. Taken from the recordings, not only those that came up. Whole plays without a ball, stand rule off: body and legs 0 apart from A4 (96,040 pictures); an arm is ours in 22%. **In 102_01, 30, 32 and 33 he still stands the first half second with both hands in front, as if he held a ball**: not a dribble, left alone. Joins (`pool-joins.js`): 1.03, 2.10, **3.61** (A4 1.05, 2.15, 3.34). The third is 0.27 worse, over the line; it is two plays, which now begin from another moment of the stand. On that test's sticks from six more moments (`tune.js`, "wide") both men have 3.82.
- **Line 5, passed** but for the 16 and 2 flights above: help was given, and then he got nearer by himself. Holding help back until it is sure lost him the ball 2 to 13 times in 60, so I left it.
- **(5) The hand change** is F's code untouched. One press: goes after 0.33 s in the middle (F 0.32); pressed twice within 0.1 s: 20 changes of 64 in both.
- **(8) The stand:** from 2 s after he is let go he stays in one piece in 24 of 24, with and without the ball (A4 0 of 24, 1.4 new starts a second).
- **Line 6:** the page steered with keys and a made-up pad in Chromium, no errors, stills looked at; also at phone size.
- **Added beyond F, to look at:** he bends his knees for a low ball (25 cm at most); his own legs push the ball away less, so it is in a leg about as often as with F (5.3 against 5.1%).
- **Seen and still not nice:** at a start the ball can hang behind him at chest height for about 0.3 s; it is behind his hips 10% of the time it is in his hand (F 7%). The palm is up to 18 cm off the ball at the worst moment (F 15), 3.6 cm at 95% as in F.
- **Outside my Area:** `trial/trial.js` (M198), two small changes: with one man there are no letters; and **a fault mended**: a marked moment came back wrong when something in his state was pointed at twice (dropped lists were counted in one direction only). Now 0 apart in two moments with the ball, and in 30 of 30 kept states.
- **Not done, not seen:** I saw strips and stills, never him at full speed; no real pad; the store on claude.ai was not pressed (a stand-in was); L2 with the ball was not measured.
- **Proposals:** (a) the start: F's say does not wait when he stands, so a ball already on its way down is left behind him. (b) Low, quick dribbling with a cut would still help most (topic 23 said so too).
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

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
- **From topic 24 and its check, for the rewrite (read 24 Dec 02:55).** He leads the body (way 1): the check's own numbers give the sandbox's man in every row; it is the only way that keeps him. To put into the Spec, each measured there: (a) when the ball changes hands and only one side is of his kind, he stays drawn where he lost it, 3 to 4 m from his body: he must end with his role; (b) dribble moves and tiredness do not slow him; (c) a heavy man who runs into him as he stands hardly moves him (0.35 m, today 1.87); (d) his size on the screen is half of the trial pages', so the same movement is harder to see: a nearer camera on the page CJ judges; (e) the feet when the game takes over and hands back (shot, finish, L2, jump), half a metre apart; (f) no sprint: about 24 of the 30 lost dunks; (g) his joints and speeds differ in the twelfth place between Node and the browser: round them each step; (h) no online until his joints are in the snapshot. Order as in `results/24-conclusion.md` part 7, on A5 instead of A2.
- **The next version in the game (24 Dec 02:32).** "In the game 1" (topic 24, `lab`) never showed CJ the new man: its start script stopped where claude.ai blocks online play (`$('netbtn')` missing), so he steered today's man (02:14: "if you told me it was the old game 1:1 i'd believe you"). It is not mended but replaced: the next page carries Trial A3 (A4 once M196 is through), not A2, with `if ($('netbtn'))` in `work/24-researcher/page/start.js`, and is opened with `RTCPeerConnection` taken away and every button pressed before CJ gets it. Still to ask him there: does he feel right on the real court, and is his slower start all right?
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

## M195: With L2 you stop, and then you stand
Status: Ready for review        Issue: -        Opened: 23 Dec 2026        Branch: main        Size: 35 minutes (25 building, 10 running)        For: the fix of M193 after his try; small
Owner: agent
Result: mostly | L2 with the stick let go is one brake, down into the stance, and then he stands still; pass line 3 is one run-out short (28 of 40, was 29).
Area: src/defender.js, src/skeleton.js, src/tuning.js, src/panel.js, src/menu.js, tools/menu-test.js, docs/menu-spec.md, docs/stance-and-movement.md, tools/l2-stop.js
CJ: -
Roadmap: line 2, fix what learning reveals (his feet and movement notes)
Born from: the verdict of M193 (its one follow-up)
Why: CJ, 23 Dec 23:18: "none of the settings feel intentional with how floaty our player feels. both gives the best feeling, but i'm not confident enough in the setting to conclude exactly how it's helping, even while reading what they do"
Known (`node mediator/checks/l2-person.js floaty`, main at 11e242e):
- L2 held, the stick let go, at Both, pressed 3.5 m from a man who stands: from 4.8 to 1.0 m/s in 0.45 s, then he creeps on for 1.9 s, 1.0 to 0.1 m/s, 0.9 m in all; pressed at 2.9 m 1 s and 0.3 m. The same as before M193 (`defHelp` 0). It is `defStayAssist` (`src/defender.js`): its pull shrinks with the distance left, so he never arrives.
- With the stick kept at him there is no creep: he brakes and stands at 1.30 m.
- `defStayAssist` also keeps a person who lets the stick go in front of a man who moves. That is wanted and stays.
- The stance's drawing is hardly lower than standing (`crouch` 0.04 for the square stance, `src/skeleton.js`). In the recorded stance and slide CJ likes (102_28) and in the feints the hips are 10 to 20 cm under a stand.
Question it answers: when I press L2, does he stop and stand there because I said so?
Could never produce: his legs planting a braking step as a real one's do: that is the new body's.
Passes if: a person on defence who presses L2 brakes once, sinks as he brakes, and stands still; a body never creeps.
Spec: (1) With L2 held, the stick let go and a man who stands: one brake, planned so that it ends at guarding distance when there is room, and then he stands. If he stops short of his place by more than a step's worth, he takes it at a slide's speed and ends it with a stop, or stays: no speed that fades out. Which of the two feels meant: the Agent tries both, picks, and says why. (2) When the man moves, the pull that keeps him in front stays as strong as today, by the same rule: he slides, or he stands. (3) He goes down as he brakes and is in his stance as he stands: hips clearly lower than a stand (start from 12 cm at 1.90 m, a slider), the hands as today; up again when L2 is let go. Every defender in the L2 stance is drawn so, bots too once they use it (M192). (4) One L2: `defHelp` 3 (Both) is the default; the row with four choices leaves the pause menu, and the choice stays in the tuning panel.
Not allowed: a shorter stop than Both has today; moving him against his stick; any change to a stop without L2 (he decides that by feel, see `docs/asked-for.md`).
Must not change: the stop with the stick kept at him; closing in with a new push; L2 with the ball; the guest online plays by the host's setting; `defHelp` 0 as it was.
Switch: `defSettle`, 1 by default; with it and `defHelp` at 0 the regression equals the baseline.
Pass lines (the Agent's, only what "Passes if" needs):
1. The regression at 0 equals the baseline; `npm run check` once (the menu test in it).
2. `node mediator/checks/l2-person.js floaty`, "L2, both", and L2 pressed 4, 3.5, 3 and 2.5 m away with the stick let go: from his brake to a stand no time under 0.5 m/s longer than 0.2 s. Fails before (1 to 1.9 s).
3. `node mediator/checks/l2-person.js thumb`, Both: in front of him no less often than today (29 and 29 of 40). Older test: `node tools/l2-stop.js by`, the stance held in front of a man who goes: he gets by no more often.
4. Strips of one stop from the side, off over on, looked at: he sinks as he brakes. `npm run check:pose`.
For the check (the director's, never the Agent's):
a. A person on a script on defence, off and on, half-court 1v1 and 2v2, seeds 161 to 166: how often he is passed, how near he is at shots, pokes; bodies of 1.75, 1.95 and 2.15 m.
b. The stick let go beside a man who jogs, stops, and goes again: no stop and start every few steps, no creeping.
c. L2 pressed and let go quickly, with R2, as the man passes, shoots, picks up the ball; the drawn hips and feet through each (no jump, feet on the floor).
d. The pause menu, offline and as an online host.
Reading rule: line 1 exact. Stop condition: he is passed clearly more often because he no longer creeps along: show it and stop.
Expected in CJ's game: run at the man with the ball, press L2: he drops, brakes and stands in front of him. No gliding.
Results (Agent): commit 6826360 (main).
- **What it does.** L2 held, the stick let go: one even brake to his place, between his own stop (6 m/s²) and Both's 8.5, then he stands (`defSettleStep`, src/defender.js). His man moves: he slides at the pull's one speed (1.0 m/s, as strong as before, from the first step) and stops. `defHelp` 3 is the default, the row is out of the pause menu.
- **Stopped short: he stays.** Tried both. Taking the rest at a slide's speed made one press of L2 a stop, a dash at 3.3 m/s and a stop; staying is one brake and a stand, which is what "Passes if" says. A new push closes in. In his man's chest, or beside him by over 0.5 m (`defSettleStep`), he does go to his place, at 1.0 m/s, and stops.
- **The Known on the drawing was not the cause.** `crouch` 0.04 in src/skeleton.js is only used with the animation off. In play every defender on the ball is drawn 12 to 13 cm under a stand already, L2 or not (measured, 1.98 m), so L2 changed nothing one could see. Now L2 takes him 12 cm further down (`defLow`, slider): 24 to 25 cm at 1.98 m, up again when it is let go. The hands' places are as they were. This is in src/anim.js.
- **Outside the Area:** src/anim.js (above); sim/context.js, one word, because of this: CJ's last pick in the pause menu is saved in his browser and would have outlived the row, so src/tuning.js drops a saved `defHelp` from before M195 once (tested on the file alone: 0 and 2 become 3, a pick made after it stays). Also README.md, CLAUDE.md, docs/STATE.md, src/bugroots.js (generated).
- **Line 1:** regression with `defSettle` 0 and `defHelp` 0 equal to the baseline; with both on equal too, so it is not recorded again. `npm run check` passed.
- **Line 2** (`node tools/l2-stop.js settle`, new; seed 7), longest on the move under 0.5 m/s, before and after: pressed at 4 m 1.54 and 0.08 s, 3.5 m 1.54 and 0.08, 3 m 1.54 and 0.08, 2.5 m 1.38 and 0.03. He stands after 0.55 to 0.81 s (1.90 to 3.16), at 2.01, 1.48, 1.30 and 1.09 m. `l2-person.js floaty`, "L2, both": stands after 0.77 s (1.91), runs on 1.84 m (2.19); half his speed is gone after 0.38 s (0.29), because with room he brakes evenly to his place.
- **Line 3, missed by one:** `l2-person.js thumb`, Both: stick kept 29 of 40 (29), let go 28 (29). The one is the farthest press of the 40 (4.44 m): he stands at 1.86 m, the count ends at 1.80. Taking the rest gives 29. In that list "lock on" and "harder stop" alone with the stick let go fall too (24 to 20, 20 to 17): they are only in the tuning panel now.
- **Line 3, `l2-stop.js by`:** from a stand 5 of 24 get by (2 before), out of the run-out 5 (5). These are bodies that just touch, so I counted 128 starts (`--many`, new): 31 (30 before) and 72 (72). I read the 2 against 5 as chance.
- **Line 4:** strips off and on looked at (`node tools/l2-stop.js sheet OUTDIR`, L2 at 3.5 m): on, he is down within 0.3 s of pressing and holds still from 0.9 s; off, he is still upright and gliding at 1.36 s. `check:pose` passed (in `npm run check`); its entries do not hold L2 on defence.
- **Unchanged:** `l2-stop.js again` and the stop with the stick kept at him give the same metres as before.
- **Still wrong:** in the middle of the brake the hips dip up to 9 cm below where he ends (a foot far behind pulls them down, as in every hard stop) and come up again.
- **Not done, not checked:** a real online game (the new state is one number in the snapshot; `check:snapshot` passed); a pad in the hand, so how it feels; everything under "For the check". I looked at stills, not at a moving picture.
Used by the Mediator (24 Dec 02:55, main at 7715f6d; long check: `lab`, topic 25): `l2-person.js floaty` and `thumb`, `l2-stop.js settle`, `move`, `by` and the strips give the Agent's numbers. Off over on: before he stood upright and crept for a second and a half; now he is down within 0.3 s, brakes on a long step and stands still from 0.9 s. No reason to hold it back; the verdict follows the check.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M192: A guard runs out at you, presses L2 in time to stop low in front of you, and guards you from there
Status: Open        Issue: -        Opened: 23 Dec 2026        Branch: main        Size: 75 minutes (60 building, 15 running)        For: the third try at a guard who arrives (M179, M189), built on topic 09 of `lab` and on CJ's own idea of how; had its fresh look 23 Dec
Owner: agent
Result: -
Area: src/bot.js, src/defender.js, src/tuning.js, src/panel.js, docs/bot-iq.md, tools/ (the staging), tools/baseline.txt
CJ: wait | - | Held while the new man comes into the game (your word, 24 Dec 01:19): how a guard runs, stops and sinks is exactly what he changes, so it would be built twice.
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
**L2 has changed (CJ, 23 Dec 14:57 and 23:18; M193, M195):** the guard gets the same L2 as a person: Both, the lock and the harder stop (8.5 m/s²), one brake, down into the stance, then he stands. Measure this task with that and with the old brake (6).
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
CJ: wait | - | You said yes. Held with M192 while the new man comes into the game: how bots run and dribble changes with him.
Roadmap: line 2, fix what learning reveals
Born from: the Results of M187 and its check; a follow-up of a follow-up (M183, M187), CJ's yes: "M194 yes", 24 Dec 2026, 00:49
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
