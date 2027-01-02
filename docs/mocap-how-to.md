# How ZBall moves its players with motion capture

Written 2 Jan 2027 by the ZBall Mediator, for CJ's other games. It comes from the code and the research results, and the numbers in part 4 marked *measured today* were run fresh for this page. **"Not sure"** marks what nobody has tested, or what is only my reading.

**The short answer.** There is no list of animations with transitions between them. About six minutes of recordings lie in one pool. Several times a second the code looks through all of it for the moment that best continues what the body is doing now and goes where the stick points, and jumps there. At the jump nothing is cross-faded: the difference in pose is kept and is nearly gone within a quarter of a second, while the feet stay pinned to the floor. This is called motion matching, with inertial blending. The ball is not a recording at all, and the arm on it is worked out.

## Which man is which

Three different things are called "the player". Copy from F.

| Man | Where | What he is |
|---|---|---|
| The normal game | `main`, https://zexau.github.io/ZBall/ | Worked-out legs and arms. Only the jump shot comes from a recording |
| Trial A6 | `main`, `src/newman/`, only with `?man=new` | Searches the pool, has tags and an ordered 180, walks a real court |
| **Ball trial F** | branch `motion-oneshot`, `tools/motion-oneshot/man-f/` | **The master copy, and the dribble CJ likes best.** Page (private to CJ): https://claude.ai/artifact/DSY15jqwaCWKiMgiZc4rhd |

The branches are not merged. `git show origin/motion-oneshot:<path>` and `git show origin/lab:<path>` read a file without switching. Paths below are on `main` unless they say otherwise. Checked against `main` 4470843 and `motion-oneshot` e9da5c2.

## 1. The bones

**There is no model file.** The skeleton is a set of lengths worked out from two numbers, standing height H and wingspan W (`sbDims` in `src/sbody.js`; the same sums are `Motion.dims` in `tools/motion-oneshot/motion.js`, on the branch). They come from published body measurements; the sources are named in `tools/anim-sandbox/skeleton-proportions.md`.

On the 1.90 m man with a 2.01 m wingspan, in cm:

| Part | cm | Part | cm |
|---|---|---|---|
| Floor to ankle | 7.6 | Pelvis to lower spine | 14.6 |
| Shin | 47.8 | Lower spine to mid spine | 21.4 |
| Thigh | 46.9 | Mid spine to neck | 28.3 |
| Hip, out from the middle | 9.6 | Neck | 12.4 |
| Ankle back to heel | 5.7 | Shoulder, out from the middle | 18.0 |
| Ankle to ball of the foot | 15.0 | Upper arm | 31.7 |
| Toes | 8.2 | Forearm | 29.9 |
| | | Hand | 21.0 |

**Two lists, and why.**

- **For moving: 27 points**, not turning bones: pelvis, spine, mid, neck, head, nose, chest, and on each side hip, knee, ankle, heel, toe, tiptoe, shoulder, elbow, wrist, tip. The search stores them as 22 bone directions and the height of the pelvis.
- **For the skin: 19 bones** with usual humanoid names (`BONES` in `src/charrig.js`): `pelvis`, `spine_01`, `spine_02`, `neck_01`, `head`, and on each side `thigh`, `calf`, `foot`, `ball`, `upperarm`, `lowerarm`, `hand` (`_l`, `_r`).

There are no collar bones and no fingers. So a shoulder cannot shrug, and a hand is a mitten.

**Rest pose:** standing straight, legs straight, **arms hanging down** (not a T), everything facing +z. The left side is +x, up is +y (`bindJ` in `src/charrig.js`).

**The skin** is made by code too (`makeBody` in `src/charrig.js`). Each body part is a tube through rings, and each ring carries its own bone weights, set by hand:

- at most four bones a point in the format; in practice one or two;
- the middle of a part belongs wholly to one bone;
- a knee or elbow ring is half and half, with a ring either side at about 85/15;
- hips, waist, neck and wrist are shared in the same way.

Each picture, every bone gets a place and a turn from the joints (`boneFrames`): its long axis points at the next joint, its side axis comes from the foot's direction, the arm's bend or the chest. Ordinary three.js skinning does the rest. Girth follows body weight; the style sets head, hand and shoulder size. Joints never move for the looks.

**For a game with its own character:** the bone names should fit a usual humanoid rig. Nobody has tried it on a bought or downloaded model, so **not sure**. Its rest pose will differ, and the turn of each bone about its own long axis (wrists, forearms) will need looking at: we only ever work that out from the joints.

## 2. The recordings

