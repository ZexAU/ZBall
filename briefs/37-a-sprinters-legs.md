# 37: A sprinter's legs, not a distance runner's

CJ, 25 Dec 2026, 11:28, on the page "Trial A7" (P of The sprint 2 in his man), word for word:

"A can't sprint, B still looks like a distance runner. his feet flopping complete under and behind him doesnt help (his toes point backwards at times)"

(A is the man before, who has no sprint; B is the one meant.) Before, on K and L: "they don't look like they're sprinting, just a faster jog". So start, ball and arms were mended, and the legs are still a jogger's: they are ACCAD Male 1's run at 5.45 m/s, stretched to 7.

## What the Mediator measured (`work/37-mediator/legs.js`, on `motion-oneshot` a264572; straight on, the last 2 s of 6)

| | sprint, no ball | sprint, ball | his plain run, 4.2 m/s |
|---|---|---|---|
| steps a second | 3.29 | 3.19 | 2.67 |
| the foot points past straight down, toes to the back | 43% of the time | 46% | 32% |
| ... almost flat backward (more than 30 degrees past down) | 36% | 40% | 21% |
| ... at most (180 = toes straight back) | 172 | 173 | 150 |
| ankle open at most (90 = as he stands; the more, the more the toes point away) | 145 | 146 | 147 |
| knee bent at most, about | 109 | 108 | 111 |
| thigh ahead / behind at most | 56 / 26 | 54 / 32 | 44 / 32 |

**The cause, as far as I see it:** he pushes off with a pointed foot, as one should, and then never pulls the toes up again. The ankle stays open until the knee is in front, while the shin lies flat behind him. And the heel swings behind him instead of coming up under the seat: a trained sprinter bends the knee to about 130 (topic 27, Novacheck). Topics 27 and 29 both named this as a weak point ("the shin trails flat and low behind him"; "his feet are slower than a real sprinter's"); it was not acted on.

## Find out

1. **What do a fast man's legs do** from push-off to landing, at 7 m/s and in the first ten steps: ankle, heel, knee, thigh, steps a second, time on the floor? Published curves over the whole stride, trained sprinters and team-sport players apart, source and speed beside each. **He is a basketball player who sprints, not a man on a track,** so say where the two differ. Is there by now a free recording of a run over 6.5 m/s with feet in it? One look, no more: topics 04, 13 and 27 found none.
2. **Way one: P's stride with a sprinter's legs.** The toes come up as soon as the foot has left the floor; the heel comes up under the seat; the knee drives forward and up; the foot is put down under him, drawn back. Less behind him, more in front.
3. **Way two: the whole leg worked out** from the curves of 1, under P's trunk and arms, a little different from stride to stride so that it does not look like a machine.
4. In both: quicker steps at the same speed where the sources say so; from the first step after R2 to the last before he brakes; also with the ball (P's ball and arm stay). Made as a thing of its own that any man's stride can take, because the man under it will change (topic 36).
5. Does his plain run have the same hanging foot, and does V of "With the ball 1" (`work/33-researcher/men33.js`, 'F')? The same table for both. Mending the toes there, if it is the same cause: show it, do not build it in.

Not allowed: a foot that slides or goes through the floor; a joint that leaps. Without R2 nothing changes.

## Deliver

- A private page, "The sprint 3", the game's full body, a court long, camera and everything else as the HANDBOOK asks, in his folder. New letters by lot: B of Trial A7 as he is, way one, way two. The men start at one end. No marking: the page writes the visit down by itself.
- Films from the side and from the game's own camera, the same moments for all three: the start, full speed, a stop; with and without the ball.

How: four hours at most. Way one first, on the page within an hour and a half. Push at least every 30 minutes. Look at `git log` and this brief at every push: CJ may steer an early page, and what he says is written here.

Start from: `motion-oneshot` a264572 (`tools/motion-oneshot/man-a/`, `sprint-cycle.js`, `check-sprint/`), `work/27-researcher/`, `work/29-researcher/`; results 27 and 29 with their checks. Not `mediator/`, `docs/DECISIONS.md`, `docs/STATE.md`, commit texts of `main`.

The checker watches first, without the key: the films of the three, mixed, 30 pictures a second or close strips, and writes for each "sprinter", "ball player running flat out" or "distance runner", and what gives him away. Then the table above with a script of his own; feet sliding or in the floor; leaps; is all as before without R2?
