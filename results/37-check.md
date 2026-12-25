# 37: a sprinter's legs, the check

1. The big numbers hold: I measured our three men and the recorded real runners again with my own scripts and got nearly the same figures.
2. By eye, before measuring: E still a distance runner, G a ball player running flat out with stiff feet, J the nearest to a sprinter in the legs. All three share an upright, jogging top half.
3. One published line is read the wrong way round: team-sport players do not fold the knee of the free leg 62 to 68 degrees as the other foot lands, but about 112 to 118. The same slip is in the track line beside it.
4. The table of our men shows the left leg only. The right foot of all three points a little further back, so "0% past 120" for way one is really up to 7% on the right.
5. Without R2 nothing changes, no foot goes into the floor in the sprint, and there are fewer leaps than before; but for way one a full turn round at speed is no smoother than before, and in all three men the heel can jump off its ankle for a moment in sharp turns.

## How it was checked
- Same man as the researcher: `motion-oneshot` a264572, the man at 3ff27cb. To get the three men I had to use the researcher's `men37.js`; the running, angles, floor and slides are my own (`work/37-checker/ruler.js` and the files named below). I read the researcher's measuring scripts only after the first table was rebuilt.
- **Not fully blind.** I had read `37-data.md` before the films, as the handbook says, so I could guess which letter was which. I did not open `lot.json`. The verdicts were pushed before any measuring (`work/37-checker/eye.md`), but one person's eye on strips, not CJ's.

## 1. What the eye says
Strips in `work/37-checker/strips/`, side and game camera, start, full speed, stop, one with the ball.

| letter | verdict | what gives him away |
|---|---|---|
| E | distance runner | the shin lies flat behind him, the sole looks at the sky, toes straight back |
| G | ball player running flat out | the foot stays square like in a boot; the heel comes up behind him, not under the seat; he reaches out with toes up before landing |
| J | nearest to a sprinter (the legs) | just after push-off the shin is still low and flat behind him |

Shared by all three: nearly upright trunk, and both hands held out in front of the belly as the legs pass. From the game's camera E stands out at once; G and J are hard to tell apart. The first three or four steps of the start look nearly alike in all three.

## 2. The brief's table, rebuilt: HOLDS UP, WITH A WARNING
`table.js`, `sides.js`; full speed, no ball, 10 s. Mine, with the researcher's in brackets.

| | steps/s | thigh ahead / behind | knee most | foot past straight down | past 120, left / right | foot most, left / right |
|---|---|---|---|---|---|---|
| B | 3.29 (3.29) | 56/31 (56/26) | 109 (110) | 43% (42) | 35 / 38% (35) | 172 / 184 (172) |
| one | 3.58 (3.59) | 64/37 (64/37) | 131 (131) | 34% (32) | 2 / 7% (0) | 122 / 134 (119) |
| two | 3.58 (3.59) | 66/38 (66/38) | 136 (136) | 42% (40) | 25 / 29% (23) | 146 / 147 (146) |

