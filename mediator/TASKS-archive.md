

## M49: A dunk that is pushed away or out of reach: how far the drawn arm stretches, and whether contact moves the dunker after take-off (measure only)
Status: Done        Issue: #295 (T37)        Opened: 17 Dec 2026        Branch: Animation (tools), main (report)        Size: 40 minutes (one measuring tool over the dunk-check games, CJ's bug log if he sends one)        For: whichever Agent chat is free
Why: CJ, 17 Dec 19:31: "there's likely more to the dunking too. i observed getting pushed away and the hands extend way off the body to
reach the hoop, as the outcome was already decided." CJ, 16 Dec (T37, archive): "if im too far away from the ring, my guys arms just
teleport off my body to make the decision happen. there needs to be that sense of realism that everything is gated by." Decisions: a dunk is
decided once at take-off from the real state (dunk-design 1); blocked only by contact (T24, draft); nothing assumes an outcome the body
cannot deliver (principle 10, proposed). An arm cannot be longer than the arm (Coordinator, 15 Dec, archive T1e: a physical fact).
Spec: measure only, no game change. For every dunk from take-off to the release (or the hang), per frame of the drawn skeleton:
(a) the dunking hand's shoulder-to-palm distance against that build's own arm length (`skelBuild`, as T1e's check); (b) the dunker's body
moved by contact after take-off (the contact solver's push on him, `src/contact.js`, and the distance his body ends from the path planned
at take-off); (c) the ball's distance from the drawn palm while the move says the hand holds it. Games: `tools/dunk-check.js --sizes 2,5
--seeds 1-5` (/test/ list) and, if CJ sends one, his bug log replayed (`node tools/buglog.js FILE --replay`). Then, for the worst cases,
say which part of the game decided the outcome and which part bent the body or ball to fit (file and line), as T37's step 1 for the dunk.
Must not change: any game behaviour (a measuring hook only reads; the regression equals the baseline).
Switch: none (measure only); `node tools/regression.js` "same as baseline".
Pass lines:
1. `node tools/regression.js` "same as baseline"; `npm run check` passes.
2. Per size: dunks measured; frames and dunks where the palm is further from the shoulder than the arm's length; the largest excess (cm)
   and the 95th percentile; where in the move it happens (gather, rise, reach over the rim, slam). Two runs identical.
3. Dunks where contact pushed the dunker after take-off: count, the largest push (m), and how many of those still made the dunk.
4. Frames where the ball is more than 5 cm off the palm while held (a judge check: show the tool reads 0 on a standing open dunk with no
   defender, and catches a known bad case, for example an arm-length cap set to 0.5 x the arm in a scratch run).
5. Three worst cases each for (a) and (b): time, seed, numbers, a contact sheet (`npm run sheet`-style frames) and the code that decided
   and the code that bent (file and line). If CJ's bug log came, his case first.
6. Files: the tool in `tools/`, findings into `docs/dunk-design.md` (a section "Decided at take-off, bent after: measured (M49)"),
   `mediator/TASKS.md` (Results).
Reading rule: seeded, so deterministic (two runs identical, shown). Real arm length is the reference: any frame over it is a finding,
no tolerance beyond 1 cm for rounding. Stop condition: if the drawn skeleton cannot be read in the headless sim, say so and measure in the
browser page (`tools/page.js`) on fewer games rather than estimate.
Expected in CJ's game: nothing changes. He gets numbers for what he saw (how often, how far the arm stretches, whether being pushed ends a
dunk) and the places in the code that do it; then he picks the fix.
Results (Agent):
- Commits: Animation 4d1d38e (`tools/dunk-arm-check.js`, new; nothing in `src/`); main #413 (`docs/dunk-design.md` section 8,
  "Decided at take-off, bent after: measured (M49)"). No switch (measure only).
- How it reads the skeleton: the headless sim can draw. After every two physics steps the tool runs the frame loop's drawing part (src/loop.js
  frame(): renderState, playerHandPos / drawFinishArm, drawSkeletons), so it measures 60 drawn frames a second of the skeleton a person sees.
  It wraps skelPose/skelDraw to read the ball handler's figure; the shoulder's place on the chest (before the shrug) comes from a second
  skelPose call with no hand targets. Drawing changes nothing: the same 10 games against `tools/dunk-check.js --out` (dc15.json): every score
  is equal and every dunk-check gather was found ("same game" x10). This tool counts 33 dunks in 2v2 seed 1 against dunk-check's 32 (one
  gather with no roll line).
- Pass 1: `node tools/regression.js` "same as baseline" (browser and headless sim); `npm run check` exit 0 (on 4d1d38e's tree before commit).
- Two runs identical: armA and armB, `cmp` of the text and the JSON; a third run on the committed file (which only adds a `near` field and
  the sheet scale) gives the same text (`cmp`).
- Pass 4 (judge, `--judge`, standing dunk 0.9 m in front of an open rim, no defender, the big and unicorn presets): arm as built: ball off
  the palm over 5 cm in 2 of 38 held frames (big) and 2 of 33 (unicorn), both in the gather's first frames (27.1 and 34.3 cm: the ball
  coming from rest into the hands); 0 in the air; palm past the arm 0 frames. Arm bones x0.5: ball off the palm 19 of 38 and 16 of 33 frames
  (max 34.2 and 41.8 cm), palm past the arm in every frame (max 28.9 and 32.2 cm). So it reads 0 in the air and catches the bad case, but
  NOT 0 on the gather's first frames even on an open standing dunk: that gather catch is itself a finding, not a judge error (reported
  separately below as "the gather's first 0.1 s").
- Pass 2, (a) palm further than the arm's own length (k.reach, skelBuild/sbSkel) from the shoulder's place on the chest, over 1 cm:

  | | 2v2 | 5v5 |
  |---|---|---|
  | Dunks measured (drawn frames) | 182 (11,909) | 221 (14,423) |
  | Frames over / dunks | 105 / 13 | 51 / 9 |
  | Largest excess, 95th percentile, median (of those frames) | 18.2, 16.5, 8.8 cm | 13.9, 12.7, 6.2 cm |
  | Where: gather / rise / reach over the rim / slam / hang | 0 / 10 / 1 / 94 / 0 | 0 / 0 / 0 / 51 / 0 |
  | The drawn shoulder off its place on the chest: max, 95th percentile | 43.1, 11.9 cm | 39.8, 11.9 cm |
  | The hand's target past the arm: frames / dunks / max | 889 / 171 / 289.5 cm | 780 / 200 / 222.7 cm |

  The drawn arm itself is held to its length (IK + shrug, skeleton.js 132-137; finishInReach, finishing.js 312-320); what goes over is the
  slam, where the shoulder rises off the chest. The 1.1 x arm hold on the rim in the hang (handling.js 101) did not show over 1 cm here.
- Pass 3, (b) contact after take-off (take-off to the release):

  | | 2v2 | 5v5 |
  |---|---|---|
  | Dunks with a contact pair live on the dunker (src/contact.js) | 88 of 182 | 84 of 221 |
  | Of those made (without contact: made) | 71 of 88 (85 of 94) | 60 of 84 (130 of 137) |
  | Body off the take-off plan, growth from the first frame: with contact max, median | 4.55 m, 0.55 m | 3.14 m, 0.49 m |
  | Pushed over 5 cm with contact, of them made | 83, 68 | 83, 59 |
  | Off over 30 cm at the top (any cause), of them made | 64, 53 | 63, 43 |

  "Off the plan" counts the body's distance from take-off + direction x carry x t; the largest values come from the body being stopped,
  not pushed: it hangs where it left the floor while the plan moves on at 4 m/s. The six worst: a help defender's body touching the dunker
  at take-off (0.62 to 0.64 m apart = two 0.3 m capsule radii), the dunker's speed going to 0 the step after take-off. The character
  controller does it (player.js 147, "bodies block bodies"; 160 takes what happened as the speed), not the contact model: help bodies
  are not contact.js bodies, and two of the six (5v5) had no contact pair. Where the on-ball defender was in contact too, the pair's speed
  carried the dunker (player.js 161 contactKeep; pushAir 0, so the airborne dunker gives no push back).
- Pass 4, (c) ball over 5 cm off the drawn palm while held: 1,581 of 9,903 frames in all 182 dunks (2v2), 1,429 of 11,809 in all 221 (5v5).
  In the gather's first 0.1 s: 738 and 871 (the ball still coming up from the dribble into the hands). After it: 843 frames in 81 dunks,
  max 257 cm (2v2), and 558 in 65 dunks, max 147 cm (5v5), mostly the slam (520 and 295 frames).
- Pass 5, worst cases (seed, gather time; the sheets: `node tools/dunk-arm-check.js --sheet RUN.json DIR`, sent to CJ in chat; three rows
  each for (a), (b), (c) per size):
  (a) 2v2 seed 1 339.06 (18.2 cm past, slam 0.96 s after take-off, shoulder 43 cm off, target 2.53 m past, MISS); 2v2 seed 3 240.28
  (16.7 cm, MAKE); 2v2 seed 4 416.98 (16.7 cm, MAKE); 5v5 seed 3 296.2 (13.9 cm, MAKE).
  (b) 2v2 seed 3 67.62 (4.55 m off, help 0.63 m and defender 0.64 m touching at take-off, contact, MAKE); 2v2 seed 1 339.06 (4.26 m, MISS);
  2v2 seed 3 240.28 (4.22 m, MAKE); 5v5 seed 5 238.52 (3.45 m, help 0.62 m, no contact pair, MAKE); 5v5 seed 3 296.2 (3.33 m, help
  0.62 m, no contact pair, MAKE).
  In these, what decided the outcome: `decideFinish` at the top (src/finishing.js 344, the roll), from the take-off plan (f.short,
  f.speed) and the on-ball defender's contest only (341); nothing reads where the body really is. Made: the release point is set to the
  rim's centre (351). What bent: the slam (`stepFinish`, finishing.js 323-328) moves the ball from wherever the hand topped out to the rim
  (up to 1.9 m), and the slam lasts as long as that distance takes (366-372: 0.6 s and more while the body falls); the hand follows the
  ball (`playerHandPos`, handling.js 95) and the skeleton's shrug lifts the shoulder up to 43 cm off the chest to point the arm at it.
  The stopped body: player.js 147/160 (a help capsule), 161 (contact). CJ's bug log: none came; not replayed.
- Not done / limits: dunks from the flight (M45): 0 in these games. The body's height against the plan is not measured (only on the floor).
  Which body stopped the dunker is read only for the dunks whose frames are kept (the worst four per game). The sheets are drawn by the tool
  from the recorded joints (side view along the take-off line), not by the browser's renderer. Took about 75 minutes against 40.
- Proposed follow-ups (for the Mediator): (1) decide the dunk at the moment the hand gets to the ball's spot over the rim, from where the
  body and hand really are (a stopped body cannot dunk: a miss or a pass-off), instead of at the top from the take-off plan; (2) a help body
  as a contact.js body (it pushes and is pushed, and counts in the contest) rather than a wall the airborne dunker stops against; (3) the
  gather's catch: the hands meet the ball rather than the ball arriving 30 to 100 cm late on the first frames.
- What CJ should expect in his game: nothing changes (measure only).
Verdict (Mediator, 17 Dec 2026, 21:05): **Done** on all six Pass lines. Size 40 minutes; actual about 75.
1. Done. The commit adds only `tools/dunk-arm-check.js` (nothing in `src/`), so the game cannot change; the Agent's regression and check stand.
2. Done. Mediator's own run, 2v2 seeds 1 to 5: 182 dunks, 11,909 drawn frames; palm past the arm 105 frames in 13 dunks, largest 18.2 cm,
   95th 16.5 cm, 94 of them in the slam; drawn shoulder up to 43.1 cm off the chest. The Agent's numbers exactly. 5v5 not re-run.
3. Done. Mediator: contact live in the air on 88 of 182 dunks, 71 made (85 of 94 without); pushed over 5 cm 83, 68 made. Same as the Agent's.
4. Done. Mediator's `--judge`: the bones at 0.5 x are caught in every frame (max 28.9 and 32.2 cm); at 1 x 0 frames. The ball is off the palm in
   the gather's first frames even on an open standing dunk (2 frames, 27 and 34 cm): a finding, not a judge error.
5. Done. Worst cases with file and line: the roll at the top from the take-off plan and the on-ball contest only (finishing.js 341-351);
   the slam carries the ball up to 1.9 m to the rim and the shoulder shrugs to follow (finishing.js 323-328, 366-372; handling.js 95);
   the airborne dunker stopped by a help body (player.js 147, 160) or carried by a contact pair (161).
6. Done (`docs/dunk-design.md` section 8).
What CJ saw is confirmed: the outcome is decided before the body gets there, and the arm, shoulder and ball are bent to deliver it; a
dunker stopped in the air by a body still dunks (most of them make it).
Expected in CJ's game: nothing changes (measure only).
Outside review (after two misses): -
CJ's game: -
