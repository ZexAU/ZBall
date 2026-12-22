# 08 data: how others make a man steered by a stick out of recordings

For CJ, in five lines:
1. This file holds what about 35 papers, talks and code repositories say, each number with its address. Nothing of this project was read.
2. The ways differ a lot in what they need: from one idle pose and one walk cycle, to an hour of recordings.
3. Time from the stick to the new way was measured in a handful of papers. For shipped games only the time to the *first* change on screen turned up.
4. Two questions got numbers from tests with people: how much a foot may slide, and how long a join should last. Both are single small studies or one group's work.
5. Most papers and web pages reached me through a page reader that sums up the text. Only code and licence files marked **[code]** were read by me line by line. Check an exact number in the source before building on it.

## How this was done

- Date: 22 December 2026 (the session's clock). Web searches, then the papers, talks and code themselves.
- **[code]** = I read the file itself. **[page]** = read through the page reader's account of the full text. **[part]** = only an abstract, a talk's blurb, or part of a long text came through. **[2nd]** = somebody retelling the source.
- **M** = the maker says it of his own system. **O** = somebody else measured or compared it.
- Code versions: `orangeduck/Motion-Matching` at 57b7250, `runevision/LocomotionSystem` at a801436. The other repositories were read on their main or master branch on that day.
- "My sum" marks numbers I worked out. The script is `work/08-researcher/springs.py`, its output is beside it.
- Page numbers did not come through. Sections and tables are given instead.
- Words used: *skate* = a foot that should stand still slides. *Join* = going from one recording to another. *Half-life* = the time setting of a spring that lets a difference die away.

## Table 1. The ways in use: what they need and what they cost

| Way | Recordings it was shown with or asks for | Cost to run | Who, where | Read |
|---|---|---|---|---|
| Cycles blended by speed, legs corrected to the ground | At least one idle (one frame is enough) and one walk or run cycle | No number found | M: Johansen, Locomotion System, [README](https://github.com/runevision/LocomotionSystem) line 18 | [code] |
| Same, the thesis behind it | "just a few example animation cycles" (1.2.1). Cycles must loop, each leg one step a cycle (4.5). Turning recordings are left out (1.4) | Its section 8.6 was not reached | M: Johansen, [thesis](https://runevision.com/thesis/rune_skovbo_johansen_thesis.pdf) | [part] |
| Key poses and springs, almost no recordings | "only 13 keyframes in total for everything" | No number found | Rosen's Overgrowth talk, told by a [forum post](https://discussions.unity.com/t/an-indie-approach-to-procedural-animation-gdc-video-talk/538228). [The talk's own blurb](https://gdcvault.com/play/1020049/Animation-Bootcamp-An-Indie-Approach) says only "very few key frames" | [2nd] |
| State machine: jog and stand, each with left and right turns | Jogging part 5 motions, standing part 3, plus jumps | No number found | M: Normoyle & Jörg 2014, sec. 4.3, [paper](https://core.ac.uk/download/76389183.pdf) | [page] |
| Graph of steps, next step chosen at the end of each | 384 clips in all; 18 walking clips for the obstacle tasks | 0.101 ms to choose, 0.04 ms a frame to blend; 23 MB and 1.1 MB of clips | M: Treuille and others 2007, [paper](https://grail.cs.washington.edu/projects/graph-optimal-control/graph-control.pdf) | [page] |
| Short pieces of 0.1 s | About 5 minutes | "well under 1ms" to choose, about 2 MB | M: McCann & Pollard 2007, [paper](https://scispace.com/pdf/responsive-characters-from-motion-fragments-49twnfftmz.pdf) | [page] |
| Motion field (every frame may flow to others) | 142 s | About 200 frames a second, not tuned; 320 KB for one task's table, unpacked | M: Lee and others 2010, [paper](https://grail.cs.washington.edu/projects/motion-fields/motion-fields.pdf) | [page] |
| Motion matching | 89,480 frames at 60 a second (24.9 min, my sum) | 90 µs a frame, 52.1 MB (Xeon 3.5 GHz, one thread) | M: Holden and others 2020, Tables 2 and 3, [paper](https://www.theorangeduck.com/media/uploads/other_stuff/Learned_Motion_Matching.pdf) | [page] |
| Motion matching, small public demo | 5.2 s standing, 233 s running, 257 s walking (my sum from the frame ranges), plus mirrored copies. All sped up: played in 90% of the time | No number in the code | M: Holden, [generate_database.py](https://github.com/orangeduck/Motion-Matching/blob/main/resources/generate_database.py) lines 34 to 41 and the "Supersample" part | [code] |
| Motion matching, open engine | 1 hour, 108,000 frames | About 24.3 MB; time not given | M: O3DE, [post](https://docs.o3de.org/blog/posts/blog-motionmatching/) | [page] |
| Motion matching, Unity add-on | "Minimum viable: 10-15 clips"; 30 to 50 for quality; look elsewhere below 10 clips | 0.5 to 2 ms a frame on a desktop | M: MxM, [FAQ](https://motion-matching-for-unity.readthedocs.io/en/latest/faq/) | [page] |
| Motion matching, newer comparison | About 50 min | 0.22 ± 0.05 ms a search with a fast index; 9.50 ± 4.16 ms searching everything in a row; about 50 MB | O: Ponton and others 2025, [paper](https://arxiv.org/html/2510.22632v1) | [page] |
| Learned motion matching | The same 24.9 min | 197 µs a frame, 5.3 MB, 14.7 h of training | M: Holden 2020, Table 3 | [page] |
| Learned controller (PFNN) | About 1 h, doubled by mirroring | 0.8 to 1.8 ms and 125 to 10 MB, 30 h of training | M: Holden 2017, Table 1, [paper](https://scispace.com/pdf/phase-functioned-neural-networks-for-character-control-4rjxnkwowc.pdf) | [page] |
| The same PFNN, measured later | Terrain set | 1,370 µs, 9.3 MB | O: Holden 2020, Table 3 (same first author) | [page] |
| Learned controller for basketball | Text says 3 hours; its Table 1 adds to 211.6 min | 2 to 4 ms a frame with drawing, on an RTX 2080; about 24 MB | M: Starke and others 2020, [paper](https://scispace.com/pdf/local-motion-phases-for-learning-multi-contact-character-4zzexcxcan.pdf) | [page] |
| Learned style added to a trained controller | A new style from "one very short clip (1-5s)", **after** about 1 hour of base recordings | About 1.0 to 1.3 ms | M: Mason and others 2018, [paper](https://www.pure.ed.ac.uk/ws/files/76661731/Few_shot_learning_of_homogeneous_human_locomotion_styles.pdf) | [page] |
| A physical man following motion matching | About 10 minutes | 340 µs a step | M: Bergamin and others 2019 (DReCon), [paper](https://theorangeduck.com/media/uploads/other_stuff/DReCon.pdf) | [page] |
| Inertial blending (a way to join, used with the others) | None of its own | 12 µs, against 30 µs for the usual blend of two; one clip costs about 20 µs (Xbox One) | M: Bollo 2017, [talk paper](https://history.siggraph.org/wp-content/uploads/2022/09/2017-Talks-Bollo_High-Performance-Animation-in-Gears-of-War-4.pdf) | [page] |

What a motion matching add-on asks its users to record (M: MxM, [guide](https://motion-matching-for-unity.readthedocs.io/en/latest/Motion%20Matching%20-%20Guide%20for%20Animation%20Authoring.pdf), [page]): every start, stop and plant for both the left and the right foot; turn angles at least every 45°; about 1 s of steady motion before and after each action; loops of about 3 to 4 cycles. It lists more where it can be had.

### Warping stride, speed and turn

| What | Number | Who | Read |
|---|---|---|---|
| Speeding up or slowing down a recording | Not "more than 10% faster or 20% slower" | Clavet (For Honor), told in [notes on his talk](https://www.cnblogs.com/corgi/p/5513049.html) | [2nd] |
| Play speed and stride together | "industry standard ... is of 15-20% max increase/decrease" | Epic, [Lyra article](https://www.unrealengine.com/tech-blog/adapting-lyra-animation-to-your-ue5-game?lang=de) | [page] |
| Whole recordings sped up | "about 10%" | M: Holden, [article](https://theorangeduck.com/page/code-vs-data-driven-displacement) | [page] |
| Stride scale | Body speed divided by the recording's speed. The page gives 0.5 and 2 as examples, not as limits | M: Epic, [Pose Warping](https://dev.epicgames.com/documentation/en-us/unreal-engine/pose-warping-in-unreal-engine) | [page] |
| Turning the legs under the body | One forward jog is said to cover 180° of directions | M: Epic, same page | [page] |

The first two disagree on slowing down and speeding up (10% and 20% against 15 to 20% both ways). Neither shows a test behind it.

## Table 2. Joining end to start, and one recording to another

### The end of a stride to its own start

| Way | Spread over | What is said to go wrong | Who | Read |
|---|---|---|---|---|
| Straight line over the whole cycle | The whole period: the gap times (t/T − ½) | Fails or is poor when the repeats differ much in shape or timing | M: Ciccone and others 2017, sec. 4 and 7, [paper](https://la.disneyresearch.com/wp-content/uploads/Authoring-Motion-Cycles-Paper.pdf) | [page] |
| Straight line over the whole clip | The whole clip | "generally looks good for short animations", but can drift, slide the feet, and leaves a jump in speed at the seam | M: Holden, [looping article](https://theorangeduck.com/page/creating-looping-animations-motion-capture) | [page] |
| Spring at the seam | Its demo starts with a half-life of 0.1 s on each side | A small jump stays, because the spring never quite reaches zero | same; [looping.cpp](https://github.com/orangeduck/Animation-Looping/blob/main/looping.cpp) lines 1054 to 1055 | [page], [code] |
| Fixed-time curve at the seam | Demo: 0.2 s on each side | None named | same, lines 1056 to 1057 | [code] |
| Soft fade | Demo: 0.4 s on each side | Limits the drift | same, lines 1059 to 1060 | [code] |
| Speed of the whole body at the seam | Demo: 0.5 s on each side | Only the difference in speed is smoothed; the body is not pulled back to its start place | same, lines 1063 to 1064 | [page], [code] |

- In all but the straight lines the gap can be shared between the end and the start; the demo starts at half and half (line 1058). These are a demo's starting values, not tested limits.
- Holden adds: "Longer loops definitely help, as does adding procedural details on top, or a variety system."
- MxM says loops are not needed at all with motion matching: it "doesn't rely on perfect loops" (M, [FAQ](https://motion-matching-for-unity.readthedocs.io/en/latest/faq/)).

### One recording to another

| What | Number | Who | Read |
|---|---|---|---|
| Best length of a blend, chosen by a formula for each pair | 5 to 35 frames at 30 a second (0.17 to 1.17 s) for the pairs tested; 0.5 s in one walk-to-walk example | Wang & Bodenheimer 2004, sec. 3.1.1 and 4.3, [paper](https://eecs.vuse.vanderbilt.edu/People/bobbyb/pubs/sca2004wb.pdf) | [page] |
| People who preferred that length over a fixed 10 frames (0.33 s) | 96.4% of 280 choices (35 people, 8 pairs) for walking and running kinds | same, Table 2 | [page] |
| The same for the formula for boxing, dancing | 65.7% | same | [page] |
| Smallest change of blend length people notice, first study | About 7 to 8 frames (0.27 s) | same, sec. 5.1 and 6 | [page] |
| The same, later study by the same two | Blend laid from start to end: +2 or −3 frames. Blend laid around the middle: −7 or +10 frames. 12 people each | Wang & Bodenheimer 2005, [poster](https://eecs.vuse.vanderbilt.edu/People/bobbyb/pubs/sigposter2005.pdf) | [page] |
| Lengths others used, listed there | 0.3 to 0.8 s; 0.2 to 0.8 s; 0.33 s; 1 to 2 s; 2 s | same 2004 paper, sec. 2 | [page], [2nd] for each |
| Fixed cross-fade in a test game | 10 frames, 0.3 s | Normoyle & Jörg 2014, sec. 4.6 | [page] |
| Inertial spring in the motion matching demo | Half-life 0.1 s ([controller.cpp](https://github.com/orangeduck/Motion-Matching/blob/main/controller.cpp) line 1280). Half gone after 0.12 s, nine tenths after 0.28 s, 99% after 0.48 s (my sum, for poses that differ in place only) | Holden | [code] |
| Dead blending in Unreal | Half-lives kept between 0.1 and 1.0 s | Holden, [article](https://www.theorangeduck.com/page/dead-blending-node-unreal-engine) | [page] |

**The two studies disagree** on the smallest change people notice: 7 to 8 frames in 2004, 2 to 3 frames in 2005 for start-to-end blends.

When a join is said to show:
- Inertial blending overshoots when the incoming speed is high or the time is long. Gears of War 4 cuts the time short so it cannot (Bollo, [automatic transcript](https://lilys.ai/notes/723982), [2nd]). The same system matches the phase of the feet first. No blend time in seconds is in that transcript.
- Holden names "knee pops and floaty, swimming motions" for inertial blending ([dead blending](https://theorangeduck.com/page/dead-blending), [page]). For his own replacement he shows shaking already at 0.2 s with plain extrapolation, and says it can slide feet and dull details.
- Plain linear blending may slide the feet; the test above fixed the feet afterwards (Wang & Bodenheimer 2004, sec. 3).

## Table 3. From the stick to what you see

### To the new way

| System | Measured | Number | By | Read |
|---|---|---|---|---|
| Graph of clips, 142 s of recordings | Until within 5° of the wanted way | 0.31 least, **0.94 mean**, 2.36 most, s | Lee and others 2010, Table 1 (their own comparison system) | [page] |
| Motion field, the same recordings | same | 0.21, **0.40**, 1.01 s | same, M | [page] |
| Graph / motion field, following a line | Until on the line | mean 1.30 / 0.57 s | same, Table 2 | [page] |
| Cut with no blend, turn of 90° | Until within 10° of the wanted way, stick input simulated | **0.03 s** | Normoyle & Jörg 2014, sec. 4.7, Table 2 | [page] |
| Cross-fade of 0.3 s, body turned by code | same | **0.31 s** | same | [page] |
| State machine with recorded turns | same | **1.41 s** | same | [page] |
| Stand to jog: cut / cross-fade / state machine | Until the whole change is done, cross-fade included. The authors say players likely see it sooner. The 1.3 s is long because the speed ramps up slowly | 0.03 / 0.36 / 1.3 s | same | [page] |
| Jog to stand: the same three | same | 0.03 / 0.36 / 0.24 s | same | [page] |
| Physical man on motion matching, 90° | Rise time | 1.2 s | M: DReCon 2019, Table 3 | [page] |
| The same, −3 to +3 m/s (turning right round) | Rise time | about 1.5 s, "similar to" the plain motion matching under it | M: same, Fig. 10 | [page] |
| Two older physical controllers, 90° | Read off their videos | 2.0 s and 5.1 s | O: DReCon authors, Table 3 | [page] |
| Learned controller | The time it was trained to answer in | Set anywhere from 0.5 to 1.0 s; motion matching beside it 0.333 to 1.0 s. A setting, not a stopwatch result | M: Lee and others 2021, [paper](https://mrl.snu.ac.kr/research/ProjectAgile/AGILE_2021_SIGGRAPH_author.pdf) | [page] |
| Motion graphs | Mean lag | "over three seconds" | McCann & Pollard 2007, retelling Reitsma & Pollard. I could not reach that page in [Reitsma's thesis](https://www.csd.cmu.edu/sites/default/files/phd-thesis/CMU-CS-06-161.pdf) | [2nd] |
| Short pieces of 0.1 s | Least possible | One piece, 0.1 s | M: McCann & Pollard 2007 | [page] |
| Learned motion matching, 8.3 min, with and without added made-up paths | Stick's turning point to the path's turning point | Walk 1.121 to 0.988; strafe 1.009 to 0.881. The table gives no unit | O: [Trajectory Augmentation 2024](https://www.scitepress.org/publishedPapers/2024/122733/pdf/index.html), Table 1 | [page] |

Graph against motion field: **0.94 s or over 3 s** for "a motion graph" are different graphs, recordings and tasks.

What people's own recorded movement took, fitted by Holden ([article](https://theorangeduck.com/page/fitting-code-driven-displacement), [page]): stand to run 4.86 m/s, spring half-life about 0.63 s; a 180° plant and turn, half-life about 0.60 s. His demo moves its body with 0.27 s for both speed and turning (controller.cpp lines 1372 to 1373, [code]). At 0.27 s, half the new speed is there after 0.33 s and nine tenths after 0.76 s (my sum, constant stick).

### To the first change on screen, shipped games

| Game | Number | By | Read |
|---|---|---|---|
| Ridge Racer 7, Virtua Tennis 3, Ninja Gaiden Sigma | 4/60 s (67 ms) | O: Mick West, camera at 60 a second, 2008, [article](https://www.gamedeveloper.com/design/measuring-responsiveness-in-video-games) | [page] |
| Tony Hawk's Proving Ground | 8/60 s (133 ms) | same | [page] |
| Halo 3 | 8/60 s to move or shoot, 10/60 s to jump (133 to 167 ms) | same | [page] |
| Skate, GTA IV | 10/60 s (167 ms) | same | [page] |
| Heavenly Sword | 7/60 s to attack, **18/60 s to start turning round** (117 and 300 ms) | same; he calls it a likely bug | [page] |
| Halo 3 | 100 to 150 ms | O: Digital Foundry 2009, copied in a [forum thread](https://www.neogaf.com/threads/eurogamer-digital-foundry-controller-lag-tests.373331/) | [2nd] |
| GTA IV | 133 to 200 ms | same | [2nd] |
| Mirror's Edge | 133 ms | same | [2nd] |

The two sources give different ranges for Halo 3 and GTA IV. I found no measured number for a basketball game. 2K's own pages on [NBA 2K26](https://nba.2k.com/2k26/courtside-report/gameplay/) and [2K25](https://developer.microsoft.com/en-us/games/articles/2024/09/closer-look-at-nba-2k25-proplay-system/) give none. The 2K25 page counts 9,000 recorded animations made with the new system, 1,500 of them dribbles.

### What delay does to players

| Test | Result | By | Read |
|---|---|---|---|
| About 150 ms added against none; 18 people, 9 each | Rated harder to control, less satisfied with themselves, tutorial 106 s against 68 s, lost more health. No clear effect on fun | Jörg and others 2012, [paper](https://core.ac.uk/download/76389207.pdf) | [page] |
| 0, 50, 100, 200, 300, 500 ms, always the same; 89 people over 9 conditions | Up to 300 ms no effect on experience; 500 ms worse. At 300 ms 4 of 9 noticed, at 500 ms 8 of 10 | Normoyle and others 2014, [paper](https://core.ac.uk/download/76389185.pdf) | [page] |
| 200 ms that jumps about by up to 150 ms | All 10 noticed; 3 of 10 reached the goal of level 2 | same | [page] |
| Cut, cross-fade, state machine; 67 people | State machine harder to control than the cut and slower than both to the goal. Players rated realism no differently. 12 people only watching rated the state machine most natural | Normoyle & Jörg 2014, sec. 5 | [page] |

**The first two disagree** about delays between 150 and 300 ms. They share an author. The first is the smaller one.

Clavet's stated aim: "The goal is not to be as responsive as possible, the goal is to be as predictable as possible", with "around 1-metre for stopping" accepted ([notes](https://www.cnblogs.com/corgi/p/5513049.html), [2nd]).

## Table 4. When may a new move begin, and what happens to the step under way?

| Way | When | The step under way | Who | Read |
|---|---|---|---|---|
| Cross-fade or cut in a test game | At once | Cut off, or faded over 0.3 s with foot contacts lined up | Normoyle & Jörg 2014, sec. 4.1, 4.2 | [page] |
| Graph of clips | "only ... when a new edge is reached" | Played to that point | Lee and others 2010, on the way they compare with | [page] |
| Graph of steps | When a clip, one step long, finishes | Finished. Blending is greatest while the foot is down and least in the air | M: Treuille 2007 | [page] |
| Short pieces | Every 0.1 s | Cut at the piece's end and blended | M: McCann & Pollard 2007 | [page] |
| Motion field | Any moment | Bent toward the new way, no joins as such | M: Lee 2010 | [page] |
| Motion matching, usual | About every 10 frames, and at once when the stick changes quickly | Left for the best fitting frame, the difference dies away | M: DReCon sec. 5.2; Holden 2020 sec. 4.4 | [page] |
| Motion matching, demo code | Every 0.1 s; at once on a sharp stick change, at most once in 0.1 s; and at a recording's end | same | [controller.cpp](https://github.com/orangeduck/Motion-Matching/blob/main/controller.cpp) lines 1349 to 1351, 1545 to 1557, 1628 to 1631 | [code] |
| Motion matching in Half-Life: Alyx | Only while a foot is on the ground, to avoid seeming "to change direction in mid-air" | Waits for the foot. The delay is not given | M: van den Heuvel and others (Valve) 2021, [paper](https://history.siggraph.org/wp-content/uploads/2022/06/2021-Talks-Heuvel_The-Right-Foot-in-the-Wrong-Place.pdf) | [page] |
| Kinema (Unity) | A term for the foot's phase, "so a jump cannot cut a stride mid-step" | Goes on in step | M: [README](https://github.com/nekuzaky/kinema) | [code] |
| Gears of War 4 | The phase of the feet is matched first | Goes on in step | M: Bollo, [transcript](https://lilys.ai/notes/723982) | [2nd] |
| Unreal, sync markers | No limit named on the page; clips line up on marks both share, otherwise on length | Goes on in step where marks match | M: Epic, [Sync Groups](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-sync-groups-in-unreal-engine) | [page] |
| Learned (PFNN) | Every frame | No joins; the stick is mixed with the network's own guess of the path | M: Holden 2017 | [page] |

## Table 5. The foot that is down

### How much slide

| What | Number | Who | Read |
|---|---|---|---|
| Slide people can see | "<21mm in most conditions" | Pražák, Hoyet, O'Sullivan 2011, [abstract](https://diglib.eg.org/items/74844741-a900-4f91-886f-b89bf331cf98/full) | [part] |
| Repairing or leaving it | Repaired was always preferred. Simply lengthening the leg was preferred over a leg solver with smoothing | same | [part] |
| Does a moving camera hide it? | It "may" | [Perceptual thresholds for foot slipping](https://core.ac.uk/works/153922345), no number in the abstract | [part] |
| Leg length change people see | 3% when watching the limb; over 20% can pass unnoticed when not | Harrison, Rensink, van de Panne 2004, [abstract](https://history.siggraph.org/?p=116137) | [part] |
| Slide measured in learned controllers | 0.0039 to 0.0117 walking, 0.0049 to 0.019 strafing, no unit; text and formula in the paper differ | Trajectory Augmentation 2024, Table 1 | [page] |
| Basketball controller | "the lowest foot skating" of those compared; values only in a picture | M: Starke 2020, Fig. 12 | [page] |

### How it is held, and what gives way

| System | Held by | Let go when | What gives way | Who | Read |
|---|---|---|---|---|---|
| Holden's demo | Point locked at touch-down, leg solver, half-life 0.1 s | Contact ends, or the recording's foot is more than **0.2 m** from the point | The foot lets go. The drawn body may be at most **0.15 m** from the game's body and is pulled toward it (half-life 0.1 s, at most half its own speed) | [controller.cpp](https://github.com/orangeduck/Motion-Matching/blob/main/controller.cpp) lines 807 to 867, 1401 to 1419, 1925 to 1937 | [code] |
| For Honor | Toe locked to the ground at the recording's toe place | Not given | Body kept within **15 cm** of the game's point. Code decides the path | Clavet, [notes](https://www.cnblogs.com/corgi/p/5513049.html) | [2nd] |
| Ponton's Unity version | Foot blended to a locked point, leg solver | Contact ends or the foot is too far | Body kept within a chosen distance: about 10 cm for VR, 30 cm in one test. Holding it near brings some slide | M: Ponton 2022, sec. 4.2.2, 4.3, 5.2.3, [thesis](https://arxiv.org/pdf/2310.05215) | [page] |
| Half-Life: Alyx | Predicted footprints on the ground, leg solver | Not given | The **body's travel** is scaled down with no slide, and step height with it | M: Valve 2021 | [page] |
| Motion fields | Leg solver on the foot in contact | Blended out within 0.2 s of lift-off | Not given | M: Lee 2010 | [page] |
| Kovar's repair | Foot target held | n/a (done beforehand) | First the hips move to where the leg can reach, then the leg stretches for the rest | M: Kovar and others 2002, [summary](https://research.cs.wisc.edu/graphics/Gallery/kovar.vol/Cleanup) | [part] |
| Locomotion System | Leg solver | Setting for the furthest move of a foot | Lower setting: better legs, more slide. "this is a trade-off" | M: Johansen, documentation.html in the repository, line 340 | [code] |
| Unreal, Foot Placement | Lock with a radius and an angle | Past that radius or angle | The foot lets go and plants again. Default sizes not given on the page | M: Epic, [settings](https://docs.unrealengine.com/PythonAPI/class/FootPlacementPlantSettings.html) | [page] |
| Lyra | Distance matching with stride warping | n/a | Some slide is let through, "since too much Distance Matching can result in very high play rate" | M: Epic, Lyra article | [page] |

Holden on the choice: "A little bit of foot sliding can often look much less weird than breaking the posing of the character badly" ([article](https://theorangeduck.com/page/code-vs-data-driven-displacement), [page]). Letting the recording drive the game's body gives very little slide, he says, but may feel sluggish.

## Table 6. What went wrong with few recordings

| Recordings | What happened | Who | Read |
|---|---|---|---|
| 5 minutes, cut to 25% and 10% | Mean distance from the wanted place 19 cm, then 22, then 27 cm. Turning on the spot took more time and room and looked worse | M: Ponton 2022, sec. 5.2.3, Fig. 5.8 (motion matching in VR) | [page] |
| Too little variety of speeds and paths | "considerable" sliding of the feet (reader's words) | same, sec. 4.3 | [page] |
| Missing starts, stops, plants | Gaps, then either slower answers or worse looks. Starts that end abruptly shake | M: MxM guide | [page] |
| Under 10 clips | Look at other ways | M: MxM FAQ | [page] |
| 8.3 minutes, unevenly spread | Artefacts put down to "poor representation for many important gaits and transitions" | O: Trajectory Augmentation 2024 | [page] |
| 1 to 5 s of a style, network simply trained on | Follows paths it has seen, "cannot generalise to new ones" | M: Mason 2018 | [page] |
| Same, best method | Small motions flattened: on a left hop "the right foot barely lifts off the ground"; many styles went neutral when running | M: Mason 2018 | [page] |
| 142 s | "limited by the data it is given" | M: Lee 2010 | [page] |
| 77 s, motion graph | Clips bent too far to fit gave "unacceptable footsliding" | M: Reitsma & Pollard 2004, [paper](https://www.cs.cmu.edu/~psar/research/eval/eval.pdf) | [page] |
| One idle, one walk cycle | "The walk doesn't look completely realistic", mostly because the man moves faster than the cycle's own speed. Turning without a turn recording, he runs sideways for a moment | M: Johansen, documentation.html lines 177 and 200 | [code] |
| About one minute of drawn bear motion | Stretched by a machine to 694,272 frames before use | M: Holden 2020 | [page] |
| One long recording, Unreal | "possible, but we wouldn't recommend it"; repeated near-copies cause "animation shredding" | M: Epic staff, [forum](https://forums.unrealengine.com/t/question-about-using-a-single-long-animation-sequence-for-motion-matching/2552580) | [page] |

## Table 7. Code and terms

I am not a lawyer. This is what the files say.

| Code | Terms | In a game that is sold? | Read |
|---|---|---|---|
| [orangeduck/Motion-Matching](https://github.com/orangeduck/Motion-Matching): motion matching, learned version, foot lock, springs (C++, has a browser build) | MIT | Code yes, keep the notice. **Its recordings no**: README says they come from a non-commercial, no-derivatives set | [code] |
| [orangeduck/Animation-Looping](https://github.com/orangeduck/Animation-Looping): the loop joins | MIT | Code yes. Where its recordings come from was not checked | [code] |
| [runevision/LocomotionSystem](https://github.com/runevision/LocomotionSystem): few cycles, leg fixing (C#) | Mozilla Public License 2.0 | Yes, inside a larger work under your own terms (3.3). The covered files and your changes to them must be offered as source (3.1, 3.2). Its art has a separate licence | [code] |
| [jmschrack/three-locomotion](https://github.com/jmschrack/three-locomotion): the same, moved to Three.js | Mozilla Public License 2.0 | As above. Its README: "nowhere near done yet" | [code] |
| [JLPM22/MotionMatching](https://github.com/JLPM22/MotionMatching) (Unity) | MIT | Code yes. No separate word on its recordings | [code] |
| [nekuzaky/kinema](https://github.com/nekuzaky/kinema) (Unity) | MIT | Code yes; demo art not checked | [code] |
| [O3DE](https://github.com/o3de/o3de) motion matching (C++) | Apache 2.0 or MIT, your choice | Yes; third-party parts have their own terms | [code] |
| [three.js](https://github.com/mrdoob/three.js) `AnimationAction`: cross-fade, with an option to warp the two speeds together (lines 337 to 355) | MIT | Yes | [code] |
| [AI4Animation](https://github.com/sebastianstarke/AI4Animation) (basketball and others) | "only for research or education purposes" | **No** | [code] |
| [ai4animationpy](https://github.com/facebookresearch/ai4animationpy) | CC BY-NC 4.0 | **No** | [code] |
| PFNN, in a [copy of the repository](https://github.com/PapyKent/PFNN) | "academic and non-commercial purposes"; ask for a commercial licence | **No**, unless agreed | [code] |
| [LaFAN1 recordings](https://github.com/ubisoft/ubisoft-laforge-animation-dataset) | CC BY-NC-ND 4.0 | **No** | [code] |
| Unreal's 500+ [sample animations](https://www.unrealengine.com/blog/game-animation-sample?lang=en-US) | Epic's [content licence](https://www.unrealengine.com/eula/content) has a class "UE-Only Content", for Unreal products only | **Open**: I could not see which class these are in | [page] |

A licence for code is not a licence for patents. Electronic Arts holds [US 11,562,523](https://patents.google.com/patent/US11562523) on motion matching with local bone phases, shown as active ([part], claims not read). I did not search patents further.

## The five numbers to check first

1. Mean time to the new way: 0.94 s for the clip graph, 0.40 s for the motion field, both from 142 s of recordings (Lee 2010, Table 1).
2. A 90° turn: 0.03 s cut, 0.31 s cross-fade, 1.41 s state machine (Normoyle & Jörg 2014, Table 2).
3. Foot slide seen below 21 mm in most conditions (Pražák 2011, abstract).
4. Best blend 5 to 35 frames, preferred over a fixed 10 frames in 96.4% of choices (Wang & Bodenheimer 2004, sec. 4.3, Table 2).
5. Steady delay up to 300 ms without effect on the experience (Normoyle and others 2014, abstract), against harm from about 150 ms (Jörg and others 2012).

## Not checked, or not reached

- The talks on video: Clavet 2016, Bollo 2018, Rosen 2014, [FIFA warping 2010](https://gdcvault.com/play/1012342/Animation-Warping-for-Responsiveness-in), [Naughty Dog 2021](https://gdcvault.com/play/1027118/Motion-Matching-in-The-Last). So there are no minute marks. FIFA's and Naughty Dog's numbers are missing altogether.
- The full text of the foot slide study, the limb length study, and Rose and others 1996 on closing cycles.
- The end of Johansen's thesis (foot locking, starts and stops, timings) and the results on speed of answer in Reitsma's thesis.
- No code was run. No cost here was measured in a browser.
- Dates of the web pages differ; the page reader serves stored copies.
