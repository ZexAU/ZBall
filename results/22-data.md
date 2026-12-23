# 22 data: the 180 in Trial A2's man, found by the search and ordered

For CJ, in five lines:
1. The page is called "The 180". Three men behind A, B and C, steered with a pad's stick or keys. Which is which stands only in the conclusion.
2. A foot down ahead of him, stayed on to the halt, in 16 throws back: A2 alone 15, found 16, ordered 16 with a pad's stick; 14, 16 and 16 with a key.
3. The standing foot, on the way out ahead: 14 cm of slide in topic 15's first way, 0 to 0.5 cm in the two new men.
4. No man stays in the crab walk longer than 0.23 s. Before, it went up to 7.8 s with a stick tapped side to side.
5. Numbers from scripts and still pictures. The page was opened and steered by a script with keys and a made-up pad; nobody has felt it with a real pad.

Written by the researcher, 23 December 2026 by this machine's clock. No interpretation here; that is in `22-conclusion.md`.

## What was used

- Everything is in `work/22-researcher/`. `hooks.js` takes `work/20-researcher/man2.js` and `pool-turns.js` as they are on disk and puts `set22.js` inside. Nothing of the game was changed.
- `run-all.sh` makes all numbers of sections 2 to 8 again (not the slide in section 1), into `out/` (5 minutes on two cores). Settings are the line `const SET` in `set22.js`.
- **A2 alone:** Trial A2's man, with one change, the limit on the slide (section 6).
- **Found:** the same pool, with topic 15's cleaned copy of ACCAD Male1 C17 in the place of the original.
- **Ordered:** the 180 is that cleaned Male1 C17, started by a rule.
- **Pad:** the stick goes over in a straight line in 0.1 s. **Key:** at once. Both are made up by script.
- Three numbers in a row are middle (lowest to highest).

### What the numbers mean
- **Plant:** after the throw, a foot comes down 25 cm or more ahead of the hips while he still goes on at 0.5 m/s or more, and stays down without a break until he goes no faster than 0.1 m/s (`plant` in `measure22.js`). These limits are mine. They are looser than topic 20's, which gave 42% for A2.
- **Leg out:** from the throw to the moment that foot starts to reach ahead. Below 0: it was already on its way.
- **1.5 and 3.5:** seconds from the throw until he goes that fast the new way for 0.15 s on end.
- **Poor join:** topic 20's fit over 4. A change made by the rule has no fit of its own and is not in it, so the count favours the ordered man.
- **Hardest moment:** the main joints' change of speed over 1/60 s, mean over 14 joints, in m/s, the worst in 0.6 s after the throw. This does see the ordered man's joins.
- **Jump:** a joint moves over 15 cm in 1/120 s.

## 1. The slide of topic 15's way out, measured again (`slide-again.js`, `slide-again.txt`)

Whole foot, stillest spot of the sole, from letting out at 70% while it is on the floor, 0.25 s at most. Centimetres, middle of 16.

| | way A | way B | way C | ball of the foot, way A |
|---|---|---|---|---|
| to the side he turns to | 62 | 38 | 1.4 | 48 |
| to the other side | 42 | 37 | 1.4 | 42 |
| half ahead (45°) | 32 | 26 | 3 | 55 |
| ahead | 15 | 13 | 2 | 40 |

The recordings, same measure: all 571 steps, middle 3.5, nine tenths under 7.2, most 26.4. The three 180 clips (29 steps): 3.2, 9.7, 18.9. Feet that turn over 45° on the floor (14 steps): 6.2, 13.0, 26.4.

## 2. The stick (`stick.js`, 16 moments each, `out/stick.txt`)

| | known after, s | ordered: 180s begun | ordered: halt after, s |
|---|---|---|---|
| key | 0.00 | 16 | 0.63 |
| over in 0.05 s | 0.03 | 16 | 0.64 |
| over in 0.1 s | 0.06 | 16 | 0.67 |
| over in 0.2 s | 0.135 | 16 | 0.74 |
| 20° beside straight back | 0.09 | 16 | 0.71 |
| rolled round the rim in 0.25 s | 0.21 | 16 | 0.82 |
| let go in 0.05 or 0.1 s | never | 0 | |
| let go, springs 0.2 or 0.35 past the middle | (called off) | 0 | |
| to the side, rolled to the side, 135° | never | 0 | |

