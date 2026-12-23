# 13 check: does the data on recordings of quick changes of direction hold up?

For CJ, in five lines:
1. The main numbers hold up. I rebuilt them from the raw recordings with my own code, and the speeds, angles and lowness of the best clips came out the same within a few tenths of a metre a second and a few degrees.
2. The seconds are too kind. ACCAD's 68 s is about 47 s of moving, of which 29 s is turning; the rest is standing before a start or after a stop. Tennis's 99 s is about 31 s, with 1 s of turning.
3. The licences hold up: ACCAD, football, 90° cuts and tennis all say CC BY on their own pages. RoboMoCap says so too, but nobody has opened its movement yet.
4. Tennis is the weakest source: planted feet drift about five times as far as ACCAD's. The football set's feet, trunk, arms and head are made up, as the researcher says.
5. The one basketball pack does name jab fakes and jump stops, but nearly all those names end in "Loop", and no name says cut, shuffle or slide. Nobody has seen how they move.

Written by the checker, 23 December 2026. The first parts were written from `13-data.md` alone, before `13-conclusion.md` was opened.

## 1. Verdict, table by table

| Part of 13-data.md | Verdict | Why |
|---|---|---|
| A, free sources | **Holds up with a warning** | Every ACCAD, football and tennis total came out the same when I ran his scripts on fresh downloads. The seconds include standing still (section 3). |
| B, best clips | **Holds up with a warning** | Speeds, angles and lowness are right. The times are not the file's own times (section 4). |
| Football by trial kind | **Holds up** | Same middle values within about 0.4 m/s. One label is off: PP09 trial 9 has no half turn in it (0.68 s, 6° of turn). |
| What each source lacks | **Holds up for ACCAD and football** by clip name and by what I measured. HDM05 not checked. |  |
| Terms | **Holds up** | Opened again, section 5. |
| RoboMoCap | **Terms hold up, contents not checked** | huggingface.co refused me too. The page text I could read listed other actions (DR01 to DR12), not D45, D53, D54 or D55. |
| C, paid | **Holds up with a warning** for the rows I opened | Section 5. |
| Recording tools and errors | **Holds up with a warning** | Rows I opened match. Rokoko's page does not say whether you may sell what you record with it. |

## 2. The numbers I rebuilt

My own scripts read the markers directly. They use no game code, and I wrote and ran the ACCAD and football ones before opening the researcher's scripts. For tennis I read his rate scripts before I wrote mine.

| Clip | | In, m/s | Out | Slowest | Turn | On the step | Push |
|---|---|---|---|---|---|---|---|
| ACCAD Male1 C16 | researcher | 3.9 | 3.6 | 0.7 | 130° | 99° | 0.6 g |
| | mine | 3.8 | 3.6 | 0.7 | 129° | 101° | 0.6 g |
| ACCAD Male2 C13 | researcher | 3.3 | 3.0 | 0.3 | 137° | 135° | 0.5 g |
| | mine (other foot) | 3.1 | 3.0 | 0.3 | 136° | 136° | 0.5 g |
| Football PP11 trial 9 | researcher | 5.5 | 4.3 | 0.0 | 180° | | 0.7 g |
| | mine, hip markers only | 5.0 | 4.2 | 0.1 | 178° | 178° | 0.7 g |
| V-cut P02 0122 | researcher | 2.1 | 2.5 | 1.0 | 87° | 75° | 0.5 g |
| | mine, foot timed by the force plate | 2.1 | 2.6 | 0.8 | 87° | 76° | 0.48 g |

- PP11 trial 9 starts at 5.5 m/s at the hips. My 5.0 is the most in the half second before my foot-down, so the two agree.
- **Lowness.** Male1 C16: the waist markers drop to 77 cm, from about 104 cm when he stands (C1, C24). That fits hips at 74 cm on a man whose hips stand at 98 to 100.
- **A check from outside the video.** The V-cut set also holds force plate readings, which 13-data.md does not mention. Over all 30 cuts the measured push along the floor averages 0.44 g (0.32 to 0.59) and peaks at 0.83 g, with 2.0 g downwards. In the one cut compared above, the researcher's way of working out the push gives the plate's answer.
- **V-cut feet are steadier than table A says:** the ball of the foot drifts 0.4 cm (middle of 30) in the markers, against 1.3 cm on our man. Part of the slide in table A comes from my different foot rule and part from putting him on our man; I did not separate the two.

