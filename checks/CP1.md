Holds up with a warning: P1 (`defOwnBody`, branch `p1-def-body` at 390d286) does what it says and breaks no rule, but its start number goes against the brief's 7 m/s², its 6 m/s² braking is an average and not the hardest a body brakes, and the report overstates how much of the fall in steals comes from that braking.

# Check of P1: a defender's body from his own ratings

1. **On seeds 11 to 14 the piece moves the game the same way as on the builder's seeds.** In 5v5, steals fall from 35.5 to 23.3 per 100 trips (builder: 31.9 to 21.1) and turnovers from 42.1 to 29.1 per 100. Shots with the nearest defender 6 ft or more away go from 49 to 87, and threes from 26.8% to 31.6% of shots. Every one of my four seeds has fewer steals with the switch on (17 to 29) than any seed with it off (29 to 42). 2v2 half court barely moves.
2. **With the switch off, the game is `start` to the digit.** The regression check says "same as baseline", and my seeds 11 to 14 give exactly the same tables as `start`.
3. **The rules hold.** It adds no `Math.random` and no dice. A person defending gets the same start, braking and slide as a bot, on the ball and off it. Both new numbers have a source and a slider, and the switch is its own.
4. **Warning, the start:** the builder's 12.5 m/s² (10.2 to 15.6 by quickness) is not the 7 m/s² (6.3 to 7.7) that BRIEF.md's 13:37 note gives for P1. The note reached `main` one minute after P1's code was committed, but the report was written 20 minutes later and does not mention it. The Vuong 2022 numbers are copied right and are a fair reading for a sideways first metre. Even so, CJ or the director has to pick between the two sources. The report should not leave that unsaid.
5. **Warning, the cause:** 6 m/s² is a real number, but it is the *average* of the late part of a maximal stop. The measured peak is 8.5, and peaks reach 9.6 to 11 in the 505 change-of-direction test. Used as the hardest a body can brake on every step, it is low by about a third. When I take the help defenders' braking limit out, only about half of the fall in steals comes back (to 29.6), and the open shots stay high (82). So "almost all of it is the help defenders' 6 m/s² braking" does not hold. The slower start carries the other half. On top of that, attackers off the ball in 5v5 still start and stop at 30 m/s² with no braking limit, so part of the extra room is that gap, not realism.

Checked 21 Dec 2026 by the P1 checker (a fresh session that saw none of the building), on `start` (df647c3) and `p1-def-body` (390d286), `npm ci` in each. I counted and read code. I watched no game.

## 1. Seeds 11 to 14, switch on and off

Command: `SEEDS="11 12 13 14" sh reports/measure/measure.sh <checkout> <out>` from `main`, on three checkouts: `start`, the branch as it is (`defOwnBody` 1, the default), and the branch with `defOwnBody: 0` set as the default in `src/tuning.js` (a local edit, not committed).

### G1: 5v5

| | `start` | Branch, switch off | Branch, switch on | Change (on against start) |
|---|---|---|---|---|
| Score by seed | 38-41, 40-31, 46-32, 40-33 | same | 45-46, 54-48, 58-36, 43-48 | |
| Trips a team | 40.1 | 40.1 | 38.6 | −4% |
| Steals per 100 trips | 35.5 | 35.5 | **23.3** | **−34%** |
| Steals per 100 by seed | 32.9, 38.9, 28.7, 41.9 | same | 17.4, 25.6, 20.7, 28.9 | |
| Turnovers (per 100 trips) | 135 (42.1) | same | 90 (29.1) | **−31%** |
| Shots | 205 (66% in) | same | 247 (66% in) | +20% |
| Nearest defender 0-2 ft | 0 | 0 | 0 | |
| 2-4 ft: shots, made | 120, 55% | same | 119, 52% | |
| 4-6 ft: shots, made | 36, 69% | same | 41, 66% | +14% |
| 6+ ft: shots, made | 49, 90% | same | **87, 86%** | **+78%** |
| Threes: share, made | 26.8%, 52.7% | same | 31.6%, 59.0% | +18% share |
| Passes / touches per trip | 2.58 / 3.80 | same | 2.57 / 3.89 | |