- **Warning, left leg only.** `legs37.js` measures the left leg and the data file does not say so. The order of the three men does not change.
- Time on the floor agrees for the new men (0.105 s). For B I get 0.114 against 0.102 with my own rule for "on the floor", which I trust less there than the game's own mark.
- **Warning, two rulers for the ankle.** "Ankle 145" (the Mediator's) and "178" (the tenths table) are both B. The first is the angle from shin to toe tip seen from the ankle, the second the tilt of the sole. Compare the tenths table only with the recorded people's, never with the brief's 145.

## 3. The recorded people: HOLDS UP
`people.py`, my own code on the same free recordings, without smoothing (nothing of them is saved here).

| | speed | steps/s | thigh | knee | foot past down | past 120 | foot most |
|---|---|---|---|---|---|---|---|
| sprinters, mine | 8.66 | 4.45 | 71/30 | 146 | 43% | 29% | 156 |
| researcher | 8.60 | 4.34 | 71/30 | 147 | 41% | 28% | 156 |
| distance, mine | 3.89 | 2.96 | 43/26 | 116 | 27% | 6% | 119 |
| researcher | 3.90 | 2.95 | 43/26 | 116 | 26% | 6% | 119 |
| speeding up, 7 to 9 m/s, mine | 7.22 | 4.68 | 65/37 | 137 | 38% | 25% | 145 |
| researcher | 7.14 | 4.56 | 63/37 | 135 | (not given) | | 145 |

- Pictures a second, from how fast the body falls: 59 for the sprints, 57 for the distance days, 29 for the one odd day. So 60 and 30 are right.
- The licence is as stated: CC BY-NC-SA 4.0, no commercial use.
- **A fact the data has but does not say aloud:** real sprinters' toes also point backwards, 28 to 29% of the time past 120 and up to 156. That is less than B (35 to 38%, up to 184), but not zero.
- Size: the recorded people have legs of about 0.78 m, our man 0.95 m. Longer legs step more slowly at the same speed, so 4.5 steps a second is not a fair goal for him.

## 4. The published table: ONE LINE DOES NOT HOLD UP
I opened two of the sources through PubMed.
- **Clark and others 2025** ([doi 10.3389/fspor.2025.1535798](https://doi.org/10.3389/fspor.2025.1535798), Table 1). Speeds, thigh (63 to 65 ahead, 34 to 36 behind; track 76 and 28 to 29) and foot at landing are copied rightly. **The knee is not.** The paper gives 62 to 68 for team sports and 49 to 53 for track, and says the team-sport knee is the *more extended* one. So its number is the inside angle (180 = straight). Folded, as this job counts, that is **112 to 118 for team sports and 127 to 131 for track**. This is my reading of the paper's words; its drawing of the angles I could not see.
- The same table has a line the data leaves out: as the other foot lands, the thigh of the free leg is 7 to 11 degrees *behind* straight down in team sports, and 11 to 15 *ahead* in track.

Our men at that moment (`otherknee.js`):

| | thigh | knee folded |
|---|---|---|
| team sports | -11 to -7 | 112 to 118 |
| track | 11 to 15 | 127 to 131 |
| B | 23 | 108 |
| one | 26 | 127 |
| two | 11 | 121 |

- **Basketball, first 5 m** ([doi 10.12659/MSM.953816](https://doi.org/10.12659/MSM.953816)): 4.16 and 3.67 steps a second, 0.13 and 0.14 s, copied rightly. The fast group was 7 men.
- The other published lines I did not open.

## 5. The first ten steps: HOLDS UP, WITH A WARNING
`ten.js`. 5 m after 1.43 s for all three: the same. Knee step by step, within 2 degrees from the second step on for one and two.
- **Warning:** the "8.0 steps a second" is the foot being put back, not a step, and it is counted in the "4.47 over the first 5 m". Without it, steps two to five give about 4.1. The first five steps are no quicker than B's, as the data says.

## 6. Feet, floor, leaps: HOLDS UP, WITH A WARNING
My own runs: other angles (30, 60, 120, 180), a tap of R2, weaving, 12 runs of each (`feet.js`), and a wild stick, 10 plays of 30 s for each man (`wild.js`).

| | standing foot moves most, stop / all else | lowest with the sprint on | leaps over 6 cm, wild | with the sprint on | worst |
|---|---|---|---|---|---|
| B | 7.3 / 3.9 cm | 2.00 cm | 380 | 326 | 28.1 cm |
| one | 7.3 / 3.9 | 2.00 | 179 | 144 | 12.9 |
| two | 7.1 / 3.9 | 2.00 | 163 | 94 | 9.1 |

- Slides and floor as the data says. Below the floor only after the sprint is over, in all three (to -2.85 cm for B and two, -1.33 for one).
- About half the leaps of before or fewer. **But not everywhere:** in a full turn round at speed way one leaps more than B (mine 11.8 against 10.1 m/s, 22 leaps over 9 against 12; the researcher's own table has 12.7 against 11.0). Way two does not (8.1).
- **New, not in the data: the heel comes off its ankle.** In sharp turns the distance from ankle to heel changes for a few pictures. Wild stick, by more than 3 cm: B 44 pictures of 36000, one 74, two 54; most 14.3, 6.9 and 8.7 cm. B has it too, so the new legs did not bring it in. Thigh and shin keep their length.
- Not repeated: the count of pictures in which the ball is helped (0 to 2 for B; 18 in the stop and about 40 in the turn of 90 for the new men). By the researcher's own figures the ball needs more help with the new legs.

## 7. Without R2: HOLDS UP
`same.js`: 10 plays of 45 s, with and without the ball, either hand: greatest difference 0, for one and for two. After a sprint has ended they may stop up to 0.44 m apart and in another resting pose, because the stride was at another point.

## 8. The plain run (question 5): HOLDS UP for "as he is"
Trial A7: foot past straight down 37% left, 35% right; most 150 and 152. F: 32 and 36%; most 153 and 139. The "mended" lines I did not rebuild.

## Not checked
The page itself (not opened, not built again); the mended plain run; the sources not named above; two men in contact.

## Against the conclusion
Opened only after everything above was pushed. The key: E is B, G is way one, J is way two.

| what it says | does the data support it? |
|---|---|
| B folds his knee like a distance runner and keeps his toes stretched long after the foot has left the floor | **Yes.** His 110 is even a little under the recorded distance runners' 116. |
| Both new men fold the leg more, lift the knee higher, take quicker steps | **Yes**, at speed. Not in the first five steps, where the steps are as before; it says so further down. |
| Both look like sprinters | **Partly.** An opinion on stills, and it says so. By my eye J does in the legs; G reads as a ball player running flat out, with a stiff foot. Neither look has CJ's word yet. |
| Real sprinters' toes point backwards "about as long as B's" | **Yes past straight down** (41 to 43% for both). Less so past 120: 28 to 29% against B's 35 to 38%. |
| Way two is nearer to real people in every joint | **Yes.** Mean distance over the tenths table to the people at 7.14 m/s, one against two: thigh about 11 and 6 degrees, knee 17 and 8, ankle 12 and 6. Those people are sprinters from a start, not players. |
| Way one's toes come up more than any real man's; every stride the same | **Yes** (ankle about 90 in mid-air, people 105 to 118). |
| Way two's toes go back 146 at most | **Yes**, left 146, right 147. |
| "Less behind" was not reached | **Yes**, and honestly said. B's thigh goes 31 back on the right, not 26, so the change there is smaller than it says (37 against 26). |
| A player's other knee is less folded than a sprinter's as a foot lands | **Yes, and this is right where the data file is wrong** (section 4): the data file's words "62 to 68 folded" against "49 to 53" say the opposite. The data line should be mended. |
| Way one and two "sit on the players' side" | **For how far the thigh swings, yes. Not for the moment the other foot lands:** there the free thigh is 26 and 11 degrees ahead, players have it 7 to 11 behind. Way two is like a track man there, way one further ahead than either. |
| The first five steps already match fast basketball players | **Yes, after a correction:** about 4.1 a second without the foot put back, against 4.16. The 4.47 is too high. |
| The ball needs a little more help | **Yes by its own figures** (not repeated). The cause is a guess, and it says so. |
| The plain run has the same hanging foot, and turning the ankle mends it | **The first half yes. The second** rests on the researcher's pictures; I did not rebuild it. |
| Small dips into the floor come from the recorded turns | **Yes:** none while the sprint is on. |
| If one must be picked, way two | **Supported** by the numbers and by my eye. From the game's own camera the two are hard to tell apart, so CJ's look there may not settle it. |

Left out of the conclusion: way one leaps more than B in a full turn round at speed; the heel that comes off its ankle in sharp turns (all three); the jogger's top half that all three share, which may still say "jog" to CJ whatever the legs do (a guess).
