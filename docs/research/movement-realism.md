# Realistic movement: sourced numbers and the proposed model (T36 step 0)

CJ, 16 Dec: "the actual game needs to follow realism, with hard stops and as a result, slightly delayed input feel, like 2K".
Today's movement stays as the Arcade option, unchanged. This doc gives the real numbers, the model that would produce them,
and the checks that would prove it. CJ approved the model on 16 Dec ("build the realism to maybe 75 stat line ... top top stat players genuinely fast ... approximate and ensure everything gets logged"). Step 1 (stops, curves, plants: section 3 items 2 to 5) is built in `src/movereal.js`; section 6 has its numbers.

## 1. What the game does today (src/tuning.js)

| Value | Today | What it means |
|---|---|---|
| `accel` | 38 m/s² | standing to a 4.5 m/s jog in about 0.12 s |
| `sprintAccel` | 9 m/s² | above jog speed |
| `decel` | 50 m/s² (0.7 of it above a jog) | a sprint stops in about 0.2 s |
| `plantAngle`, `plantTime` | 100°, 0.08 s | sharper changes at over 2 m/s stop for 0.08 s, then brake at `decel` |
| `turnRate` | 16 | facing can turn about 96° in one drawn frame |
| `jogSpeed`, `sprintSpeed` | 4.5, 7.0 m/s | 7.0 is the 3/4-court average speed (`docs/physical-limits.md`) |
| `moveSide`, `moveBack` | 0.65, 0.7 of top speed | slide and backpedal |

Measured in CJ's bug log (16 Dec): velocity reversals of about 8 m/s in 0.25 s (about 3 g). No body can do that.

## 2. Real numbers (sources at the end)

**Starting (linear acceleration).**
- Male basketball players: 10 m sprint 1.854 ± 0.074 s [S1].
- NBA combine 2011 to 2021: 3/4-court sprint 3.3 ± 0.1 s, lane agility 11.1 ± 0.4 s (10.3 to 12.2) [S2]. Our height formulas
  for both are already in `docs/physical-limits.md`.
- Sprint acceleration follows a mono-exponential curve, v(t) = vmax (1 - e^(-t/τ)): the first step is the hardest push and it
  fades toward top speed [S3]. A 10 m time of about 1.85 s fits vmax about 8.5 m/s with τ about 1.05 s, so a starting
  acceleration (vmax/τ) of about 8 m/s². To reach today's 4.5 m/s jog that takes about 0.8 s, not 0.12.
- Note: the combine's 3/4-court time implies a quicker start than a 10 m test, because the two time from different moments
  (the combine from first movement). Calibration uses the 10 m split and the change-of-direction tests; the 3/4-court time
  stays inside the caps `docs/physical-limits.md` already sets.

**Stopping (deceleration).**
- 38 team-sport players, maximal stop after a 20 m sprint: average -4.44 m/s², early phase -3.88, late phase -5.99, peak
  -8.48 [S4].
- 180° shuttle turns: average braking -6.82 (5 m approach) to -4.43 m/s² (20 m); youth soccer 505 peaks -9.6 to -11.0 [S4].
- Braking is about 17% faster than speeding up, and in 180° turns the braking phase averages 70 to 75% faster than the
  re-acceleration (-4.4 to -6.8 against 2.6 to 4 m/s²) [S4].
- Soccer, stopping for a cut: early braking about -4.2 to -4.7, late braking about -6.7 to -6.8 m/s² [S5].

**Cutting (plant-foot contact time, by angle)** [S6]:

| Cut | Ground contact of the plant foot |
|---|---|
| 45° | 0.16 to 0.26 s (0.20 at 5 m/s, 0.45 at 2 m/s approach) |
| 60° (male basketball) | 0.21 fast, 0.24 slow |
| 90° | 0.25 to 0.31 s; 0.32 to 0.35 cutting into a shuffle (female basketball) |
| 135° | 0.39 to 0.50 s |
| 180° | 0.42 to 0.52 s |

- Sharper cuts lose more speed: a 45° cut redirects momentum, a 90° cut has to absorb it; braking distance before a 90° cut
  was 7.1 m against 4.3 m for 45° [S6].
- For cuts over about 60°, the step before the plant (the penultimate step) does a large share of the braking; under 45° it
  does little [S6]. That is the "braking steps then plant" the sandbox animates.

