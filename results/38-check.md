Setup took 1 minutes before checking began; the check took 22.

1. Met. In every layup, pass and tap tried, the arm stays on the body, and nothing new goes where nobody sent it. The play is the same to the last digit.
2. Layups: the shoulder stood over 3 cm above the base of the neck after 30 of 46 layups before (worst 23 cm), after 0 of 46 now. In 1v1, 2v2 and 5v5.
3. A hand up for 3 pictures only: it fell 100 cm in one picture before, now it goes down over about 5 pictures. The most in one picture is now 53 cm, and that is the start of the raise, as before.
4. Nothing asked for comes down too early: dunk, catch, rebound and hand up were followed picture by picture against the version before.
5. Left over, all as in the version before: some jump shots let go just as he lands still pull the shoulder off (7 of 156, up to 35 cm), and in 5v5 a hand let go just under the shoulder still snaps down in one picture.

Build 9ef7801e, version before ff5100a4 (main). Judge: **met**. "Counted" below means numbers from the drawn joints; "looked at" means pictures. I wrote my own scripts and did not open the earlier check or its scripts, so its `land.js` and `swing.js` were not run: my counts are not the same counts as line 1's.

## Findings, the worst first

1. **Some jump shots still take the shoulder off the body as he lands. Not new, and not in the Spec.** The task's "Known" says no jump shot does it. 7 of 156 bot jump shots do, the same 7 in both versions: 11 to 35 cm over the neck, on the floor. Example, 2v2 seed 24, picture 6406: he is down and low, lets the ball go, and for about 0.2 s the shoulder stays at 1.63 m while the base of his neck is at 1.32 to 1.53 m. The rule leaves every jump shot out (`hands.gone` needs `lastRelease.finish`, `src/skeleton.js`, `drawSkeletons`). A person's ordinary jump shot from standing or from a walk did not do it at any of 13 hold lengths (highest 8 cm under the neck). `node jumper.js`, list in `work/38-checker/jumper.txt`. Counted, not looked at.
2. **5v5: a hand let go just under the shoulder still snaps to his side in one picture.** 11 times over 45 cm in 9 minutes of 5v5 (most 69 cm; 20 times before, most 145). Example, seed 31, picture 6148, man 3, left hand: 1.47 m to 0.79 m in one picture. Cause, read: `skelLower` brings a hand down only if it was a hand up or was drawn over the shoulder (`a.y > 0`, `src/skeleton.js:264`), and the extra seats' carry is never told that anything changed (`skelCarryOn(p.skel, 'spot', '')`, `src/five.js`). In 2v2 it is 2 in 30 minutes (17 before), in 1v1 none. Spec (2) says such a hand goes straight to its rest; it says nothing about the time. Counted.
3. **When a man becomes the helper he is still drawn turned the wrong way for one picture, now at his right height.** The drop is gone: hips over 25 cm elsewhere in one picture, 1352 before, 0 now (2v2, 30 minutes; going down and coming up count as two). But his shoulders turn over 30 degrees for one picture about as often as before (354 and 361 in 30 minutes). Seen in the real page with the game's own camera, about two in 30 s: `pics/turn-build.jpg`, third man from the left. The way he faces jumps when his role changes, and the pose follows one picture later. In that picture his height and legs are now his own. Not new.
4. **As he lands from a layup, his other (left) hand moves 44 to 64 cm in one picture.** The same in both versions. Counted on 45 staged layups, three bodies. In the pictures it is hard to see.
5. **After a dunk the hand that had the ball is drawn up to 24 cm lower than before for a moment.** The new rule takes in dunks as well as layups (`lastRelease.finish` is either). It follows the shoulder, which was off the body after 5 of 60 dunks and is now after 1. The Spec names only the layup. The time to come down is the same.

## 1. "Passes if", used as a player

| What I did | Before | The build | |
|---|---|---|---|
| Layup, 45 drives: 5 angles, 3 distances, 3 bodies | shoulder over the neck by more than 3 cm in all 45, 5 to 13 pictures each, up to 6.6 cm | none, highest 0.9 cm under | counted |
| Layup, stick held 1, 2, 4, 16, 30, 60 pictures; pushed 0.8; run away; stick again | up to 8.1 cm over | highest 2.0 cm under | counted |
| Layup, stick pushed only half | no layup is asked for | the same | counted |
| Pass, chest, bounce, lob; standing, running; short and long press | hand never over the shoulder | the same, to the centimetre | counted |
| Tap, right stick up for 2 / 3 pictures | falls 74 / 100 cm in one picture | 53 cm at most, at the start | counted |
| Tap while running, 2 / 3 pictures | 71 / 91 cm | 64 cm at most, at the start | counted |
| Tap 4 to 40 pictures, six quick taps, small and long body | comes down in 6 to 7 pictures | 3 to 7, by how far up it got | counted |

Looked at, from the game's own camera, the version before above and the build below: a layup until he runs again (`pics/layup.jpg`), a layup and hands off the pad (`pics/layup-still.jpg`), a chest pass (`pics/pass.jpg`), taps of 3 and 8 pictures (`pics/tap3.jpg`, `pics/tap8.jpg`), a hand up with a jump by the man of `?man=new` (`pics/block-newman.jpg`; a jump, not a block of a real shot). After the layup the arm stays straight up while he lands and crouches, now lower with him, and comes down in front of his face from about 0.35 s after the release. The staged chest pass shows no swing in either version, so the pass was judged from the games below. In `tap3.jpg` the two rows are one picture apart.

