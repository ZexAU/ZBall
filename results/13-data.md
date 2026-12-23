# 13 data: where else there are recordings of a man who changes direction quickly

For CJ, in five lines:
1. I opened five free sources whose terms allow a sold game, put 505 clips on the 1.90 m man and measured them. Three hold real quick changes of direction: ACCAD (whole body), a Dutch football set (hardest, but legs and hips only) and a Swiss tennis set (first step out of a ready stance, feet not steady).
2. Added up, the quick parts are about 68 s in ACCAD, 71 s in the football set, 25 s in a slow 90° cut set, and 99 s in the 174 tennis clips I measured fully.
3. No jab step and no jump stop in anything I could open. One set that lists sharp cuts and low shuffles, RoboMoCap (free to sell with), could not be opened: this machine is refused by huggingface.co.
4. Paid: one motion-captured basketball pack names jab fakes, jump stops and defence moves, $69.99 for 167 clips. I read its page and terms, not its files.
5. Recording a friend: phone tools cost $0 to $50 a month, a suit about $2,300. The only errors I found measured in cuts are 3 to 15 degrees at the knee, and none are for the phone tools a hobbyist would buy.

Written by the researcher, 23 December 2026. No interpretation here; that is in 13-conclusion.md.

## 1. What was used

- Game repo, branch `motion-oneshot` at commit 2e708266260c1f6a710c63ce30e81379d2470a61. Read: `tools/mocap/real.js`, `bvh.js`, `fetch-real.sh`, `tools/motion-oneshot/motion.js`, `real-measure.js`. Results 04 to 07: only searched for the names of recordings already opened.
- Scripts, strips and the full table: `work/13-researcher/` (section 10).
- Web pages were read as text through a reader that answers from the page, sometimes from a stored copy up to two months old. Prices should be looked at again before buying. Files were downloaded and opened here.
- **Refused or not readable from here:** huggingface.co, fab.com, artstation.com, mocaponline.com downloads, gumroad downloads, osf.io, figshare, data.mendeley.com, simtk.org, resources.mpi-inf.mpg.de, mocap.cs.cmu.edu, bones.studio (its terms page could be read), ActorCore (page came back empty), cgchannel.com, Epic's licence page.

### How a clip gets on the man
`to_bvh.py` turns the reflective markers into joints and writes a BVH with CMU's joint names. The project's own `real.js` then puts it on the 1.90 m man, unchanged. The recorded person is scaled by leg length.

- Hip joints: for ACCAD and HDM05, the point that keeps its distance to the knee over all of one person's clips. For the others, a rule from the width of the hip markers.
- The ball of the foot is placed with our own foot's shape, along the recorded foot's direction. Missing markers are filled with straight lines. Nothing is smoothed before the man.
- **Made up, not recorded:** head and hands in the 90° cut set; head and hands in tennis; **trunk, arms, head and feet in the football set**, where only hips, thighs, knees, shins and ankles had markers.

### What the numbers mean
- Speed: of the body's middle, in the recorded person's own size, low-passed at 8 a second. For football the body's middle includes a made-up trunk and arms.
- In and out: top speed in the 0.5 s before the foot lands and after it lifts. Turn: angle between those two moments. "On the step": the part done while that one foot is down.
- Hips and feet in cm on the 1.90 m man. His hips stand at about 98 to 100 cm. Wide: distance between the ankles across the way he came.
- Quick change (used for the seconds): at least 1.5 m/s of change while one foot is down, and one of: a turn of 45° or more at 2 m/s or more; a stop from 2.5 m/s or more to under 1; a start from under 0.5 to 2 m/s or more. Counted from the fastest moment before to the fastest after. My own limits; other limits give other seconds.

## 2. Table A: the free sources, opened

