# 22 check: the 180 in Trial A2's man

For CJ, in five lines:
1. The main numbers hold up. With my own stick and my own count, all three men mostly plant and come back, and their times are within 0.1 s of the researcher's.
2. The ordered man plants every time. Found beats A2 clearly with a pad (146 against 126 of 150), hardly with a key (137 against 134).
3. One number does not hold up: A2's standing foot "slides 14 cm" when he is sent ahead again. It was measured too late, when he was already running. Measured from your second throw it is about 1 cm.
4. New: let go in the middle of a 180, the found and the ordered man mostly stay down in a deep lunge. Six seconds later 12 and 16 of 16 were still in it. A2 stands up.
5. The long crab walk is gone, but so is much of the back spin you liked: 14 of 192 tries before, 3 to 5 now. Nobody has tried any of this with a real pad.

Written by the checker, 23 December 2026. Order kept: page first, letters not looked up; then my own counts; then the researcher's scripts; `22-conclusion.md` only after this was pushed.

## 1. The page, steered blind

The notes as I wrote them are in `work/22-checker/blind.md`, pictures in `work/22-checker/sheets/`. A script steered the page's own pad code, and real key presses worked on all three men. I looked at stills 0.06 to 0.11 s apart, not at a film.

- All three put a foot out ahead, stay on it and come back.
- A: the longest, deepest lunge, and late to answer a second throw. B: the smallest and quickest, answers at once. C: between, once with a short stretch where he hardly moves.
- Let go: A and C stand frozen in the lunge, B stands up.
- No long crab walk in any of them.
- My guess: A ordered, C found, B Trial A2 alone.

`man.js` and `pool.js` on the page are exactly what the scripts produce (`probe.js same`), so the numbers are about the men on the page.

## 2. My own numbers (`work/22-checker/own.js`, `out/own-*.txt`)

The plant means the same as in 22-data, but I see the foot on the floor from the joints, not from the man's own marks. The run-ups are my own: any direction, and half of them (picked at random) with a bend. Thrown back 1.4 to 3 s into the run. My speed is evened out over 0.1 s, which makes my times a little earlier.

| 60 throws | plants | halt | 1.5 m/s | 3.5 m/s | runs on, m |
|---|---|---|---|---|---|
| pad, A2 (data / mine) | 53 / 51 | 0.61 / 0.58 | 0.90 / 0.78 | 1.32 / 1.28 | 1.29 / 1.25 |
| pad, found | 59 / 57 | 0.63 / 0.57 | 0.92 / 0.82 | 1.36 / 1.31 | 1.30 / 1.27 |
| pad, ordered | 60 / 60 | 0.67 / 0.63 | 0.88 / 0.85 | 1.32 / 1.31 | 1.47 / 1.49 |
| key, A2 | 55 / 58 | 0.55 / 0.51 | 0.82 / 0.73 | 1.29 / 1.21 | 1.03 / 1.00 |
| key, found | 60 / 57 | 0.56 / 0.51 | 0.86 / 0.77 | 1.29 / 1.25 | 1.05 / 0.99 |
| key, ordered | 60 / 60 | 0.63 / 0.61 | 0.84 / 0.82 | 1.29 / 1.27 | 1.17 / 1.19 |

- 150 other throws: pad A2 126, found 146. Key A2 134, found 137.
- By my count the ordered man is not sooner to 1.5 m/s than the others with a pad (0.85 against 0.78 and 0.82). In the data he is level or a hair ahead. Differences this small depend on how speed is read.
- Ten random throws, pad, to 3.5 m/s, middle and nine tenths: A2 0.63 and 1.12, found 0.67 and 1.22, ordered 0.63 and 1.27 s. Data: 0.67 and 1.09, 0.69 and 1.11, 0.71 and 1.36. In both, the ordered man's slow cases are the slowest.
- Second throw 0.45 s after the first, ahead, pad, to 3.5 m/s: A2 0.42, found 0.61, ordered 0.67 s. Data: 0.46, 0.63, 0.73. The order holds: the two new men answer 0.2 to 0.25 s later than A2.

## 3. Table by table