F's pool: 136 pieces, 343 seconds, 60 pictures a second. Every piece is also used in a mirror, so the search sees twice that.

| Source | In F's pool | What it is | Terms |
|---|---|---|---|
| **CMU** (mocap.cs.cmu.edu) | 90 pieces, 218 s | Person 102, a basketball player (60 s) and 06, a dribble on the spot (41 s), neither with the ball itself in the file; 16, 127, 143, 104, 09, people walking and running | Free, commercial use too. Their credit line is below |
| **ACCAD**, Open Motion Project, Ohio State | 40 pieces, 114 s | Two men and a woman: turns, stops, cuts | CC BY 3.0: free, commercial use too, **must be named wherever it is shown**, and changes said |
| **BallPlay-M** (SkillMimic) | 6 pieces, 12 s | A player running and turning with a ball | Apache 2.0 for the whole repo |

- **CMU's credit line:** "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217."
- **CMU's own page never answered us.** The terms are as quoted in the README packed with the converted files ("free for use in research and commercial projects worldwide"). Please read CMU's own page before selling anything. I remember a line there about not reselling the data itself, but could not check it: **not sure**.
- **BallPlay-M** says nothing about the recordings apart from the code. That the licence covers them is our reading: **not sure**.
- The jump shot is CMU 124_05.
- We take CMU as BVH files, converted by cgspeed, from github.com/Shriinivas/cmubvh. The scripts are `tools/mocap/fetch.sh`, and `fetch-real.sh` on the branch. ACCAD comes as marker files (C3D); `work/13-researcher/to_bvh.py` on `lab` turns markers into joints.

**Looked at and not in the game:**

- **Anderson Rohr's basketball pack** (Gumroad): free to use, but the files may not be passed on. So they stay out of the public repo.
- **AthleticsPose** (real sprinters): CC BY-NC-SA, **no commercial use**. It was measured for the sprint, and some leg curves were drawn by hand near it. None of that is in F or the game. Don't carry the sprint legs of `lab` topic 37 into a game you might sell before that is settled.
- **LaFAN1 and Bandai Namco:** no commercial use, so never used.
- **100STYLE** (CC BY 4.0): about a hundred ways of walking and running. We only looked. It may suit a soldier better than it suited us.

This is how we read the licences. It is not legal advice.

## 3. Getting a recording onto our bones

`tools/mocap/real.js` on the branch does it in one go, and its top lines say what it changes. No smoothing is done and the time is left as recorded.

1. **Read the file** (`tools/mocap/bvh.js`) and work out where every joint is. Drop picture 0: it is the converter's T pose, not the man.
2. **Make him our size with one number:** our leg (hip to ankle) over his. That was 1.10 to 1.28 for the CMU people. Speeds grow by the same number.
3. **Find the floor:** one shift up or down for the whole clip, so that a standing foot stands at our ankle height (-0.4 to 1.7 cm). Two people's floors sloped and were levelled.
4. **Legs:** the ankles stay where the recording has them, and our hips are slightly narrower. The knee is worked out again from our thigh and shin, bending the way his did (2 to 5 degrees of change, 22 at most). A leg longer than ours is cut, by 19 mm at most.
5. **Trunk, head and arms:** each bone keeps his *direction* and gets *our length*.
6. **Feet:** our sole is laid flat where his was flat. Toes go on in line with the foot and bend where they meet the floor.
7. **Mark which foot is down:** heel or ball under 4.5 cm and moving slower than 1.1 m/s (`steps` in `real-measure.js`).
8. **Store** 60 pictures a second in whole millimetres (`man-a/build-data.js`).

**Then check that the speed is real.** In the air a body must fall at 9.8 m/s2. `real-build.js` measures it for every person and fails if it is wrong. One person's files said 120 pictures a second and were recorded at 60. CJ saw it first ("in fast forward"); the fall showed 44 m/s2.

**Different body sizes.** The pool is built once, for 1.90 m. Three sizes were tried on the real court, scaling the whole man, and held up in the tests (`lab`, `results/24-conclusion.md`). By the sums, lengths should grow with height and times with the square root of height. A big man who *moves* like a big man does not exist yet. The jump shot is further on: it is worked out for the body drawn, any height and wingspan (`src/shotraw.js`, `shotTable` in `src/shotpose.js`).

**Feet stay put** (in `step`, `man-f/man3.js`):