| Source | People | Pictures/s | Clips on the man | Clips with a quick change | Seconds of quick change | Foot slide, middle (worst tenth over) | Terms |
|---|---|---|---|---|---|---|---|
| ACCAD, C3D | 3 | 120 | 138 (558.8 s) | 39 | 67.6 | 1.1 cm (3.0) | CC BY 3.0 |
| Football, trials 1 to 12 | 11 | 250 | 132 (160 s) | 59 | 70.7 | 1.1 to 1.6 cm (2.5 to 3.0) | CC BY 4.0 |
| 90° cut (Nitschke) | 10 | 175 | 30 (55.4 s) | 20 | 24.7 | 1.3 cm (1.9) | CC BY 4.0 |
| Tennis returns | 14 | 200, see 5 | 174 picked of 6,160 | 55 | 99.0 | **5.9 cm (15.7)** | CC BY 4.0 |
| HDM05, part | 5 | 120 | 31 takes (1,535 s) | 1 | 0.9 | 1.2 cm (7.0) | CC BY-SA 3.0 |

Command: `seconds.py`, output at the top of `measured.txt`. ACCAD, football and the cut set were put on the man in full (the running, general and martial arts files, the first twelve trials of every player, every V-cut). Foot slide: how far the ball of the foot moves in the middle 60 % of each time down.

## 3. Table B: the best clips, one line each

g is the average push along the floor while that foot is down. "Step" is the turn done on that foot.

| Clip | Foot down, s | In, m/s | Out | Slowest | Turn (step) | Push | Hips lowest | Wide | Kind |
|---|---|---|---|---|---|---|---|---|---|
| ACCAD Male1 C16 run turn right 135 | L 0.93–1.36 | 3.9 | 3.6 | 0.7 | 130° right (99°) | 0.6 g | 74 | 29 | cut mostly on one foot |
| ACCAD Male1 C13 run turn left 135 | R 0.92–1.51 | 3.4 | 3.4 | 0.3 | 141° left (137°) | 0.6 g | 74 | 36 | cut, near stop |
| ACCAD Male2 C13 run turn left 135 | L 0.51–1.27 | 3.3 | 3.0 | 0.3 | 137° left (135°) | 0.5 g | 73 | 54 | cut, near stop, both feet used |
| ACCAD Male2 C16 run turn right 135 | L 1.12–1.56 | 3.0 | 3.0 | 0.4 | 132° right (117°) | 0.5 g | 73 | 49 | cut |
| ACCAD Male2 C14 run turn right 90 | L 0.92–1.43 | 3.3 | 3.3 | 1.1 | 82° right (72°) | 0.5 g | 75 | 86 | cut on the wide outside foot |
| ACCAD Male2 C11 run turn left 90 | R 0.97–1.37 | 3.1 | 2.7 | 1.3 | 91° left (63°) | 0.5 g | 78 | 80 | cut on the wide outside foot |
| ACCAD Male1 C14 run turn right 90 | L 0.88–1.20 | 4.1 | 3.7 | 1.3 | 96° right (60°) | 0.6 g | 74 | 39 | cut |
| ACCAD Male1 C17 run turn around | L 1.54–2.07 | 2.7 | 3.6 | 0.1 | 179° (161°) | 0.6 g | 83 | 10 | stop and back |
| ACCAD Female1 C17 run turn around | L 2.10–3.35 | 3.4 | 3.8 | 0.4 | 177° (160°) | 0.4 g | 60 | 44 | stop and back, very low |
| ACCAD Male1 C10 run back, stop, run forward | R 2.28–3.57 | 2.6 | 3.8 | 0.1 | 180° | 0.3 g | 85 | 19 | backpedal to run |
| ACCAD Male1 C24 quick side step left | R 0.82–1.27 | 0.3 | 2.5 | 0.3 | none | 0.5 g | 78 | 14 | first push sideways from standing tall |
| ACCAD Male1 C25 quick side step right | L 0.00–0.61 | 0.1 | 2.6 | 0.1 | none | 0.4 g | 76 | 92 | the same, other way; the file starts inside it |
| Football PP11 trial 9 | L 0.57–1.27 | 5.5 | 4.3 | 0.0 | 180° | 0.7 g | 69 | 20 | full-speed stop and back |
| Football PP03 trial 9 | R 0.62–0.93 | 5.3 | 3.4 | 0.1 | 170° (159°) | 1.0 g | 66 | 23 | full-speed stop and back |
| Football PP12 trial 11 | L 0.46–0.68 | 4.7 | 3.5 | 2.5 | 65° right (33°) | 0.8 g | 76 | 78 | cut; the file ends inside it |
| Football PP11 trial 12 | L 0.42–0.71 | 5.3 | 4.1 | 2.3 | 64° right (36°) | 0.7 g | 71 | 60 | cut; the file ends inside it |
| Football PP09 trial 6 | R 0.65–0.84 | 5.0 | 0.6 | 0.6 | none | 0.9 g | 80 | 40 | hard stop |
| V-cut P02 trial 0122 | R 0.67–1.07 | 2.1 | 2.5 | 1.0 | 87° left (75°) | 0.5 g | 85 | 78 | clean cut at jogging speed |
| V-cut P03 trial 0095 | R 0.27–0.61 | 1.6 | 2.2 | 1.1 | 86° left (75°) | 0.6 g | 81 | 75 | the same |
| Tennis vp1 trial 129 | L 4.24–4.69 | 0.5 | 2.1 | 0.2 | first step | 0.5 g | 78 | 52 | small hop, land wide, push off sideways |
| Tennis vp3 trial 212 | L 4.14–4.56 | 0.6 | 2.6 | 0.1 | first step | 0.6 g | 82 | 61 | the same, torso bent far forward |