**Section 1, the slide of topic 15's way out: holds up, with a warning.** Read from the script and its saved output, not rebuilt. "Stillest spot" adds up every small movement; "ball of the foot" is only its furthest distance from the start. So the two columns are not the same kind of number; that is why the stillest spot can say 62 and the ball 48. The gap to the recordings (middle 3.5) is far too big for that to matter.

**Section 2, the stick: holds up, with a warning.**
- The page reads the pad once a picture, not 120 times a second as the scripts do. I tried 60 and 30 readings a second, in a straight line and eased: the ordered man began 32 of 32 every time. At 30 he halts 0.03 to 0.04 s later (`out/frames.txt`).
- Real keys are often changed with a short gap. With 0.02 to 0.08 s of nothing pressed, still 32 of 32, and he halts up to 0.07 s later. With 0.15 s, 30 of 32 (`out/keys.txt`).
- The brief asked for the pad to be within 0.05 s of a key. The ordered man meets that in the 60 throws, but his leg is 0.07 s behind in the 16. **The found man does not meet it:** 0.06 to 0.07 s. The numbers are in the data, the miss is not said.
- I did not rebuild the let-go and springing-back rows.

**Section 3, thrown back: holds up, with a warning.**
- The 16 throws are 16 moments of one and the same straight run. The 60 are the better table.
- "The lean was not called for" is right by the brief's rule. Without it, found makes 52 and 54 of 60, the same as A2 (53 and 55). So all that found gains in plants comes from the lean and the hold.
- The planted foot: middle 0 cm in mine too. "1.3 cm at most" holds only once the foot is set. In 5 of 71 plants (A2) and 3 of 80 (found) the foot moved over 2 cm by my count, up to about 50 cm, nearly always in its first 0.08 s: it skims in low over the floor. Ordered 0 of 61 (`out/skim.txt`).
- The ordered man's joins are the roughest: hardest moment 2.28 against 1.15 and 1.31, and a joint jumps in 18 of 60 (mine 12 of 60; A2 6, found 1). The data says so. "Poor joins 0" must not be read as smooth; the data warns of that too.

**Section 4, the way in: holds up, with a warning.** The table agrees with its raw output; I did not run the mixed step myself. That the hand no longer flips rests on a run that was not saved.

**Section 5, the way out:**
- Times: hold up.
- Slide of the found and ordered man: holds up (middle 0 in mine as well). It is 0 because the script pins the foot, so it shows that the pin works, not that the movement looks right.
- **Slide of A2 alone, ahead (14 cm): does not hold up.** The script starts measuring at his halt. Sent ahead again he never halts (16 of 16), so it starts at a stand-in 0.70 s after the first throw, when he already runs at about 2 m/s. From the second throw until that foot lifts or the other lands: middle 0.7 cm, most 6.9 (`out/a2foot.txt`). "Half ahead" (13) is measured the same way, so don't use it either.
- **Let go: holds up, but leaves out the main thing.** "He stands still after 0.17 s" sounds good; he is frozen in the lunge. Hips after 1, 2, 4 and 6 s: found 0.80 m throughout, ordered 0.76, 0.75, 0.75, 0.78, A2 0.94 to 0.96. Still under 0.85 m after 6 s: found 12 of 16, ordered 16, A2 1 (`out/letgo.txt`).

**Section 6, the crab walk: holds up, with a warning.**
- The 0.23 s is only for the named pieces, 102_23 to 28, and for pictures marked as slide. I also counted any sideways travel in any piece (hips over 0.5 m/s, 50 to 130 degrees off the way they face). Tapped side to side: topic 15's way A 62% of the time and up to 5.5 s, now 3 to 14% and up to 0.9 s. A big change for the better.
- One stick still gets a long sideways stretch: tapped 0.15 s every 0.5 s, 1.9 s in the found and the ordered man, mostly in M1_C25 and F1_C24, which the rule does not cover (`out/sideways.txt`). I have not looked at whether it looks like a crab walk.
- The back spin still happens, but 3 to 5 times in 192 tries instead of 10 to 14. Counted only among plays that were in the slide when the stick was held: 14 of 174 before (way A), now 5 of 48, 3 of 66, 5 of 82. So it is rarer mainly because he is rarely in the slide. These are small counts.