### Tennis: 200 pictures a second
- **Holds up, but the researcher's main proof is weaker than it looks.** Each row of the authors' table is one picture of the file (75 of 79 trials fit over .98, best at one to one). That shows the authors call a picture 5 ms. It does not measure it.
- A separate clue agrees. The authors give the moment of the hit in seconds. From the serve to the hitting hand's fastest moment I count a middle of 223 pictures per second of that time (205 to 256 by player). The hand may peak a little after the hit, so 200 fits and 150 does not. It is a rough test: a line through single trials gave no steady answer.
- My fall test settled nothing.
- **Feet.** In the same 174 clips I get a drift of 3.0 cm (worst tenth over 7.0), and 6.2 cm on the 25 hardest pushes. The researcher has 5.9 and 15.7 with a looser rule for "foot down". Either way it is bad: my rule gives about 0.6 cm for a typical ACCAD clip.

## 3. The seconds count standing still

His rule runs from the fastest moment before a step to the fastest after. For a start, the "before" is a man standing, so the wait is counted. For a stop, the wait afterwards is counted. I ran his own rule and then kept only the moving part: a start from the last moment under 0.5 m/s, a stop up to the first moment under it.

| Source | Researcher | Moving only | Turns | Stops | Starts |
|---|---|---|---|---|---|
| ACCAD | 67.6 s | **47.3 s** | 28.6 | 5.1 | 13.6 |
| Football | 70.7 s | **66.9 s** | 51.7 | 14.2 | 1.1 |
| Tennis, 174 clips | 99.0 s | **31.4 s** | 1.0 | 20.8 | 9.6 |
| V-cut | 24.7 s | all turns | 24.7 | 0 | 0 |

- The turns also include the run in and the run out. In ACCAD, the foot that does the work is down for 41.5 s in all kinds together, waiting included.
- ACCAD's list also takes in things that are not a change of direction: run to a crouch, crouch to a run, standing to a straight run, putting down a box. It is 18 turns, 7 stops and 17 starts, from three people.
- Only 9 of the 33 football cut files pass his rule (8.3 s). Nearly all the football seconds are half turns (45.2 s) and stops (17.2 s).

## 4. Mistakes and gaps

1. **Table B's times are not the file's times.** His script cuts off the ends where a leg marker is missing and starts the clock there. Add this to get the time in the ACCAD file: Male1 C10 2.18, C13 2.69, C14 2.14, C16 2.28, C17 2.22, C24 0.04, C25 0.81 s; Male2 C11 0.18, C13 0.38, C14 0.24, C16 (right 135) 0.27 s; Female1 C17 0.14 s. Example: the hard step of Male1 C16 is at 3.21 to 3.64 s in the file, not 0.93 to 1.36.
2. **Male1 C25 does not start inside the push.** The recording begins with him standing. The first 0.81 s were cut because the left ankle and heel markers are missing there. The hips and the other leg are recorded.
3. **"A few clips" with wandering leg bones is too mild.** By his own numbers the thigh or shin length wanders by more than 8 cm in 29 of ACCAD's 83 running clips, and by more than 10 cm in 16. Male1, called the best, has 11 of those 16, C16 among them (11.6 cm).
4. **Wrong file named.** The E clips (bounce, side steps, quick advance) are in `MartialArtsWalksTurns_c3d.zip`. The file he lists, `Male2MartialArtsExtended_c3d.zip`, holds four long forms and no E clip.
5. **"General" files were measured for Male2 only.** I ran the 40 for Male1 and Female1: no quick change in them, so nothing was missed.
6. **"One hard step" is generous.** In Male1 C16 the right foot brakes first (1.3 m/s of change), then the left turns him 101°, then the right finishes 28°. It is three steps, with one doing most of the turn.
7. **Not mentioned:** the football set also has jumps and kicks (trials 13 to 18). I did not measure them.

## 5. Terms and paid pages, opened again

| Source | What I read | Verdict |
|---|---|---|
| ACCAD | "licensed under a Creative Commons Attribution 3.0 Unported License", on its data page | holds up |
| Football, V-cut, tennis | Zenodo licence field cc-by-4.0 on all three. V-cut asks for data and paper to be cited. The tennis code is MIT | holds up |
| HDM05 | CC BY-SA 3.0, and "for research purposes", in the zip's own page | holds up, both lines are there |
| RoboMoCap | "The dataset is licensed under CC BY 4.0", in the README at 08155f6 and on the dataset page | holds up |
| BONES-SEED | under $1,000,000 a year; ends 30 days after passing it; results must be withdrawn | holds up |
| Animo on RenderHub | $69.99, 167 clips, FBX, motion capture, Extended Use, which names "Computer games and software". 2 jab fakes, 2 jump stops, 8 pivots, 4 spins, 11 defence clips | holds up |
| The same name on Unity | $69.99, no count, released August 2023 | holds up |
| Unity, other engines | allowed within its licence | holds up |
| MoCap Online to order | from $150 a clip, from $5,000 a day, "You own 100%", unless you choose to share the rights | holds up |
| Move One | $50 a month, commercial use allowed, 7,500 credits. At 6 credits a second that is 1,250 s; its second-generation models cost 12 a second and come with the $250 plan | holds up, with that addition |
| Rokoko | prices match. The page allows commercial use of its motion library and is silent on your own recordings | open question |
| GVHMR | does not license "animation production for entertainment" | holds up: not usable |
| Pose2Sim | BSD 3-Clause | holds up for the code |