For C25 use `measure.py --all`: the script leaves out steps cut by the file's ends when it picks the hardest.

### Every football trial kind, 11 players (middle value; trials 3 and 9 have 10 players in this table, because one clip had no whole step)
| Trials | Task | In, m/s (least to most) | Out | Turn seen | Hips lowest (middle, least) | Wide |
|---|---|---|---|---|---|---|
| 3 | run up, high | 6.6 (6.2–7.2) | 7.1 | 1° | 93, 91 | 13 |
| 6 | stop, high | 5.9 (4.8–6.9) | 2.8 | 3° | 84, 78 | 23 |
| 7 / 8 / 9 | half turn, low / medium / high | 3.5 / 4.1 / 4.5 (2.0–5.5 at high) | 2.8 / 3.3 / 3.5 | 175° / 177° / 171° | 82 / 78 / 73, 63 | 20 / 19 / 25 |
| 10 / 11 / 12 | 90° cut, low / medium / high | 3.3 / 4.3 / 5.0 (4.1–5.4 at high) | 3.2 / 3.6 / 4.1 | 49° / 32° / 35° | 84 / 80 / 77, 71 | 57 / 53 / 70 |

- The run-up files (1 to 3) start with the player already moving at 2.4 to 7.0 m/s. **They hold no first step.**
- The cut files end early: only 32 to 49 of the 90 degrees are in the file.
- Many stop files end before he has stopped.

## 4. What each source does not have

- **Jab step or feint:** none found. No clip name or task in the five sources says it, and I did not see one in the strips.
- **Jump stop:** none found. ACCAD Male2 C19 lands from a running jump and walks on, which is not a jump stop.
- **Low defensive shuffle:** none that is quick. HDM05's shuffles (27 cuts of two and 25 of four steps, 13 takes by 4 people) reach 0.9 to 1.3 m/s, with the hips' middle at 94 to 99 cm: tall and slow. HDM05's badminton (03-11, 13 takes) reaches 1.0 to 2.3 m/s, with 0 to 3 side-to-side turns a take.
- **Bouncing in a ready stance:** ACCAD Male2 E8, 7.5 s, hips 88 to 91 cm; D6 goes from ready into a run (over 3.2 m/s). His guard is up, as in fighting. E4, E6 and E7 are quick steps forward or back at 2.5 to 2.6 m/s; E9 and E10 side steps at 1.3 to 1.4 m/s.
- HDM05 was scanned whole from the waist markers (303 takes, `scan.py`). The hardest were star or side jumps in "Workout I" (03-08) and hops (01-05). No running change of direction of 3 m/s or more was found.