Pad behind key, middle of 60 varied throws (section 3): **ordered** leg out 0.04, halt 0.04, 1.5 m/s 0.04, 3.5 m/s 0.03 s. **Found** 0.07, 0.07, 0.06, 0.07 s. **A2** 0.07, 0.06, 0.08, 0.03 s. In the 16 throws of 15-check the ordered man's leg is 0.07 and his halt 0.04 s behind.

The ordered man plays up to 10% faster between the throw and the landing until the pad's lost time is made up. Without that, his halt was 0.07 s behind a key's, the hardest moment 1.99 instead of 2.28, and 1 run in 60 instead of 18 had a jump.

A 180 thrown back is called off if the stick changes in the first 28% of it and held from there to 74%, the halt. Topic 15's marks were 15 and 70%.

## 3. Thrown back at a run

### The 16 throws of 15-check (`measure22.js`, `out/throw16.txt`)

| | plants | leg out | halt | 1.5 m/s | 3.5 m/s | runs on m | poor joins | hardest moment | runs with a jump |
|---|---|---|---|---|---|---|---|---|---|
| pad, A2 | 15 | 0.07 | 0.62 | 0.91 | 1.32 | 1.29 | 2 of 66 | 1.17 | 1 |
| pad, found | 16 | 0.06 | 0.61 | 0.90 | 1.35 | 1.24 | 5 of 72 | 1.35 | 0 |
| pad, ordered | 16 | 0.06 | 0.67 | 0.89 | 1.34 | 1.48 | 0 of 29 | 2.22 | 6 |
| key, A2 | 14 | -0.01 | 0.56 | 0.82 | 1.27 | 1.04 | 3 of 63 | 1.30 | 0 |
| key, found | 16 | 0.01 | 0.56 | 0.83 | 1.29 | 1.02 | 3 of 68 | 1.35 | 0 |
| key, ordered | 16 | -0.01 | 0.63 | 0.85 | 1.30 | 1.16 | 0 of 27 | 1.96 | 0 |

### 60 throws, each after another run-up (`vary.js`, `out/vary-*.txt`)

| | plants | leg out | halt | 1.5 m/s | 3.5 m/s | runs on m | poor joins | hardest moment | runs with a jump |
|---|---|---|---|---|---|---|---|---|---|
| pad, A2 | 53 | 0.04 | 0.61 | 0.90 | 1.32 | 1.29 | 1 of 242 | 1.15 | 9 (to 31 cm) |
| pad, found | 59 | 0.07 | 0.63 | 0.92 | 1.36 | 1.30 | 16 of 248 | 1.31 | 1 (18 cm) |
| pad, ordered | 60 | 0.02 | 0.67 | 0.88 | 1.32 | 1.47 | 0 of 117 | 2.28 | 18 (to 20 cm) |
| key, A2 | 55 | -0.03 | 0.55 | 0.82 | 1.29 | 1.03 | 9 of 232 | 1.25 | 8 (to 31 cm) |
| key, found | 60 | 0.00 | 0.56 | 0.86 | 1.29 | 1.05 | 15 of 248 | 1.32 | 1 (16 cm) |
| key, ordered | 60 | -0.02 | 0.63 | 0.84 | 1.29 | 1.17 | 0 of 110 | 1.97 | 1 (18 cm) |

The planted foot slides 0.0 to 0.2 cm in the middle and 1.3 at most in all of them.

- **Found, with nothing leaned and no hold on purpose** (`lean` 0, `out/found-plain.txt`): 52 of 60 pad, 54 of 60 key. A2 alone was at 15 and 14 of 16, so by the brief's rule (under 14) the lean was not called for. It is in all the same.
- **Pad 20° beside straight back** (`out/crooked-*.txt`): plants A2 51, found 53, ordered 60 of 60. To 3.5 m/s: 1.09, 1.39, 1.40 s. For the found man the search is told "straight back" until the halt if the stick is within 43° of it.
- Which recording he halts on, 16 pad throws: A2 mostly Male2 C16a (in 16), also Male2 C16b (4) and Male1 C17 (3). Found the same Male2 C16a (14). Ordered Male1 C17 (16).
- The pool holds 24 such plants, mirrored ones counted, from 10 recordings.

