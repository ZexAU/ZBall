# 09 conclusion: what the bot guard gets wrong

1. He is still running out at his man, at 2.5 to 3 m/s, at the moment he first sees him go (about 0.46 s after the catch). That is the main cause, to both sides.
2. He plans his run so that he can only just stop at his place. That works for a man who stands and fails for one who goes.
3. A second cause waits behind it: he reaches for the ball. By itself it changes nothing, but once he arrives slower it still gets him beaten.
4. Fixing only his eyes, or his plants, does not cure it. With both causes gone he is passed 1 to 3 times in 23 to 27, so a cure can easily go too far.
5. The count is fair about the bot, but the man on the script stops and starts far harder than a body can, so the true number for a person is probably lower.

## 1. Is the count fair?
**Mostly.** "Past him" means what it says for the bot: my stricter meaning gives nearly the same count. The picture holds at the top and in the corner. A man who waits 0.5 s still gets by on the side away from the guard (16 of 23), but hardly on the guard's side (2 of 23).

Three warnings:
- **"Straight" is not good defence.** Most of those end within 0.6 s, and where I read the log his first dribble had bounced off the guard's body. Don't read 2 of 33 as a stop.
- **The man is helped.** He goes from 4 m/s to nothing in 0.1 s, then to 4.9 m/s in 0.15 s. No player can. The guard has a body's brakes. With a man who also stops and starts like a body, drives to the guard's side almost never work (2 of 23), but away from him they still do (17 of 23).
- **Few scenes.** 24 catches are about 12 different ones.

## 2. Where the bot and Red 1's own guarding part
**In the first step after the catch.** Both see the man 0.2 s late, still running sideways.
- The bot adds that old run to his own aim: he heads 0.9 m beside where he sees him and tries to run along with him (`lead` and `u`, `src/bot.js` 1529 and 1541). He keeps his speed.
- Red 1's own guarding heads for where he sees him. That is a sharper turn, so he plants a foot and loses speed.

At 0.45 s the bot comes out at 2.6 m/s, the other at 1.8 m/s from further back. This difference is only part of it: a bot who knows at once that the man stops is still passed 16 of 24 and 13 of 23.

**What does the damage is shared by both**: a speed planned to the last moment (`guardArrives`, `src/bot.js` 303; `want`, `src/defender.js` 391). Red 1 is passed less, most likely because he happens to be slower at that moment (I did not test that on him alone).

## 3. The causes and their worth
| cause | shown? | worth |
|---|---|---|
| Still coming out fast when he sees the man go | shown | speed gone at that moment: 22 of 24 down to 2 of 23 away, 19 down to 3 of 23 to his side |
| Reaching for the ball as he arrives | shown, but only once he arrives slower | with a slower arrival: 7 down to 3 away, 14 down to 3 to his side |
| Reaction time, 0.19 s | shown | none at all: 12 of 23 and 7 of 23. A person has one too |
| Thinks the man is still running | shown, smaller | known at once: 16 of 24 and 13 of 23 |
| The man's body has no limits | shown, uneven | see above |
| Plant foot | shown to be **no** cause | 22 of 24 and 19 of 23, unchanged |
| Extra room for a driver | shown to be **no** cause | unchanged |

**Why the switches looked so odd:** without `freshEyes` the guard makes a wrong step first and hangs back. That is an accident that slows him, and slower is what helps. Without `guardArrive` he flies past the man, which closes his own side and opens the other.

## 4. What a real defender manages
Skilled students were passed in about half of their one on ones: about 3 in 10 when light on their feet, 6 in 10 when their weight was loaded. A man closing out at 3 to 4 m/s needs 0.6 to 0.8 s and at least a metre to stop, so in that half second he cannot turn it round either.

**My guess, not a measured number:** a man who goes at once on a guard still running out should get by in about half to two thirds of the tries, and about 3 in 10 on a guard who is there and still. Today it is about 9 in 10 on the first, and 1 in 10 on the second.

## 5. What argues against this, and what came of it
- *"It is the plant."* Taken out: no change.
- *"It is where he is, not how fast."* I took his speed away at 0.455 s and left him where he was: 2 and 3 of 23. Taken away at 0.24 or 0.35 s it did not help, because he set off again.
- *"Then speed alone should beat him anywhere."* Not quite. Put on his place at 0.24 s and coming out at 3 m/s he is passed 8 of 23 away and 2 of 23 to his side, because he knows he is there and brakes at once. So it takes both: not there yet, and still at speed.
- *"It is the man's body."* Partly true to the guard's side, not away from him.
- *"It is luck of the seeds."* New seeds gave the same: 26 of 28 both ways, and 1 of 27 with both causes gone.

**Least sure:** how much of this a person feels on the pad, since no person can stop and start as the script does.
