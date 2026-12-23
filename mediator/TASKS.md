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

**In the middle of:** **CJ's first aim, 24 Dec 01:19: "even if we have to pause half the game to get this man in in some capacity, we'll do it".** The new man (Trial A2, tags M197, the 180 from topic 22, the ball from topic 23) goes into the game before anything else; topic 24 on `lab` finds the shortest way and tries the first step (Practice, CJ alone). Until then nothing is started that is about how men move: M192, M194 and the bot tasks behind them are held, M195 (running) may finish. M178, the old port, is rewritten from topic 24. M191 (the new body: start, stop, turn round) is **Not done** (23 Dec 23:02): too polite, a stick thrown side to side does nothing, and most of what shows between two moves is a sum. Topics 11, 12 and 13 on `lab` come first, and no build of the body before them. M187 is Done (23 Dec 21:32); its check found that Blue's bot throws away a third of his check balls, and M194 mends that (CJ's yes, 24 Dec 00:49), after M192. M189 was Not done (23 Dec), the second miss on a guard who arrives; topic 09 on `lab` found the cause, and M192 is written on it, with CJ's yes and his way of doing it (he presses L2 to stop and guard, 23 Dec 14:54). M193 (L2 helps a person stop) is Not done, 23 Dec: Both feels best and is taken, but he creeps on after the stop and nothing in his body says stop; M195 (start) mends that, then M192. His "floaty" is wider than L2: he starts at about 30 m/s² and stops at 6 (`docs/asked-for.md`, first line); at Braking 9 it is "still floaty" (23:45): a movement has to do the stop, not a brake (`docs/DECISIONS.md`). M195 only ends the creep; it will not cure that. The research of 23 Dec (topics 04 to 08) is read; what each later move takes from it stands in the order below.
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

### Play "In the game 1"
CJ: look | mediator | The new man on the real court, Practice, you alone, no ball: https://claude.ai/artifact/Qso9K6ofYrpaX3GM2SL51W. Does he still feel like Trial A2? What got lost on the way? (A first version; its research is not finished.)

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