**Section 7, random throws: holds up, with a warning.**
- "60 of 60 plays with a jump" for A2 with a key is one jump counted 60 times: a hand moves 21 cm at 1.583 s, the same in every play, just after the first throw. Later jumps: 35 of 60 (`out/jump60.txt`). By my own throws 31 of 60. A2 is still the worst by far.
- The found man holds a plant in only about half of the 180s asked for (40 of 84, 53 of 108), the ordered man in all. That is the largest difference between them, and it stands only in the last column.

**Section 8, other recordings: holds up, not rebuilt.** The table leaves out that Male2 C16 had no run with a jump with a pad, against 18 for Male1 C17, and was halted 0.10 s sooner, but 0.07 s later at 3.5 m/s (`out/ordered-M2_C16.txt`).

**Section 9, the page: holds up.** It opens, and keys and a made-up pad work on all three men, no errors. I did not try the phone size.

## How sure

- Sure: plants, halt and times to 3.5 m/s; A2's 14 cm being measured at the wrong moment; the frozen lunge; the 60 of 60.
- Fairly sure: found better than A2 with a pad, and hardly with a key.
- Not checked: a real pad, a film, a phone, the "hardest moment" with my own code, section 8 and the stick's let-go rows.

## Against the conclusion

Added after the check above was pushed. My blind guess at the letters was right: A ordered, B A2 alone, C found.

| What the conclusion says | Does the data support it? |
|---|---|
| Both ways plant nearly every time; the search alone was close already | Yes. Mine: ordered 60 of 60 with either stick, found 283 of 300, A2 260 of 300. |
| The lean and the hold make the plant more certain in the found man | Yes with a pad. With a key my count shows hardly any gain. |
| Expect little between B and C on a clean throw; the difference is on the way out, where C's foot holds | Half. Sent ahead again, B's foot hardly slides either (middle 0.7 cm). What you should notice there is that B answers about 0.2 s sooner. And with the stick let go, B stands up while C mostly stays in the lunge. |
| Ordered has the clearest leg kicked down | Yes. I saw the same without knowing which he was: the longest leg and the deepest push. |
| Ordered costs a harder start, and his slowest tenth of random throws takes about 0.3 s longer | Yes, but nearer 0.2 to 0.3 s. Mine: 0.05 to 0.15 with a pad, 0.23 to 0.36 with a key. |
| All three are back at speed within 0.05 s of each other after a clean throw | Yes at 3.5 m/s in the data; mine 0.06 at most. At 1.5 m/s mine are up to 0.09 s apart. |
| The stick: ordered 0.04 s behind a key, aim partly met | Yes. That the found man misses the aim (0.06 to 0.07 s) is not said. |
| If A feels jerky with a pad, take the catching up out first | Yes. Without it, jumps go from 18 runs to 1, and the hardest moment to what a key gives. The start then stays harder than the other two men's. |
| Wait and join is the better way in | Yes on time. Not told: with a pad the mixed step had fewer runs with a jump (7 against 18). |
| The slide on topic 15's page was real, and is gone now | Yes. It is gone because the foot is pinned. |
| Not slower for holding the foot | Yes against topic 15's page. Against A2 alone, both new men are slower to answer a second throw. |
| The hand no longer flies up | Yes for the new men on the way out (1 play with a jump in 96 each with a pad). Not for B: his hand still jumps in random throws. |
| Let go, the ordered man stays in the lunge | Yes. The found man does it too, 12 of 16, and that is not said. |
| Nobody gets stuck in the crab walk | Yes for the pieces that were named. One tapping stick still gives 1.9 s of sideways travel out of other pieces. |
| The back spin comes as often as before once he is in the slide | Fits the counts (6 to 10% before, 5 to 10% now), but with 3 to 5 spins each that is weak. For your thumb it is about a third as often. |
| Male2 C16 is a fair second choice | Yes. The case for it is stronger than told: no jumps with a pad. |

**The advice** (take the ordered one if you like its look, soften the start) fits the data. I would put a second thing beside the soft start: getting up out of the lunge when the stick is let go. It is easy to see, and both new men have it.