- **Animo's names end in "_Loop"**: both jab fakes, both jump stops, all pivots, both spins. Whether the man travels or moves on the spot is not said.
- **Errors in cuts.** The Xsens figures match its paper's table; they are root mean square differences, middle value over people. According to PubMed, the Theia 90° figures (ankle −10.9°, knee −8.3°, hip twist 12.1°) match its abstract ([DOI](https://doi.org/10.1016/j.jbiomech.2025.112965)); the abstract says "multi-camera" and gives no count, so I could not confirm the eight cameras.

## 6. What I did not check
HDM05's movement, RoboMoCap's movement, any paid file, the other rows of table C, and the other error rows. I ran his scripts again on ACCAD, football trials 1 to 12 and the 174 tennis clips, but not on V-cut or HDM05. I looked at five of his strips; they show what he says. I did not look at any clip in the game.

Scripts and raw output: `work/13-checker/`. `raw.py`, `raw_fb.py`, `raw_vcut.py` (rebuilt numbers), `ten_rate.py`, `ten_rate2.py`, `ten_clip.py` (tennis), `split.py`, `starts.py` (seconds by kind). Recordings are not in the repo; paths in the scripts point to `/tmp/d`.

## 7. Against the conclusion

Written after the first parts were pushed, with `13-conclusion.md` open for the first time.

| His answer | Does the data support it? |
|---|---|
| Use ACCAD first; best clips Male1 C16, Male2 C13, C14, C11, Male1 C17, C10, C24, C25 | **Yes.** Whole body, steady feet, free to sell with. Check the leg lengths first: Male1 C16 and C17 and Male2 C11 are among the clips that wander by more than 10 cm. |
| "About 20 turns, stops and side pushes, in at 3 to 4 m/s" | **Partly.** 19 clips hold a turn that counts, and about a dozen of them come in at 3 m/s or more. The side pushes start from standing. The table's "about a dozen clips" is the right number for cuts at speed. |
| Football for the legs only, for limits and timing | **Yes.** It is the fastest set and the hip markers alone show it. There are 32 half turns, not 33. The 90° cuts are cut short, and only 9 files pass. |
| Open RoboMoCap before spending money | **Yes, as a next step.** The terms are right. That it fills the gaps is a hope, and he says so. |
| Tennis for timing and lean, not finished movement | **Yes.** 200 pictures a second stands. Of its quick seconds, only about 10 are first steps in motion in the 174 clips measured. The 1,086 trials that reach 2 m/s are from his own cleanness test, which I did not repeat. |
| 90° cuts for checking a method only | **Yes, and better for that than he says**, because it has force plates. They tell exactly when the foot is down and how hard it pushes. |
| Leave HDM05 | **The terms part, yes.** The movement part I did not check. |
| Low side to side, jab step and jump stop: nothing free opened | **Yes** for ACCAD, football and the 90° cuts. |
| "Roughly four and a half minutes in all, only ACCAD's 68 s whole body with steady feet" | **No, too high.** Moving only, it is about 2.8 minutes, of which ACCAD is 47 s. The 90° cuts (25 s) also have the body and steady feet, only slow and without head and hands. |
| Enough to copy single moves, not to teach a system | **Marked as a guess.** The lower seconds make it more likely, not less. |
| Animo pack is the only one that names jab fakes and jump stops; look at the preview first | **Yes** for its names and terms. That no other pack names them rests on his search, which I did not repeat. |
| Don't record a friend yet | **Partly.** No measured error was found for the cheap tools, which means unknown, not bad. The 3 to 15 degrees are for other, dearer systems. |
| A paid studio is the only way to get feet as good as ACCAD's; €200 an hour in Estonia | **Not for the €200 studio.** It uses suits, and he says himself that suits are weaker at the floor. Only the camera studio, from $5,000 a day, fits that sentence. |

**In one line:** the order (ACCAD, then look inside RoboMoCap, football for limits, tennis for timing) is supported. The amount of material is overstated, and the paid and recording advice rests on pages, not on movement anyone has seen.