## 4. The way in (`out/ordered-mixed.txt` beside `out/vary-O.txt`, 60 throws)

| | leg out | halt | 1.5 | 3.5 | hardest moment | runs with a jump |
|---|---|---|---|---|---|---|
| wait and join, pad | 0.02 | 0.67 | 0.88 | 1.32 | 2.28 | 18 |
| mixed last step, pad | 0.00 | 0.68 | 0.90 | 1.36 | 2.36 | 7 |
| wait and join, key | -0.02 | 0.63 | 0.84 | 1.29 | 1.97 | 1 |
| mixed last step, key | -0.02 | 0.66 | 0.88 | 1.33 | 1.94 | 1 |

The flipping hand: the arm's leftover is now kept as a turn that only gets smaller. Before that, 3 to 4 of 60 mixed throws had a hand that jumped; after it none did (an earlier run of mine, not saved). The jumps left in the table were not looked at one by one; those I did look at were toes that swing fast.

## 5. The way out (`outs.js`, `out/outs-*.txt`)

Pad. Thrown back, and 0.45 s later the stick goes elsewhere. 16 or 32 plays. "Out" is counted from the moment he is let out, "stick" from the second throw. Topic 15's page, way A, is the one CJ ranked first.

| | | out to 1.5 / 3.5 | stick to 1.5 / 3.5 | standing foot slides, cm (most) | plays with a jump |
|---|---|---|---|---|---|
| ahead | topic 15, A | 0.21 / 0.44 | not good, see below / 0.81 | 14 (29) | 1 of 16 |
| | A2 alone | | 0.19 / 0.46 | 14 (36) | 0 |
| | found | 0.16 / 0.44 | 0.33 / 0.63 | 0.5 (19) | 0 |
| | ordered | 0.20 / 0.49 | 0.44 / 0.73 | 0.0 (0.0) | 0 |
| half ahead | topic 15, A | 0.23 / 0.52 | 0.54 / 0.85 | 16 (51) | 18 of 32 |
| | A2 alone | | 0.21 / 0.48 | 13 (36) | 2 |
| | found | 0.16 / 0.45 | 0.33 / 0.65 | 0.0 (52) | 1 |
| | ordered | 0.26 / 0.49 | 0.49 / 0.73 | 0.0 (0.2) | 0 |
| to a side | topic 15, A | 0.17 / 0.42 | 0.59 / 0.88 | 29 (73) | 15 of 32 |
| | A2 alone | | 0.23 / 0.60 | 4 (15) | 4 |
| | found | 0.22 / 0.47 | 0.38 / 0.68 | 0.0 (15) | 0 |
| | ordered | 0.25 / 0.44 | 0.51 / 0.71 | 0.0 (4.9) | 1 |

- "Not good": more than half of those plays still went ahead at 1.5 m/s when the second throw came, so the time reads 0.
- A2 has no hold, so there is no moment he is let out.
- The hips' highest point in the half second after: 0.86 to 0.87 m ordered, 0.85 to 0.87 found, 0.85 to 0.87 topic 15.
- **Let go:** he stands still after 0.85 s (A2), 0.55 (found), 0.17 (ordered), 0.42 (topic 15). Feet then 0.47, 0.48, 0.59, 0.57 m apart, hips at 0.95, 0.79, 0.75, 0.77 m.
- With a key: `out/outs-*.txt`.

## 6. The crab walk (`crab-find.js`, `crab-stick.js`, `crab-spin.js`)

"In the slide": in 102_23 to 28, going sideways to the way he faces, or crouched between two such steps. On topic 15's page:

| stick | A | B | C |
|---|---|---|---|
| held one way after 1 to 6 throws: longest stay, 80 plays | 0.90 s | 0.90 | 1.03 |
| the same: plays over 0.25 s | 28 | 25 | 18 |
| side to side every 0.4 s: share of time, longest | 65%, 2.9 s | 57%, 2.6 | 63%, 3.8 |
| pressed half, side to side every 0.6 s | 64%, 5.1 s | 64%, 5.1 | 64%, 5.1 |
| tapped 0.15 s every 0.5 s | 79%, 6.3 s | 79%, 6.7 | 79%, 7.7 |
| tapped side to side | 87%, 7.8 s | 90%, 7.8 | 89%, 7.8 |