## M197: Trial A's man leans to the right movement, and has Trial B's in him
Status: Waiting for CJ        Issue: -        Opened: 24 Dec 2026        Branch: motion-oneshot        Size: 60 minutes (45 building, 15 measuring)        For: the first step of the new body on Trial A; only the sandbox, nothing on `main`; no build check. CJ steers it in its chat
Owner: agent
Result: -
Area: tools/motion-oneshot/ (new files for Trial A's man), docs/mocap-pipeline.md, on the branch motion-oneshot
CJ: look | its chat | Trial A3, https://claude.ai/artifact/Lk9WyotywAxCPp2Uk4KU7z (private to you). Run about easily, then throw the stick about hard, then hold L2 (or C). Does anything he does look out of place or choppy, and are the animations you liked in Trial B there?
Roadmap: line 2, fix what learning reveals (his feet and movement notes)
Born from: CJ's words
Why: CJ, 24 Dec 00:16: "A is so much better, just it uses the wrong animations for the job currently, like he uses L2 stance for normal movement"; "Trial B has some good spots though for more casual movement"; 00:17: "Trial A feels better. Trial B has good animations we need still"; 00:21: "i still feel it's too binding to assign an animation a job. perhaps a tag is a better system. like a jog might work as a transition into a run, but if it's forced as a jog, another anmation might skip past a good blend and look choppy"; 00:15: "trial A, no question"
**Changed while it was being built (CJ, 24 Dec 01:11: "trial A2 is pretty much better in every way than Trial A"): the man is Trial A2.** Same man, fuller pool: branch `lab`, `work/20-researcher/` (`man2.js`, `pool-turns.js`, `build2.js`, `trial-a2.html`), results 20: ACCAD's turns, stops and side pushes added (source to be named). Once Trial A plays the same in the sandbox, put A2's pool in and check that he plays as on A2's page (https://claude.ai/artifact/53eE9kzfAZLTpiqaCpzc6m); the tags go on its new pieces too; every line that says "no worse than today" or "Trial A's" means A2's own values, measured with the same scripts before the tags. Known to be weaker in A2 than in A, by its researcher: more upright and nearer the spot in side to side, a tenth of a second slower to a jog from standing: not to be mended here, only not made worse.
Known:
- Trial A: branch `lab`, `work/11-researcher/` (`man.js`, `pool.js`, `build-data.js` with the list of recordings, `run.js`, `measure.js`, `page.html`, `build-page.js`), results 11 with its check. All 89 pieces lie in one pool with nothing that says what they are for, but for one stand he may rest in, a list of runs (`RUNS`) and of clips CJ liked (`LIKED`, the slide 102_28 among them).
- Counted (`node mediator/checks/pool-jobs.js <that folder>`, on `main`): a defensive stance or slide clip (102_23 to 28) is on the screen 2% of the time he moves with a new way every 1 to 3 s, 16% with one every 0.4 to 1 s, 6% in starts, **49% with the stick thrown side to side every 0.8 s**; and in quick play 26% of his standing is out of one.
- **Cutting pieces out makes the joins worse** (`node mediator/checks/pool-joins.js <that folder>`: how far apart the two poses are at a change, middle value; over 4 is a poor join). Stick side to side every 0.8 s: 4.5 with everything in the pool, 6.6 with the six defence clips cut out, poor joins 64% and 78%; in quick play 3.5 and 3.7. Only the player's clips, no runners: easy play from 1.0 to 3.3. So CJ is right: a wall between kinds costs good joins. He gets going no slower without the six (3.5 m/s after 0.53 to 0.67 s).
- He stays low without the six too: hips 12 cm or more under a stand 64% of the time side to side (61% with them). That comes from the player's own feints and from a setting that asks for low hips while the stick is thrown about (`wLow`, `busyHip`, "busy" in `man.js`).
- What each clip of the basketball player shows, in CJ's words: the Results of M188 (`mediator/TASKS-archive.md` on `main`, "CJ, move by move"); topics 04 to 07 on `lab` for the others.
- **Trial B's casual spots** (`lab`, `work/12-researcher/`: `moves.js`, `trial-b.html`; page https://claude.ai/artifact/KE1ZphzQViwJeSYYNL3wvz): there the steady jog and every gentle turn are calm runners' (16_45, 09_01, 09_04, 09_07; turns 16_41, 16_43, 16_48), he trots to a stop and stands with his arms hanging. All those runners' clips lie in A's pool too, but A's search prefers the basketball player's (`wOwn`, `LIKED`), who is always going hard. CJ has not said which spots he means; this is the Mediator's reading.
- He asked for a ready look while the stick is thrown about, out of which he goes at once (23 Dec 22:58). It should read as a player about to go, not as a defender.
Question it answers: does he move like a player who is just playing, and like a defender only when I press L2, with every change still smooth?
Could never produce: the planted 180 (M196); a sprint; the ball.
Passes if: without L2 he never looks like a defender, with L2 held he does; Trial B's good animations are seen in him; no join is choppier than in Trial A, and what CJ likes there feels the same.
Spec:
(1) Bring Trial A's man into the sandbox as its own files, playing exactly as on his page (same stick, same picture). From here on the new body is built there.
(2) **Tags, not jobs.** Look at every piece of the pool as a strip and tag it, part by part: casual, hard, run, cut or feint, defence, walk, stand, stop. A part carries as many tags as fit (the end of a jog that rises into a run is both), and may carry one a little and another a lot. The tags stand in the list the pool is built from. Where a look is not enough, CJ's words of M188 count.
(3) **A tag is a leaning, never a wall.** What the man is doing (casual or hard, L2 or not) makes pieces with a fitting tag cheaper and others dearer; a clearly better join still wins. No piece is ever shut out. What must not happen is that he stays in a wrong one: the longer he is in a piece whose tags do not fit, the dearer it gets, so it serves as a bridge and he is out of it again. Casual or hard comes from his stick: held or turned gently, or pushed part of the way, is casual; thrown over, thrown back or off from standing at full push is hard, at once. With L2 held it leans to stance and slides, hips to where he looked as L2 was pressed; what that small set cannot do, say so.
(3b) **Then Trial B:** the same stick through both men, and list every piece B plays that A hardly or never plays. All of them are to be seen in A's man where their tags come up, not only the casual ones. A's way of choosing stays.
(4) His stand without L2 is a player's easy stand, arms loose, not a crouch; L2 takes him down.
(5) The ready look with the stick thrown about stays, from the player's own feints, not lower than those are at that moment. Look at it beside the L2 stance: they have to be told apart at a glance.
Not allowed: sliders for CJ; new recordings (they come when RoboMoCap can be opened); tuning of what he did not mention.
Must not change: his starts, jogs and cuts, how soon he is under way.
Switch: none (the sandbox).
Pass lines (the Agent's, only what "Passes if" needs):
1. Before any change: the same stick for 14 s, no joint different from Trial A's page.
2. `pool-jobs.js` on the new files: defence without L2 only as a bridge, never longer than 0.25 s at a stretch, never in a stand (before: 49% of the time side to side); 3.5 m/s no later than 0.05 s after today's. `pool-joins.js`: in all three rows the middle and the worst tenth no worse than today's (1.0, 3.5, 4.5 and 4.7, 7.3, 7.7).
3. With L2 held, the stick each of eight ways, 2 s: how much is stance and slide, and which ways it has nothing good for.
4. Older test: `measure.js`, starts and cuts: inside the spread the check of topic 11 gives.
5. The list of B's pieces: how often each was on the screen in A before and after, under a stick that calls for its job. Casual beside hard: a steady jog, a slow wide turn and a gentle let go beside Trial B's; then the stick thrown over out of each: hard at once, 1.5 m/s the new way no later than today. Strips, looked at: stand, stand with L2, side to side every 0.45 and 0.8 s, the same with L2.
Then a page of its own, private to CJ, and `CJ: look | its chat | ...`: run about easily, then hard, then hold L2; does anything he does look out of place or choppy, and are the animations you liked in Trial B there? His words under Results.
Reading rule: a difference inside the check's spread of topic 11 is none. Stop condition: without the defence pieces a move he likes gets clearly worse: show it and stop.
Expected in CJ's game: nothing yet. In the sandbox: he jogs about loosely, explodes when you throw the stick, waits like a player; press L2 and he gets down and slides.
Results (Agent): 24 Dec. Commit 882d6f1 on `motion-oneshot`; nothing on `main` but this text. New folder `tools/motion-oneshot/man-a/`; `docs/mocap-pipeline.md`, last section. Strips, looked at: [stand, L2, side to side](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/a3-stick.jpg), [jog, part push, thrown back, let go](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/a3-run.jpg). "Before" is A2 before the tags, same scripts, same sticks.
- **Line 1:** Trial A's man and then A2's in the sandbox, each against the code of his own page, 14 s, 45,360 joints: 0 apart (`page-same.js`). Commits 1d35437 and ec6481a.
- **Line 2, defence without L2** (`pool-jobs.js`): side to side 3% before, 0% now; every 0.4 to 1 s 7% before, 0% now; standing out of a slide clip 5% before, 0% now. Longest stretch over more sticks 1.28 s before, 0.07 s now (`tune.js`). To 3.5 m/s 0.59 to 0.67 s, 0.64 to 0.71 before.
  Joins (`pool-joins.js`, middle and worst tenth): play 1.10 and 3.12 before, 1.12 and 3.13 now (the same: from other moments 1.12 and 3.18, now 1.11 and 3.27); quick 2.93 and 5.70, now 2.16 and 4.45; side to side 4.99 and 7.17, now 3.78 and 6.47.
- **Line 3, L2 held** (`l2.js`): stance and slide 97 to 100% in seven ways, 3.1 to 3.5 m/s. **Straight back is weak:** 75%, 2.4 m/s, joins 6.1 (poor); the pool has no slide backwards. On the diagonals his hips turn 31 to 40 degrees from where he looked, to the sides 8 to 10. Down 0.45 s after L2 from standing.
  Out of the slide, 80 tries: L2 let go and thrown another way he turns over 150 degrees in 18, so nothing blocks a spin; whether it is the one CJ saw I cannot tell.
- **Line 4** (`measure.js`, and 24 to 40 moments of my own; middle, a tenth to nine tenths): start to 4 m/s 0.72 s (0.59 to 1.00), 0.82 before; back 1.36 (1.29 to 1.57), 1.36 before; to the side 0.76, 0.75 before. Let go: stands after 0.95 s and 1.81 m, 0.88 s and 1.68 m before; the ranges overlap, but it leans the longer way.
- **Line 5, Trial B's pieces** (`b-pieces.js`, seconds on the screen, before and now): 09_01 0 and 75, 09_04 1 and 29, 16_35 5 and 47, 16_43 5 and 23, 16_48 0 and 6, 16_41 0 and 2, 16_08 0 and 1; the slides 102_24 to 28 come with L2. **Still hardly or never seen:** the pivot 102_29 (0.1 s; B 13 s), 16_54 (0), 102_01 (0.8), 102_03 (0.1). 102_20's bent stand with the hands together (75 s in B, 94 in A2) is nearly gone on purpose (Spec 4).
  Out of a steady jog, a wide turn and a gentle let go, thrown over: hard within 0.05 s; 1.5 m/s the new way after 0.82 s back and 0.21 to 0.23 to the side (0.84 and 0.22 before).
- **How:** tags in `clips.js` for all 130 pieces, `lean` in `man.js`. No rule forbids a piece. Tuned by trying: the low hips asked for while the stick is thrown (0.87 m, the middle of the feints 13, 14 and 16; was 0.78), the player's own pieces preferred less in that (0.5, was 1.5), a repeat costs less (2, was 3), a bad join costs a little more. An extra 0.8 for Trial B's easy pieces, so those are helped by name, not by tag alone.
- **My reading, to check:** a turn of up to 50 degrees at once is gentle, so W to W+D is casual and W to D hard; hard lasts 1.4 s. With 0.9 s he was 0.25 s later at a jog after being thrown back.
- **Not in the Spec:** the page is called Trial A3; C is L2 on the keys, as in the sandbox; ACCAD is named on the page.
- **Not done, not seen:** I saw stills and strips, not him moving at full speed, and used keys and a made-up pad signal, no real pad.
- **Proposal:** a recording of a slide straight back; ACCAD's backpedals (in lab's `pool-all.js`, left out of A2) may hold one.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: 24 Dec 01:08, on the 180 page, whose man is Trial A's with the same pool: "A gets stuck in a defensive crab walk as the major flaw". Then: "actuall they all do if i enforce it. C just did an awesme back spin out of a crab walk". So the fault is staying in the slide, not touching it: the way out of it by a spin must still happen.

## M196: The 180: he kicks his leg down, stops on it and drives back out
Status: Open        Issue: -        Opened: 24 Dec 2026        Branch: motion-oneshot        Size: 75 minutes (55 building, 20 measuring)        For: big; the next move of the new body; only the sandbox, nothing on `main`; no build check. CJ steers it in its chat. **Before `start` the Mediator goes over the Spec with `results/17-verdict.md`, topic 22 and CJ's pick there;** had its fresh look 24 Dec
Owner: agent
Result: -
Area: tools/motion-oneshot/ and tools/mocap/ (on the branch motion-oneshot), docs/mocap-pipeline.md
CJ: wait | - | The 180 you described, with your 15 to 70% lock. After M197 (the same files) and topic 22 on `lab`, where you pick between two ways of doing it: the Mediator then rewrites this one.
Roadmap: line 2, fix what learning reveals (his feet and movement notes)
Born from: CJ's words
Why: CJ, 23 Dec 23:45: "still floaty. it comes from having no animation which should enforce movement, rather than trying to brake. that's what the 180 pivot is for, the player kicks their leg down, comes to a halt and raises back into a sprint. without that, any 180 movement is going to feel like we're on ice and unrealistic"; 24 Dec 00:09: "yeah the lock in is the 15-70% i mentioned. if you're 15% into a lock, you can pivot out of it with a new direction. if you're 70% out of it you can blend into a new one"
Known:
- M191's man (`real-man.js`) is not used any further: his turn was 143_42, a calm man, run 2.5 times as fast ("he's too polite"). That clip is in A's pool as well.
- The recordings (`lab`, topic 13, checked; free in a sold game with the source named, CC BY; the loader is `work/13-researcher/to_bvh.py`, which puts a file on our man through `real.js`; add the seconds the checker names, his table's times are not the file's):
  - ACCAD Female1 C17 "run turn around": in 3.0 to 3.4 m/s, out 3.8, 177°, one foot down 1.2 s, hips down by a third, the leg far out in front. It is his description, but slow.
  - ACCAD Male1 C17 "run turn around": in 2.7 to 2.9, out 3.6, 178°, one foot down 0.54 s, hips hardly lower. Quick, but upright.
  - Football (Nitschke) PP11 trial 9: in 5.5, out 4.3 m/s, 180°, one foot down 0.70 s, hips at 69 cm, the foot 71 cm out. Trial 8: in 4.5, out 3.7, 0.69 s, 79 cm. Legs and hips only; its foot, trunk and arms are not recorded. So: how deep, how far out and how long at game speed.
  - 135°: ACCAD Male1 C16 (right) and C13 (left), Male2 C13 (left), 3.0 to 3.9 m/s. Thigh and shin wander by up to 11.6 cm in C16: look before use.
- **He is built on Trial A's man** (CJ, 24 Dec 00:14: "huh yeah trial A is kinda sick"; 00:15, after both: "trial A, no question"): branch `lab`, `work/11-researcher/` (`man.js`, `pool.js`, `page.html`, `measure.js`), results 11 with its check. All recordings lie in one pool and the best next piece is looked for many times a second. Thrown back he goes upright, feet together, for about 0.4 s, drifts on 1.1 to 1.6 m, and is back at 4 m/s after 1.1 to 1.5 s: no plant.
- Sped up 2.5 times, a recording looked dainty; braking steps up to 1.3 times passed (M191).
- His lock is counted on the movement: before 15% a new direction breaks it off, from 15 to 70% it plays on, from 70% the next one is blended in. With a foot down for 0.7 s that is about 0.4 s in which he cannot be turned. On 23 Dec 15:18 he disliked having to wait for a turn to end; that turn was slow and heard nothing until its end.
Question it answers: when I throw the stick back, does he plant, stop on that leg and drive out, and not slide?
Could never produce: side to side, a feint, a cut of 90° (the next moves, by the same way if this one holds); a sprint (no recording of one: he drives out to his jog, 4.5 m/s); a bump that breaks it; a feel for the ball. Say so on the page, in one line.
Passes if: at a jog, the stick thrown right back, he kicks a leg down in front, halts on it, sinks and drives back out of it, and his speed comes from that movement; a new direction counts before 15% and after 70% of it, and not in between.
Spec:
(1) The movement carries the body: from the moment the leg goes out to the push off it, place, speed and turning of the body come from the recording, scaled to the speed he comes in with (3 to 4.5 m/s, and say what happens above). No brake value, no turn rate.
(2) One 180, not two: the one CJ's eye chose on the pages of topics 14 and 15; without a choice, Female1 C17 (deep, the leg far out), its plant no shorter than 1.4 times as fast makes it (0.86 s). He sinks: hips at least 15 cm under a stand. No sliders.
(3) Either foot can plant, by a mirror: the one that comes down next in front, so he need not take an extra step. He turns the way that foot asks for.
(4) His lock, 0% as the leg starts to go out, 100% as the push foot leaves the floor. Before 15%: the stick as it is now counts, he runs on, turns, or stops. From 15 to 70%: nothing he does with the stick changes it; what he holds at 70% is what counts, not what he tapped before. From 70%: the way he holds comes in by the way out the verdict names, not by a plain sum of two pictures; back again is another 180, let go is a stop, the same way is his run. His start and stop keep the rule of M191 (counted by the step) for now.
(5) The stick thrown back is seen at once: within 0.1 s something moves (his head and trunk may lead), and the leg starts out with the next step, no later than 0.25 s.
(6) Everything from 120° on is this 180, turned less. The calm turn (143_42) is never played at a run again; what lies under 120° bends as his jog does, with no stand-in turn. (Trial A: as his search does it, without 143_42 at a run.)
(7) From a stand and from a slow walk there is no 180 movement: he turns into his start.
(8) Write down what should come out before each run, then measure.
Not allowed: a foot worked out by formula in place of the recorded one, but for keeping it planted; a recording played more than 1.4 times as fast; speed taken off before the leg goes out, but for what the recording's own last step takes; tuning of Trial A's other moves.
Must not change: what CJ likes in Trial A: his starts, jogs, cuts to the side and the stick thrown about (the same stick, the same picture, wherever no 180 is played); the pages there are.
Switch: none (the sandbox).
Pass lines (the Agent's, only what "Passes if" needs), the stick going over in 0.1 s as a pad's does, thrown back at eight moments of a stride, 3 and 4.5 m/s:
1. The one that fails before and passes after: from the stick to back at 4 m/s, and how far he runs on the old way. Before (Trial A): 1.1 to 1.5 s to 4 m/s, 1.1 to 1.6 m further, no planted foot. After: one planted foot that takes at least half of all his change of speed, no step under 35 cm between the stick and the push. **The halt:** on that leg he comes under 0.5 m/s. **The rise:** by the second step after the push he goes at least as fast as the recorded one (3.6 to 3.8 m/s), and no step of the first three is under 60 cm. Say the times beside the football players' own; longer than before to the halt is allowed, slower out of it is not. Also let go for 0.1 to 0.5 s, then back (the short steps left over from M191).
2. Beside the clip he is made of and the football legs: hips' lowest, how far out the foot is, how long it is down, trunk's lean.
3. The planted foot, at the stillest spot of the whole foot, moves no more than the recording's own does (`docs/DECISIONS.md`, "Where a measurement and CJ's eye disagree"). No joint jumps (`steer-use.js`, `go-check.js` where they fit); legs not crossed over 8 cm but where the clip does.
4. The lock: a new way at 5, 10, 20, 40, 60, 75 and 90% of it: what he does, and when he is under way there. At 5 and 10 he leaves it, at 20 to 60 it plays on and the way held at 70 counts, at 75 and 90 he blends. Two 180s in a row; let go in the middle.
5. Older test: Trial A's own `measure.js`, starts, cuts and side to side: the same as before. Looked at: strips from the side and from in front, the recording above ours, at 3 and 4.5 m/s; the page played with keys for ten seconds.
Push a first rough version for him to steer as soon as one 180 runs, then go on. Publish it as a page of its own, private to him, and set Waiting for CJ with `CJ: look | its chat | ...`: throw the stick right back at a run; what looks or feels wrong. Never ask for a number.
Reading rule: a difference inside the real ones' own spread is none. Stop condition: the plant cannot carry him from 4.5 m/s without sliding or without going over 1.4 times as fast: show both and stop.
Expected in CJ's game: nothing yet. In the sandbox: run, throw the stick back, he slams a leg down, stops on it, sinks and bursts back the other way.
Results (Agent): -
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
