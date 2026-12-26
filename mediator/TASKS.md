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
**In the middle of:** (26 Dec, 03:03) **CJ's way from here on (03:02): Ball trial F is the master copy, and the fundamentals are locked one at a time.** A part is built, he writes down everything wrong with it, it is mended until he says it is right, then it is locked by a test and the next part begins. No letters, no "is this good?". Each part is one Agent task he steers in its own chat. **First: M209, his idle.** At 03:03 he asked to see every version's idle beside F first (page "Every idle", put together by the Mediator out of the kept men; key in `lab/work/42-mediator/key.json`, not told; A7 left out as the same as way one, A4 as A3). M209 starts from what he picks: write it into Known, then `CJ: start`. **His notes are in (27 Dec 01:18; `lab`, `work/42-mediator/cj-notes.md`, word for word): every pose he calls great is one recording, 102_20, a pivot (I holds it, F leaves it after 20 s for a runner's clip, F1_C14: "upright confused land"). Best: I and N.** Then he downloaded Rohr's pack: a real player dribbling in place for 23 s (page "The real player"). None of the pack's clips is an idle (looked at in strips, 27 Dec 01:30), so **M209 starts from I's pose without the turning; it can start.** Before any man goes to CJ, the Mediator looks at him in strips like these and writes what it sees. Told him 27 Dec 01:08, he may object: the idle becomes **one fixed stand,** the same every time, so that all of it can be seen; then settling into it and stepping out of it are their own part. Put it into the Spec with his pick. Topic 43 on `lab` (01:09) makes and examines a guard over the whole man, for "the same issue in a different spot"; until it has passed its exam, no number of ours is called proof that he looks right. Then, in the order he wants: standing without the ball, walk and run, start and stop, turns, hand changes without a button, sprint (the briefs on hold on `lab` hold what is known about the last two and the numbers). Write the next part's task only when he has locked the one before. Then that man takes the place of A6 in `?man=new`. A5, A6, A7, K, N, Z, G and J are not built on. **M207 (one against one, guard M) is built and waits for my review.** M206 is used and holds; its check (38) had not started, no verdict before it. M208 waits for M207: same files; both are about the visit, not about the man in it. **The Mediator's misses to learn from:** the bar from the tilt was read out of a rule, not asked for; then "or when he has the ball" went into the Spec against "always the same" in the same task; L2 with the ball was not tried in my own trials; a foot was never followed through one stride. **CJ's first aim, 24 Dec 01:19: "even if we have to pause half the game to get this man in in some capacity, we'll do it".** The new man (**Trial A3**, M197, Done 24 Dec: branch `motion-oneshot`, `tools/motion-oneshot/man-a/`, commit 882d6f1; **since 02:46 Trial A4**, commit a9f5156, with the **ordered** 180, M196 Done; with its ball **since 15:27 Trial A5**, commit 88ad46a, M199 Done; **since 17:18 Trial A6**, commit 9fa8dbd, M200 Done, not on the real court yet; onto the real court: M178; the ball from topic 23 (**trial F, the one that waits**, CJ 24 Dec 02:34; next task after M196 and the check of topic 23: F's ball on A4, with A3's tags so the crab walk goes, his long strides kept, and what F is weak in measured there: side to side every 0.45 s it answered 68% of the throws, E 82%, C 77%; his hand change that waits for a good moment stays, he likes it, but in the code a second press before the change takes the first one back (`swap` toggles `b.want`), so mashing cancels itself: 44 of 64 done at four presses in a row; say what happens there and let him feel it); topic 24 was begun on A2, so A3's tags still have to go into what it finds) goes into the game before anything else; topic 24 on `lab` finds the shortest way and tries the first step (Practice, CJ alone). Until then nothing is started that is about how men move: M192, M194 and the bot tasks behind them are held, M195 (running) may finish. M178, the old port, is rewritten from topic 24. M191 (the new body: start, stop, turn round) is **Not done** (23 Dec 23:02): too polite, a stick thrown side to side does nothing, and most of what shows between two moves is a sum. Topics 11, 12 and 13 on `lab` come first, and no build of the body before them. M187 is Done (23 Dec 21:32); its check found that Blue's bot throws away a third of his check balls, and M194 mends that (CJ's yes, 24 Dec 00:49), after M192. M189 was Not done (23 Dec), the second miss on a guard who arrives; topic 09 on `lab` found the cause, and M192 is written on it, with CJ's yes and his way of doing it (he presses L2 to stop and guard, 23 Dec 14:54). M193 (L2 helps a person stop) is Not done, 23 Dec: Both feels best and is taken, but he creeps on after the stop and nothing in his body says stop; M195 (start) mends that, then M192. His "floaty" is wider than L2: he starts at about 30 m/s² and stops at 6 (`docs/asked-for.md`, first line); at Braking 9 it is "still floaty" (23:45): a movement has to do the stop, not a brake (`docs/DECISIONS.md`). M195 only ends the creep; it will not cure that. The research of 23 Dec (topics 04 to 08) is read; what each later move takes from it stands in the order below.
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

Nothing just now.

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

## M209: Ball trial F's idle, until CJ says it is right
Status: Ready for review        Issue: -        Opened: 26 Dec 2026        Branch: motion-oneshot        Size: first version in 45 minutes, then as many short rounds as CJ wants        For: the first of the fundamentals, one part at a time; only the sandbox, no build check
Owner: agent
Result: done | CJ calls the idle with the ball a very solid stopping point, and a test now holds it.
Area: tools/motion-oneshot/man-f/ (new, on the branch motion-oneshot), docs/mocap-pipeline.md
CJ: -
Roadmap: line 2, fix what learning reveals (his feet and movement notes)
Born from: CJ, 26 Dec 03:02
Why: CJ, 26 Dec 03:02: "i think we go back to F, and instead of saying "is this good" lock down the fundamentals. do his idle animation, i'll write EVERYTHING wrong with it, and we'll get that part done. then we'll move onto other things, and we'll just do bit by bit."
02:58: "if i wanted to show a friend my progress ... i'd use the stick figure from ball trial F" / "but that still has the shaky legs, the shoulder drop". 02:53, on him standing: "he slowly rotates, shoulder drops like normal, legs bow inwards and shake".
Known:
- **F is the master copy:** `lab`, `work/23-researcher/` (`man3.js`, `hand.js`, `pool3.js`, `ball-trial-ef.html`, letter F). Not A5, A6, A7 or a mix: he would show none of them. Every round since F changed several things at once and lost what was good.
- Measured, stick at rest, 60 s (`lab`, `work/39-mediator/still.js`, `stand.jpg` top row): he turns 102 to 136 degrees by himself, his knees fall in by up to 2.3 cm and shake at up to 1 m/s, the ball's shoulder goes 11 to 12 cm up and down each second.
- **CJ's pick, 27 Dec 01:18, out of fifteen idles** (`lab`, `work/42-mediator/cj-notes.md`, all his notes word for word: read them first; `record.js`, `clips.js`): "I: great, one of the best"; of N, the same without a ball: "great, but it's the first half of a ball protect pivot, not idle"; of F: "it starts nearly perfect, then returns to upright confused land".
- **I and F's good first half are the same recording, 102_20, and it is in F's own pool.** "Upright confused land" is F1_C14, a runner, which F takes after 20 s. So the idle is F who stays in 102_20. That piece is only about 2 s long and turns him some 5 degrees each time round: 96 in 40 s.
- What he called bad in the others: knees in, upright, stiff, a confused free arm, the back leaning forward "like someones first time bouncing".
- **How a real body bounces** (`lab`, `work/44-mediator/README.md`; Rohr's stationary dribble): the shoulder over the ball goes down, and the whole body with it: the other shoulder comes up, back and knees give, the weight goes with the ball. Our men drop one shoulder while the rest stands still. His pose is not to be copied: "a drunk man found a basketball on his way home from the bar" (CJ, 27 Dec 01:29). The raw files are not in the repo and must not be.
- A6 stands dead still (M200), but like a shop-window dummy. How it holds still may be used, how it looks may not.
- F with his face level (`lab`, `work/36-researcher/up36.js`, `head`) is 0 apart from F below the neck. CJ saw all without it as "watching the ball like it's their first time bouncing it".
Question it answers: is this how a basketball player stands with the ball?
Could never produce: a better run, turn, hand change or sprint. Those get their own turn.
Passes if: CJ says the idle is right.
Spec:
(1) **First version, within 45 minutes: one fixed stand,** the same every time however he came to it (told to CJ 27 Dec 01:08, he did not object), so that all of it can be seen. I's pose: low, side on, protecting the ball, the free arm where it is in I. Taken out: the turning, any step into another piece, knees that fall in or shake. The bounce goes through the whole body a little, never through one shoulder alone, and no more than in I. Face level. Alive: slow weight, breath; 2 s of recording must not be seen to repeat.
(2) **Look at it before he does, the way that worked on 27 Dec** (`lab`, `work/44-mediator/see.js`, `sheet.py`): the whole minute in strips, a picture every 0.2 s, and two bounces at 15 a second, from the front and the side. Write in plain words what you see before you look at a number, his words from the notes in mind, with I beside it. If you would not show it to a friend, say what is wrong and mend that first.
(3) **The page "F, part 1: idle":** the look, stick figure, camera and controls of the page Ball trial E and F. Two buttons: F as he was, and I. He can still walk and run, as F. Published privately, always at the same address, in his folder ZBall > Play now.
(4) **Then his list.** He writes everything wrong with it in this chat. Write it under Results word for word, one line an item, and work through it, all of it, in his order. After each round: which are mended, which are not and why. An item is off the list only when he says so. Never ask "is this good?"; ask what is still wrong.
(5) If two of his items pull against each other, or one can't be done with the recordings there are, say so at once in plain words, with what you would do.
(6) When the idle with the ball is right, the same for **standing without the ball,** in the same way, if he wants it next.
(7) **Lock it:** once he says it is right, a test holds it (the numbers of `still.js` and the picture of one minute), so that no later part can change it.
Not allowed: sliders; other parts of him, even if they look wrong: write them down for their own turn; letters to choose from.
Must not change: F while he moves, to the last digit, from the first step out of the stand; coming to rest and setting off may differ as far as the new stand needs, and never answer later.
Switch: none (the sandbox).
Pass lines (the Agent's, only what "Passes if" needs), at the first version and at the lock:
1. `still.js`, 60 s after a run, a stop, a turn and a hand change: turns under 5 degrees, the shoulder no more than I's 6 cm in a second, knees not inside the line from hip to ankle and under 25 cm/s; no hand over 12 m/s (`lab`, `work/41-mediator/lineage.js`).
2. Moving: 0 apart from F.
3. The page as claude.ai serves it, with a made-up pad.
Reading rule: his eye outweighs line 1. Stop condition: none by the clock; his rounds are steering, not misses (rule 11 does not count them).
Expected in CJ's game: nothing yet. When the fundamentals are locked, this man takes the place of the one in `?man=new`.
Results (Agent):
**First version, 27 Dec.** To test: branch `motion-oneshot`, `d4d386d`, `tools/motion-oneshot/man-f/` (all new; `stand.js` is the idle), how it works in that branch's `docs/mocap-pipeline.md`, last section. Page: https://claude.ai/artifact/DSY15jqwaCWKiMgiZc4rhd (private, in ZBall > Play now).
- **What I saw** (pictures only, not moving at full speed; `man-f/strips/`: a minute at a picture every 1.25 s, two bounces at 15 a second front and side, the same of I, a stop, a hand change; not the 0.2 s strips of the whole minute the Spec asks for): I's pose, side on, low, free arm across in front. The whole man goes down a little with the push and comes up with the ball, less than I does. The feet stay put. In the first try the ball was too far out and behind him, elbow stuck out back: mended before the page.
- **What may still be wrong:** he may be too calm. The life in him (weight, breath, look) is made by me, not recorded. His knees are bent outwards more than in I. He goes from the run into the stand in about 0.4 s, by one or two steps of ours. A hand change turns the whole stand round in about 0.3 s.
- **Line 1** (`node still.js`, 62 s each: from the start, after run and stop, run, turn and stop, hand change), F then new: turns 85 to 161 degrees, now 0; ball's shoulder in a second 11 to 12 cm (most 21), now 5 (most 7); knees inside the line up to 2.3 cm, now never (13.6 outside); fastest knee 96 to 161 cm/s, now 13 to 14; fastest hand 10.3 to 12.5 m/s, now 4.4 to 4.5. The hand was measured against its shoulder in still.js, not with lineage.js.
- **Line 2** (`node same.js`): 60 s always moving 0 apart from F; out of the stand 24 ways, 4 s each, 0 apart from F given the same start. Stick over to 1 m/s: 0.14 s (F 0.13), slowest 0.21 (0.20); to 3 m/s 0.47 (0.47), slowest 0.57 (0.54).
- **Line 3** (`page-test.js`, sandboxed frame, made-up pad): stand, run, stop, hand change, the buttons: all work, no errors. Not tried on claude.ai itself.
- The page has three buttons, not two: New idle, and to compare, F as he was and I.
**His list** (word for word, off only when he says so). 27 Dec, 01:50:
1. "the first bounce after beginning idle, his shoulder drops like it used to"
2. "kinda expected, but he snaps into idle too fast from the previous animation"
3. "his dribbling hand resets every cycle instead of a nice smooth motion. it starts at the top, pushes down, moves to the side of the ball during the catch/cradle, then snaps back to the top when the cycle repeats"
4. "when the idle animation starts, his off hand often touches the ball, because he guards it so closely with his off hand."
5. "and ball bounces vertically every time. there's no natural motion/sway/variance"
("i think that covers everything i can spot at a glance")
**Round 2, 27 Dec, branch `motion-oneshot` `8d3311c`** (all five worked on, none off the list until he says so). `node rounds.js`: 24 stops from runs, walks and turns, then 60 s standing. First version, then now:
1. Shoulder: it leaned after the last ball of the run, already while he braked. Now no lean to one side from the moment the stick is let go. Ball shoulder under the other in the first 1.2 s: middle 7.4, now 3.7 cm; worst 22.6, now 18.5. **Not gone in every stop:** the worst are F's own braking pose.
2. Snap: nine tenths of the way in after 0.24 s, now 0.63 (middle); legs first, free arm last. A number I chose, his eye decides.
3. Hand: it went from the side of the ball to the top in 0.03 s (1086 degrees a second, one in ten). Now one smooth way round: 164, fastest 244.
4. Off hand: under 3 cm from the ball in 23 of 24 stops, touching in the worst, and touching later too (-2.0 cm). Now under 3 in 1 of 24 (0.7 cm, no touch), later never under 9. For that the forearm points forward instead of across: **this departs from I's pose.**
5. Bounce: where it lands spread 5 by 2 cm, now 11 by 9; height 4.5, now 10; time between bounces 0.025, now 0.083 s. It drifts about 5 cm sideways in the air (most 15) and he brings it back in his hand. Made by me, not recorded.
Still true: `same.js` moving 0 apart from F, out of the stand 0, F's own files against the lab's 0; `still.js` turns 0 to 1 degree, shoulder 4 to 5 cm in a second (most 7), fastest knee 14 cm/s, hand 6.8 m/s; the page with a made-up pad, no errors. Seen only in strips, not at full speed.
**His words on round 2, 27 Dec, 02:07** (3, 4 and 5 are off the list; 1 and 2 stay):
1. "yeah 1 is still present as you say but some cycles it's tiny, some it's not so bad"
2. "looks better, a hair too slow. if it was a casual lean into idle it would be good as is, if he snaps back into trying to guard the ball it'd be too slow"
3. "yup this looks great now"
4. "yup looks fine (at least in stick form)"
5. "yeah this part looks really good"
**Round 3, 27 Dec, branch `motion-oneshot` `174266d`** (1 and 2 worked on, both still on the list):
1. Why it differed from stop to stop: some of F's braking recordings crouch about 20 cm deeper than the stand and come up again, others do not. Now he goes into the stand where he would sink below it. And a fault of round 2: the new bounce threw the ball up to 1.6 m away in some stops, and he went after it. Mended: until he stands, his hand holds the ball back as F's does. Shoulder's way up and down in the first bounce, the same 24 stops, round 2 then now: middle 10 to 11, now 7 cm; over 12 cm in 9, now 3; worst 40, now 29. Settled it is 3 to 5. **Left:** the worst are turns in which he is already bent low when the stick is let go; mending that would change how F turns.
2. Nine tenths of the way in after 0.56 s (was 0.63).
3 to 5, his "off", checked again: hand 163 degrees a second (164); bounce spreads 11 by 9 cm (11 by 9), 5 cm sideways in the air (5); free arm under 3 cm in 1 of 24 stops (1), but in that one it goes through the ball for a moment at the very start.
`same.js` 0, 0 and 0; `still.js` turns 0, shoulder 4 to 5 (most 6), knee 14 cm/s, hand 6.8 m/s; page with a made-up pad, no errors. Seen in strips only.
**For the Mediator, a proposal from his words on 2:** two ways into the stand, slow when nobody is near, quick when a guard is. This page has no guard, so there is one speed, between the two.
**His word on round 3, 27 Dec, 02:19:** "in precisely the idle? i'd say this is a very solid stopping point". I read that as: the idle with the ball is right, 1 and 2 off the list with what is left of them.
**Locked** (Spec 7), `d54debd`: `node lock.js`, a minute after a run and stop, a turn, a hand change, against `lock.json`: 0.00 cm apart, turns 0 degrees, shoulder at most 6.3 cm in a second, knee 16.1 cm/s, hand 6.8 m/s, knees never inside. `node lock.js broken`: a knee 3 cm out and a bounce 0.05 s quicker are both caught. The picture: `man-f/strips/minute.jpg`. The lock holds the stand, not the way into it.
**Left, for their own turns:** a first dip of over 12 cm in 3 of 24 stops (let go in a turn, already bent low: his turns); in 1 of 24 the free arm goes through the ball for a moment as the stick is let go (a hand change under way).
**Not done:** the same without the ball (Spec 6): he has not been asked for it yet. Not checked: the page on claude.ai itself, him at full speed (CJ saw both).
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M207: One against one with the new man on the real court
Status: Ready for review        Issue: -        Opened: 25 Dec 2026        Branch: main        Size: 110 minutes (80 building, 30 measuring)        For: the second step of the agreed order; carrying over what CJ has played on a trial page, unchanged; had its fresh look 25 Dec; his normal game does not move
Owner: agent
Result: mostly | One against one with guard M is a game to 11 in the ?man=new visit, on both sides; the fake with L2 frees a shot less often than on the page, and backing in straight gains about 2 m more.
Area: src/newman/ (a file of its own for the 1v1), src/boot.js, src/bot.js, src/defender.js, src/contact.js, src/camera.js, src/menu.js or src/menurules.js as the entry needs, src/bugroots.js, src/buglog.js, tools/ (newman-check.js, newman-page.js), docs/movement-animation.md, docs/menu-spec.md, docs/STATE.md (switch register)
CJ: -
Roadmap: line 2, fix what learning reveals (his feet and movement notes)
Born from: CJ on One against one 3
Why: CJ, 25 Dec 11:31: "one on one, M and O feel great. M better, but i can't tell enough of a difference to rule strongly". Before, 24 Dec 01:19: "even if we have to pause half the game to get this man in in some capacity, we'll do it"; the order he agreed to (16:52): him alone, then 1v1 with both men of his kind.
Known (`lab`, topics 30 and 31 with their checks; code in `work/30-researcher/`, `work/31-researcher/`: `mk.sh`, both `patch.py`, `duel.js`, `duelcam.js`, `duel3.js`; made for main at 81b8db1):
- **M is:** whoever has the ball is the new man; whoever guards moves as today's guard does, drawn in the new body. CJ played and liked exactly that, so no guard of the new kind is built here (tried in topics 26 and 30: "it just basically doesn't function"). `ways.json`, M: `way` t, `stand`, `shield`, `ease`, `square`, `chest`, `run`, `reach` 1; `trust` and `mem` 0. In words: he waits where he still has room to get up to speed; the ball is bounced farther from a near man; his arms ease in and out of the stance; he keeps his chest to a slow man; he meets a man who backs in where he stands; a small help for a person who guards and runs; a hand that reaches for the ball from behind.
- **M205 is Done (25 Dec); its check (`lab`, 35) found, with a defender on him:** in 2 of 40 L2 holds a hand leaps about 60 cm in one picture, 0.32 s after the press; he is side on after 0.59 s in the middle (the game's own protect 0.38), 1.04 at worst. Those are M208's, not this task's: name them if they show, do not mend them here. `newman-check.js bar` leaves `pl.facingLock` behind from shot to shot: clear it before you compare two runs.
- **M205 has changed the same places since:** the bar 0.2 s after the tilt, L2 with the ball his own low dribble (`nmLow`), the camera of the visit (`nmFrame`). On the trial page L2 with the ball was still the game's protect. The chest is told of a man who backs in by "L2 with the ball".
- **A ride that is left:** L2 let go for 0.3 s in every second, and the man is at 2 m after 6 s (31-check, 2): the chest ends the moment L2 does. **Not mended here:** he has not met it, and a round changes one thing.
- **The running help pulls to its own place, also a person who is already right:** one who runs ahead of his man is passed 34 times in 100 with it, 3 without; one who is late 23 with it, 44 without (31-check, 4 and 6). **Not mended here either:** it was in the M he liked.
- When the ball changes hands, the man who lost it was drawn 3 to 4 m from his body in an earlier copy (topic 24's check).
- He pokes the ball away more often than the guard before (28 rounds of 100 against 21). CJ played it so and it "feels great": leave it.
- CJ on trial guards: "no defender can stay in L2 stance, you need to pivot between normal movements". His pad reaches the browser as an Xbox pad.
Question it answers: is one against one in his real game what it was on the page?
Could never produce: a guard for 2v2 or 5v5; a new move; another make percentage.
Passes if: CJ opens the visit, chooses one against one, plays both sides with a score, and it is guard M as he had him on the page.
Spec:
(1) In the visit `?man=new`, beside Practice alone, an entry for 1 against 1: him against a bot, half court, first to a score, check ball, fouls as in his normal 1v1. Reached with the pad.
(2) Whoever has the ball is the new man, whoever guards is M's guard, for CJ and for the bot. The change when the ball changes hands: no leap of a body, nobody drawn away from where he is.
(3) M's settings as above, as he played them, as code behind the visit's switch, not as sliders. `trust` and `mem` are left out.
(4) The one thing that differs from the page: L2 with the ball is M205's low dribble. The guard's chest answers a man who backs in with it as it did on the page. L2 alone, the stick at rest, moves him nowhere.
(5) **The fake by hand works as on the page:** run at the guard, L2, turn, shoot; the guard sees it late and has to brake. The bar's beat may not take it away: if it does, say so with numbers, do not change the guard.
(5b) The block from behind is there for CJ too, on the jump button he has: his hand reaches forward for the ball instead of straight up.
(6) Score, clock and names on the screen, camera, bar and controls panel are those of the visit; both men and the rim in the picture.
(7) A bug log of it plays again.
Not allowed: sliders; a button for the fake; changing `man.js` or `ball.js`; making the guard faster than today's.
Must not change: his normal game, and Practice alone in the visit, to the last digit.
Switch: `newMan`, as it is.
Pass lines (the Agent's, only what "Passes if" needs):
1. The guard is M's: the starts and back-ins of `work/31-checker/` (straight, side to side, the 0.2 s start pulled back), 16 rounds each, on main and on M's page: the same within the spread; where L2's low dribble makes a difference, say which and how much.
2. The fake by hand, across and straight back, 30 each: how often the shot is free, page and main. The block from behind by a person on the pad, 20 from 1 m at a good moment: page and main.
3. 30 changes of the ball: the most a drawn body is away from its man, and the most a joint moves in one picture.
4. Ten whole games to a score with made-up people on both sides: they end, nobody stands stuck, no error. A bug log of one plays again.
5. Regression with the switch off equals the baseline; Practice alone in the visit: 0 apart. `npm run check` once.
6. Looked at, as film: both sides of one round, a change of the ball, a back-in, from the game's own camera; the way to it with a made-up pad.
For the check (the director's, never the Agent's):
a. Lines 1 and 2 over more seeds and sticks. b. Twenty games: stuck, travels, balls lost by nobody's hand, the camera's jerks. c. Backing in with L2 let go for a moment every second, and a person who guards ahead of his man: how much do the two known faults show here?
Reading rule: line 5 exact. Stop condition: after 80 minutes of building push what plays a round on both sides with the score on the screen, name the rest, and leave the task In progress.
Expected in CJ's game: in the visit he picks one against one and plays a game to a score; the guard is the one he liked, his fake still works, and he can't walk him under the rim.
Results (Agent):
- **Commit to test: e4b7e7c.** Way in: `?man=new`, Options, 1 against 1 (also Play, over Practice). Page = `work/31-researcher/mk.sh`'s copy of 81b8db1, guard M; the checker's `mine31.js` and `mine31b.js` run on both, main through a stand-in for the page's rounds (not kept in the repo).
- **Line 1, the guard is M's: mostly.** Seeds 901, 902, 16 rounds a line. Starts, page > main, ground the guard gave: 0.2 s pulled back 1.14 > 0.93 m, 0.4 s pulled back 1.80 > 1.80, 0.2 s let go 0.82 > 0.85, 0.4 s let go 1.75 > 1.75; apart 1.30 in all; by him 0 in all, back turned 0% in all back-ins. Backing in, m from the rim after 6 s: 40 degrees aside 5.29 > 5.80, side to side 4.26 > 4.47, L2 let go 0.3 s in every second 1.86 > 1.66, **straight 5.90 > 4.04 (outside the spread, 5.7-6.1 against 3.8-4.6)**. With his low dribble he loses the ball more: aside 0 > 4 of 16, L2 let go 0 > 7, stop and go again after 0.4 s 1 > 6. I did not find out why the straight one gains more.
- **Line 2, the fake: NOT as on the page.** Seed 921, 30 each. Straight back: free (over 1.8 m at the let-go) 87% > 20%, gap 2.66 > 1.47 m. Across: 0% > 4%, gap 1.30 > 0.98 m. No shot, the ball taken first: 0 > 5 of 30, both ways. It is not the bar's beat: with the beat at 0 it is 5% and 1.14 m. It is L2: on the page that was today's man, who stops and turns at once; M205's low dribble ran on into the guard (0% free, gap 0.98). I added `omTurn`, in this game only: thrown back out of a run he stops and turns at today's rate (`protectAccel`). His speed and the gap as the shot begins are then the page's (about 1.9 m), but he no longer drifts back while he shoots, and the guard is on him again by the let-go.
- **The block from behind** (person on the pad's jump button, layups): put 1 m behind, jump at the shot's beginning 19 > 20 of 20, 0.1 s later 0 > 20, 0.2 s 0 > 20. Places and moments drawn at random (0.8 to 1.2 m, 0 to 0.15 s, 60 rounds): 41 > 59. So it is easier than on the page. The block's code is the page's; what I saw in one round is that the man takes the ball up about 0.05 s sooner since M202 and the chaser stays closer. The page never drew the reaching hand for this guard; here it is drawn.
- **Line 3:** ten games' changes of the ball in play (well over 30): a drawn body at most 7 cm from its man, middle 3; a joint in one picture (1/60 s) at most 55 cm (an elbow), middle 26. Before the fade in `omSwap` 78. Outside the changes 1 picture in 1000 has over about 50 cm, most 89: mostly the swinging feet and the elbows of the guard, whom the game draws.
- **Line 4:** `node tools/newman-check.js one`, seeds 1 to 10: all end, 76 to 219 s, no errors, nobody stands with the ball for 5 s. `node tools/newman-page.js one --secs 30`: its bug log plays again from all four saves, 0.5 mm (the file's rounding), whole state the same. That needed a mend of an older fault in `src/bugstate.js`: a save taken after a poke made a second man without a body in a fresh page.
- **Line 5:** regression, Node and browser: same as baseline. Practice alone, 150 s of made-up sticks with L2, X and shots, before and after: identical. `npm run check`: every part passed, the last (`gen-bugroots --check`) run by hand, since the run hit my 10-minute limit there; the replay check and the menu check again after the last change.
- **Line 6, watched as stills, not as a moving film:** the way in with a made-up pad, a back-in, both sides, a steal, shots contested. Counted over 30 s: both men in the picture 100%, the rim 99%.
- **What I chose:** first to 11, by twos and threes, no game clock (the board says "first to 11"), shot clock 24. The bot with the ball is the page's own simple one, not the game's, since that is whom CJ guarded; new for it are free throws and bringing the ball out. The guard's lunge at the ball is off, as on the page (with the rules on it took every second check ball). Nobody tires. CJ has his own ratings at 1.90 m, the bot the page's. These games are not kept in Stats. Back in Practice every setting is as before.
- **`man.js` and `ball.js` untouched:** the ball is kept from a near man by other numbers in `ball.js`'s settings for the length of a call.
- **Files outside the Area:** `players.js`, `player.js`, `loop.js`, `rules.js`, `sbody.js`, `menuplay.js`, `bugstate.js`, `tools/buglog-replay.js`, `tools/gen-bugroots.js`, `CLAUDE.md`.
- **Not done:** time on a slow computer (two men are drawn in every step), Firefox, a real pad, free throws (fouls are off by default). It took about 130 minutes, over the size.
- **Proposed follow-up:** a shot asked for out of a step back keeps that drift while the beat runs; that is what the fake lacks now.
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M208: The new man's bar always comes after the same beat
Status: Open        Issue: -        Opened: 25 Dec 2026        Branch: main        Size: 60 minutes (40 building, 20 measuring)        For: small mends to the visit `?man=new`; his normal game does not move
Owner: agent
Result: -
Area: src/newman/newman.js, src/newman/ball.js (only the game-only part), src/shooting.js, src/handling.js, tools/newman-check.js, docs/movement-animation.md
CJ: wait | - | The shot bar always after the same beat; it waits for the one against one (M207), same files.
Roadmap: line 2, fix what learning reveals (his feet and movement notes)
Born from: the check of M205 (`lab`, `results/35-check.md`; its scripts in `work/35-checker/`)
Why: CJ, 24 Dec 23:01: "the animation should begin as soon as it can, but the bar for timing appears a beat later." A beat one can learn is one that is always the same.
Known: in 63 of 100 shots the bar comes 0.20 s after the tilt, in 37 later, in 25 more than 0.1 s later, at worst 0.59 s: the ball was on its way to the floor or back. The Spec of M205 asked for that wait. Before M205 the bar was at once and the wait came unseen after the let-go. | Standing in L2, 1 shot of 180: the ball bounced on 1.84 m from him, he did not go after it, no bar, and he had it 2.09 s after the press (`lostshot.js build 60`, shot 24). | With a defender on him, 2 of 40 L2 holds: a hand moves about 60 cm in a sixtieth of a second (`guard.js build l2`). | `newman-check.js bar` keeps `pl.facingLock` from one shot to the next, so its "first movement" is always about 0.
Question it answers: can he learn the beat?
Could never produce: a wider green; another make percentage.
Passes if: CJ shoots off the dribble at any moment of it and the bar comes after the same beat every time, and nothing about the shot after that feels held up.
Spec:
(1) The bar appears 0.2 s after the tilt, always, wherever the ball is. The green is counted from there as now.
(2) His hand goes to meet the ball, so that it is in his hands as early as his arm allows. What is still missing then lies between the let-go and the ball leaving, never before the bar.
(3) Standing in L2 the ball does not get away from him: find out why it did and mend that.
(4) No hand leaps with a defender on him in L2.
(5) `newman-check.js bar` measures the first movement honestly.
Not allowed: sliders; the ball drawn into the hand faster than a hand moves; a shorter beat; changing `man.js`.
Must not change: his run and dribble without L2 and shot, to the bit; the normal game; the green.
Switch: `newMan`, as it is.
Pass lines (the Agent's, only what "Passes if" needs):
1. The check's `bar.js`, 200 shots a case (standing, jogging, out of a 180, out of L2): the bar at 0.20 s in all; green at the same holds; tilt to the ball leaving, middle, worst and how many over 0.9 s, before and after.
2. `lostshot.js` with three seeds and `guard.js build l2`: no ball over 1.2 m away at a shot, no hand over 20 m/s.
3. `newman-check.js same` 0 apart; the regression with the switch off equals the baseline; `npm run check` once.
4. Looked at as film: a shot asked for just as the ball leaves his hand for the floor.
For the check (the director's, never the Agent's): line 1 from random moments with a defender on him, in one against one.
Reading rule: line 3 exact. Stop condition: if (2) makes the ball leave more than 0.2 s later than now in the middle, stop and say so.
Expected in CJ's game: tilt, a beat, the bar; the same every time.
Results (Agent): -
Verdict (Mediator): -
Outside review (after two misses): -
CJ's game: -

## M206: An arm stays on the body after a layup and after a pass too
Status: Ready for review        Issue: -        Opened: 25 Dec 2026        Branch: main        Size: 45 minutes (30 building, 15 measuring)        For: small, how it looks; what the long check of M204 found beside it
Owner: agent
Result: mostly | A layup's arm, a hand let go after a pass, a tapped hand and the dunker's drop are mended; a block by the man of ?man=new could not be looked at, because he cannot raise a hand or guard there yet, only his jump was.
Area: src/skeleton.js, src/anim.js, src/tuning.js (only if a slider's text changes), tools/hand-up.js, docs/movement-animation.md
CJ: -
Roadmap: line 2, fix what learning reveals (his feet and movement notes)
Born from: the check of M204 (`lab`, `results/34-check.md`, findings 1, 2, 5; its scripts are in `work/34-checker/`)
Why: CJ, 24 Dec 20:31: "the hand stays up and the shoulder disconnects from the body completely". M204 mended it for a hand up; the same rule draws the other arms.
Known (the checker's, on af7eeef):
- **The layup's landing:** in 22 of 24 layups the shooter's own shoulder stands up to 29 cm over the base of his neck for about 0.1 s as he lands. The hand is held where the layup left it while the body sinks. `skelUpHand` (src/skeleton.js) leaves out the hand that has the ball's marker. No jump shot does it.
- **The pass:** 2v2, seed 12, pictures 12282 to 12289 (`pics/let-go-12283.jpg`): after a chest pass the hand goes out and up to shoulder height for 0.13 s before it drops; also 5v5, seed 11, 3916 and 6582. Likely `skelLower`, which takes any hand that was asked to be somewhat above the shoulder for a raised one: read, not proved.
- **The dunker:** when his role changes in the air his whole body is drawn some 53 cm lower for one picture (2v2, seed 11, 2086 and 12633). Older than M204; cause not known.
- **The tap:** the right stick up for 3 pictures only, off the ball: the hand drops 100 cm in one picture.
Question it answers: do his arms belong to his body in everything he does with them?
Could never produce: another make, block or steal.
Passes if: CJ lays it up, passes and taps a hand up, and no arm leaves the body or goes somewhere nobody sent it.
Spec:
(1) After a layup, once the ball has left the hand, that arm obeys M204's rule: the shoulder no higher than a real one, the hand comes down with him. The way to the release does not change.
(2) A hand that was not raised (a pass, a catch, a dribble) goes straight to where it rests when it is let go, by the shortest way.
(3) A hand let go before it was all the way up comes down from where it is, at the speed it went up.
(4) The dunker: find out why he drops. If it is in the drawing, mend it; if it is in the game's own state, say where and stop.
Not allowed: sliders; a new pose for the layup; a change of the ball's way.
Must not change: the play, to the last digit; a guard's hand up as M204 left it.
Switch: `shoulderKeep`, as it is.
Pass lines (the Agent's, only what "Passes if" needs):
1. The checker's `land.js` and `swing.js`, same games and seeds: layup landings with the shoulder more than 3 cm over the neck, before and after; hands that rise above the shoulder with nothing asking for it, before and after.
2. The tap: most the hand moves in one picture, before and after.
3. Regression with the switch off and on equals the baseline. `npm run check` once.
4. Looked at: a layup from take-off until he runs again, a chest pass, a tap, from the game's own camera; one block by the man of `?man=new`.
For the check (the director's, never the Agent's):
a. Line 1 over other seeds and one 5v5. b. Any arm that now comes down too early: a dunk, a catch, a rebound.
Reading rule: line 3 exact. Stop condition: (4) more than 15 minutes: write down what you know and leave it out.
Expected in CJ's game: he lands from a layup with his arm coming down with him.
Results (Agent): Commit to test: f2b850e on `main`. Before = ff5100a. Files: src/skeleton.js, tools/hand-up.js, docs/movement-animation.md, and outside the Area src/help.js (2 lines, the dunker), CLAUDE.md and docs/STATE.md (a line each). No slider, no new pose.
What was wrong, and what is done:
- (1) Layup: the hand with the ball's marker was left out also after the ball had gone. From the release on its shoulder gives no more than a real one, so the hand sinks with him. He does not stretch for it as a guard does. When the follow-through is over it comes down in 0.18 s, as any raised hand.
- (2) Pass: the checker's reading was right. `skelLower` began from where the hand had been ASKED to be, a place over the shoulder it had not reached. It now begins from where it was drawn, and leaves alone a hand that M160's carry is already taking to its rest in a straight line.
- (3) Tap: a hand being raised comes down from where it is, however far it got; k of the way up takes k of the time.
- (4) Dunker: it is in the drawing. In 2v2 the man who becomes the help defender was drawn before the animation of that seat was his: one picture with no pose, or the last helper's. Mended for 5v5 in M90, now for 2v2 too (this is also the proposal "2v2 draws the help defender in a deep squat" in STATE.md; I left that line for you). Not only dunkers: every such change of role.
Numbers. The checker's games again (1v1 and 2v2, seeds 11 and 12, 5 minutes; 5v5 seed 11, 2 minutes), before > after:
| | before | after |
|---|---|---|
| Layup landings with the shoulder over the neck (`land.js`, four games; its line is 1 cm, not 3) | 27 | 0 |
| A hand nothing asks for that rises over the shoulder, and did not with the switch off (my own count, five games) | 11 | 2 |
| Pictures in which a role change throws the hips over 25 cm (five games) | 230 | 0 |
| The tap: most the hand moves in a picture (`person.js`) | 100 cm | 54 cm (its first picture going up, as M204 left it) |
- The 2 left are not this fault: 1v1-12 picture 4769 is a man holding the ball who sinks 6 cm under a still hand; 2v2-12 picture 12908 is a dunker who lost the ball on the way up, and his arms go up with the switch off as well.
- **`swing.js` itself does not go to 0.** It counts a hand drawn over 20 cm from the switch-off drawing. Before 0, 0, 0, 1, 4; after 0, 0, 46, 41, 3. In 2v2 all of them are the help seat, where the switch-off drawing is the wrong one (the mended role change). The 3 in 5v5 are hands that were up 23 to 32 cm over the shoulder at a dunk and come down evenly, where they used to be gone in one picture. The pass at 12282 is not among them any more.
- A guard's hand up: all eleven other cases of `person.js` print the same numbers as before.
- The play: five whole games, play and log the same as the checker's own print. Switch off: every joint of 2v2 seed 12 the same as before, byte for byte.
- Regression: switch off, headless, the same as the baseline; on, browser and headless, the same. `npm run check` once: passed. The baseline is not recorded again (nothing in it changed).
- The test: `node tools/hand-up.js` has four new lines (layup, role change, tap, pass). On ff5100a all four say NO, now ok.
Looked at, still pictures from the game's own camera, before beside after: a layup from the release until he stands (1v1-11, 8172 to 8201), the chest pass (2v2-12, 12276 to 12289), the tap, the dunker (2v2-11, 2084 to 2087). In all four the arm is on the body and goes nowhere of its own.
Not done, or only counted:
- **The block by the man of `?man=new`:** alone in Practice he has nobody to guard, and the right stick does not raise a hand there. I looked at his jump for the ball instead: his arms stay on him.
- The 5v5 hands and the 230 role changes are counted, not looked at (one looked at). Nothing was watched moving. `npm run sheet` was not run.
Still wrong, older than this: as a layup lands, his hips drop some 29 cm in one picture (1v1-11, 8187 to 8188), and since the arm now hangs on him the hand goes down 27 cm with it. Proposed follow-up: a landing that sinks at a body's speed.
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
