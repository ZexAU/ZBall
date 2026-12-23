# 17 verdict: should a set move carry the man through a hard change?

For CJ, in five lines:
1. Yes for the 180, as the next thing you steer. No for "every hard change": starts and cuts to the side already work in Trial A, and the hard stop and side to side have no finished recording to use.
2. It will give you the leg that kicks down. It will not make him quicker: with a key it is about even with Trial A alone, with a thumb stick it is now about 0.25 s slower. That must be mended before you judge it.
3. The two readers are closer than they sound. Both let him go when he has halted on the foot. They differ in whether the 180 is ordered by a rule or found by the search, and nobody has tried the second.
4. That trial is cheap: the 180 is already in Trial A's man, but one line hides it from the search. Open that line first, then decide whether a set move is needed.
5. Your 15 and 70% hold for the quick 180s. Tie them to the body: free while the leg is in the air and not yet reaching for the floor, held until he has halted.

Written by the referee, 23 December 2026. No new trial. I read both readers' files, 11, 13, 14, 15 and 16 with their checks, 12's conclusion and check, 08's conclusion and check and the part of its data on delay, and some scripts, output and strips of 14 and 15. "15-check 3" means `results/15-check.md`, part 3. Where a check corrects a number, the check counts. **My sum** is arithmetic, in `work/17-referee/sums.py` with its output beside it. **Guess** is a guess.

## 1. What both agree on

- **The missing leg is real.** Thrown back at a run, Trial A's man stands upright with his feet together for about 0.4 s while he drifts on (11-check, "What I saw").
- **The recorded 180 looks right.** "It reads as a real plant" (15-check 1). That was judged from still pictures.
- **How he moves over the planted foot must be recorded.** A smooth curve in its place left the recording by 7 and 20 cm and spoiled the balance (16-check 6).
- **He is free again at the halt**, not at a fixed percentage. In the deep 180 the halt comes at 43 to 51% (15-check 2).
- **A plain fade is out,** both ways: feet skate, and on the way out a hand flies (14-check 3, 15-check 4).
- **Head and arms stay ours all the time.** After the halt the search picks the next move, and the foot must stay put until the next one lands. Those last two have never been built together (15-conclusion 3).
- **Starts stay with Trial A.** So does the hope for side to side: neither has a recording for it.
- **The stick must be heard from its first movement,** and CJ's own thumb should be recorded.

## 2. Where they disagree

| | Point | Who is right by the findings |
|---|---|---|
| 1 | Is the set 180 late? | **B today, A probably after the mend** |
| 2 | Hold the whole move, or only the foot? | **Mostly the same thing; A's version is safer** |
| 3 | Can the search find the plant by itself? | **Not known; the signs are against it** |
| 4 | Side to side: does the set move miss the next throw? | **Half right, B** |
| 5 | How many recordings does it take? | **Not known; B's 23 is probably too high** |
| 6 | Hard stop, 135, 90 | **A's narrow list is right** |
| 7 | Repeats, and two manners in one man | **Not known** |
| 8 | Players disliked recorded turns | **A hint for B, no more** |
| 9 | He needs more room | **Both took over a sum that the steered man does not show** |

### 1. Late
- Measured, middle of 16 throws: back under way after 1.14 s against 0.91 s for Trial A alone with a 0.1 s stick, and 0.82 against 0.87 s with a key (15-check 3).
- The code fits the likely cause. The 180 is asked for only when the stick is more than 70% over (`work/15-researcher/a-set.js`, `mag > 0.7`). Until then the ordinary search hears a stick that is dying away.
- **A better mend than A's:** at the very first movement a throw back looks like letting go. So let him run on unchanged until the stick passes the middle, about 0.05 s, and start then. *My sum:* under way after about 0.87 s, 1.55 m further on the old way (Trial A alone 1.52), and at 3.5 m/s still about 0.13 s later than Trial A. So expect "even", not "quicker".
- A warning for both: "the leg starts out after 0.04 or 0.32 s" is the moment the 180 **begins to play**. The code may enter it up to 0.13 s before the leg passes the hips. It can't be laid beside topic 14's 0.17 s, which measures the leg itself.
- **Cheapest trial:** change that rule and run `work/15-checker/why.js` again. No page needed.