Pieces: mostly 102_28, then 102_27, 102_26, 102_23, 102_24. Each play of the last four rows is 8 s long.

**Rule, in all three men:** 0.25 s in the slide in all, then the search must leave it, and only after 0.35 s outside it may he go in again. With the stick at rest for 0.3 s the rule sleeps. No clip was cut. Longest stay on every stick above: 0.23 s in all three. Share of time with a tapped stick: 8 to 28%.

**The back spin:** 102_26 (also 27, 28), then 102_12 from 0.17 s in. Stick: side to side every 0.35 s five times, then held about backwards (158 to 203°). Turns of 140° or more on leaving the slide, 192 plays each:

| | topic 15 A | B | C | A2 | found | ordered |
|---|---|---|---|---|---|---|
| in the slide when the stick was held | 174 | 180 | 169 | 48 | 66 | 82 |
| spun out of it | 14 | 14 | 10 | 5 | 3 | 5 |

102_12 is made cheaper from inside the slide (`spin` 2). The search for the spin does not prove it is the one CJ saw.

## 7. Ten throws at random, every 0.4 to 1 s, eight ways (`random.js`, 60 plays)

Seconds from the last throw to 1.5 and 3.5 m/s that way: middle, and nine tenths under.

| | 1.5 | 3.5 | poor joins | plays with a jump | longest slide | 180s asked for, held |
|---|---|---|---|---|---|---|
| pad, A2 | 0.34, 0.68 | 0.67, 1.09 | 198 of 1585 | 29 of 60 (to 39 cm) | 0.23 s | |
| pad, found | 0.39, 0.71 | 0.69, 1.11 | 253 of 1706 | 4 (to 20 cm) | 0.23 | 84, 40 |
| pad, ordered | 0.40, 0.91 | 0.71, 1.36 | 195 of 1554 | 11 (to 20 cm) | 0.23 | 84, 84 |
| key, A2 | 0.36, 0.66 | 0.72, 1.07 | 247 of 1739 | 60 of 60 (to 45 cm) | 0.23 | |
| key, found | 0.35, 0.60 | 0.65, 1.05 | 249 of 1718 | 4 (to 18 cm) | 0.23 | 108, 53 |
| key, ordered | 0.30, 0.81 | 0.61, 1.28 | 174 of 1524 | 2 (to 15 cm) | 0.23 | 97, 97 |

A foot on the floor slides 0.0 cm in the middle and under 0.6 in nine tenths of the steps, in all; most 6.6 to 10.1 cm.

## 8. Other recordings for the ordered 180 (60 pad throws)

| | plants | halt | 1.5 | 3.5 | runs on m | hips at their lowest, m |
|---|---|---|---|---|---|---|
| Male1 C17, cleaned | 60 | 0.67 | 0.88 | 1.32 | 1.47 | 0.83 |
| Male2 C16 | 59 | 0.57 | 0.88 | 1.39 | 1.43 | 0.78 to 0.80 |
| Female1 C17, the low one | 59 | 1.12 | 1.39 | 1.99 | 2.68 | 0.57 |

Male1 C17 with the hips brought 8 cm lower by calculation (`lower` 0.08) was only looked at in one strip.

## 9. The page

`page-build.js` makes `page/` from topic 15's page. `page-test.js` opened it in Chromium: keys, a made-up pad and a phone's screen size, no errors. Strips: `out/strip-A2.png`, `out/strip-found.png`, `out/strip-ordered.png` (thrown back; then ahead, side, let go 0.45 s later).

## How sure

- Counts and times: the same each run, there is no chance in them. They hold for these stick scripts.
- The limits for a plant, a jump and "in the slide" are mine.
- That the crab walk was the stick's busyness is a reading of the script's weights and the table in 6, not a test with that weight taken out.

## Not checked

- A real pad. Its stick is not a straight line, and how far it springs back is guessed.
- No film was watched, only strips and stills. Nobody else has looked.
- Football's low 180 and any other low one than Female1 C17.
- Being bumped, crouching, a ball.
- How it runs on a phone.

## For the record

- I opened `work/14-researcher/way-in.js`, which was not on the brief's list; way e lives there. In passing I saw commit titles in the git log and names of other result files. I used nothing from them.