## 5. How sure, source by source

- **ACCAD.** Markers are good, Male1's the best. Thigh and shin lengths wander by up to 11 cm in a few Male2 and Male1 clips, which means a slipped or lost marker. The man's leg is short of the recorded ankle by up to 8.3 cm in the worst clip (Male2 C11), 0 to 3 cm in Male1. Feet go up to 6 cm under the floor in some clips. In free fall the body falls at mostly 10 to 13 m/s² where 9.8 is right, so speeds may be a few per cent off. Male1 C13 has one foot-down stretch that slides 14.5 cm. Most use both feet for a turn; "on one hard step" fits C16 (Male1) and the 90° turns best.
- **Football.** The legs are recorded well. **The feet are not recorded**: heel, toe and foot angle are my guess, so nothing can be learned here about how the foot lands. Knee and hip are joints from two markers and a rule.
- **V-cut.** Cleanest of all: fall 8.6 to 11.3 m/s², knees within 2 to 4°. All 30 cuts are planted on the right foot and go left. Speeds in 1.6 to 2.4 m/s.
- **Tennis.** The files hold finished joints, not markers. The rate written in the files is wrong (it holds the number of pictures). I used 200 a second: the authors' own table gives the weight shift every 5 ms, and 154 of 162 trials match it with a fit over .98 best at 190 to 210 (`rate_tennis2.py`). A fall test alone gives 150 to 190, less sure. In 2,337 of 6,159 trials the hips jump 3 cm or more between two pictures. 1,964 trials passed my cleanness test, 1,086 of them reach 2 m/s and 72 reach 3 m/s (list: `tennis-clean.txt`). Even in those, feet slide (table A) and sink 3 to 12 cm, and leg lengths are off by 15 cm or more for players vp0 and vp12. Best players: vp1, vp3, vp4, vp7. They wear a headset and return a virtual ball.
- **HDM05.** Good markers. Only 5 people's scene 01-01 and 03-11 and one take each of 03-08 and 05-03 were put on the man.

## 6. Terms

| Source | Words on their page | Where |
|---|---|---|
| ACCAD | "Open Motion Project by ACCAD/The Ohio State University is licensed under a Creative Commons Attribution 3.0 Unported License." | https://accad.osu.edu/research/motion-lab/system-data |
| Football | licence field: cc-by-4.0 | https://zenodo.org/records/3732988 |
| V-cut | licence field: cc-by-4.0; asks to cite data and paper | https://zenodo.org/records/6949012 |
| Tennis | licence field: cc-by-4.0 | https://zenodo.org/records/18683813 |
| HDM05 | "licensed under a Creative Commons Attribution-ShareAlike 3.0 Unported License"; also "free motion capture data for research purposes" | `HDM05/HDM05_website/index.html` in the zip, https://zenodo.org/records/25236053 |
| RoboMoCap | "This dataset is licensed under CC BY 4.0" | https://huggingface.co/datasets/BitRobot/robomocap (read as text), and README of github.com/MAGICLAB-NUS/RoboMoCap at 08155f6, lines 190–193 |

CC BY allows a sold game if the source is named and changes are said. ShareAlike also asks that a changed version that is given out carries the same licence.