### 2. Hold the move, or hold the foot
- **He can leave at the same moment in both:** the halt. B's sum of 0.1 to 0.2 s less lock is correct, but it is only the time between 15% and the landing, when B does not let him go anywhere else either. The leg still comes down.
- What B really adds is choosing, at the landing, what the plant turns into. In the 180 on the page the hips are already turned about 90° by then, in the other whole-body one about 47° (15-data 1, 16-data 4). So there is little left to choose in the first. B says this is a guess.
- B's 10 cm of aim holds when it is eased in from 0% to the landing (16-check 6). Begun after 15%, only 0.05 to 0.18 s are left (my sum). Nobody tested that.
- **B is right that a hit should cost him one foothold and not a plan.** The trial already gives the move up at a hit (15-data 5).
- **Cheapest trial:** none now. It only matters if 3 goes B's way.

### 3. Can the search find it
Nobody tried it. Topic 14's brief asked for it (14-check 5), and topic 15 hid the 180 from the search on purpose (`a-patch.js`, line 15).

| Sign | Speaks for |
|---|---|
| The pool has one upright running turn-round (11-check, table 5), so he had little to find | B |
| The search **did** use that one in all five throws listed, among 5 to 7 pieces, and still stood up first (11-data 3, "W then S"). It is a slow turn with hips that hardly sink (16-data 1), so this is not proof | A |
| The 180 fits the jog at a cost of 5.8 to 7.1 (`a-plain.txt`). Over 6 was called poor (11-data 5). Such changes do happen, but the search avoids them | A |
| The search looks again about 8 times a second, so it may leave a plant half way | A |

**My reading:** without a wish for a plant and a hold, he will not plant reliably. With both, B's idea is nearly a set move without a list.
**Cheapest trial, and the first to do:** open that one line, switch the ordered 180 off, and run the same 16 throws. Count how often a foot comes down ahead of him and he stays on it to the halt. 14 of 16: B's way. Under 10: A's. Between: add B's wish and hold, and count again. (B's own limits.)

### 4. Side to side
- B is right that a **second set 180** can't start before about 1.1 to 1.4 s, and that about half of random throws become one (15-check 5).
- But the next throw is not lost. In the ten-throw runs, 22 of 57 set moves were left at 70% because the stick had changed again (`a-many.txt`, way B). *My sum:* with a key, a second throw 0.45 s after the first has him under way the new way about 0.35 s later, from the same plant.
- **Against the claim, and named by neither:** after ten throws he needed 1.02 to 1.16 s to be under way (15-data 7). Trial A alone needed 0.37 to 0.73 s after its side to side (11-check, "Then held"). The sticks were not the same, so this is a warning, not a result.
- B's own way does not solve it either. A plant at low speed needs a low recording, and none was opened (13-conclusion).
- **Cheapest trial:** the same ten throws through Trial A alone and with the 180.

### 5. How many recordings
B's 18 for the moves and 23 with starts is honest arithmetic on B's own choice of kinds. Three things pull it down: starts are not needed, some cuts already work, and in real men the braking steps take off much of the speed before the leg goes out (half or more in two recordings, 16-data 4). One recording could then serve several speeds. But nobody has built those braking steps. Without them, going from 4.5 m/s into the 180 on the page left the leg up to 29 cm short on the jogger (14-data 5).
**Cheapest answer:** a few minutes of CJ's own stick, counted by kind of throw.

### 6. Which changes
- **135:** the join works on the jogger, with jumps of 12 to 17 m/s at the worst moments in two of three (14-check 4). Second in line.
- **Cut to the side:** "reads as a real cut" in Trial A (11-check). Leave it.
- **Hard stop:** the halt of the recorded one was never measured (14-data 5). Not ready.
- **90 at a run:** three recordings (B, from 13-data 3), nothing tried. Trial A's cut covers it for now.