### G2: 2v2 half court

| | `start` | Branch, switch off | Branch, switch on |
|---|---|---|---|
| Possessions (both teams) | 498 | same | 479 |
| FGA, FG% | 523, 43% | same | 527, 45% |
| Shots within 1 s of the check ball | 244 (47%), 27% in | same | 259 (49%), 28% in |
| Threes | 400 (76%), 46% in | same | 405 (77%), 43% in |
| Passes per possession | 0.18 | same | 0.19 |

The builder's claims hold on other seeds. Steals fell by 34% (the builder had 34%), turnovers by 31% (28%), and open shots rose (6+ ft: +78% here, +59% there). 2v2 is unchanged. The rise in the threes' share is smaller here, 27% to 32% against 27% to 36%.

## 2. The regression check, switch off

```
$ (p1-def-body) node tools/regression.js --node --set defOwnBody=0
Headless sim: same as baseline: behaviour unchanged.
$ (p1-def-body with defOwnBody: 0 as the default) node tools/regression.js --node
Headless sim: same as baseline: behaviour unchanged.
$ (p1-def-body, switch on) node tools/regression.js --node
Headless sim: different from baseline.   (first at line 24, "contested shot": the defender stands about 1 mm elsewhere)
```

The `--set` really takes effect: with the switch on, the same command differs, as the report says. Both ways of turning the switch off give the baseline.

## 3. The diff against the rules (`git diff start..p1-def-body`)

The diff touches `src/movereal.js` (+18, the formulas), `src/defender.js` (5 lines), `src/help.js` (7 lines), `src/tuning.js` (2 switches and a source), `src/panel.js` (2 sliders), and adds two tools and the report. Nothing outside the piece is touched.

| Rule | Finding |
|---|---|
| No `Math.random` in play, no dice | **Holds.** None added. The only `Math.random` near this code (`src/defender.js:733`, the swat) is on `start` already. |
| Numbers not tuned to reach a count | **Holds.** 12.5 comes from Vuong's 1 m in 0.40 s; braking and plants are the game's existing realistic-movement numbers. |
| No bonus, distance or timer that hides a fault | **Holds.** The help bot's "arrive no faster than you can stop" cap (`help.js` ownBodyStep) is a body's limit. It is not a number for the bot to reach. |
| Bots told nothing they could not see | **Holds.** P1 changes no reading. The bound defender still aims at the handler as seen `defReaction` ago. |
| People and bots the same | **Holds.** The bound defender, bot or person, goes through `stepDefender` with `defAccelOf` and `defRateOf`. A bot off the ball (`ownBodyStep`) and a person helping (`stepHelp`) both use `defStartOf`, `realLimit` with their own quickness, and `defSlideOf`. The slide share by Perimeter now applies to bots too, where before only a person in L2 had it. A person off the ball slides only in L2, as before. |
| Every number with a source and a slider | **Holds, with a gap.** `defStartAccel` has a source and a slider. `defOwnBody` has a slider. `defSide` keeps its slider and now carries a source. Gap: the `defStancePerim` slider's label still says "L2 stance … your slide speed", though with P1 on it sets every defender's slide. |
| One switch for each piece | **Holds.** `defOwnBody` is P1's alone. |
| A stat that does nothing | **Warning.** With P1 on, the Defender folder's "Acceleration" slider (`defAccel`) no longer touches any defender's own body: the bound defender's quickness now comes from his kit. It is still read by the bots' look-aheads (the report says so). Either its label should say "used when P1 is off, and by predictions", or it should be hidden while P1 is on. |

## 4. The sources

### The first step: Vuong et al. 2022 (J Hum Kinet 85:13)