**Bones Studio, BONES-SEED** (https://bones.studio/info/seed-license): 142,200 motions. Free only for a company under $1M revenue, ends 30 days after passing it or being sold, and results must then be withdrawn. Behind a sign-up, so not opened.

## 7. RoboMoCap: listed, not opened

From its own list of actions and README, not measured by me. 14 people, a 7 × 7 m room, 53 markers, 120 pictures a second.

| Action | What it is | Length |
|---|---|---|
| D54 | run, plant, change direction sharply (14 sessions) | about 21 min |
| D53 | run, then stop quickly | about 13 min |
| D55 | low athletic stance, shuffle sideways, forward, back (13 sessions) | about 12.5 min |
| D45 | quick sideways shuffle, feet not crossing | about 20 min |
| D47 | sideways bounds | about 12 min |
| D25 / D18 | slips and ducks from punches / mimed jump shot | about 17 / 15 min |

An outside index says 286 of 5,896 BVH files have empty skeletons. Speeds, lowness and foot quality are unknown. To open it, huggingface.co must be allowed in the project's network settings; one session's `markers.npz` or `skeleton.npz` is about 3.7 MB. The whole set is over 5 TB and is not needed.

**Seen but not opened, or not quick:** Zenodo 22842322 and 21840566 (everyday), 10512652 (pushes), 8183292 (simulated versions of the V-cut); a basketball V-cut study of 62 players in sensor suits, PMC11820490, "available upon reasonable request"; a movement screen of 183 athletes on figshare (refused); a basketball layup set on SimTK (refused). Mixamo was not checked: it needs a sign-in.

## 8. Table C: paid

Own pages only. Nothing bought, no sign-up, **no file opened, so quality and speed are not known for any row**.

| Pack | What the page says | Price | Terms |
|---|---|---|---|
| Animo, Mocap Basic Basketball, [RenderHub](https://www.renderhub.com/animo/animo-mocap-basic-basketball) | 167 clips, FBX, "professional motion capture". Names: jab fakes left and right, jump stops, crossovers standing and jogging, triple threat, 8 pivots, half spin and spin, 11 defence clips, run loops, box outs. Pictures a second and lengths not said | $69.99 | [Extended Use](https://renderhub.com/info/3d-content-licensing): commercial, "Computer games and software"; no revenue limit stated; no resale, not transferable without permission |
| The same name on [Unity](https://assetstore.unity.com/packages/3d/animations/aa-basic-basketball-movement-animations-package-260347) | no count | $69.99 | Unity's; [other engines allowed](https://support.unity.com/hc/en-us/articles/34387186019988-Can-I-use-assets-from-the-Asset-Store-with-other-engines), raw files must not be easy to take out |
| Animo movement, [RenderHub](https://www.renderhub.com/animo/animo-mocap-movement-package) | 37 clips: walks, runs, 90° turns, starts, stops | $9.99 | Extended Use |
| Studio33 Basketball 8, [Unity](https://marketplace.unity.com/packages/3d/animations/studio33-interactive-basketball-8-231179) | no count, not said if captured | $1,200 | Unity's |
| Basketball Actions / Basketball Avatars Actions, Unity | contents not said | $40 / $70 | Unity's |
| Basketball motion capture, [CGTrader](https://cgtrader.com/3d-models/sports/game/basketball-motion-capture) | 25 moves, 30 pictures/s | $50 | Royalty Free |
| Krikey basketball | 21 loops, no footwork | $18 | commercial |
| MoCap Online Mobility | 35+ / 122+ / 223+ clips: turns 45 to 180°, starts, stops, strafes; not basketball | $12.99 / $34.99 / $99.99 | up to 1M users or $1M revenue on the standard licence |
| Anderson Rohr pack 9, [Gumroad](https://andersonrohr.gumroad.com/l/mocap_pack9) | 23 clips, about 4 min, sensor suit, 60 pictures/s; dribbles, defence stance, layups | free | commercial, no resale as a pack |
| MoCap Online [to order](https://mocaponline.com/pages/custom-animation-services) | you own it all | from $150–200 a clip, studio from $5,000 a day | yours |
| Uppercut studio (Estonia) | suits, 7 × 7 m | €200 an hour | not read |

All Fab listings refused the reader. TurboSquid, Truebones, Reallusion and others had no quick footwork named.

## 9. Recording CJ or a friend

### Tools
| Tool | Needs | Pictures/s | Price | A sold game? |
|---|---|---|---|---|
| [Move One](https://docs.move.ai/knowledge/move-ai-pricing-plans-credits) | 1 iPhone, up to 5 × 5 m, 60 s a clip | 60 | $50 a month ($35 by the year), about 1,250 s | yes on Standard; Free and $15 plans no |
| Move Pro | up to 4 cameras in the $995 one-month trial (1,000 s); up to 12 on Pro | 120 on Pro | $995 / ask | yes |
| [Rokoko Vision](https://www.rokoko.com/pricing) | webcam or video | not said | $0 / 12 / 28 / 70 a month for 30 / 600 / 3,000 / 15,000 s | not read line by line |
| Rokoko Smartsuit Pro II | sensor suit | 200 | [$2,295 at a reseller](https://www.knoxlabs.com/products/smartsuit-pro-ii-standalone-size-l); [$4,495 with gloves and face](https://www.rokoko.com/products/bundles) | not read line by line |
| [Epic MetaHuman markerless](https://digitalproduction.com/2026/06/23/metahuman-gets-markerless-mocap/) | 1 camera, Unreal 5.8, Windows, 8 GB graphics card; marked experimental | not said | free | the article says free "including commercial use"; Epic's own terms not readable |
| OpenCap web | 2 iOS devices | 60 | free | no: "educational and research use only" (its code is Apache 2.0) |
| [Pose2Sim](https://github.com/perfanalytics/pose2sim) | 2 or more phones or cameras, set up by hand | the camera's; its README says under 60 costs accuracy on fast moves | free, BSD-3 | yes for the code; the pose model it runs was not checked |
| GVHMR (one video) | a computer with a graphics card | the video's | free | **no**: its licence says "We do not currently license other commercial uses, including general-purpose motion capture services and animation production for entertainment" |
| WHAM, TRAM (one video) | the same | the video's | free, MIT code | code yes; the SMPL body model they need sends commercial users to [Meshcapade](https://smpl.is.tue.mpg.de/faq.html) |

### Measured errors
| Tool | Movement | Error against markers | Source |
|---|---|---|---|
| Xsens suit | **45° running side cut** | knee 15.0° bend, 6.9° sideways, 12.6° twist; hip 13.2 / 9.4 / 9.6°; ankle 8.1 / 12.7 / 12.4° (middle values) | [Amsterdam UMC](https://pure.amsterdamumc.nl/ws/files/163474723/Concurrent-validation-of-the-xsens-imu-system-of-lower-body-kinematics-in-jump-landing-and-change-of-direction-tasks.pdf) |
| Theia, 8 matched cameras (price not public) | **90° change of direction** | ankle −10.9°, knee −8.3°, hip twist 12.1° | According to PubMed, [DOI](https://doi.org/10.1016/j.jbiomech.2025.112965) |
| Theia | **cuts in five directions** | knee 3.3 to 4.3° off, single values within about ±11.4°; sharper cuts worse | According to PubMed, [DOI](https://doi.org/10.1038/s41598-025-21143-x) |
| Theia | double side step, dribble | under 12.5° | According to PubMed, [DOI](https://doi.org/10.1080/02640414.2025.2497678) |
| OpenCap, 2 phones | side step cut (pooled in a review) | 6.1° | [PMC12954493](https://pmc.ncbi.nlm.nih.gov/articles/PMC12954493/) |
| OpenCap, 2 phones | walk, squat, sit to stand, drop jump | 4.5° joints, 12 mm hips | PLOS Comput Biol, pcbi.1011462 |
| OpenCap, 1 phone | walk, squat, sit to stand | 4.8°, 3.4 cm hips; its authors say it does not do jumps well | [arXiv 2603.24733](https://arxiv.org/pdf/2603.24733) |
| Pose2Sim, 8 made-up cameras | running | under 5.3°, but hip bend off by a steady 15° | [PMC9002957](https://pmc.ncbi.nlm.nih.gov/articles/PMC9002957/) |
| GVHMR / WHAM / TRAM, 1 video | everyday moves | whole body 126 to 276 / 185 to 355 / 168 to 222 mm off; feet slide 3.0 to 3.5 / 3.3 to 4.4 / 12.9 to 23.4 mm | table in arXiv 2611.29614 |

- **No measured error was found for Move One, Rokoko (video or suit) or Epic's tool, in cuts or in anything else.** One maker's blog reports "occasional foot sliding" and "slight joint drift during fast movements" for Move, with no numbers ([StraySpark](https://www.strayspark.studio/blog/moveai-mocap-without-suits-indie-animation-pipeline)).
- None of these papers gives how far a planted foot moves in a hard cut.

## 10. For a checker

| File | Where | md5 |
|---|---|---|
| ACCAD Male1Running_c3d.zip, Male2Running_c3d.zip, Female1Running_c3d.zip | https://accad.osu.edu/sites/accad.osu.edu/files/ + name | 4d96929c…, d6dbd069…, fececf1d… |
| ACCAD Male2MartialArtsStances_c3d.zip (D, E clips) and Male2MartialArtsExtended_c3d.zip | the same | d5f87674…, c711913e… |
| Football imuValidation.zip, 987 MB: player folders, `trial9.c3d` and so on | zenodo.org/records/3732988 | not taken |
| V-cut zip, 73 MB: `Participant_02/vcut/trial0122_measured_markers.trc` | zenodo.org/records/6949012 | not taken |
| Tennis c3d_files.7z, 1.76 GB: `vp1/vp1_Session 1_neutral 2_129.c3d` | zenodo.org/records/18683813 | 0dc9b7fd… |
| HDM05.zip, 2.51 GB | zenodo.org/records/25236053 | fa44577e… |

**Five best clips to open:** ACCAD `Male1Running_c3d/Run C16 - run turn right 135.c3d`; ACCAD `Male2Running_c3d/C13 - run turn left 135.c3d`; ACCAD `Male1Running_c3d/Run C24 - quick side step left.c3d`; football PP11 `trial9.c3d`; tennis `vp1_Session 1_neutral 2_129.c3d`. Strips of these and others are in `work/13-researcher/strips/`: top row from in front, bottom row from his right side, red is left, a dot is a foot counted as down.

**Numbers worth rebuilding first:** (1) Male1 C16: in 3.9, out 3.6 m/s, 130°, hips 74 cm. (2) Football PP11 trial 9: in 5.5, out 4.3 m/s, 180° (the hip markers alone will do). (3) Tennis: 200 pictures a second, and how far planted feet slide.

To run it again (numpy, scipy, pillow, ezc3d, py7zr):
```
python3 -I batch.py PREFIX BVHDIR files.c3d...     # one person at a time
node man.js GAME MANDIR BVHDIR/*.bvh               # GAME = clone of motion-oneshot at 2e70826
python3 measure.py MANDIR/*.json                   # --all for every step
python3 seconds.py NAME MANDIR/*.json
python3 strip.py OUT.jpg MANDIR/clip.json t0 t1 7 "title"
```
Other scripts: `window.py` (shuffles), `scan.py` (HDM05), `scan_tennis.py`, `scan_tennis2.py`, `rate_tennis.py`, `rate_tennis2.py`.

**Not checked:** how these clips look in the game itself; the strips are stick figures I looked at by eye, about 20 of the 505 clips. Whether trial numbers in the football set were always done at the asked effort. The tennis trials outside the 174. Terms of Rokoko and Uppercut line by line.
