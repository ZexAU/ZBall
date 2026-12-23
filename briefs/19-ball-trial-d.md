# 19: Ball trial D: the ball is part of what is searched for

CJ, 23 Dec 2026, on the new body: "our man has no context of purpose". 24 Dec, 00:33: "reminder, we're still in infinite usage week". The question whether the ball can go on top of this body is the Mediator's; it is the largest thing not known about it.

This topic tries one way: every piece of the pool that shows a dribble carries its ball with it. Where the ball was recorded, that one; where only the arm was (person 102), the ball is worked out once from his hand (when it closes and pushes, where a real ball must have bounced in between). Hand, side and moment of the dribble are then part of what the search compares, so that the next piece fits the ball as well as the feet; between two pieces the ball flies on as a real one. It is a trial in the sandbox, nothing for the game.

Known:
- **The man: Trial A** (`work/11-researcher/`: `man.js`, `pool.js`, `build-data.js`, `run.js`, `measure.js`, `page.html`; results 11 with its check). All recordings lie in one pool, and many times a second the piece is looked for that fits how he moves now and where the stick wants him. CJ steered it and another trial without knowing how they work: 24 Dec 2026, 00:14, "huh yeah trial A is kinda sick"; 00:15, "trial A, no question"; 00:32, "i feel like this system is getting us somewhere. it feels promising".
- CJ's two rules for it: pieces get tags that lean the search and never shut one out ("like a jog might work as a transition into a run, but if it's forced as a jog, another anmation might skip past a good blend and look choppy", 00:21); and no sliders for him.
- **In many of the pool's clips the basketball player (CMU 102) is dribbling: his arm works on a ball that was not recorded.** Results 07, with its check: right hand likely in 102_06, 07, 30, up to 4.6 m/s; left from 0.75 s on in 102_19; hand changes guessed in 102_08, 11, 12, 14, 15, 16. CMU 06 has walking dribbles and 41 s of low dribbling on the spot, without the ball.
- With the ball in the file: BallPlay-M (Apache 2.0; address and clips in results 07): right-hand dribbles up to 3.2 m/s, a turn with a hand change, between the legs, a dribble into a jump shot, lay-ups, catches. 60 pictures a second.
- A real ball falls at 9.8 m/s² and comes back up at a share of its speed; the game's own numbers are in `src/tuning.js` on main (`gravity`, `restitution`, `ballRadius`, `dribbleReturn`), its dribble in `src/dribble.js` and `src/handling.js`. The game's rule: the ball is a real ball in flight, and is lost only by another player's action.

Find out first (an hour at most): can the ball be worked out from the arm of person 102? Test the method on BallPlay-M, where the true ball is in the file: hide it, work it out, compare. Then list which clips are dribbles, with which hand, from when to when. If it cannot be done well enough, say so with the numbers and go on with what is certain.

Deliver a page private to CJ, called only "Ball trial D": the same man under the keys and a pad's stick, with a ball he dribbles from the start; a key and a pad button to change hands. Nothing to set, nothing on it about how it works. Its address in the conclusion, its file in `work/19-researcher/`.

Find out, with the stick through a script (it takes 0.1 s to go over): standing, a jog, a run, starts in eight directions, a cut either way, the stick thrown right back, side to side every 0.45 and 0.8 s, let go:
1. How far is the palm from the ball when it should be on it, and how long is it on it? How far does the ball stray from a real ball's flight?
2. How much of his body is still what Trial A would have shown, part by part? Does he still get under way as soon?
3. Does the rhythm of the ball fit his steps, as it does in the recordings with a ball?
4. Where does it fall apart (which cut, which hand, which speed), and is that for want of recordings, or by the way itself?
5. A hand change through a cut: what does it need?
6. What speaks for and against this way, for shots, passes, catches, a defender's hand on the ball, and ten men?

How: about three hours. Strips and film first, then numbers. A rough one that shows the feel is worth more than a clean one that stands still. Push at least every 30 minutes.

Read, on this branch: results 07, 08 and 11 with their checks, the scripts of 07 and 11. On `motion-oneshot` at 2e70826: `tools/mocap/`, `tools/motion-oneshot/`. On main (say which commit): `src/dribble.js`, `src/handling.js`, `src/tuning.js`, `src/ball.js`, `docs/ball-physics.md`. Not other briefs or results from 14 on, `mediator/`, `docs/DECISIONS.md`, `docs/STATE.md`, commit texts.

The checker steers the page first and writes what he sees, then rebuilds questions 1 to 3 with a stick script of his own.