I opened the full text (jhk.termedia.pl, PDF 161060). Table 2, n = 22, male team and racquet athletes. The times are for the **centre of mass**, from motion capture, **with the reaction subtracted**. Jab step: 25 cm in 0.14 s, 1 m in 0.40 s (both sides). Counter step: 0.20 and 0.43 to 0.44 s. Pivot step: 0.17 to 0.18 and 0.43 to 0.45 s. Gravity step: 0.19 to 0.20 and 0.50 s. Reaction: 0.244 and 0.255 s.

- **What the report says is right:** 1 m in 0.40 s after the reaction, by the fastest pattern; 2 × 1 / 0.40² = 12.5 m/s². The caveats it gives (not basketball players, not a defensive stance) are fair.
- **What it leaves out:**
  - The jab step is the fastest of four patterns, so 12.5 is a best case taken as the quickness-75 middle. The other three patterns' 1 m times (0.43 to 0.50 s) give 8.0 to 10.8 m/s². Quickness 99's 1 m in 0.36 s is quicker than any pattern's mean, though within the jab step's spread (±0.06 to 0.07 s).
  - A constant rate cannot fit both of Vuong's points: 12.5 m/s² gives 0.25 m in 0.20 s, while the jab step's is 0.14 s. The game's staged case shows 0.200 s.
  - **BRIEF.md's 13:37 note sets P1's first push at about 7 m/s² (6.3 / 7.0 / 7.7)**, from force-velocity studies (CI7). The builder's spread by quickness, 10.2 / 12.5 / 15.6, is both higher and wider. At 7 m/s², 1 m takes 0.53 s, slower than every pattern Vuong measured. So the two sources really disagree. CI7's figure is a forward sprint's push at zero speed; Vuong's is a sideways first metre. Vuong is arguably the closer match for a defender's first step. But the brief told builders to use CI7's figure, so the report should have said it chose otherwise and why. It does not mention CI7 at all. P1's code was committed at 02:57 UTC; the note reached `main` at 02:58; the report was written at 03:17.
- The slider makes either choice one move. **CJ or the director should pick; I don't.**

### Braking: is 6 m/s² a real braking figure?

`realDecel` 6.0 is the game's existing number (T36), described as "the hardest a body brakes" and sourced to Harper 2022. I checked the source in the Harper et al. 2022 review (Sports Med, PMC9474351, Table 1). In the 20 m maximal acceleration to stop, 38 university team-sport players, approaching at about 7.35 m/s:

- average deceleration −4.44 m/s², early phase −3.88, **late phase −5.99**, **peak −8.48**, stop in 1.50 s over 6.86 m;
- the same review also reports a 505 change-of-direction test with peaks of −9.60 to −11.02 m/s² (70 youth soccer players, Kaneko), and a 5 m 180° shuttle with an average deceleration of −6.82 m/s² (Zamparo).

So 6 m/s² is real, but as the **average** of the hard half of a long, maximal stop. It is not the hardest a body brakes. `realLimit` uses it as a cap on every step, with ±40% by quickness (3.6 to 8.4). Measured peaks are 8.5 to 11 for ordinary team-sport players, so as a cap it is low by about a third. Over short stops, which is what a help defender does, the averages are higher too (6.8 over 5 m). This is not P1's number: the ball handler has had it since T36, and P1 only gives the same body to defenders. It does mean that "brake like a body (about 6 m/s²)" undersells what a body can do.

### The slide: Leidersdorf 2022 and `defSide` 0.65

I did not open Leidersdorf et al. 2022. The report calls 0.65 "a choice, kept": it was on `start` already, and P1 only adds the note. The arithmetic in the note (5-5 shuffle 2.67 s, so 3.7 m/s on average with a reversal) adds up. Not checked further.

## 5. What moves the steals: my split on seeds 11 to 14

