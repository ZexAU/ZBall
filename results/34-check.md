Setup took 1 minute before checking began; the check took 13 minutes.

1. Met. A man who guards with a hand up, and jumps, now has his arm on his body all the way: going up, in the air, landing, and back into the stance. Before, the arm stood up to 32 cm over the base of his neck.
2. Not covered by this build: after a layup the shooter's own arm still comes right off his body as he lands, about 0.1 s, up to 29 cm. It happened after at least 22 of the 24 layups in four bot games, the same before and after. CJ can see it from his everyday camera.
3. The drawn hand is lower than the hand the game reckons with by more than 5 cm nearly always, but it was before too: on the floor half of the time by 13.6 cm or more (was 12.6), in the air by 7.1 (was 11.4). The worst tenth on the floor grew from 14.6 to 19.7.
4. Something nobody asked for: a man who lets a pass go, with no hand up, now and then swings that arm out and up to shoulder height before it comes down. Once in four games of 1v1 and 2v2, twice (four arms) in 2 minutes of 5v5.
5. The play is the same to the last digit: five whole bot games, every picture's ball and men and the whole log equal.

Versions: build af7eeefd, before 27dc8bd9. Between them only M204 touches the game's code (`git log 27dc8bd..af7eeef`: two other commits, both notes). Everything below compares the two real versions, not the switch, except where it says so. Scripts, printouts and pictures: `work/34-checker/`.

"Over the neck" means how far the shoulder joint is drawn above the base of the neck. At rest it is about 11 cm below it. "Picture" is 1/60 s.

## Findings, the worst first