- A foot that is down keeps its place on the floor, whatever the recording under it does.
- It lets go only when the recording lifts it, or when it is more than 25 cm from where the recording wants it. Then it is lifted, 9 cm at most, and the difference shrinks with a half-life of 0.05 s.
- The body is drawn over the planted foot, at 0.6 m/s at most.
- If a leg would be too short, the hips sink, 16 cm at most. The leg never stretches.
- The knee may swing round at 8 rad/s at most, so it cannot flip.

**Hands.** A free hand is simply where the recorded directions put it. A hand that must touch something is worked out backwards from the thing: palm first, then wrist, then elbow. If it is out of reach the shoulder and trunk bend toward it a little (`man-f/hand.js`). Never put a hand on a thing by stretching the arm.

## 4. Going between recordings

### How it works

**Cutting.** Clips are hardly cut: only the parts that are no use, such as shots and calibration poses. There are no loops and no set start or end. Any picture of any clip may be entered. A6 also has tags on each part (casual, hard, run, cut, defence, walk, stand, stop). A tag makes a piece cheaper. It never shuts one out.

**Matching.** Each picture is described by a few numbers, in the man's own frame:

- where both feet are, and how fast they move;
- how fast he goes, how high his hips are, and how he leans;
- where his hands are;
- where he will be and which way he will face in 0.15, 0.3, 0.5 and 0.8 s.

The same is worked out for now, with the wish of the stick for the future part. The cheapest picture wins.

| Setting (F) | Value |
|---|---|
| Searches every | 0.12 s, and at once when the stick moves by more than 0.35 |
| Least time in a new piece | 0.18 s, unless the stick moves |
| Foot place / foot speed | 11 / 0.16 |
| Body speed / hip height / lean / hands | 0.8 / 14 / 2.5 / 0.5 |
| Where he will be, at the four times | 10, 8, 5, 2.5, times 1.4 |
| Jumping costs extra | 0.7, so he stays where he is if it is nearly as good |
| The same piece again soon | costs extra, so nothing is seen looping |
| A recording may be turned to fit the stick | 0.6 rad at most |

**Timing.** Recordings play at their own speed. No clip is stretched to line up its steps. The foot numbers do that: a picture with the wrong foot forward is simply expensive.

**Blending.** At a jump the new piece plays at once, in full. The difference between the drawn body and the new piece, and how fast that difference was changing, is kept and dies away on a spring that never overshoots:

| What | Half-life |
|---|---|
| Legs | 0.05 s |
| Trunk, head, arms | 0.09 s |
| Speed over the floor | 0.07 s, never more than 6 m/s2 |
| A foot that is let go | 0.05 s |

A cross-fade averages two poses, so the feet slide and the body goes limp. Here only one recording ever plays. F fades the bones' directions. A6 does its arms as turns instead, because a big arm difference faded in a straight line cuts through the body. Use turns for arms.

**What is ours on top:** a slow turn toward the stick, 2.6 rad/s at most, round the foot he stands on; and the feet, as in part 3.

### Measured today, on F with the ball

| | Steady curve | Stick thrown about |
|---|---|---|
| Jumps a minute | 88 | 198 |
| A piece lasts (middle) | 0.68 s | 0.24 s |
| Difference to hide at a jump, averaged over the 22 bones | 3.4 cm | 9.9 cm |
| Two pictures of the pool taken by chance | 12.9 cm | 12.9 cm |

Five minutes each, on the 1.90 m man, with scripted sticks. One minute of play took 1.2 s to work out in Node, ball included.

### Why is the dribble so smooth?

All five are in the code and the numbers. How much each one adds was never tested alone, so the order is my judgment.

1. **In steady running the joins are tiny.** The search finds a picture 3 to 4 cm away, and the foot already down stays down.
2. **The ball is real, and nothing about it is blended.** In the air it has only gravity and a bounce (it keeps 0.8 of its speed), plus a small hidden help when it would be lost. The hand can only push it, never pull it. So when the body jumps to another recording the ball does not notice, and your eye follows the ball.
3. **The arm with the ball has one master, the ball.** It is never taken from the recording, so it has no joins.
4. **The body answers the ball.** The search can look ahead to where body, feet and legs will be (`ahead`), so the push goes to where the hand will be. In F a hard turn waits for the ball, 0.2 s at most. The trunk bends to it. That bend is most of the loose, "slinky" look: of 12 cm the shoulder moves in a bounce, the recording has 1.3.
5. **The right people are in the pool, and each shows up where he fits.** In a steady run the legs are all one man, CMU's 16, who is a plain runner (*measured today*). Only when the stick is thrown about does the basketball player 102 take over, for about a third of the time. So a steady dribble is one good runner with a live ball on him.