The report says almost all of the fall in steals and the rise in open shots comes from the help defenders braking at about 6 m/s² instead of 30. To test that, I made two scratch copies of the branch (not committed). Each changes only the help defenders' braking in `ownBodyStep` (`src/help.js`). The start, the slide and the bound defender stay as on the branch.

| Run (5v5, seeds 11 to 14) | Steals / 100 trips | Turnovers / 100 | 6+ ft shots | Threes' share |
|---|---|---|---|---|
| `start` | 35.5 | 42.1 | 49 | 26.8% |
| P1, help defenders with **no braking limit** (no `realLimit`, no arrival cap) | 29.6 | 34.2 | 82 | 35.9% |
| P1, help defenders braking at **8.5 m/s²** (Harper's measured peak) | 25.4 | 30.2 | 77 | 39.2% |
| P1 as built (6 m/s²) | 23.3 | 29.1 | 87 | 31.6% |

- Taking the help defenders' braking limit away brings back only about half of the fall in steals (35.5 → 23.3 becomes 35.5 → 29.6). Open shots stay high either way (82 against 87). So the braking is about half the steals and little of the open shots. The rest comes from the slower start, the slide by Perimeter and the bound defender together. This matches the builder's own split, where the start alone moved steals from 25.4 to 21.1, but not the report's lead line 3.
- Braking at the measured peak (8.5) instead of 6 gives back about 2 steals per 100. The braking number matters, but it is not the main lever.
- Sets of four games are noisy: a change anywhere sends every game down another path, and seeds alone spread steals from 29 to 42 per 100. Read these splits as rough shares, not exact ones.

### A gap that adds open shots: attackers off the ball keep the old body

In 5v5 every bot off the ball goes through `ownBodyStep` (`src/five.js:76`). With P1, `own = defOwnOn() && defIsDefending(p)`, so only the defending team gets the new body. Attackers off the ball still start **and stop** at 30 m/s², with no braking limit. The ball handler starts at 38 m/s² (the report says so) but does brake at 6. Defenders running back in transition get the new body; the attackers running the break don't. So in 5v5 a cutter now starts 2.4 times as hard as his man and stops five times as hard. Part of the 87 open shots is that gap, not realism. The report's "not done" list names the handler's start but not the off-ball attackers' start and braking. This is outside P1's brief ("a defender's body"), but whoever merges should know it before reading the open-shot count as realism.

## 6. The staged cases

I ran `node tools/def-slide-case.js` on the branch. It gives the report's table exactly. Switch off: 0.25 m in 0.133 s and 1 m in 0.258 s for every quickness. Switch on, without L2: 0.225 / 0.200 / 0.183 s and 0.442 / 0.400 / 0.358 s at quickness 50 / 75 / 99. The slide's top speed while square is 4.07 / 4.41 / 4.68 m/s at Perimeter 0 / 50 / 99. A person and a bot without L2 get the same numbers. I did not rerun `tools/def-body-case.js`.

## 7. What I did not check

- I watched no game: how it looks and feels is not checked, by the builder or by me. `npm run check` (the browser half) was not run.
- I did not open Leidersdorf 2022.
- The splits in section 5 are scratch copies on four seeds. I did not split the start from the slide.

## Verdict

**Holds up with a warning.** The code is small, readable and easy to lift out. It is behind its own switch, gives `start` exactly when off, uses no dice, and gives a person the same body as a bot. Its effect repeats on new seeds. Before it goes into `all`:

1. Settle the start: 12.5 m/s² (Vuong, a sideways first metre) or the brief's 7 m/s² (CI7, the push of a forward sprint), and say in the report which one and why.
2. Correct the report's line 3: the help defenders' braking explains about half of the fall in steals, not almost all of it. And 6 m/s² is an average stop, not the hardest a body brakes (peaks 8.5 to 11).
3. Note that attackers off the ball still move at 30 m/s² both ways, so the open-shot count is partly an attacker-defender mismatch.
4. Fix the `defStancePerim` label, and the "Acceleration" slider that no longer moves defenders while P1 is on.
