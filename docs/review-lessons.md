# Review lessons: what CJ sent back, and the check that now stops it

Read this before you report work in an area below. Every time CJ sends something back, add a row: what he saw, the
measurable rule, and the check that enforces it (or "none yet" with an issue). Say in your report how each row for your area was
checked. Numbers over pictures: a check that needs someone to look at a frame is a last resort (CJ, 14 Dec: "from the
freeze frames I couldn't tell a whole lot except the very obvious").

| Area | What CJ saw | Measurable rule | Check |
|---|---|---|---|
| Jump shot | Elbow flared out in front | shooting elbow lateral offset and shoulder angle stay in the band over the whole shot (frontal plane) | `check:traj` (needs frontal elbow channels from the capture) |
| Jump shot | Guide hand snapped across the body after the release | guide palm stays on its own side of the midline; no palm moves faster than 14 m/s against the body | `check:shot` (guideSide, guideSpeed), `check:traj` (speed) |
| Jump shot | Guide hand rose to about the shooting hand's height | after the release the shooting palm is at least 0.25 H above the guide palm (`rel.guideBelowShoot.y`, COACH until the capture replaces it) | `check:traj`; cause found by `traj-why`: the guide palm is attached to the ball (offset 0.013 H, sd 0) until the release, then held at the height the ball had |
| Jump shot | A strip said "side and front" but was 3/4 | do not argue from pictures; compare curves | `check:traj` |
| Jump shot | Arms snap to the sides at landing | no joint turns faster than 1800 deg/s (wrist 3000), no palm over 14 m/s against the body | `check:traj` (fails today: elbow 4900 deg/s, shoulder 7400 deg/s in one frame at landing; knee 2500 deg/s on the first frame of the jump) |
| Stance, gait | Player sits on the floor (back after a "fix") | pelvis above 0.45 of standing height, every frame, every entry | `check:pose` |
| Dunk | Slams during the rise; ball passes the rim's side; the ball clips the rim, then jumps into the slam (the bug log of 14 Dec, in slow motion) | The ball's centre stays at least ball radius + tube from the rim circle (when the palm gets 0.21 m over the rim, the least a ball under the palm needs); it never rises through the open ring from below; it is not steered along the rim (a rule that holds the ball off the rim is a band-aid, 19 sweep dunks hug the rim under it); the body and ball never move further in a step than their speed allows; the slam is not fired while the body is clearly rising. "At the peak or slightly after" is the intent, not a threshold (CJ: his words are guidelines unless clearly a rule). Cause: the ball was carried out in front of the body, so it reached the front of the rim at full arm reach before the body was up; the fix is the hand path (up over the head first), not the take-off, which already puts the apex at the standoff. First attempt (PR 231) steered the ball with a gate and raised the jump to compensate: reverted as a band-aid | `check:dunk` (`tools/dunk-path-check.js`: 131 dunks over 3 builds, angles, run-ups and distances) |
| Dribble | A tall player dribbled only up to his knees with the arm almost straight (14 Dec) | Across heights 1.6 to 2.35 m and short/long wingspans: ball apex 0.42 to 0.56 H (it was already 0.50 H: the ball scaled, the hand did not), palm on the ball at contact (gap under 4 cm), ball at the hip at contact (-0.06 to 0.09 H), elbow never over 150 deg and 60 to 125 deg at contact. Cause: the hand rode the ball only 12 cm down (a fixed metre value) while the ball fell to the floor, and the hand anchor reached out beyond the bent arm: the arm ran straight (150 to 178 deg). | `check:dribblescale` (`tools/dribble-scale-check.js`) |
| Dunk, layup | Run, run, run, jump: no gather before the take-off | A finish has a gather: the drawn pelvis sinks at least 3% of height below the running hip height, brakes the run, and no frame moves the pelvis further than its speed or changes its vertical speed by more than the take-off itself; the take-off point and make rates stay as before (dunk sweep) | `check:gather`, `check:dunk`; look at `sheet:gather` |
| Pivot, catch | A person on the ball in 2v2 held the stick and R2 for seconds on a caught ball and never dribbled; the bug log could not say whether Circle was pressed (15 Dec) | Circle starts a dribble on a caught ball at any moment; the stick and R2 alone never do. The log records every Circle press (`padBtn` dribble bit, kept between rows) and the hold (`hCaught`, `hDead`, `hPivot`) | `sim:test` 9c (pad path, 2v2). Cause not found yet: the engine takes Circle in every case tried, so the next log decides |
| Bots | 3s at tip-off | share of possessions with a shot in the first seconds, against league | none yet (`docs/tooling-review.md` item 5) |
| Bots | Chase a ball they cannot reach | never move toward a loose ball with an intercept time over the bot's own | none yet (`docs/tooling-review.md` item 6) |
| Blocks | Always deflect the same way | direction spread of deflections is not a point mass | `tools/block-study.js` (manual), no gate |
| Run animation | Arms swing like karate chops in the stride gait (PR 215); shelved, classic walk restored | arm swing comes from a capture or reference, not an invented rule; look at the sheet (`npm run sheet`) of a run before merging | `check:pose` (generic only), eyes: `npm run sheet` |
| Menus | Built before a spec: incoherent | the spec is approved first; `check:menu` guards it | `check:menu` |

## How a deviation gets explained

`node tools/traj-why.js [channel]` plays the move, finds where a channel leaves its reference band, and says which signal it
follows in each stretch (the ball with a fixed offset = attached, not animated; one value = latched), and whether the skeleton
reached the animation layer's hand target (then the cause is a target rule in `src/anim.js`, not the IK). Run it before
changing anything.
