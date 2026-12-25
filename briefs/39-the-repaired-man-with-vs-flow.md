# 39: The repaired man, with V's flow

CJ, 26 Dec 2026, on "With the ball 2" (K is V as he was, N has his head up, Z his head up and the loose arm), word for word:

- 02:50: "K and N appear to haev stuff arms, so i guess Z wins by default?"
- 02:51: "N seems to dribble well"
- 02:52: "also these ones seem to be using an old model, or we're going backwards, cause N is absolutely catastrophic while standing still dribbling"
- 02:53: "he slowly rotates, shoulder drops like normal, legs bow inwards and shake"

**He is right: K, N and Z are an old model.** V is Ball trial F as it stood on 24 Dec at 01:51. The line on `motion-oneshot` went on from there: A4 (the ordered 180), A5 (F's ball in A4, a stand he stays in), A6 (a shoulder that stays up as he stands and dribbles, a free arm that makes room, no 180 begun from a step backward), A7. The Mediator put the unrepaired F on the page as V and did not say so. V was never compared with A6.

## Measured (`work/39-mediator/still.js`; his own visit played again; `stand.jpg`)
| stands and dribbles about 60 s, stick at rest | turns by himself | knee shakes, one in ten | knee's fastest | shoulder up and down in 1 s | pieces |
|---|---|---|---|---|---|
| N, his visit | 119 degrees | 0.94 cm | 105 cm/s | 11 cm | F1_C14 (a runner!), 102_20, M1_C24 |
| V, N, Z, own run | 102 to 136 | 0.93 to 0.97 | 102 to 109 | 11 to 12 | the same |
| A6 | 1 to 2 | 0.09 to 0.22 | 9 to 19 | 0 | 127_04 or F1_C2 |

A6 holds still, but he stands like a shop-window dummy: straight, stiff, waiting.

**This takes back what topic 36 and the first text of this brief said: the shoulder's drop is a fault, not the slinkiness.** What he liked in V must be looked for in how V moves.

## Find out
1. **What does V do better than A6 when he moves?** The same stick for both, walking, running, bends, turns, with and without a hand change: trunk, hips, steps, how he takes the ball along, how soon he answers. Name it, with numbers and strips.
2. **Man one: A7 of `motion-oneshot` (commit a264572) with Z's head, and Z's free arm in time.** Z's arm runs 0.13 s behind the leg: with his own knee furthest forward the hand is 20 cm ahead of the shoulder, player 102's 48 cm behind, and the fingertips are in the thigh 11% of a run (`work/36-checker/`). It has to go against the leg of its own side, loose, clear of the thigh where the hand really is, and not leap at a hand change.
3. **Man two: man one, moving as V moves,** by what 1 has found. Every repair of A4 to A7 stays in.
4. **The stand, in both:** low and ready, knees bent and over the feet, weight on the balls of the feet, awake: small, slow shifts, the trunk breathing with the bounce. But the feet stay where they are, he does not turn, the knees do not shake or fall in, the ball's shoulder hardly drops (no more than 2 or 3 cm), and it does not loop visibly. No runner's piece in a stand.

**A gate before the page goes out:** `still.js` for each man (turns less than 5 degrees in 60 s, knees as calm as A6's), the seven points of `work/33-mediator/seven.js` (hand jumping at the push, going backward in a 180 from a stand, ball left behind at a start and the rest), and M200's own tests on the branch. A man who is worse than A6 in any of them does not go on the page: say so instead.

## Deliver
- A private page, "With the ball 3", everything as the HANDBOOK asks, in his folder (ZBall, Play now). New letters by lot: A6 as he is; man one; man two.
- Films from the side, the front and the game's own camera, the same moments for all three: **standing for 20 s**, a start and stop, a steady run, hand changes standing and running, four 180s from a stand.

How: four hours at most. Man one with the stand first, on the page within an hour and a half. Push at least every 30 minutes. Look at `git log` and this brief at every push: CJ may steer an early page, and what he says is written here.

Start from: `motion-oneshot` a264572 (`tools/motion-oneshot/man-a/`), `work/36-researcher/up36.js`, `work/36-checker/`, `work/33-researcher/men33.js`. Not `mediator/`, `docs/DECISIONS.md`, `docs/STATE.md`, commit texts of `main`.

The checker watches first, without the key: the films mixed, 30 pictures a second or close strips, the long stand first. For each man: alive or a dummy, calm or shaking, what the free arm does against the legs, who is most at ease. Then the gate again with scripts and seeds of its own, 60 s stands after a run, a stop, a turn and a hand change among them.