**Where it is not smooth.** With the stick thrown about, the difference to hide is nearly as big as chance. Then you see the spring, not a recording. In wild play F also loses the ball for good about once in 18 minutes, his forearm stretches by up to 20 cm, and in hard turns his back goes level with the floor.

## 5. What didn't work, and why

| Tried | What happened | Why, as far as we know |
|---|---|---|
| Worked-out running and planted feet (T30, the motion sandbox) | "jelly", identical arms, a flurry of steps | Checks measured settings, not the drawn body under CJ's own stick |
| Hand-picked moves joined by calculated steps (M190, M191) | "baby steps and very dainty transitions" | Most of the picture was a sum between two poses |
| Playing a turn 2.5 times as fast | Steps of 0.08 s | Legs cannot do it. About 10% faster is the most that goes unseen |
| The pool with too few turns (Trial A) | Side to side he stood up in the middle | Where nothing fits, the search takes the nearest and hides the join. A few good turns from ACCAD helped more than minutes of jogging |
| Finding the 180 by search alone | A weak turn, upright | Now a rule orders one recording (ACCAD Male1 C17) |
| Arm from the recording, ball hung on it (ball trials C, D) | Carrying, double dribbles | The ball followed whatever piece was playing |
| Mixing a part of one man with a part of another, some 15 rounds | Each fixed one thing and broke another | No master copy. Now one man is the master and one thing changes at a time |
| Judging by numbers alone | The guard missed "knees in" on all seven idles and shouted at real people | A man can be inside every limit and still look wrong |

**The idle, the stop and the first steps** are no longer left to the search. Each is planned once and partly drawn by us, because the search fidgets when he is slow. The idle and the stop are right and locked (M209, M210). Setting off (M212) has a first version and waits for CJ's list.

### The sprint: not solved, don't copy it

It lives only in trial pages (A7 and "The sprint 3"), not in F and not in the game.

- **No recording.** No free clip we may use holds 6 m/s or more, and none we looked at holds over 5 m/s for much longer than a second. So every sprint is a slower run stretched, or drawn curves.
- **Faster playback fails.** Our runs at 7 m/s would take 3.9 to 4.6 steps a second where people take about 3.3 to 3.7.
- **It read as a distance runner.** The knee folded 110 degrees (sprinters 135 to 150), the ankle stayed straight, the shin trailed low, and the toes pointed back for about 40% of the stride. The newer legs are better, and CJ prefers them at full speed.
- **The start is the worst part.** CJ: "catastrophic. everything is glitchy and snappy". The hand with the ball whips at 33 to 44 m/s. On the same start without the ball it is 5, and recorded players stay under about 8.
- **Why it whips:** two masters for one arm. The sprint writes both arms as a runner's, and the ball pulls one back at every bounce.
- **The other arm** stays bent and hardly moves.
- **We looked at the legs only.** The whip was there from the first version and nobody measured hands.

**What we would do next, not tried:** record or buy a real sprint (a start, six full strides, a hard stop), let the ball own its arm from before the sprint until after the stop, and allow no hand over 12 m/s.

## 6. What is basketball only, and what a soldier could use

**As it is:**

- reading a recording, sizing it, finding the floor, marking feet, the fall check;
- the search, the spring at a jump, the pinned feet, the knee and hip rules;
- the 1.90 m skeleton and the skinned body;
- `src/newman/maths.js`: its own sine, cosine and so on, so that two browsers work out the same man to the last digit. Useful for online play;
- the checker and the film strips (part 7).

**With changes:**

