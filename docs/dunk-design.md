# Dunk design (rework)

Status: agreed with CJ in his dunk thread, item by item (15 Dec 2026). Section 2 is built (T13: `dunkWindow`, `dunkJump` in `src/finishing.js`); sections 3 and 4 are drafts (T18, T19).
Tasks: T13 (take-off window and jump), T18 (hand in the air, slam, blocks by contact), T19 (defender side). Related, not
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

- **A jump is only as high as the dunk from this spot needs.** The hand's path must reach the dunk point (over the rim, by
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

## 4. Blocks by contact

**Today:** a dunk is not tested against the defender's hand. One chance roll decides "stuffed" from a contest score (distance,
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
  chance remains (for hand-rim contact only) is to be settled when T18 is written.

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
