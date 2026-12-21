# Dunk design (rework)

Status: agreed with CJ in his dunk thread, item by item (15 Dec 2026). Section 2 is built (T13: `dunkWindow`, `dunkJump` in `src/finishing.js`); sections 3 and 4 are drafts (T24, T25).
Tasks: T13 (take-off window and jump), T24 (hand in the air, slam, blocks by contact), T25 (defender side). Related, not
duplicated here: the gather's foot slide (`docs/research/foot-skate.md`, PR 272): the gather's last two steps will need to be
real plant steps; this design assumes that and does not change the gait.

## 1. The principle

**The game decides once, at take-off, from the real state. The move is built from that decision, never picked from a list.**
(CJ, 15 Dec: "agree".)

What CJ wants to avoid (15 Dec): "2K does it really really well but only the calculation side, it feels so bad that it locks you
into predetermined animations that make you go 'wait, i didn't do that'". Here the position and speed are the input and the
animation is shaped to them: no snapping to a spot, no canned dunk, nothing the player did not line up.

Three moments:

1. **Press (the gather starts).** R2 toward the basket with the shot stick held, as today. The game checks only whether a dunk
   is possible at all (the take-off window, section 2, exists). Nothing is locked. The run is not steered.
2. **Take-off (the gather ends).** The one calculation. It reads where the body is, its speed and direction, its body numbers
   (height, wingspan, vertical) and every defender's position, reach and block numbers, and solves the jump: how high and how
   far, so the hand meets the rim from this spot. A defender in the line raises the height needed.
3. **In the air.** The body's arc is fixed (ballistic). The hand and ball are the player's to move, within what an arm can do
   (section 3). A block happens only by contact (section 4).

## 2. Take-off: the window and the jump

CJ, 15 Dec: "extremely tall players still walk right up to the basket before they initiate their dunk, so their arms end up a
foot above the basket, then it comes straight down vertically. there needs to be some level of realism where their height and
wingspan matters ... they take off where their peak height is the point where they dunk, they dont jump 3 feet above it then
slam down immediately."

**Today:** every dunk uses the full dunk jump (`finishJumpH() * dunkJumpScale`, plus `dunkRunLift`), whatever the reach, and the
run-in (`requestFinish`) takes everyone to about the same spot (`dunkStandoff` 0.45 m plus about 95% of the air carry). The hand
peaks well over a long player's rim and comes straight down.

**New:**