He waits for nothing longer: every action takes the same time in both versions.

## 2a. Line 1 over other seeds, and 5v5

Bot games of 3 minutes, both versions, two steps a picture: 1v1 seeds 41 to 43, 2v2 seeds 11, 12, 21 to 28, 5v5 seeds 11, 31, 32 (`record.js`, then `jumper.js`, `letgo.js`). 172,800 pictures; ball and every body in the same place in all of them. **Holds up.**

| | 1v1 before > build | 2v2 before > build | 5v5 before > build |
|---|---|---|---|
| Layups | 22 | 18 | 6 |
| shoulder over 3 cm after it | 12 > 0 | 14 > 0 | 4 > 0 |
| worst, cm over the neck | 23.3 > -2.2 | 22.2 > -0.3 | 12.2 > -2.9 |
| Hands let go | 548 | 3743 | 1221 |
| that then rise over 5 cm with nothing asking | 3 > 1 | 110 > 67 | 17 > 14 |
| of those, over the shoulder | 3 > 1 | 24 > 4 | 7 > 4 |
| over 45 cm in the first picture | 0 > 0 | 17 > 2 | 20 > 11 |
| Passes | 0 | 581 | 191 |
| shoulder over 3 cm around a pass | | 6 > 1 | 4 > 1 |

The 9 that still rise over the shoulder: 5 are the other hand as he goes up for a layup with the ball still in his hands, 3 are men who have just caught the ball (5 to 9 cm), 1 is a helper in 5v5. The rest stay under the shoulder, 5 to 22 cm in 2v2, many of them the free hand as a pass begins. I did not trace each one's cause.

## 2b. An arm that comes down too early

`early.js`, the two versions side by side; the numbers are in `work/38-checker/early.txt`. **Holds up.**

- While something still asks for the hand: his dunk (2472 pictures), hands out for a pass (15,654) and off the ball in the air (3691) are never lower; off the ball in the air with the ball loose, one picture of 1478, by 9 cm. The hand up is lower in 19 of 17,757 pictures, in short moments as it goes up again.
- Let go from over the shoulder, middle time to under it: hand up 5 pictures in both, a rebound in the air 29 in both, a dunk 4 or 3 in both, a layup 5 now 4.
- Sooner by 3 pictures or more: 24 hands of 75 that let go just as he has caught the ball, and some off the ball. That is Spec (2): the shortest way in place of round the front. None of them jumps.

## 3. What else changed

- Play: nothing. The regression equals the baseline with the switch on and off, in both versions, and `tools/baseline.txt` is the same file. The whole `npm run check` list passes on the build (23 of 23).
- `tools/hand-up.js`: every line that both versions print is the same, so a guard's hand up is as M204 left it. Its four new lines pass.
- The man of `?man=new`: `newman-check.js same` is exact. `newman-check.js hand` ends with "84 OVER THE LINE" and exit 1 in both versions, word for word the same. Not from this build.
- Moved by more than a quarter: the layup, tap and drop numbers above, all asked for; the dunk's hand (finding 5), not named in the Spec.
- Hands of the helper that move over 45 cm in one picture, measured on his own body, went up in 2v2 (all men 1561 to 1665). Likely reason, a guess from three cases: before, the low picture lay between the two poses and hid part of the move that finding 3 describes.

## Not checked

Online play, a phone, the slow-motion viewer, a block of a real shot by the man of `?man=new`, and CJ's own pad: the pad was scripted.

Scripts: `work/38-checker/` (`record.js`, `arms.js`, `sum.js`, `jumper.js`, `letgo.js`, `early.js`, `scenes.js`, `play.js`, `look.js`, `turn.js`). The recordings are 1.3 GB and not kept; `jobs.txt` makes them again.

## Against the Results

Read after everything above was pushed. **They agree with me on all four parts of the Spec and on the play.**

| | Its Results | This check |
|---|---|---|
| Shoulder over the neck after a layup | 27 > 0 (line at 1 cm) | 30 of 46 > 0 (line at 3 cm; highest now 0.3 cm under) |
| A hand nothing asks for that rises over the shoulder | 11 > 2 | 34 > 9. Mine also counts what was the same with the switch off, such as the other hand going up in a layup |
| Tap, most in one picture | 100 > 54 cm, the raise itself | 100 > 53 cm, the same |
| Role change that throws the hips | 230 > 0 | 1352 > 0 in more games, down and up counted apart |
| The play, the regression, `npm run check` | the same, passed | the same, passed |

Where they say less than I found, or something else:
- They call the role change mended. His height is; for that one picture he is still turned the wrong way (finding 3). They say one case was looked at.
- They do not name the jump shots let go on landing (finding 1), the 5v5 hands just under the shoulder (finding 2), or that the rule also takes in a dunk's hand (finding 5).
- They say the right stick raises no hand for the man of `?man=new` alone in Practice. With a team-mate who has the ball it does (`pics/block-newman.jpg`), and it looks the same in both versions. Neither of us saw a block of a real shot by him.
- They say `swing.js` does not go to 0 and why. I did not run it; my own count of the same fault agrees that the pass's swing is gone.

**I missed one thing they name:** the hips fall far in the one picture of a landing. My count of hips measured them against the feet, so it could not show it. Counted now: over 25 cm in 27 of 634 landings of every kind, most 35 cm, the same in both versions. The arm goes down with him in that picture. It is older than this build, as they say.
