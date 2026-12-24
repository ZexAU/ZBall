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

**L2 with the ball, for the 1v1 step:** build it on the new man's own low stance (CJ, 24 Dec 17:20: "L2 does correctly enforce a safer handle though"). Measured on A6, 12 plays each: the ball comes up to 80 cm in place of 99, hips 77 to 80 in place of 87 to 97, a quarter to a third slower. **Not there yet:** the ball is no nearer to him (0.51 m from the hips, 0.70 for nine in ten, up to 1.34 on a quick stick) and nothing turns his body between the ball and a guard.
**Read marks on `lab`:** the line "Read by the Mediator" counts on the console only if it first appears after the topic's check is Done. Read the research earlier? No line yet. A line that stood there before is taken out in one commit and put in again in the next (24 Dec: 22, 23, 24 and 27 stayed on CJ's console for that).
**The plan CJ agreed to (24 Dec 16:52), newest first:** him alone on the real court (M178, then M200's mends and M201's arms and knees go onto it), then 1v1 with both men of his kind (topic 26 on `lab` tries it two ways), the sprint (topic 27), teammates and bots, online. A round fixes one thing; good enough to play with is enough. CJ marks moments on a trial page himself (`trial/read.js`), which found in one sitting what no test had.
**In the middle of:** (24 Dec, 17:28) M178 is Done on its check; M202 (his shot on CJ's timing, the hoop in the picture, A6 into the game) and M201 can both start, they share no file; topics 26, 27 and 29 are done and read; CJ picked P on The sprint 2 (24 Dec 19:42): M203, which waits for M201; H of One against one 1 (the guard searched all the time) is out (CJ 24 Dec 19:57), on One against one 2 he likes guard L (24 Dec 20:23: today's guard with a mended place to stand and a dribble that shields); topic 30 is done and read; topic 31, the third round, runs. A task that puts the 1v1 (guard L or what round three makes of him, one switch) into the `?man=new` visit is written once M202's check (topic 32) is answered: same files.  **CJ's first aim, 24 Dec 01:19: "even if we have to pause half the game to get this man in in some capacity, we'll do it".** The new man (**Trial A3**, M197, Done 24 Dec: branch `motion-oneshot`, `tools/motion-oneshot/man-a/`, commit 882d6f1; **since 02:46 Trial A4**, commit a9f5156, with the **ordered** 180, M196 Done; with its ball **since 15:27 Trial A5**, commit 88ad46a, M199 Done; **since 17:18 Trial A6**, commit 9fa8dbd, M200 Done, not on the real court yet; onto the real court: M178; the ball from topic 23 (**trial F, the one that waits**, CJ 24 Dec 02:34; next task after M196 and the check of topic 23: F's ball on A4, with A3's tags so the crab walk goes, his long strides kept, and what F is weak in measured there: side to side every 0.45 s it answered 68% of the throws, E 82%, C 77%; his hand change that waits for a good moment stays, he likes it, but in the code a second press before the change takes the first one back (`swap` toggles `b.want`), so mashing cancels itself: 44 of 64 done at four presses in a row; say what happens there and let him feel it); topic 24 was begun on A2, so A3's tags still have to go into what it finds) goes into the game before anything else; topic 24 on `lab` finds the shortest way and tries the first step (Practice, CJ alone). Until then nothing is started that is about how men move: M192, M194 and the bot tasks behind them are held, M195 (running) may finish. M178, the old port, is rewritten from topic 24. M191 (the new body: start, stop, turn round) is **Not done** (23 Dec 23:02): too polite, a stick thrown side to side does nothing, and most of what shows between two moves is a sum. Topics 11, 12 and 13 on `lab` come first, and no build of the body before them. M187 is Done (23 Dec 21:32); its check found that Blue's bot throws away a third of his check balls, and M194 mends that (CJ's yes, 24 Dec 00:49), after M192. M189 was Not done (23 Dec), the second miss on a guard who arrives; topic 09 on `lab` found the cause, and M192 is written on it, with CJ's yes and his way of doing it (he presses L2 to stop and guard, 23 Dec 14:54). M193 (L2 helps a person stop) is Not done, 23 Dec: Both feels best and is taken, but he creeps on after the stop and nothing in his body says stop; M195 (start) mends that, then M192. His "floaty" is wider than L2: he starts at about 30 m/s² and stops at 6 (`docs/asked-for.md`, first line); at Braking 9 it is "still floaty" (23:45): a movement has to do the stop, not a brake (`docs/DECISIONS.md`). M195 only ends the creep; it will not cure that. The research of 23 Dec (topics 04 to 08) is read; what each later move takes from it stands in the order below.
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

**CJ's folders on his PC, moved 24 Dec:** `C:\Games\Claude\ZBallSwarm` is now `C:\Games\Claude\Research\ZBall\Swarm 1`; the reports and script zips of ZBallSwarm2 are in `C:\Games\Claude\Research\ZBall\Swarm 2` (its raw game logs are inside those zips); the old animation files of ZBallOld are in `C:\Games\Claude\Research\ZBall\Old animation`.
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

### Play the new man on the real court
CJ: look | mediator | https://zexau.github.io/ZBall/?man=new: dribble, lay it in, get your rebound, L2 with the ball. Does he feel like the man of the trial page? Shots off the dribble come up early on your usual timing, and the hoop is often off the picture: known, M202. (M178 Done)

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

## M201: He carries himself like a ballplayer: arms in the jog and the start, knees in the stand
Status: Ready for review        Issue: -        Opened: 24 Dec 2026        Branch: motion-oneshot        Size: 75 minutes (55 building, 20 measuring)        For: how he looks, not how he moves; two ways behind letters; only the sandbox, no build check
Owner: agent
Result: mostly | Both ways are there beside A6 on the full body, with elbows out, longer arms and knees over the feet; with the ball, way one's free arm still dips over 3 cm into the trunk 2% of the time (A6: 17%), and A6's rare one-step flick is still there.
Area: tools/motion-oneshot/man-a/ (on the branch motion-oneshot), docs/mocap-pipeline.md
CJ: look | its chat | How he carries himself 1, https://claude.ai/artifact/BduKTooLo72ippAj9h1iPU (private to you). Three men behind letters, cross left and right changes; one of them is A6. Stand, start, jog, let go, with the ball and without it (B, or O on the pad). Cross up for the one you want, cross down for anything weird. Which letter carries himself like a ballplayer? First feel is enough.
Roadmap: line 2, fix what learning reveals (his feet and movement notes)
Born from: CJ's words, on the man in the real game
Why: CJ, 24 Dec 16:48, on `?man=new`: "yeah it's the new guy, defnitely better than ours. the jog animation definitely looks like it was from a female though. elbows tucked, short arm swings on take off. better, but this is likely prominent now there's a full torso. i notice the same on Trial A5, like knees in during idle". Older, and still true, 22 Dec 15:41, on the old sandbox: "arms like to swing a lot regardless of the step (...) he goes into full arm mode, instead of the "hands ready" or small movements with the legs".
Known (the Mediator, on Trial A5, 88ad46a, random stick and 32 straight starts):
- **Built on Trial A6** (M200 Done, commit 9fa8dbd on `motion-oneshot`), wherever this says A5. His free arm already makes room there (hand at most 25 cm behind the hips, clear of the other forearm) and his shoulder stays up as he dribbles standing: both stay. A5's numbers below were not taken again on A6.
- Also on the way, if it is cheap: about every 3 minutes a hand or heel flicks 20 to 36 cm for one step while he dribbles, on A5's own files (check of M178, `work/28-checker/a5leap.js` on `lab`). Say whether A6 still does it.
- On the way: `F1_C17` jumps 2 cm at its start (7.7 m/s for 0.02 s); give it a clean start.
- **It is not the woman's recordings.** ACCAD's Female1 is 1% of the jog, about 20% of the first 0.8 s of a start, 10% or less of the stand. Taking her clips out would not change what he sees, and would cost the turns CJ likes (F1_C9, C13, C16).
- **The jog** is 89% runners of CMU: 16_45 (42%, CJ's "Run 3", "almost identical to a jog, which it may be suitable for"), 09_01, 16_46, 127_07, 09_04. Without the ball the elbow is 3 cm outside the shoulder (1 to 5) and the hand swings 35 cm fore and aft; ACCAD's pieces have the elbow 7 to 13 cm out.
- **The start:** the hand travels 66 cm in the first 0.9 s (51 to 86), the upper arm 102 degrees. With the ball only one arm is free, and M200 is changing how it swings.
- **The stand** is 127_04 and 127_17, 80% of the time: knees 20 cm apart over ankles 25 cm apart, hips 19: knees inside the feet.
- On the trial page he is a stick figure; in the game he has a wide trunk, and there the tucked arms show. So this is judged with the game's body on him.
- His arms can be ours without touching the body: `arms.js` and M199's free arm do that already.
Question it answers: does he look like a ballplayer when he stands, starts and jogs?
Could never produce: another pace, another path, other footwork; a change in the turns.
Passes if: CJ, seeing him with the game's full body, no longer sees tucked elbows, short arms at the start or knees falling in, and he moves as he did.
Spec:
(1) **Way one, the arms and knees worked out:** the recording keeps the body, the legs' steps and the timing. The elbows come out from the trunk, the arms swing further as he goes faster and hardest in the first steps of a real start, and stay small and ready in a shuffle or a short step. In the stand the knees are over the feet, feet about shoulder width, a little bent, hands loose in front.
(2) **Way two, other recordings:** tags for how he carries himself, so that the jog, the start and the stand lean to pieces of the pool that already look so (player 102, ACCAD's Male1 and Male2). No piece is shut out.
(3) Real numbers for both: elbow, swing and knees from player 102 and the ACCAD men in the pool at the same speeds, not from taste.
(4) Both, and A6 as it is, on one trial page behind letters, with the game's full body on all three (`src/charrig.js`, `src/sbody.js`, or the like) and the trial buttons.
Not allowed: sliders; a change of pace, strides or turns; the full pump in a short step.
Must not change: where he is and how fast, step by step, in way one: the same stick, the same path to the bit.
Switch: none (the sandbox).
Pass lines (the Agent's, only what "Passes if" needs):
1. Elbow, swing and knees in stand, start, jog and shuffle: A6, way one, way two, and the real players at the same speed. Way one within the real men's range.
2. Way one: hips and feet 0 apart from A6 over 20 plays, but for the stand's feet. Way two: M199's table beside A6.
3. No arm through the trunk of the game's full body; no joint leaps where the arms go over.
4. Looked at: strips from the side and in front, with the full body, of a stand, a start, a jog, a stop, with and without the ball.
Then `CJ: look | its chat | ...`: stand, start, jog, let go; which letter, first feel.
Reading rule: line 2 exact for way one. Stop condition: if the full body cannot be had on the page within 20 minutes, show it in a copy of the game with `?man=new` instead.
Expected in CJ's game: nothing yet; the way he picks goes to M178's man.
Results (Agent): 24 Dec. Branch `motion-oneshot`: the men are commit `e9cddcb` (new `carry.js` = way one; `man.js`, `clips.js`, `pool.js` (tags only), `mend-arms.js`, new `arms-open.js` = way two), the page, strips and text `3d6ba2c` (`page.html`, `build-page.js`, new `fullbody.js`, `trial-c1.json`, `check-carry/`; `docs/mocap-pipeline.md`, last section). All in `tools/motion-oneshot/man-a/`, but for the strips in `sheets/`. On `main` only this and my line in `docs/STATE.md`.
**Why he looked tucked:** in the full body A6's free arm is over 1 cm inside the trunk 39% of the time, his elbows bent 106 degrees with the hands at his chest.
**Line 1** (middle of 100 pictures, no ball; `table.js`, its own scripted plays; real: player 102 / ACCAD's two men):
| | A6 | way one | way two | real |
|---|---|---|---|---|
| jog: elbow bend, degrees | 106 | 78 | 81 | 57 / 76 |
| jog: elbow out from the shoulder, cm | 4 | 8 | 6 | 1 / 5 |
| jog: hand high, cm | 114 | 95 | 99 | 80 / 96 |
| jog: hand swings, cm | 27 | 62 | 51 | 60 / 57 |
| start: hand swings; elbow out, cm | 79; 7 | 95; 10 | 75; 6 | 67; 5 / 75; 7 |
| stand: knees / ankles apart, cm | 18 / 25 | 33 / 33 | 26 / 27 | 25 / 27, 34 / 33 |
| shuffle: hand swings; elbow out, cm | 35; 5 | 27; 10 | 40; 5 | 33; 12 / - |
Way one's middles all lie between the real men's 10th and 90th. Not all of its tails do: in a start the upper arm turns up to 98 degrees in one of ten, the real men 88. With the ball the free arm swings less (jog 48 cm).
**Line 2.** Way one, 20 random plays (400 s, seeds of `check-marks/sticks.js`, half with the ball): way, facing, speed, hips, trunk, head and ball exactly 0 apart; feet apart 15% of the time, 12 cm at most: the stand, and the step out of it (that one also over 1.5 m/s). Way two is made of other pieces, so he moves a little differently: jog all ACCAD men (A6: 97% runners); to 4 m/s 0.78 s (0.82); jog 4.16 m/s (4.23), waving 3.2 to 5.2 (3.7 to 5.1); let go he runs on 1.2 m (1.8); the ball over 88 tries (`ball-check.js us cases 8`): 0 lost, as A6; hands that jerk hardest 17.8 (10.2).
**Line 3** (`leaps.js`, 24 plays of 20 s each, with and without the ball). Free arm over 3 cm in the trunk: A6 17%, way one 0.02% (with the ball 2.2%), way two 12% (15%). Leaps, 999th of 1000, hand tip, no ball: A6 6.8 m/s in a step, way one 3.8, way two 6.5; with the ball 10.3, 9.8, 10.9. So way two does **not** pass this line, nor does A6: a recording knows nothing of this trunk.
**Line 4.** Looked at, side and front, with and without the ball: [stand](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/c1-stand.jpg), [start](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/c1-start.jpg), [jog](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/c1-jog.jpg), [stop](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/c1-stop.jpg), [shuffle](https://github.com/ZexAU/ZBall/blob/motion-oneshot/tools/motion-oneshot/sheets/c1-shuffle.jpg). The page pressed through by script (`trial/check.js`): no errors, marked moments play again 0 apart. I saw stills only, never the motion.
**On the way.** The flick: A6 still does it, 27 in 16 minutes over 15 cm in one step on random stick; way one 24, way two 21 (`flick.js`). Not mended: it is no cheap one. `F1_C17`: he can no longer begin on its first four pictures; the recording itself is as it was.
**Proposed follow-ups:** the flick; if he likes way two, way one's clearing of the trunk on top of it.
**Not done:** pace and turns of way two beyond the table above; nothing in the game itself.
Used by the Mediator (24 Dec 21:21): the page built from `motion-oneshot` 3d6ba2c without WebRTC: three men, no error; the strips of stand and jog looked at side and front: A6's knees pinched and hands at the chest, in both ways gone; `same.js` again: way one 0 apart from A6 in way, speed, trunk and ball over 400 s. Holds. The pick is CJ's eye; nothing is in the page's store yet (21:20).
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M202: The new man's shot answers your own timing, the hoop is in the picture, and he is Trial A6
Status: Ready for review        Issue: -        Opened: 24 Dec 2026        Branch: main        Size: 95 minutes (65 building, 30 measuring)        For: mends to the visit `?man=new`; CJ's normal game does not move
Owner: agent
Result: done | His shot is green at the same holds as today's man wherever the ball is, he and the hoop are both in the picture, and he is Trial A6.
Area: src/newman/, src/loop.js, src/bugstate.js, src/bugroots.js, tools/buglog-replay.js, src/handling.js, src/control.js, src/camera.js, src/panel.js, src/help.js, tools/ (newman-check.js, newman-page.js), docs/movement-animation.md, docs/menu-spec.md
CJ: -
Roadmap: line 2, fix what learning reveals (his feet and movement notes)
Born from: the check of M178 (topic 28) and CJ's words on Trial A6
Why: CJ, 24 Dec 17:18, on Trial A6: "with B i can immediately see the dribble arm is fixed". On shooting, the game's rule since long: the meter's green depends on how long he holds, on nothing else.
Known (check: `lab`, results/28-check.md, scripts in `work/28-checker/`):
- **The meter.** Today a tilt of the right stick starts the count (`stickShot.flick.t0`, src/control.js), and `requestShot` is given that start back (`ctl.pending.start = stickShot.t0`, src/handling.js). In `nmBall` (src/newman/newman.js) `stickShot.t0` is set to null and the count begins when he has the ball. `work/28-checker/green.js`, 50 shots off the dribble for each hold: 0.46 and 0.50 s, today's man green 50 of 50, him 0 of 50; no hold he tried gave him more than 18 of 50. It happens with the ball in his hand too (the 0.12 s of `flickWindow` are lost).
- The ball may be on its way down when he asks; his hand has it a little later. That wait is real and stays. Press to the ball leaving, let go in the green: 0.69 s in the middle against 0.48.
- Once in a while a shot comes very late (1.57 s at most in 200, 90 in 100 under 0.75); nobody has looked why.
- **The hoop.** At the visit's near camera (4.1 m of court) the rim is in the picture from 1 of 10 shooting spots, at the normal zoom from all ten (`work/28-checker/view.js`). The near camera was the Mediator's wish, so that he is as big as on the trial page.
- **A6:** commit 9fa8dbd on `motion-oneshot`; against 88ad46a only `ball.js` and a few lines of `man.js` changed. `src/newman/man.js` is that file but for a line at its top, `ball.js` but for that, two cubes and the game-only part (M178's Results). M201 may change his arms and knees later; that comes over by itself then.
- **A bug log with him does not always play again.** CJ's of 24 Dec 19:10 (`mediator/buglogs/2026-12-24-1910-newman-behind-the-back.json.gz`; he turned the man on from the pause menu in the middle of it): from its start the replay parts at 47.6 s; begun at the save of 50.4 s it is right to the last digit (0.5 mm); begun at the save of 60.4 s it stops with an error (`Man.make`, src/newman/man.js:80: no clip found). `replay(d, { engine: 'chromium', from: 0 | 5 | 6 })`.
- **CJ likes his wrap behind the back** (same log, X at 60.62 s: "he just did a really cool behind the back"): the ball comes up into the hand, he spins, the hand takes it round behind him and lets go on the other side. The Mediator counted it on random sticks, 16 minutes each: the ball crosses behind him in the hand 1.0 times a minute in A5, 1.2 in A6. So A6 keeps it.
- **A ball knocked out of his dribble forgets the knock** (topic 26, rebuilt by its checker on clean main): 4.85 m/s inside the step, 0.02 at its end; today's man 4.85. `nmBallSet` runs in src/loop.js after the state has changed. Nobody can knock it in this visit unless a defender is switched on; the 1v1 needs it.
- The controls panel still says Cross jumps and Square passes in this visit.
Question it answers: can CJ shoot with him the way he shoots now?
Could never produce: a faster shot animation; another make percentage; a defender; a dunk with a player who cannot reach.
Passes if: CJ shoots off the dribble with the timing he has in his hands today and it is green when it would be green today; he sees the hoop he shoots at; and he is the man of Trial A6.
Spec:
(1) **The grade is how long he holds, counted from the tilt, wherever the ball is at that moment.** The meter shows that from the tilt on. Let go before his hand has the ball: the grade stands, and the shot goes as soon as his body can bring it up. The ball may leave later than today, the green may not move. The same for the button shot. A finish near the rim as today.
(2) Look at the shots that leave more than 1.0 s after the press, say what makes them late, and mend it if it is a fault and not the ball's flight.
(3) **The camera of the visit:** he and the rim of the half he is in are both in the picture, as near as that allows; far from the hoop as near as now. It moves smoothly, and never while a shot is on its way up. Zoom by hand wins, as today.
(4) A5's files are replaced by A6's.
(5) The controls panel says what the buttons do in this visit.
(6) His dribble places the ball only while he still has it.
(7) A bug log with him plays again from its start and from every save in it, also when he is turned on or off in the middle.
Not allowed: a longer or wider green for him; taking the ball out of the air; sliders; anything with the switch off.
Must not change: the normal game; how A6 moves; the percentages.
Switch: `newMan`, as it is (0; only the visit).
Pass lines (the Agent's, only what "Passes if" needs):
1. `green.js` or the like, both men, holds of 0.42 to 0.58 s, 50 each: green at the same holds, within 2 of 50; with the ball in the hand and in the air counted apart. Fails before, passes after.
2. Press to the ball leaving, middle and worst, both men; the late ones explained.
3. The rim in the picture as the shot begins and until the ball is through, from the ten spots of `view.js` at 1280 x 800 and 1920 x 1080; how big he is on the screen at each, beside now.
4. `node tools/newman-check.js same` against A6's files: joints 0, ball under 0.01 mm. 40 shots, 20 layups, 20 pick-ups: all go out, he goes on.
5. CJ's log above plays again within 1 mm from saves 0, 5 and 6 (or say which of them the file itself cannot give any more, and show it on a log made after the change). A ball given a knock in his dribble keeps it.
6. Switch off: the regression equals the baseline, `npm run check` once.
7. Looked at: the visit's page with a made-up pad, a strip of a shot from three points with the meter in it.
For the check (the director's, never the Agent's):
a. Line 1 on 200 shots a hold from random moments of the dribble, standing, jogging and out of the 180, and with the button.
b. Five minutes of dribbling and shooting about: does the camera swing, jump or hunt; is the rim there when the shot begins.
c. Ten minutes of random pad; the normal game with the switch off.
Reading rule: line 1 to its 2 of 50, line 4 exact. Stop condition: (1) and (4) first, (7) last; if (3) takes longer than 20 minutes, start the visit at the normal zoom instead and say so.
Expected in CJ's game: at https://zexau.github.io/ZBall/?man=new he shoots by feel and goes green as he does today, the ball now and then leaving a touch later; the hoop is there to aim at; the arm he dribbles with stays up. His normal link is as it was.
Results (Agent): commit bdab6fc on main. Switch off: regression same as the baseline, browser and Node; `npm run check` passed once. Baseline not recorded again (the switch is off).
  - **1, green.** `node tools/newman-check.js green` (new; seed 7700, 50 scenes a hold, half of them standing, finishes left out: 48 of today's man, 49 of him). Held 0.46 and 0.50 s: today's man 48 of 48, him 49 of 49 (13 with the ball in the hand, 36 with it out of it). Held 0.42, 0.54 and 0.58 s: both 0. The meter reads the same to the percent. Before: him 0 of 49 at 0.46 and 0.50, 15 of 49 at 0.58. One more run at 0.48 s, 400 scenes, `--seed 5`: 380 of 380. The shoot key has no meter, so nothing to grade; it waits for the ball as before.
  - **2, tilt to the ball leaving.** Over those five holds, middle / 90 in 100 / worst: him 0.63 / 0.82 / 0.86 s, today's man 0.50 / 0.58 / 0.59. The 380 at 0.48 s: 0.56 / 0.77 / 0.94, today 0.48 / 0.49 / 0.49. **What made the late ones late:** (a) a fault, mended: with the ball in his hand the stick waited `flickWindow` (0.1 s), in which he pushed the ball down once more, and the shot came a whole bounce later. Now he takes it up at the tilt. (b) Layups: the game's two strides to the take-off, up to 1.2 s; today's man has them too (74 of 262 over 1.0 s, worst 1.35; him 78 of 246, worst 1.52, before 98 of 251 and 1.70). No jump shot was over 1.0 s any more. Left: just outside layup range, where that tenth of a second may still make it a layup, (a) can still happen.
  - **3, the hoop.** `node tools/newman-page.js view` (new). The ten spots, standing and again at a run, both sizes: the rim is in the picture at the tilt from 20 of 20 and until the ball is through from 20 of 20, he always. Before: 2 and 1 (1280), 2 and 2 (1920). His height in pixels, standing, before 303 (1280 x 800) and 409 (1920 x 1080); now, controls panel open:
    | spot | 10,1 | -10,1 | 8,3 | -8,3 | 6,0 | -6,0 | 5,3 | -5,3 | 4.7,-4 | -4.7,-4 |
    |---|---|---|---|---|---|---|---|---|---|---|
    | 1280 | 276 | 242 | 161 | 183 | 180 | 180 | 123 | 155 | 190 | 112 |
    | 1920 | 409 | 326 | 307 | 248 | 343 | 263 | 234 | 210 | 257 | 212 |
    The open panel covers a lot of the left side, and in my first pictures he stood behind it; so the camera keeps him and the rim beside it, and comes nearer when it is hidden. The rim is asked for within 11 m of it, let go at 11.9. While a shot goes up the aim is fixed; what the picture still lags behind settles (standing 0.2 cm; shooting at a run 35 to 116 cm, from the running before it). **To watch:** two minutes of random running: the picture's middle moves at most 13.9 m/s and the zoom 8.1 m a second at 1920 (16.7 and 13.4 at 1280 with the panel open), as the hoop comes in or goes. Within 9 m of the rim both are in for 4,577 of 4,693 pictures, the rest just after he ran in. I counted that and did not see it move.
  - **4.** `... same` against 9fa8dbd: joints 0.000 mm, ball 0.000 mm (20, 5 and 5 sticks of 20 s). `... hand`: 40 shots, 20 layups, 10 dunks, 20 pick-ups, 20 L2: all go out, he goes on after all. Its joint-speed line is over as in M178 (40 of 40 shots), nothing done about it. Percentages, `... make`, 200 a spot: 96.5, 98.5, 93.5 against today's 98.5, 98.0, 95.0, inside two sigma.
  - **5, the log.** CJ's log plays again from all seven of its saves (0 to 6), largest difference 0.5 mm (the file's rounding), whole state the same to the last digit wherever compared: **with the files of A5 it was made with** (a copy of main before this task plus this mend). On main now it cannot: he is A6 and moves otherwise (parts at 0.9 s). A new log, 45 s, him off and on again in the middle, plays from all five saves: `node tools/newman-page.js replay --secs 45`. Cause: putting a save back wrote one recording's name and place over another's. The knock: `... knock`, 20 times: 4.85 m/s at the step's end, before 0.00.
  - **7, looked at:** the visit's page with a made-up pad (12 of 12 ok) and strips of three shots, drawn frame by frame; one is `mediator/evidence/M202-three-with-meter.jpg`: the meter runs while he still dribbles, goes green at the let-go, then the ball leaves. No real pad, no moving picture.
  - **Choices to look at:** a shot let go before his arm is up leaves 0.40 s after he has the ball (the game's own time for a tap shot), also an early one with the ball in the hand, which leaves at once with today's man. A layup within range starts at the tilt, 0.1 s sooner than today. The wheel zooms from what is shown, and from then on the zoom is by hand until the page is loaded again.
  - Outside the Area: `src/shooting.js` (the meter while he waits, the arm's time), `src/mouse.js` (the wheel), a comment each in `boot.js`, `main.js`, `player.js`, `tuning.js`; `CLAUDE.md`, `docs/STATE.md`. Not touched though named: `control.js`, `panel.js`, `help.js` (the controls panel is in `index.html`; `nmHelp` in `newman.js` fills it).
  - Not done: a defender or team-mate in the visit, a phone, the check's a to c.
Used by the Mediator (24 Dec 21:21, main at 27dc8bd): the first checker's own `green.js` (topic 28), which found the fault: at 0.46 and 0.50 s him green 48 of 50 (before 0), today's man 50; the page test 12 of 12; six minutes of random pad, no error, never stuck; a run in and a shot filmed: the rim in the picture from the tilt to the swish, no jump of the camera. **The 2 in 50:** a layup begun a hair too far out (3.41 m), which the game turns into a jump shot after the stick was let go, graded at 14% whatever the hold. The game's own fallback, not this task's; a small task of its own once the check has said how often.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M203: Trial A7: he sprints on R2
Status: Open        Issue: -        Opened: 24 Dec 2026        Branch: motion-oneshot        Size: 90 minutes (65 building, 25 measuring)        For: the sprint CJ picked, put into his man; only the sandbox, no build check
Owner: agent
Result: -
Area: tools/motion-oneshot/man-a/, tools/motion-oneshot/trial/ (on the branch motion-oneshot), docs/mocap-pipeline.md
CJ: wait | - | The sprint you picked goes into the man, with a calmer off hand. Waits for M201, which works on the same files.
Roadmap: line 2, fix what learning reveals (his feet and movement notes)
Born from: CJ's words on The sprint 2
Why: CJ, 24 Dec 19:42, on three men behind letters (T the first sprint, H the new start and ball, P the same with a sprinter's arms at full speed): "T seems like a better paced run jog, like he's just beaten the man and just needs to coast to the hoop. he's the shoulder drop gotcha though, or maybe even a limp test / H looks like he throws it too far ahead and has to catch up to re-gather the ball i think same run as P / P looks like he handles the ball better". 19:45: "off hand moves way too quick in proportion to the run on all of them oh H and P"; on a coast: "i think coast is too limited and it won't see any specific play (...) likely not even worth having. perhaps add it as a tool we can pivot or transition, but dont plan a separate input for it". 17:25: "you can't bounce a ball comfortable while running like a jog"; "you need to learn forward into it and do bigger dribbles".
Known (`lab`: results 29 with its check, `work/29-researcher/`, `work/29-checker/`):
- P is `N` there: `stride29.js`, `sprint29.js`, `ball29.js`, put on A6 by `make-man29.js` and `make-ball29.js`. T is `L`.
- **H and P throw the ball alike** (it lands 1.25 m ahead, one bounce each 0.8 s). What differs with the ball is the arm: H's hand goes back to 35 cm behind the shoulder between touches, P's to 20, so H's has further to come back (the Mediator, 8 s each at top speed). That is why H looks late.
- **The off hand** (the Mediator, on the page's men, with the ball): it is in time with the legs, one swing a stride, but it covers its whole arc in a much shorter step. In the first 1.5 s, at 3.5 m/s and 2.7 strides a second, H's and P's hand swings from 50 cm behind the shoulder to 38 before it at up to 8.2 m/s (95 in 100); T's at 5.0. At top speed H's snaps back at 5.9 m/s and rests in front (forward 34% of the time), P's is even at 4.3 (T 4.6). So it is the start above all, and in H the snap.
- **T's shoulder was no test:** at speed his ball shoulder drops up to 7 cm under the other and he leans up to 8 degrees to the ball, once a bounce, because he meets it at the waist (0.86 m); H and P 2.5 cm and 2 degrees. Without a ball he is level.
- From the check, still wrong in P: in the first 2 s the ball comes up beside his face (gap 8 cm in the middle case, at worst 3 cm inside the head); from the stick he is 0.13 s later than T over 5 m; a turn of 45 degrees takes 1.1 s with the ball out in front (T 0.6); on a wild stick about one ball in ten is helped in the air.
- In topic 27 some starts began to sprint only after more than a second, when he had to turn round first.
Question it answers: is this his sprint?
Could never produce: a defender; the sprint on the real court (after CJ has picked this one).
Passes if: CJ sprints and it looks and handles like P did, the ball no longer in his face, the off hand no quicker than his run; and all else is the man he had.
Spec:
(1) P's sprint on R2 held down, with and without the ball: start, top speed, arms, ball, slowing down.
(2) **The off hand goes with the run.** How far it swings follows the length of the step: small beside the short first steps, full only in the long ones, with no snap back, and it is not the first thing one sees. With the ball it is calmer than without. The lean, the steps and the ball hand stay P's.
(2b) **No coast, no input for it.** T's stride (without its shoulder drop) may be used as a piece to pass through between sprint and jog, where that looks better than going straight over; otherwise leave it out.
(3) In the start the ball rises beside him and in front, clear of the head.
(4) While the ball is out in front he may already bend his run toward the stick, as far as he can still reach the ball; the hard turn waits for it, as now.
(5) R2 answers from any stance: he turns and goes, and never just jogs on.
(6) Page "Trial A7": this man and the one before it, behind letters, trial buttons, a full court long; start with the ball.
Not allowed: sliders; help on a ball a real hand could not reach; a change of the jog.
Must not change: without R2, the man as he was, to the bit.
Switch: none (the sandbox).
Pass lines (the Agent's, only what "Passes if" needs):
1. Without R2: 0 apart from the man before, 20 plays with and without the ball.
2. The off hand's speed about the shoulder and its arc, start and top speed, with and without the ball, beside H, P and T, and per metre of step; no picture in which it turns faster than in T's start unless a source says real ones do.
3. Ball to head in the first 2 s, 20 starts: never under 15 cm. A 45 degree turn with the ball: time, beside P and T.
4. R2 from 100 stances: from the press to the first sprinting step, middle and worst.
5. The page as claude.ai serves it, every button, a made-up pad. Strips from the side of a start, a run at top speed, a stop.
Then `CJ: look | its chat | ...`.
Reading rule: line 1 exact. Stop condition: (4) goes last; leave it out if the time is up, and say so first.
Expected in CJ's game: nothing yet; it comes to the real court after the 1v1, in the order he agreed to.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M204: With a hand up the shoulder stays on the body
Status: Ready for review        Issue: -        Opened: 24 Dec 2026        Branch: main        Size: 50 minutes (35 building, 15 measuring)        For: small, how it looks; every man in every mode, the new man too (the game draws his blocks and jumps)
Owner: agent
Result: done | With a hand up the shoulder stays on the body, on the floor, in the air and as he lands; the body stretches for the hand and the play is the same to the last digit.
Area: src/skeleton.js, src/sbody.js, src/anim.js, src/tuning.js, tools/ (its check), docs/movement-animation.md
CJ: -
Roadmap: line 2, fix what learning reveals (his feet and movement notes)
Born from: CJ's words, steering One against one 2
Why: CJ, 24 Dec 20:31: "also during auto hand up and you jump, the hand stays up and the shoulder disconnects from the body completely".
Known (the Mediator, topic 30's copy of the game, where today's guard is drawn by the game's own code; `lab`, `work/31-mediator/shoulder.js`, 34 jumps with the hand up, a man of 1.90 m):
- The raised arm's shoulder joint stands 53 cm over the pelvis without a hand up, **78 cm on the floor with it up** and 64 to 69 in the air. The base of the neck is at 65: so the shoulder is 13 cm above it. The other shoulder stays at 53. The arm's own bones keep their length.
- Why: `skelPose`'s SHRUG (src/skeleton.js, "past the arm bones' length the shoulder rises"): up to `SKEL_SHRUG` 6% of his height (11 cm) **plus `drop`, all that his crouch has lowered the shoulder** (about 13 cm in the stance). The hand is asked to be where it would be if he stood straight (`defArmAt`, `defReach`), he is drawn low, and the shoulder makes up the difference.
- Not measured on main itself. It is the same code.
- A real shoulder rises some 5 to 10 cm as an arm goes straight up, and the trunk leans and stretches with it (look a number up; name the source).
Question it answers: does a man with a hand up look like one body?
Could never produce: another contest, block or make percentage.
Passes if: CJ guards with a hand up and jumps, and the arm grows out of his body all the way: up, in the air, down, and as he drops back into the stance.
Spec:
(1) The shoulder rises no more than a real one does. What is still missing to the hand's place comes from the body, as in a real man: he stretches (knees and trunk straighten as the hand goes up, and in the jump he is long), the trunk leans to that side.
(2) If the hand still can't get there, the drawn hand is lower. It never pulls the shoulder off.
(3) Into it and out of it with no jump: the change over as fast as the hand goes up today.
(4) What the game reckons with (contest, block, reach: `defArmAt`, `defReach`) does not move. Where the drawn hand is then more than 5 cm from the reckoned one, say how often and how far: that is for the Mediator.
Not allowed: sliders; taking the hand down in the jump; changing the stance without a hand up.
Must not change: the play, to the last digit.
Switch: `shoulderKeep` (Animation), 1; 0 = as today.
Pass lines (the Agent's, only what "Passes if" needs):
1. Shoulder over pelvis and from the base of the neck, standing in the stance, hand going up, in the air, landing: before, after; both arms; a small, the usual and a long man. Fails before, passes after.
2. Regression with the switch off equals the baseline; with it on the same too (it only draws). `npm run check` once.
3. Looked at: strips from in front and the side of a hand up in the stance and a jump, person and bot, today's man and `?man=new` with L2 off the ball if it applies there.
For the check (the director's, never the Agent's):
a. Line 1 over a whole 1v1 and 2v2 with bots: every picture with an arm up; the worst ten looked at.
b. Rebounds, both hands up at a dunk, a shot's follow-through: is any shoulder off there, before and after?
c. Drawn hand against reckoned hand.
Reading rule: line 2 exact. Stop condition: if straightening the legs is more than the time allows, do (2) and say so.
Expected in CJ's game: a guard with a hand up stands taller and his arm belongs to him, in the air too.
Results (Agent): the commit "M204: Ready for review" on `main`. No question open.
- **Files:** src/skeleton.js (the work), src/anim.js (the switch), tools/hand-up.js (new), src/bugroots.js (generated), docs, CLAUDE.md. Outside the Area: src/defender.js, one word in `handsDrawn` that tells the drawing that a helper's hand is on its way up. src/sbody.js and src/tuning.js did not need a change (the Animation switches live in src/anim.js).
- **Line 1**, `node tools/hand-up.js` (`--set shoulderKeep=0` for before; seed 7, the 2v2 seed 3). Exit 1 before, 0 after. The raised arm's shoulder, the most, cm; the other shoulder stays 50 to 58 over the pelvis:
  | on the ball | over the pelvis, floor / air, before | after | from the base of the neck, before | after |
  |---|---|---|---|---|
  | 1.75 m | 79 / 69 | 60 / 60 | +18 / +8 | -2 / -2 |
  | 1.90 m | 85 / 75 | 64 / 64 | +19 / +9 | -2 / -2 |
  | 2.11 m | 92 / 83 | 69 / 69 | +21 / +12 | -2 / -2 |
  | 1.90 m, L2 held | 93 / 86 | 64 / 64 | +28 / +21 | -2 / -2 |
  Without a hand up: 54 over the pelvis, 11 under the neck (1.90 m), unchanged. Your own man off the ball stands straight already: 65 before, 64 after. Two minutes of 2v2 between bots: the shoulder over the neck in 287 of 801 raised hands before, 0 of 799 after.
- **Into it and out of it:** on landing the hand dropped 1.6 m in one picture and the trunk 33 cm; now the hand comes down in 0.18 s and the trunk moves under 9 cm a picture in every case (6 for 1.90 m on the ball). The hand's first picture on its way up (hip to ready, about 0.7 m) is as it was: that is the game's own raise.
- **Line 2:** the regression equals the baseline, browser and headless, with the switch on and with it off; the baseline is not touched. `npm run check` once: passed. Older test that shares the code: `node tools/catch-arms.js --size 2 --seeds 1 --secs 90`, off and on the same counts and the same game.
- **Line 3, looked at:** strips from in front and the side, before and after (`node tools/hand-up.js sheet DIR`): on the ball, with L2, your own man off the ball. By a script not kept: a bot guard and a helper in 2v2 (after only, hand up on the floor and on the run, no jump in the strip), and `?man=new` going up for a ball with both hands. He has no guard's hand up in his Practice, so L2 off the ball was not looked at.
- **The drawn hand against the reckoned one (4), for the Mediator:** it was never on it: the arm is too short for that place. 1.90 m, fingertips: 11 cm short before, 13 after on the floor; in the air 9 before, 3 to 8 after. Long man 14 before, 17 after on the floor. So over 5 cm nearly always on the floor. Bots in 2v2, palm: over 5 cm in 383 of 449 before, 393 after (on the ball), half under 13.8 before, 11.2 after; nine in ten under 17 before, 23 after (hands on their way up are in it); helpers 248 of 324 before, 243 of 322 after, half under 10.9 before, 12.8 after.
- **One departure from the Spec's words:** the trunk bends AWAY from the raised hand ("leans to that side" in the Spec): that is what brings that shoulder up; a lean toward it takes it down.
- **Tuned by me, no source:** 7.6 cm is the middle of the Spec's 5 to 10. The bone-pin study I found (Ludewig 2009) gives angles, not centimetres, and less than this for a free raise. The bend is 0.15 rad, by eye.
- **Not done:** 5v5, online and a whole match not looked at; no jump of a bot looked at, only counted. As he touches down with the hand still up his hips rise about 3 cm, then sink.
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
- **Left over from M195** (`lab`, `results/25-check.md`, findings 1, 2, 4): L2 and the stick let go straight beside his man (90 degrees round) he stops and stays, the way to the rim open (`S.short = S.ran && s > 0.7 * da` in `defSettleStep` takes his place for "ahead"); a run under 2 m/s does not count as a run-out and gives two moves for one press; at every twitch of the man (0.15 s of stick) he takes a step of 25 to 35 cm.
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