**180° turns as a whole (505 test).** Male basketball: 505 2.41 to 2.51 s, 10 m sprint 1.85 s, so a change-of-direction
deficit (what the turn costs over running straight) of 0.56 to 0.66 s [S7]. Elite players get the 505 under 2.20 s [S8].

**Sideways.** A 2-2 lateral shuffle (2 m out and back) takes 1.23 s for faster and 1.40 s for slower national-league
players [S9]. Basketball players shuffle in up to about 31% of live play, 2.3 to 4.2 m per shuffle [S10].

**2K, for reference only.** 2K's own notes describe moving away from animation-driven movement to a motion engine with "better
foot planting, momentum modeling", players planting their feet when cutting or exploding from a stand [S11], and reviewers
praise 2K26's plants and cuts for leaving the "on-ice feel" behind [S12]. Players also complain when momentum lets the offence
build too much space and the defence cannot answer [S13]: so every value here is a slider, and defence gets the same body rules.

## 3. The proposed model (Realistic)

The stick still says where you want to go, every frame (principle 6: your input decides what you attempt). What changes is
how fast the body can get there. No canned turn animations: everything below is game state that the animation draws.

1. **Speeding up**: acceleration falls off with speed, a = A0 (1 - v / vTop). A0 about 8 m/s² for an average build;
   vTop from the speed rating as today. From standing, a jog takes about 0.8 s and a sprint builds over 2 to 3 s.
2. **Stopping**: braking up to Dmax, about 6 m/s² average for an average build (8 at the top), more than A0, as measured.
   Letting go of the stick at a sprint (7 m/s) stops in about 1.2 s and about 4 m. A hard stop is a visible two or three
   braking steps, then the feet set.