- **The pool.** Person 102 moves like a ball player: low, leaning about 40 degrees. Leave out 102, 06 and BallPlay-M. *Tried today, numbers only, nobody has looked at him:* F's code ran on the other 234 s as it is. He walks at 1.2 m/s, jogs at 2.9 and runs at 4.4, and the joins are no worse than F's (2.7 to 5.8 cm in steady movement, 8.7 with the stick thrown about).
- Two things to change with the pool: `own` (which people's pieces are favoured), and the clip tagged `ready`, where he starts. That is one of 102's.
- **Walking** comes from one man, CMU's 16: 25 s of walks. It is thin, and the pace between a walk and a jog has the roughest joins. Add more.
- **Speeds.** How far the stick is pushed sets the speed, up to 4.5 m/s (`jog`). For a game on keys, give walk and run their own numbers.
- **The ordered 180** (A6, `man-a/man.js` on the branch): the way of starting one recording by a rule fits any special move, such as a vault or a dive.

**Basketball only:** `ball.js` and `hand.js`, hand changes, L2, the jump shot, layup and dunk, the idle and stop that wait for a bounce.

**Aiming: nothing here does it, so this is advice, not a result.** The nearest thing is the ball arm. Research on the 180 (`lab`, `results/16-conclusion.md`) found that head and arms can be fully worked out while a recording plays, if they hang on the recorded chest. The trunk stands about 5 degrees of extra lean and 10 of turn before it looks wrong, and the legs, hips and path should be left alone. So:

1. Let the pool move legs, hips and trunk.
2. Give the rifle one master, the aim. Work both hands out from the rifle, as the palm is from the ball. Don't also play recorded arms.
3. Take the arms out of the match (`wHand` 0), or they will choose pieces for a swing nobody sees.
4. **Walking one way while aiming another is the hard part.** A 10 degree turn will not cover it. It needs recordings of walking sideways and backward. Our pool has a guard's low slides and very little going backward. Our guard made from recordings failed for that reason: he could not go backward fast enough.

## 7. What to reuse

**The man** (branch `motion-oneshot`)

| File | What |
|---|---|
| `tools/motion-oneshot/man-f/man3.js` | The search, the spring, the feet. 34 KB, no libraries. Start here |
| `tools/motion-oneshot/man-f/pool3.js` | His recordings, built (4.4 MB) |
| `tools/motion-oneshot/man-f/man.js` | Puts him together: `man('F')` is the master, `man('new')` has the idle, stop and start |
| `tools/motion-oneshot/man-f/stand.js`, `start.js` | The idle and the stop; the first steps |
| `tools/motion-oneshot/man-f/hand.js` | The ball and the arm on it |
| `src/newman/man.js`, `maths.js`, `newman.js` (on `main`) | A6 in the real game: tags, arms as turns, exact maths, how he is hung on the skin (`nmJoints`) |

**From a recording to the pool** (branch `motion-oneshot`)

| File | What |
|---|---|
| `tools/mocap/fetch-real.sh`, `bvh.js`, `real.js` | Fetch, read, put on our bones |
| `tools/motion-oneshot/man-a/clips.js` | The list of clips, which part of each, and the tags |
| `tools/motion-oneshot/man-a/build-data.js` | Builds A6's pool. F's was made in two steps on `lab`: `work/20-researcher/build2.js`, then `work/23-researcher/make-man3.js` |
| `work/13-researcher/to_bvh.py` (on `lab`) | Marker files to joints |

**The body** (on `main`): `src/sbody.js` (lengths), `src/charrig.js` (19 bones and the skin). `tools/motion-oneshot/man-a/fullbody.js` on the branch hangs F's joints on it in 22 lines.

**The checker that compares movement with recorded people** (branch `motion-oneshot`, `tools/motion-oneshot/`)

- `node real-build.js DIR` puts the clips on our bones, prints every correction, and runs the fall check.
- `node real-check.js [move]` sets the recorded person's numbers beside our man's: lean, hip height, knee and heel lift, step length, steps a second, time on the floor, arm swing and more. "Near" means our middle step is inside the real person's own spread.
- `real-measure.js` is the judge. It reads joints only and finds the feet itself, the same way for both.
- `real-moves.js` says which clips show which move. A soldier needs his own list here.
- `node sheet.js --real` draws both as film strips.
- For the jump shot, on `main`: `npm run check:shotref`.

**Other checks worth having**

| File | What it catches |
|---|---|
| `man-f/lock.js`, `lock-stop.js` (branch) | Whether a part CJ has called right is still the same |
| `work/41-mediator/starts.js` (`lab`) | A hand that whips |
| `work/37-mediator/legs.js` (`lab`) | One leg through a stride |
| `work/44-mediator/see.js`, `sheet.py` (`lab`) | Any clip as a strip, to look at before using it |

**What we would tell another game first**

1. Look at every clip before it goes in. A recording shows what one person did, not what looks good. Person 06 stares at the ball, and so did our man.
2. One person for everything looks better than five mixed. We never had one.
3. A few good takes of turns, stops and starts are worth more than minutes of running.
4. One part of the body, one master.
5. Numbers can prove that nothing changed. Only an eye can say it looks right.

**Read more:** `docs/mocap-pipeline.md` (the jump shot on `main`; everything else in the longer copy on `motion-oneshot`), and on `lab` `results/11`, `16`, `20`, `22`, `23`, `27`, `29`, `37` and `43` (`-conclusion.md` and `-check.md`).