### 7. Repeats, and two manners
Neither has a finding. The middle of the move is the same picture each time (15-check 4). **Only CJ can settle it:** five minutes on one page.

### 8. The test with players
Players found recorded turns harder to control, and watchers found them the most natural (08-data, table 3). But the quick one was quick mostly because its makers set the turning limit, and the slow one belongs to their clips (08-check). It says "let him steer it", which both want.

### 9. Room
"0.4 to 0.5 m longer" is a sum that assumes braking at 6 m/s² first (16-check). The steered man with a key ran on only 1.31 m at 4.7 m/s (15-check 3). The game's own body needs 1.57 m at 4.5 (16-check 3). He pays with a harder push than a real man: real men needed about 2.1 m (16-check 7). So this is a choice between short and true, not a fixed price.

## 3. The claim as it should stand

> **When he is thrown back at a jog, a recorded 180 carries hips, trunk, legs and place. He can leave it until the leg reaches for the floor (about 15%), and again from the moment he has halted on the foot (57 to 75% in the quick ones). Our calculations hear the stick, bring him in on the right foot, hold the planted foot on the way out, and move head and arms throughout. A hard hit ends it. Everything else stays with Trial A. The 135 may follow once the 180 has passed CJ's hand. Whether a rule orders the 180 or the search finds it is open, and is the first thing to try.**

Taken out: "every hard change", starts, cuts, and the fixed 70%.

## 4. The 180, part by part

Marks in the one on the page (ACCAD Male1 C17, 0.83 to 0.88 s): leg out 0%, foot lands 37%, halt 69 to 75%, push foot lifts 100%.