3. **Gentle direction changes (under about 40°)**: the body curves. The sideways push is limited by grip (about 1 g, court shoes; 0.7 g let a defender's L2 orbit drift out),
   so the faster you go, the wider the curve (radius = v² / a). No plant.
4. **Cuts (about 45° to 120°)**: a plant. The game picks the plant foot (outside foot, or a crossover step for small angles),
   holds the body on it for a contact time from the table above (0.2 s at 45° to 0.3 s at 90°, shorter with quickness, longer
   when approaching slowly), and exits at a share of the approach speed that falls with the angle. Sharper and faster means a
   longer brake first (the penultimate step).
5. **Reversals (over about 120°)**: braking steps down to a turning speed, a plant of about 0.45 s, then a fresh start from
   that speed. Total cost against running straight: about 0.6 s, as the 505 deficit measures.
6. **Facing**: the body turns at a body's rate (hundreds of degrees a second, not 96° a frame). Turning on the spot is a pivot
   on the ball of one foot.
7. **Slides and backpedals**: the same rules with their own top speeds and a shuffle reversal that matches the 2-2 test.
8. **In the air**: unchanged (you cannot change speed without the floor), apart from what T35 decides.
9. **Ratings**: speed sets vTop (as now); quickness (lane agility) sets A0, Dmax and the plant times; strength adds a little
   braking (eccentric strength predicts deceleration [S4]). The same rules for bots and defenders.
10. **Arcade**: a Movement setting. Arcade uses today's values exactly, so nothing changes for anyone who picks it.

What CJ will feel: the first step is a push, not a snap; letting go at full speed carries you a few metres; a hard cut costs
a beat on the plant foot and a sharper one costs more; a crossover that wrong-foots a defender actually wins space, because
the defender has to plant too. The delay is the body, not lag: the input is read the same frame.

## 4. How it is checked (pass lines for step 1 onward)

Scripted drills in the headless game, for an average build (all ratings 75) and the presets:

| Drill | Target (sourced) |
|---|---|
| 10 m sprint from standing | 1.85 ± 0.1 s [S1] |
| 505 (180° turn) | 2.40 to 2.55 s; change-of-direction deficit 0.5 to 0.7 s [S7] |
| Plant contact: 45°, 90°, 180° at full approach | 0.16 to 0.26, 0.25 to 0.31, 0.42 to 0.52 s [S6] |
| Maximal stop from a sprint | average -4.4 to -6 m/s², never past -8.5 for an average build [S4] |
| Lane agility | inside the height formula band in `docs/physical-limits.md` [S2] |
| 2-2 shuffle | 1.2 to 1.45 s [S9] |
| Arcade | headless sim identical to today's baseline |

## 5. What else moves (step 4 of T36)

Bots (defending, closeouts, drives: tuned on instant movement), pass leads (the receiver's planned path), the dunk take-off
window (it depends on speed), shot drift caps (principle 3 starts from the movement), sims and stats baselines, and online (the
plant state goes in the snapshot). Each gets numbers before and after.

## 6. Step 1 as built (16 Dec): `node tools/move-drill.js`

Sprinting with the ball (6.3 m/s), all ratings 75 unless said:

| Drill | Quickness 50 | 75 | 99 |
|---|---|---|---|
| Let go of the stick: stop | 1.43 s, 4.7 m | 1.00 s, 3.3 m | 0.78 s, 2.5 m |
| 45° cut: plant | 0.23 s | 0.20 s | 0.17 s |
| 90° cut: braking steps + plant | 0.67 + 0.32 s (before softening entries) | 0.22 + 0.27 s | 0 + 0.23 s |
| 135° reversal: braking + plant | 1.00 + 0.42 s | 0.55 + 0.37 s | 0.32 + 0.30 s |
| 180° reversal: braking + plant | 1.00 + 0.53 s | 0.55 + 0.45 s | 0.32 + 0.38 s |

After the 50-quickness run, the entry speeds were softened (quickness scales them by half as much), so slow players
brake less before a cut. Speeding up out of a plant still uses the old acceleration (step 3), so the time to get back to
speed is shorter than real for now. Arcade: the regression run is identical to the old baseline apart from the settings line.

## Sources

- [S1] Dos'Santos et al. 2018, Sports 6(4):174, Table 2 (male basketball 10 m 1.854 s, 505 2.43 to 2.49 s). https://pmc.ncbi.nlm.nih.gov/articles/PMC6315619/
- [S2] Basketball fitness review, Table 3, NBA Draft Combine 2011-12 to 2020-21 (lane agility 11.1 ± 0.4 s, 3/4 court 3.3 ± 0.1 s). https://pmc.ncbi.nlm.nih.gov/articles/PMC9213321/
- [S3] Mono-exponential sprint model (maximal velocity, maximal acceleration, time constant). https://www.mdpi.com/1424-8220/26/15/4845 ; Samozino et al., optimal force-velocity profile. https://lirias.kuleuven.be/retrieve/658059
- [S4] Harper et al. 2022, Sports Medicine, "Biomechanical and neuromuscular performance requirements of horizontal deceleration", Table 1 and text. https://link.springer.com/content/pdf/10.1007/s40279-022-01693-0.pdf
- [S5] Norman et al. 2025, deceleration profiles of elite American soccer players in change-of-direction tests. https://clok.uclan.ac.uk/55684/1/55684%20Norman%20et%20al.%20VOR.pdf
- [S6] Dos'Santos et al. 2018, Sports Medicine, "The effect of angle and velocity on change of direction biomechanics", Table 2 (plant contact times). https://pmc.ncbi.nlm.nih.gov/articles/PMC6132493
- [S7] As S1 (505 and change-of-direction deficit, male basketball).
- [S8] Topend Sports, 505 agility test norms. https://www.topendsports.com/testing/tests/505.htm
- [S9] Reliability and feasibility of change of direction testing in national basketball players (2-2 shuffle 1.23 ± 0.05 s fast, 1.40 ± 0.07 s slow). https://www.researchgate.net/publication/390669978_Reliability_and_Feasibility_of_Change_of_Direction_Testing_in_National_Basketball_Players
- [S10] Asymmetry of the single leg jump and lateral shuffle performance (lateral movements 18.1 to 42.1% of playing time, 2.28 to 4.24 m each). https://pmc.ncbi.nlm.nih.gov/articles/PMC12121893/
- [S11] NBA 2K20 gameplay notes (Mike Wang): "better foot planting, momentum modeling". https://gameinformer.com/preview/2019/08/05/seven-major-gameplay-changes-coming-to-nba-2k20 ; https://forums.nba-live.com/viewtopic.php?p=1977223
- [S12] Bleacher Report, NBA 2K26 review. https://bleacherreport.com/articles/25243638-nba-2k26-review-gameplay-impressions-videos-top-modes-and-features
- [S13] NLSC forum, "2K REALLY must fix the momentum of players". https://forums.nba-live.com/viewtopic.php?p=2006258