- **The needed jump: as high as the dunk from this spot needs** (the floor of every dunk's jump; bots and, since M176, people ask for more, below). The hand's path must reach the dunk point (over the rim, by
  `dunkClear`). From the nearest spot, the top of the jump is the dunk. From further out, the jump is higher, so the hang time
  carries the body in, the top comes before the rim, and the ball goes down onto it.
  CJ, 15 Dec: "a jump from far out might be the players max vert which puts their arm way above the ring. this gives them a lot
  of distance they can cover without wasting it going directly up."
- **Each player has a take-off window** set by reach (height, wingspan), vertical and the speed toward the rim:
  - Nearest: the smallest jump that gets the hand over the rim. The peak is the dunk.
  - Furthest: a full-vertical jump, dunking on the way down.
  - A faster run stretches the window; a standing start shrinks it (standing dunks are always close).
  - A defender in the line raises the height needed, which shrinks the window from the far end.
  - No window (cannot get over the rim from anywhere, or over the defender): as today, a layup in the layup band, or no dunk.
- **Where in the window (CJ, 15 Dec):** "if you're coming in from outside, it needs to be the earliest point it possibly can.
  with momentum, michael jordan style. otherwise it's a similar issue to today where they run next to the basket then initiate
  the jump cause it would make for an unblockable, but unrealistic dunk." So: holding the stick from outside the window takes
  off at the **far edge** of the window. Pushing the stick when already inside the window takes off from there (the gather
  covers its own ground first, as today).

- **Two long strides decide it (M147, `finStride`, on; CJ, 20 Dec: "take two lengthy strides (based on player physicals) to get to the basket instead").** The gather
  is two running strides, as long as his legs and his run make them (`finStrideTime`), braked over the second, and he leaves the floor where the second one lands: pressed far out
  he runs in and still takes the long leap from the far edge; pressed nearer, the strides carry him into the window, down to its near edge. This replaces "the earliest
  point it possibly can" (above) for dunks that can be nearer. Run in as far as he may and still short, the strides stretch up to `finStrideFit` (15%). `node tools/stride-press.js`.
- **Bots go up as high as they can (M66, `dunkJumpMax`, on; CJ, 18 Dec: "allow bots to jump as high as they can for dunks, removing the
  economical way they dunk now").** The take-off spot is the same; the jump is the full one (`dunkJumpShare` 1), and the palm comes to the
  rim at the top, or at the first moment after it that works. The game flies the dunk ahead with its own code (`dunkFlies`: body, hand, the
  arm's swing) and takes the highest jump whose ball goes down through the ring, at most `dunkJumpLeeway` (0.10) under full; past that, the
  jump the dunk needs. From the far edge the needed jump is already the full one. `node tools/dunk-jump.js`.
- **Your own dunk goes up as high as yours can, as the bots' do (M176, `dunkJumpMaxYou`, on; CJ, 22 Dec: "the task where you jump as high as
  your player can during a dunk, rather than just skimming it").** A person's dunk (the pad, or an online friend's) takes the same
  `dunkJumpHigh` with the same `dunkJumpShare` and `dunkJumpLeeway`; nothing else changes (the window, the take-off, the hand, blocks by contact).
  Off: the needed jump, as before M176. `node tools/dunk-jump.js` plays the person with it off (must equal needed) and on (must equal a bot's high).

Built numbers (T13, `node tools/dunk-window-check.js`, vertical 75, run straight in): 1.90 m / 2.00 wingspan 2.15 to 2.48 m at 6.5 m/s sprint, 2.46 to 2.85 m at 7.7; 2.10 / 2.20 1.85 to 2.99 m, 2.11 to 3.46 m; 2.25 / 2.50 1.37 to 3.35 m, 1.54 to 3.89 m. A run-in from outside takes off within 8 cm of the far edge.

The first sketch of the window, from the discussion (game reach model: hand straight up at `0.5 h + 0.79 ws`; rim 3.05 m; hand 0.18 m over; 4 m/s carry
in the air; 0.45 m standoff; full jump 0.8 m). Illustration only, not targets:

| Player | Standing reach | Rise needed | Nearest take-off | Furthest |
|---|---|---|---|---|
| Guard 1.90 m, wingspan 2.00 | 2.53 m | ~0.75 m | ~2.0 m | ~2.5 m |
| Wing 2.01 m, 2.13 | 2.69 m | ~0.59 m | ~1.9 m | ~2.9 m |
| Very long big 2.21 m, 2.43 | 3.03 m | ~0.25 m | ~1.4 m | ~3.3 m |

The far edge comes from hang time: carry = speed x (time up + time down to the rim). The near edge is a short hop (a long
player barely leaves the floor).

## 3. In the air: the hand, the ball, the slam

- **The body is locked at take-off; the hand is not.** The right stick moves the ball within the arm's real envelope (shoulder
  plus arm length, `src/reach.js`) at a real hand speed, never instantly.
- **Hand by stick angle at take-off:** straight up is two hands; off to a side picks that hand. The hand can change in the air
  (CJ, 15 Dec: "which can change in mid air, accounting for physics and semi realism"): switching hands means passing the ball
  across, which takes real time.
- **A one-hand dunk moves the ball on its own path** (out wide on the far side from a defender, cocked back, or reaching out),
  not the two-hand vertical line with one arm drawn on. (CJ confirmed this reading, 15 Dec.)
- **Slam = right stick down.** The ball goes where the hand is when you pull down: over the rim is a dunk; too early hits the
  front of the rim; too late you are past the top and falling.
- **No stick down:** the ball is held up, "statue of liberty" style, and the arm follows the arc to the latest moment it can
  still go in, then slams (CJ, 15 Dec: "like giannis where he holds the ball straight up statue of liberty style, then slams it
  down last moment"). This is the default, not an assist that changes the outcome.

### 3b. A dunk started in the air (M45, `airDunk`; 0 on main, 1 on /test/)

CJ, 17 Dec: "if the player is already in the air within range while holding R2, right stick initiates a dunk". In the air with the
ball held and R2, `finishFor` asks `airDunkPlan` (`src/finishing.js`): the flight as it is (no new jump, no push; the body keeps its
speed, falling with `fallMultiplier`), step by step to the landing, the first moment at or after the top (else the last before it) when
the palm gets `dunkClear` over the rim from where the body is then (`finishHandOverRim`, the same arm envelope as the window), the chest
no nearer than `finishStandoff`, the ball in the hands never under the ring below the rim on the way (it would come up through it), and
time for the hand to carry the ball from the hold up over the rim at `airDunkHandSpeed` (4 m/s on average). Then `beginAirDunk` builds
the dunk from that state: the same `dunkMove` with its top at that moment, the hand from where it is, up over the head, then over the
rim; the make roll, slam and release as any dunk. No moment works: the press is the jump shot it was. Without R2 nothing changes.
Checked by `npm run check:dunk` (`tools/dunk-path-check.js`: a sweep of air presses, 4 builds, rising, peak and falling, standing and
2.5 m/s in; the game dunks exactly where `airDunkPlan` says, never where the flight cannot reach, and every air dunk meets the path
rules), and the viewer's "Put-back dunk (from the air)" (the Big build). Bots reach it through `finishFor` with R2 held, but today no
bot holds R2 in the air (M44: in the air with no finish it waits to land; its dunk choice needs the floor), so bots make none yet.

## 4. Blocks by contact

**Built in M128: section 12.** Before it: a dunk is not tested against the defender's hand. One chance roll decides "stuffed" from a contest score (distance,
angle to the line, hand higher than the ball). A two-hand dunk holds the ball straight up, so a defender jumping straight up in
the line nearly always wins (CJ, 15 Dec: "a defender going up vertically always always blocks a two hand dunk cause they're both
designed to be perfectly vertical").

**New:** a block happens only when the defender's hand and the ball are in the same place at the same time, checked every frame.
- Both sides are a fixed body arc plus a hand moving inside its own reach envelope at its own speed.
- Walling up (straight up) covers a ball coming up the middle; it does little against a one-hander carried wide on the far side.
  Going sideways at it risks a foul.
- A bot defender aims at where the ball can get to (the reachable region along the finisher's known arc), not at a known plan.
- The extra height a contest needs comes from measured block data (research brief 2, contested actions; pending), not invented
  numbers.
- The make roll: with this design most dunks succeed or fail visibly from the arc, the slam timing and the contest. Whether any
  chance remains (for hand-rim contact only) is to be settled when T24 is written.

## 5. Data needed

| Need | Have | Source |
|---|---|---|
| Arm reach envelope | Built | `src/reach.js`, `docs/reach.md` |
| Body numbers, vertical | Built | `src/limits.js`, `docs/physical-limits.md` |
| Approach speed, gather | Built | `data/reference/dunk-approach.json` |
| Speed a running jump keeps into the air through the plant (take-off distance itself is computed, CJ 15 Dec) | **Check** | `data/reference/dunk-approach.json`, else find (cited) |
| Hand speed holding a ball overhead; time to switch hands in the air | **Need** | to find (cited) |
| Block rate by defender reach, vertical, timing, separation | **Pending** | research brief 2 |

## 6. Online and guest

The stick input is already sent to the host; the host solves the take-off and runs the contact check. Anything new that changes
state (the chosen hand, the hand's position, the slam moment) goes in the snapshot.

## 7. Measured, M40: every dunk, where the defenders were

Measure only, no change in `src/`. `node tools/dunk-check.js --sizes 2,5 --seeds 1-5 --out FILE.json` (Animation 975e89b; `--from FILE.json`
prints the report again from a saved run): /test/ settings (keepAfterMake 1, holdCount held, ownCapsule 1), Watch bots, full court,
10-minute games, seeds 1 to 5. Each dunk is caught from the game's own log lines (the bug log's `bugLogTap` hook, wrapped by the tool)
at the gather, the take-off, the roll and the slam; at each it keeps the ball, the rim and every defender. Two runs gave byte-identical
output for both sizes.

**Reach test** (geometry only): standing reach 0.5 h + 0.79 wingspan (the game's own, `defReach`), shoulder 0.82 h, arm = reach - shoulder;
with the defender's vertical V, a hand can be at horizontal distance dh <= arm and up to shoulder + V + sqrt(arm^2 - dh^2). Tested at the
ball's position at the slam (at the roll for the 8 dunks with no slam line). **Tried** = a defender left the floor or reached
(`reaches.def`) between the gather and the roll.

| | 2v2 | 5v5 |
|---|---|---|
| Dunks (10 games) / made | 511 / 97.3% | 395 / 97.0% |
| (a) no defender could reach the ball | 456 (89.2%), made 98.2% | 313 (79.2%), made 97.4% |
| (b) one could have, nobody tried | 0 | 0 |
| (c) a defender jumped or reached | 55 (10.8%), made 89.1%, mean contest 0.14 | 82 (20.8%), made 95.1%, mean contest 0.08 |
| Nearest defender to the ball at the slam (all dunks), median / 10th percentile | 3.22 / 2.28 m | 3.26 / 1.72 m |
| NBA 2024-25 (`data/reference/nba-dunks.json`, source `bbr-nba-2025`) | dunks 6.1% of all attempts, about 27% of attempts at 0-3 ft; made about 88% (87.3 to 88.8%, derived: 393 made of 0.061 x 7318 attempts per team-season) | same |

- **(a), how the attacker got there.** In 2v2, 88.2% of (a) start from the inbound after the other team's made basket with no pass, and
  7.2% the same with a pass; rebounds, steals and turnovers together 4.6%. In 5v5: 71.2% after a make with no pass, 19.5% after a make
  with a pass, the rest 9.3%. The ball was closer to the rim than every defender at the gather in 99.8% / 99.4% of (a), and the on-ball
  defender was never between the ball and the rim. The gather comes a median 3.29 s / 3.32 s after the possession starts (quartiles
  3.28 to 3.32 / 3.28 to 3.72 s): a straight full-court sprint. So (a) is a footrace the defence cannot win, not a beaten man off the
  dribble: the on-ball defender's top speed is `P.defSpeed` 5.5 m/s (`src/tuning.js:402`, capped at `src/defender.js:183`), a bot help
  defender's 0.92 of that, 5.06 m/s (`src/help.js:53`; only a person helping may sprint, `src/help.js:63`), and the ball handler's sprint
  is 7.0 m/s (`src/tuning.js:26`).
- **(b)** is empty in both sizes, so there is no "could have but did not" to explain. One code fact for when it is not: a bot help
  defender never jumps (`hopStep` gets a jump only from a person's input, `src/help.js:56`); only the on-ball defender has a jump read.
- **(c)** is always the on-ball defender jumping (57 jumps in 55 dunks, 84 in 82), and mostly from far away: at the slam only 5 of 55 / 3 of
  82 had any defender within reach of the ball; the jumpers stood a median of about 2.5 m from it. They jump late, from behind.
- Groups of 30 or more dunks: all of (a) and (c). (b) has none.

## 8. Decided at take-off, bent after: measured (M49)

Measured with `node tools/dunk-arm-check.js --sizes 2,5 --seeds 1-5` (Animation 4d1d38e, the /test/ list). It measures the frames as the
game draws them, 60 a second (renderState, the hand marker, drawSkeletons), over the same games as `tools/dunk-check.js`; scores and
gathers are identical, so drawing changes nothing. Two runs gave byte-identical results. `--judge` checks the tool itself on a standing open
dunk, then with the arm bones cut to half. `--sheet FILE DIR` draws contact sheets. 182 dunks in 2v2 and 221 in 5v5.

- **The arm itself never gets longer than the arm.** In the air, the palm stays within the arm's length (`skelBuild` `reach`) of
  the shoulder's place on the chest: the IK in `src/skeleton.js` (shrug, lines 132-137) and `finishInReach` (`src/finishing.js` 312-320)
  hold it. It goes over only in the slam: 13 of 182 dunks (2v2, at most 18.2 cm) and 9 of 221 (5v5, at most 13.9 cm), the shoulder
  "shrug" lifting the shoulder up to 43 cm off the chest while the chest falls.
- **The ball leaves the hand.** While the move says the hand holds the ball, the ball is more than 5 cm off the drawn palm in 1,581 of
  9,903 frames (2v2) and 1,429 of 11,809 (5v5). About half of those are the gather's first 0.1 s (the ball still coming up from the
  dribble). The rest are in the air, mostly the slam: up to 2.57 m (2v2) and 1.47 m (5v5).
- **The body is stopped in the air and the dunk goes on.** At the top of the jump the dunker's body is more than 30 cm short of the path
  planned at take-off in 64 of 182 dunks (2v2) and 63 of 221 (5v5); 53 and 43 of those were made. In the six worst cases, a help defender's
  body is touching the dunker at take-off (0.62 to 0.64 m apart, two body radii) and stops him in the air. The character controller does
  this (`src/player.js` 147, "bodies block bodies"; then 160 makes what happened the speed). It is not the contact model (`src/contact.js`):
  a help body is not one of its bodies, so two of the six were stopped with no contact at all. Most of the others also had the defender in
  contact (`contactKeep`, `src/player.js` 161; an airborne dunker pushes with `pushAir` 0).
- **Where it is decided and where it is bent.** The roll at the top decides the outcome (`decideFinish`, `src/finishing.js` 344). Its
  inputs are the take-off plan (`f.short`, `f.speed`) and only the on-ball defender's contest (341, `defContest`). Nothing in it reads
  where the body actually is. A made dunk then sets the release point to the rim's centre (351). The slam (`stepFinish` 323-328) moves the
  ball there from wherever the hand topped out, however far that is (up to 1.9 m), and the slam lasts as long as that distance takes
  (366-372). The hand target follows the ball (`playerHandPos`, `src/handling.js` 95), so the arm points straight at it from a shoulder
  lifted off the chest. After the release the hand stays on the rim while it is within 1.1 x the arm (`src/handling.js` 101).

The fix is CJ's to pick. Options for the Mediator to frame: decide the outcome from where the body and hand really are when the hand gets
there, not from the take-off plan; or let a help body enter the contact model (and the contest) instead of stopping the dunker as a wall.

## 9. No make roll: the rim decides (M50, switch `dunkPhysics`, on in /test/)

With `dunkPhysics` 1 a dunk has no roll and no placed release point (`decideDunkPhys`, `stepDunkPhysSlam`, `launchDunkPhys`,
`src/finishing.js`). The hand carries the ball up on the arm's own reach from where the body really is (`finishInReach`), and at the top
starts the slam from where it is. Every step the slam pushes toward the point over the rim's centre within that reach. The ball leaves the
hand with the hand's own velocity, and the ball and rim physics and the scorer decide. The contest is read and logged but decides nothing;
a dunk is never stuffed (that came from the roll). Measured (M50 Results): open dunks made 83% (2v2) and 93% (5v5); all dunks 54% and
67%. Many misses are a hand that only just gets over the rim and lets the ball drop slowly through the ring; a defender can then take it
out of the net (the reach rule for a ball below the rim, `src/reach.js`), and it is called a rebound (34 and 26 in ten games). The
drawn arm can still pass its length in a slam that runs past the landing (the game's shoulder does not crouch with the drawn body). Open.

## 10. The dunker's momentum after the dunk (M55, inside `dunkPhysics`)

No speed cut at the dunk (`dunkAfterCarry` is not used with `dunkPhysics`) and no set hang time (`dunkHang` is not used for the drawn hand or
the busy arm with it). If the dunking hand lets go within reach of the ring (a hand's length from the palm, the ring within the arm's
length of the shoulder), it grips the rim (`dunkGripTake`): the shoulder is then held within the arm's length of the grip, so the body swings
on the arm under gravity (only the velocity that would stretch the arm is removed) and lets go when the swing stops carrying it on, the
feet are down, or the arm would stretch (`stepDunkGrip`, called from `src/player.js` before the body moves). Without a grip the body flies
on, and the board, post, rim and players stop it through the character controller. The slam (M54) now re-aims at the rim from the shoulder
every step, so a body that keeps its speed still drives the ball down and back through the ring.

## 11. From where he really is, and a solid board (M131, switch `boardSolid`)

**The take-off** (`finishPlant`, `dunkWindowReal`, `layupPlanReal`, `src/finishing.js`). A finish leaves the floor with the run's own velocity, changed by no more than one plant foot can
(`realPlantFor`, `src/movereal.js`): turned at most as far as a plant takes a body that fast (about 97 degrees at 4.5 m/s), at the share of speed that turn keeps (the gather's braking counts toward
it), and slower by at most what it brakes while the foot is down (about 1.2 m/s). Under 2 m/s no plant is needed. The window is read from where the gather really leaves him, at that speed.
It is no dunk when the plant cannot turn him to the rim, when his body would be past the spot before his hand is up, or when his hand does not get to the rim; then a layup, and from over
`layupRange` a jump shot. A bot that is too near for its full jump takes the quickest one that works, down to the needed one.
**The gather** asked for inside the window takes quicker steps and ends at the near edge (it used to run on to 0.70 m from the rim: that is why 4 in 5 left from inside it).
**The board** (`finishGlass`, `hoopBoardHit` in `src/hoop.js`): each step of a finish the held ball stops on the glass and slides there while the hand can hold it; it is lost when the arm meets the board, the
glass holds it out of reach, or it hit faster than a hand holds (`reachSecureSpeed`). The skeleton lowers any arm that would pass through the board (`src/skeleton.js`).
Checked by `node tools/glass-check.js` (games; `--stage` CJ's two moments of 19 Dec; `--drawn` the drawn arms; `--sheet FILE.png` pictures, off and on).

## 12. Stopped by a hand on the ball (M128, switch `dunkBlock`)

From the gather to the moment the ball leaves the dunker's hand, every physics step (`dunkTouch`, `src/finishing.js`; `dunkHands`, `src/defender.js`).
**The hand.** Every defender's (the bound man's, and with `handsAll` the others'). It comes up from the ready position his reaction time after the gather began, at most `dunkHandSpeed` (6.5 m/s, the poke's own; an
estimate), on his own arm, riding his own run and jump. It goes to the first place it can meet the ball. Where that is he reads from what he saw a reaction time ago (`dunkSeen`): the ball as it was moving, no further from
the dunker's shoulders than his arm; the line every dunk takes, up over the head and then across (`DUNK_LINE`); over the rim as the dunker's body gets there. Never the plan. A person's hand does the same; his place and his
jump are his. The arm does not go through the dunker's trunk or head, the board, or the ring.
**The touch** (`dunkMeet`). Along the line from his hand to the ball each has behind it: the arm's weight (0.05 of the body, Winter) x the body's speed, 0.416 of it x the arm's own swing (radius of gyration 0.645, Winter), and
the most push of `src/contact.js` for `dunkHandPush` s (0.025, an estimate). Two hands in the gather count twice; one palm pushes only the way it faces and as far as the skin grips (0.7, Yamaguchi et al. 2020: a floor, not a value).
The dunker has more: the ball goes on and the other hand is thrown off for `armRaiseTime`. The defender has more: the ball is loose with the speed of the two hands. In the air that is a blocked shot, in the gather a ball knocked loose.
**Both hands (M139, switch `dunkWall`).** While there is a place ahead on the ball's way that lies in front of him, within both arms, and both hands can be there in time, both go to the first such place, palm beside palm.
With both up the shoulders stay level, so both arms are `SKEL_SHRUG` (0.06 of his height) shorter than one alone: to a side, or at the very top of his reach, he goes with one as before. Each hand that is on the ball adds what is
behind it. They never land in the same 1/120 s: the first stays on the ball for `dunkHandPush` s, the time its push is counted for, and the second counts if it lands in that time. Beaten, both are thrown off together.
**What the dunker believes** (`dunkHere`, `dunkWorth`, `src/bot.js`). He flies his own dunk ahead against every man within 3 m with the same functions; if a hand would be on it, and a layup is worth more, he does not dunk.
**Before M139** (`dunkWall` 0) a man straight in the line never stops a live dunk: his waiting hand has less behind it than a ball carried across at 8 m/s. How much strength counts (`dunkHandPush`) decides it and is not sourced: at 0.05 he stops 4 of 20
on the first touch, at 0.1 19 of 20. Today's line runs over the middle, so a man on either side of it gets about the same (one hand carried wide is T24). `node tools/dunk-block.js` (staged), `--nobody`, `--games`, `--sheet`.