**1. After a layup the shooter's arm is off his body as he lands (not new, not touched).** `node land.js`: in the four games his shoulder was over his neck on landing 27 times, 19 of them by 17 cm or more, mostly for 5 or 6 pictures (0.1 s), the longest 22. The numbers are identical before and after. I traced 24 of them back (the four games' joints): 22 follow a layup let go about 0.28 s earlier, 2 follow a dunk. There were 24 layups. No jump shot does it: the shoulder stays 5 to 8 cm under the neck through the follow-through in three games (the few higher readings in game 1v1-11 are one shot at picture 11097, up to 4.5 cm over).
Why: the hand is held where the layup left it while the body sinks into the landing, and the shoulder makes up the difference. The build leaves it out on purpose: `skelUpHand`, `src/skeleton.js:76`, skips the hand that has the ball's marker, a jump shot and a dunk's own arm.
Pictures: `pics/follow-through.jpg` (8188 to 8192), `pics/game-camera-layup.jpg` (the game's own camera), `pics/1v1-worst-after.jpg` (first four). The task's "Passes if" is about guarding, so this does not fail it. It is the same fault CJ described, on another arm.

**2. An arm that nobody raised swings up as a pass is let go (new).** 2v2 seed 12, pictures 12282 to 12289, `pics/let-go-12283.jpg`: Blue 1 has thrown a chest pass. Before, his hand drops to his side. Now it goes out to the side at shoulder height first, up to 71 cm from where it was drawn before and 56 cm higher, for 8 pictures (0.13 s). In 5v5 seed 11 the same at 3916 (two men, 119 and 135 cm) and 6582 (one man, both hands, 71 and 57 cm); I only counted those, I did not look at them. `node swing.js`. Likely the new `skelLower` (`src/skeleton.js:253`), which takes any hand that was asked to be somewhat above the shoulder as a raised one and brings it down "round the front". That cause is my reading of the code, not proved.

**3. Drawn hand against reckoned hand.** Table C. By the Spec's 5 cm line the hand is off in 98% of the pictures on the floor and 76% in the air, lower in nearly all of them. That was 99% and 99% before, so the old floating arm did not reach the asked place either. In the air it is closer now; on the floor the middle is 1 cm worse and the worst tenth 5 cm worse.

**4. Two hands at a loose ball or a rebound stay on the body, and fall further short of the ball in 1v1.** Shoulder over the neck: at most 25.3 cm before, never after (four games). Half of the hands were 15.2 and 12.9 cm or more short in the two 1v1 games, now 20.6 and 19.4: up by 36% and 50%. The reason is plain: the shoulder used to make up the difference. In 2v2 hardly any change (13.4 to 14.2, 22.3 to 22.7).

**5. When a dunker's role changes in the air, his whole body still drops for one picture (not new).** 2v2 seed 11, picture 2086 and 12633; seed 12, picture 9820; `pics/swap-2086.jpg`. The body is drawn about 53 cm lower for one picture and comes back. Before, the arms stayed up at the rim, off the body; now they drop with it. So the shoulder's jump in a picture went from 24 to 58 cm there, though the fault is older than this build.

**6. Close up the raised arm sits on top of the shoulder with a visible edge.** `pics/person-close.jpg`: the round end of the upper arm shows at the corner of the chest, it does not blend in. It touches the body in every one I looked at. From the game's own camera (`pics/game-camera-guard.jpg`, cut from 2560 x 1440) it shows as a small notch at most.

**7. He lands straighter while the hand is still up.** Same jump, 0.1 s after landing (`pics/person-jump.jpg`, 1096): before, deep in his knees; now nearly straight, and he sinks into the stance as the arm comes down. This is what the Spec asks for (stretch, then down), but the landing itself gives less.

## As a player (`node person.js`; Blue 1 on the pad, 1.90 m; my own cases)

| Case | Shoulder over neck, most, before > after | Hand asked down until back in the stance, s | Most the hand moves in one picture, cm |
|---|---|---|---|
| A shot goes up, he stands still | 11.4 > -2.1 | 0.02 > 0.17 | 145 > 68 |
| A shot goes up, he jumps | 26.2 > -2.1 | 0.18 > 0.18 | 146 > 68 |
| He jumps with no shot | -0.6 > -2.2 | 0.33 > 0.33 | 147 > 68 |
| No shot, jumps twice | -0.6 > -2.2 | 0.35 > 0.35 | 148 > 68 |
| L2 held, shot, he jumps | 29.8 > -2.1 | 0.20 > 0.20 | 146 > 68 |
| Jumps while running sideways | -1.6 > -2.3 | 0.30 > 0.13 | 126 > 37 |
| Jumps late, the ball has gone | 11.3 > -2.1 | 0.35 > 0.35 | 147 > 68 |
| Off the ball, right stick up, held | -1.5 > -2.2 | 0.02 > 0.15 | 147 > 54 |
| Off the ball, stick up 3 pictures only | hand never gets up | - | 103 > 100 |
| Off the ball, stick up, let go, up again | -1.5 > -2.2 | 0.02 > 0.15 | 147 > 73 |
| Off the ball, stick a little to the side | -1.5 > -2.2 | 0.02 > 0.15 | 147 > 54 |
| Off the ball, stick up, jumps, walks | 5.1 > -2.2 | 0.35 > 0.35 | 134 > 75 |

- Nothing keeps him waiting: the hand is up in the same 0.07 to 0.10 s in the cases on the spot.
- The hips moved up to 20 cm in one picture on landing (32 with L2), now at most 5.
- What still jumps: as the hand starts, it goes from his side to in front of him in one picture (68 cm; before too, hidden behind the bigger jump down). A quick tap of the stick (3 pictures) still lets the hand drop in one picture, 100 cm.
- Looked at from in front and the side: the jump, the jump with L2, the jump while running (`pics/person-*.jpg`). The others are only counted.

## Tables

**A. Every arm drawn up, four whole games (1v1 and 2v2 with bots, seeds 11 and 12, 5 minutes on the clock each, 79 416 pictures).** Per game `read-<game>.txt`. Up: the palm more than 37 degrees above the shoulder, before or after. Holds up.

| What the arm is doing | Arms | Over the neck by more than 1 cm, before > after | Highest, cm, before > after |
|---|---|---|---|
| One hand up at a shot, on the floor | 2962 | 2390 > 193 | 31.8 > 2.4 |
| One hand up at a shot, in the air | 2557 | 105 > 3 | 11.8 > 1.3 |
| Hands up at a dunk or layup | 1284 | 237 > 1 | 13.7 > 1.1 |
| Both hands at a loose ball or rebound | 613 | 171 > 0 | 25.3 > -1.1 |
| Both hands, other | 633 | 61 > 0 | 15.3 > -0.2 |
| Coming down, or the free arm | 3516 | 114 > 18 | 32.8 > 2.4 |
| Jump shot and follow-through | 5615 | 13 > 11 | 16.7 > 4.5 |
| Dunker's own arm | 1038 | 0 > 0 | 0.9 > 0.9 |
| Hand with the ball's marker (layup landing, high catch) | 1291 | 223 > 198 | 28.6 > 28.6 |

The 193 left on the floor are 1 to 2.4 cm over, with the trunk leaning; they look like one body.

**The worst ten looked at**, one a raise, in a 1v1 and a 2v2 (seed 11), before and after: `pics/1v1-worst-before.jpg`, `1v1-worst-after.jpg`, `2v2-worst-before.jpg`, `2v2-worst-after.jpg`. Before: a loose arm beside or over the head in all twenty. After, in 1v1: seven layup landings (four plainly off, 20 to 21 cm; three 9 to 10 cm), three high catches (3 to 8 cm). After, in 2v2: two layup landings (19 and 9 cm), one hand still up after a dunk (10 cm), the other seven are fine, 2.3 cm or less. No guard is among those that are off. One of the twenty (4721) is hidden behind the basket from in front; seen from the side only.

**B. Rebounds, both hands up at a dunk, follow-through: is a shoulder off?**

| | Before | After |
|---|---|---|
| Rebound, both hands | yes, to 25 cm | no |
| Hands up at a dunk or layup | yes, to 14 cm | no |
| Jump shot's follow-through | no, but for one shot | no, the same one 4.5 cm |
| Layup's follow-through | yes, to 29 cm | yes, the same |

**C. Drawn hand against the asked hand, one hand up for 0.2 s or more** (`land.txt`; the four games). Holds up with a warning: "asked" is the palm the drawing is given from `defArmAt`, not a second reckoning of my own.

| | Pictures | Lower by over 5 cm | Half, cm | Nine in ten, cm | Most, cm |
|---|---|---|---|---|---|
| Floor, before > after | 2298 | 99% > 98% | 12.6 > 13.6 | 14.6 > 19.7 | 18.5 > 31.2 |
| Air, before > after | 2017 | 99% > 76% | 11.4 > 7.1 | 13.9 > 10.2 | 16.6 > 28.3 |

**D. What else changed**

| | |
|---|---|
| Play, 5 games incl. one 5v5 (`play.txt`) | equal: state of every picture, box score, log |
| Regression: headless with the switch on and off, browser with it on | same as the baseline |
| Checks run on the build: pose, snapshot, replay (one of three), shot live and compare, dunk path, gather, gather steps, dribble scale, crossover, reference, bugroots | all passed |
| Men with no arm up for half a second, drawn more than 0.1 cm differently | 1319 of 210 347 in the four games (0.6%): pokes and hands just coming up, arms held out level at a runner (`pics/two-hands.jpg`: the free elbow and the trunk differ), and finding 2 |
| Feet | ankles drawn over 0.5 cm elsewhere 35 times in the four games, most 12 cm |
| Hand moves over 40 cm in one picture, right hand, near a raise | 199 > 72 in the four games |

## Not checked
Online play with a guest on screen, `?man=new` (read only: his jump and L2 go through the same drawing, `src/newman/newman.js:234`; not run or looked at), other body sizes with my own code (the build's `tools/hand-up.js`, run once, passes for 1.75, 1.90 and 2.11 m), opening the game again and using the slider, and the rest of `npm run check`.

## Against the Results
Written after everything above was pushed; nothing above was changed.

**Agree**
- The shoulder on the ball: their table comes out the same when I run their tool, and my own cases give the same (26 and 30 cm over the neck before, 2 under after, 1.90 m).
- The play: regression the same with the switch on and off. My five whole games on the two real versions say the same.
- The hand comes down in about 0.18 s, and its first picture on the way up still jumps (they say 0.7 m, I have 68 cm).
- The drawn hand was never on the reckoned one, and on the floor it is now a little lower, in the air closer. Their numbers and mine are close (nine in ten under 17 before, 23 after; mine 15.6 and 21.0 for a hand that has been up 0.2 s).
- On landing with the hand up he does not sink at first: they say the hips rise about 3 cm; that is my finding 7.

**Differ, or missing there**
- "The shoulder over the neck in 0 of 799 after" is true of their two minutes. In four whole games a guard's shoulder is still 1 to 2.4 cm over the neck in 196 of 5519 pictures of one hand up at a shot. It looks fine; the zero does not hold for longer play.
- "The trunk moves under 9 cm a picture in every case" is true of their nine staged cases. In whole games it moves more: over 10 cm in a picture for the raised shoulder 253 times near a raise (518 before), the worst when a role changes (finding 5).
- They do not mention the layup's landing (finding 1), though the code says a hand with the ball is left out.
- They do not mention the arm that swings up as a pass is let go (finding 2).
- "No jump of a bot looked at, only counted": I looked at bots landing with the hand up and at the worst ten; they are fine.

**What I missed above:** the trunk bends away from the raised hand, where the Spec says it leans to that side. They say so themselves. It is in the pictures (`pics/person-jump.jpg`, 1052 to 1096), and their reason is right: a bend the other way would lower that shoulder. Whether that is what was wanted is the Mediator's to say.