### The way in
| Two ways standing | What speaks for it | Against it |
|---|---|---|
| **Wait and join** (on topic 15's page): he runs on until the 180 fits best, at most 0.4 s, then it plays and the leftover dies out | The **only** one tried on Trial A's man. Planted feet slide 0.5 cm at most (`a-plain.txt`, `a-many.txt`). Reads as a real plant | The wait is what a hand would notice (15-checker's `seen-first.md`) |
| **Mixed last step** (B on topic 14's page): the last jog step is blended with the recorded step, braking and foot spot worked out | On the jogger the leg goes out after 0.16 s, 0.20 at worst | Never tried on Trial A's man. A hand flips in 12 of 100 throws (14-check 3) |

**Best now: wait and join.** Reader A wants to build the mixed step first. The findings don't ask for that: the halt comes after about 0.64 s one way (key, my sum) and 0.63 s the other. Mend the stick first. Let CJ's eye choose between them later, on one man. How sure: fairly, on time and feet; not on looks.

### Before 15%
Let the **search** loose at once (B on topic 15's page): under way in 0.16 to 0.40 s (15-check 5 and 7). Sure for a key. For a thumb the window is only about 0.05 s today (15-check 3). Keeping it open until the foot lands is the other choice, but he then gets going later (15-data 1; one play a case, on the jogger).

### The way out, from the halt
| Two ways standing | Looks | Numbers |
|---|---|---|
| **The search** (B on topic 15's page) | Low, long, gone at once | At 3.5 m/s after 0.4 to 0.5 s; the foot slides up to 30 cm |
| **Worked-out step** (C) | Stands up first, then goes | Mostly 0.8 s; the foot slides 0 to 3 cm |

- **To run off:** the search's movement with the foot held. The best idea, but untried, and holding may be what makes him stand up (15-check 7).
- **To stop:** the worked-out step. Sure: with the search he freezes in a lunge (15-check 1).
- **Straight back:** the recording runs on. Sure.
- **To the side he was not turning to:** nothing recorded was found in ACCAD (15-data 3). Expect it to look weakest.

### Who has which part
| Part | Way in | Held | Way out | How sure |
|---|---|---|---|---|
| **Head** | Ours | Ours, turns to the stick | Ours | Sure for balance; looks untried on Trial A's man |
| **Free arm** | Ours or recorded | The same, hung on the recorded chest, eased in slowly | The same | Fairly |
| **Ball hand** | Ours | Ours; the hand on the inside foot's side, one bounce | Ours | Sure that it must be ours; never seen |
| **Trunk** | Leftover dies out | Recorded; 5 to 10 cm of lean when the stick goes to the other side, where the head alone shows nothing (15-check 7) | Search | Fairly; lean tried on the jogger only |
| **Hips' height** | Eased over about 0.35 s | Recorded; lower is safe, higher is not | Search | Fairly |
| **Kicking leg** | Recorded | Recorded; its spot can move about 10 cm together with the body, chosen early, fixed at the landing | Held by us until the next foot lands | Fairly for the aim; the hold with a low start is untried |
| **Other foot** | Held by us while he stands on it | Recorded: it turns on its toe, so do not pin it | Search, or worked out for a stop | Fairly |
| **Body's place** | Trial A until 0% | Recorded | Trial A | Sure over the planted foot |

All changes on top of the recording share one budget: eight middling ones together made him fall over his foot (16-data 2).

## 5. What is still missing

**Recordings**
- A whole-body 180 at about 4 m/s. The fast ones have no trunk or arms (14-data 1).
- A low side to side, and a push to the other side out of the halt.
- RoboMoCap lists 21 minutes of sharp cuts and nobody has opened it. Its host, huggingface.co, is on this workspace's list of allowed addresses today, so the next job can try. I did not.
- The 180 in use has a wandering leg length (13-check 7) and an inside foot drawn 6 to 10 cm too high (16-data 1). Male2 C16 has the cleanest feet and is worth trying beside it.

**Calculations, in this order**
1. The 180 findable by the search (section 2, point 3).
2. The stick heard from its first movement.
3. The planted foot held while he goes off low.
4. Braking steps that arrive with the right foot and speed.
5. A gentle pull back to his line; he drifts up to 2.8 m in ten throws (15-check 5).
6. A rule for a blocked way before the leg goes out.

**Then the page for CJ:** three men behind letters, with a pad: Trial A alone; the best version where the search finds the 180; the ordered 180 with its stick mended. He is not told which is which.

**Questions only CJ can answer**
1. If the 180 looks right but is no quicker than now, and a touch later to full speed, is that a good trade?
2. How low should he go? The one on the page is upright (hips about 83 cm). In the same throws Trial A alone went as low as 66 to 82 cm, so this 180 adds the leg, not the sink. The football one goes to about 69 cm.
3. Should he stop short, as in a game, or run on about 2 m from a jog, as real men do?
4. If the ball is in the wrong hand, should he change hands first, or turn the other way?
5. May a trial page save a few minutes of your stick?

## 6. Suggestions

**Keep**
- Record CJ's thumb (both readers, separately). It answers points 1, 4, 5 and 7 better than any script. Do it on the next page he steers.
- Clips in the pool without new rules as the first step (B), and the same rival on CJ's page (A).
- Marks tied to the body, and each move carrying its speed at the landing (A).
- "The latest stick counts" while he is held, and a hit frees the foot (B).

**Drop**
- Set moves for starts and side cuts, and B's list of 23.
- Building the mixed last step before anything else (A).
- Choosing at the landing what the plant becomes (B), unless the search turns out to find plants.
- Using "0.4 to 0.5 m longer" as a known price (both).

## 7. How sure, and what I did not check

- **Sure:** the times in 15-check, the marks of the 180, that it was hidden from the search.
- **Fairly sure:** that the claim must shrink to the 180, and that the late start can be mended.
- **Guess:** that the search alone will not plant reliably.
- **Nobody knows:** how any of it feels. No thumb has touched it.
- Nothing was rebuilt or steered by me. I looked at five picture sheets: 14's side strip and moment 2 of its page, 15's 180 and its ways out, the check's plain 180.
- Seen by accident: commit titles, and the names of files of other topics in a folder list. I opened none of them.
