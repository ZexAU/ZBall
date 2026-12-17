# Handoff: ZBall motion sandbox → next up, live control and direction changes

Written 16 Dec 2026 for a fresh chat with no access to earlier conversations. It replaces the 15 Dec handoff. Read this file first, then `index.html`.

> **16 Dec 2026 update: the sandbox joined the game repo.** It now lives in `tools/anim-sandbox/` on the `Animation`
> branch (task T30). The isolation rule in sections 1 and 7 no longer holds: read the game code as needed, and follow the
> repo-root `CLAUDE.md`, `docs/DECISIONS.md` and `mediator/TASKS-archive.md`. Section 8 question 1 ("who controls movement") is settled by
> the game's ground rules: the game moves the body, the animation draws it (`docs/movement-animation.md`). See this folder's
> `CLAUDE.md` for the current rules.

## 1. Goal and what's next

CJ is making a basketball game, **ZBall** (Three.js, 120 Hz physics, ratings 25–99 that map to real physical quantities). The game's own animations work but look robotic, so we built an **isolated sandbox**. It has one procedurally animated human, no ball and no steering. You press a button and he does a move. The aim is a figure that is at least arcade-smooth and presentable, that **doesn't fall over and doesn't cheat physics**. CJ considers the game's animation code "tainted" and deliberately keeps it out of this work. Don't read or change the game code in `C:\Games\Claude\ZBall` (its `src/`, `README.md` and so on). This work lives in `C:\Games\Claude\ZBall\Project\Animations`.

**The next chat's job is live control and direction changes.** He has so far only been driven by buttons, lane-to-lane shuttles and a fixed course. The next chat makes him steerable by a live stick (and by scripted stick traces for testing), and makes every direction change hold up under that. §8 has the plan and the questions to ask CJ first.

**Order agreed with CJ (16 Dec):**
1. Live control and direction changes (next chat).
2. The rest of the game-readiness list (§9), including the ball.
3. Then dunks (parked in §11; they need a ball).

The rig is **not** ready to hand to the main game chat until §9 is done.

## 2. How CJ works (important)

- **Small steps. Propose first, then wait for a go.** Describe what you'll change and how it will look in the sim. Build only after CJ says go. Within a go, you can fix what's needed to finish that step, then report.
- **After each step:** run the isolated physics tests on the affected moves, compare before and after in a table, render frame strips, publish, and report briefly. Say which numbers are estimates rather than research.
- **CJ judges by eye, and his eye wins.** Physics passing is necessary but not enough. The 180° turn passed the checks and still looked wrong three times running. Each time, CJ's one-line description was the real spec:
  - "stop on a sideways plant, then rotate coming out of it"
  - "launch out of the squat, and that generates the spin, not spin while he's down"
  - "a more gradual shift"
  - "his knees kick outwards"
- **Outside review works well.** When CJ says "check with a third party", spawn an independent reviewer subagent that sees **only** frame strips and the research. Give it no code and none of your reasoning. Ask it why the move reads wrong and for a phase-by-phase spec with every number marked R (research, with its row) or E (estimate). Both reviews this project ran found the real cause. The first reviewer did get one thing wrong ("speed never reaches zero" in a 180°; it must pass zero, just without a held stop), so check reviewer claims against the research.
- **Other chats work in parallel:**
  - a **design/appearance chat** (owns the body mesh)
  - **Duet** (does the research from briefs)
  - a **director/game chat**

  Keep mechanical and appearance work separate (§5).
- **CJ is often away late at night** (Adelaide time). Leave things tested and published, never half-done.
- CJ previously had a chat "hijacked by a coordinator" when he moved it into a project. Work directly; don't hand the work off to other agents unless he asks.

## 3. The sandbox

- **File:** `index.html` (single file, ~1,530 lines, Three.js 0.160 from the jsDelivr CDN). This copy is the **latest published version**, `1797342560-8b6c`.
- **Live page (private to CJ):** https://claude.ai/artifact/4GP74GhkPXRNfnPwPTBfb9 (slug `1a7131e2-8cfd-49e0-9e5c-c0e7210ca584`). CJ's account owns it, so a chat on his account can republish to it with `publish_files`: send `index.html` with `as: "index.html"` and pass the live version as `base_version`; get it from `get_artifact` first.
- **Controls:**
  - **Move:** Stand, Walk, Jog, Sprint, Defense, Cuts (keys 1–6).
  - **Action:** Jump (Space), Spin (E), Juke (Q), Backflip (F).
  - **Other:** Demo reel (the default); P pauses.
  - Walk, Jog and Sprint shuttle lane-to-lane, so they include starts, stops and 180° turns. Cuts runs a fixed course whose actual turn angles are about 152°, 32°, 122°, 85°, 69°, 177°, 36° and 134°.
- **Left panel:**
  - **Five switchable layers:** spring smoothing; pelvis and spine motion; foot planting; stride model; anticipation/follow-through. A "Robotic" button turns them all off.
  - **Sliders:** Height 1.75–2.18, Wingspan 1.00–1.12× height, Body mass 65–155 kg (cosmetic), Top sprint speed, Vertical, Spring response, Time scale.
  - **Game feel:** Agility 25–99, Turn preparation 0.5–2×.
  - **Shoe grip:** default 1.0×.
  - **Debug views:** footprints, pelvis trail, height graph, COM ball, momentum ring, support outline.
- **Test hook:** `window.SB` exposes `C`, `feet`, `P`, `PH`, `TEST`, `LY`, `step`, `startTest`, `setPause`, `drawJ`, `renderer`, `scene`, `camera` and `perfT`, for headless scripts (§10). It is harmless in the live page.

### Code map (`index.html`, section comments)

| Line | Section |
|---|---|
| 126–222 | helpers, settings `P`, `dims()` proportions, scene |
| 223–434 | rig meshes and the skinned body (`character-rig.js` pasted in), `buildRig()` |
| 435–493 | character state `C`, markers, commands (`readInput`, demo reel) |
| 494–548 | moves: `jump`/`flip`/`spin`/`juke`, **`startJump`, `startLanding`, `jumpPlanY`, `landPlanY`, `launch`** (jumps; dunks later reuse thesenks) |
| 549–705 | gait model (`gaitParams`, `runLeg`, `landTarget`, `updateFeet`) |
| 706–732 | arm targets (`armTarget`, including jump and flight arms) |
| 733–777 | joint limits |
| 778–925 | **direction changes**: `TUNE`, `agiK`, **`TURN` + the sharp-turn script** (`sharpYaw`, `sharpDrop`, `sharpAcc`, `sharpTarget`, `sharpTick`), `cutTick` |
| 926–949 | locomotion dynamics (`locomote`, friction circle 0.85 g) |
| 950–1126 | `step(dt)`: the simulation step (facing, jump/air/landing, gait clock, pelvis and spine, head, arms, flight legs) |
| 1127–1170 | `computeJ()` pose (two-bone leg IK; knee aim rule at the `kd` line), `drawJ()` |
| 1171–1242 | physics test (`comOf`, `footPts`, `physCheck`, `onLanded`) |
| 1243–1291 | isolated move tests (`TESTS`, `startTest`, `endTest`) |
| 1292–1351 | verlet ragdoll |
| 1352–1520 | overlay, graph, UI, stats, main loop (fixed `PHYS_DT = 1/120`) |
| 1521 | `window.SB` test hook |

### Architecture

- **The planned path is the centre-of-mass (COM) path.** The pelvis is placed wherever puts the whole-body COM on that path. Leaning puts the hips back; tucking drops the hips.
- **Pipeline:** gait clock and stride model → pose targets (pelvis, spine, arms, legs via two-bone IK with planted feet) → spring smoothing → joint limits → `J` joint object → `drawJ(J)`.
- **Planned heights bypass the pelvis spring.** Jumps, landings and now sharp turns set the pelvis height directly from a plan. The spring lags about 0.1 s, which moved a planned rise into the wrong moment and caused grip failures.
- **Jumps** (motion brief 3): dip (`k·H` over `t_dip`; running plants use a quick 0.05·H collapse) → push-off reaching `v0 = √(2gh)` at takeoff → pure gravity arc in flight (`C.air`, COM height `cy`) → planned landing absorption. Running jumps exist (`run` flag: 1.15× height, quick dip, speed shed within grip) but are only triggered in the demo reel and have **never been physics-tested**.

## 4. What was built in the last session: the sharp-turn system

All running direction changes of **135°+** (from ≥ 2.5 m/s with foot planting on) are now **scripted footfalls with the running gait clock paused**. They're set by angle, approach speed and agility, not by court position, so they should carry over to free steering later. They can't yet change their mind midway, which matters once he steers. Turns under 135° still use the older cut code.

| Phase | Foot down | What happens |
|---|---|---|
| Brake | gait | Slows to the approach speed for the angle (`v = 5.6 − 0.009·θ°`). Takeover happens at a touchdown: the foot that just landed is the braking step, and the foot in the air becomes the penultimate step. Near 180° the turn goes toward that foot's side. |
| Braking step (`pre`) | outside | ≈ 0.15 s contact, mild braking (1 m/s²). The pelvis starts turning. |
| Penultimate | inside | `tPen` (0.38 s at 180°). Deep crouch: pelvis −0.12·H, knee ≈ 103° (research 102–122°). Brakes 38% of approach speed. The pelvis reaches 80° side-on. Slight forward trunk lean over the bent knee. |
| Plant (dual contact) | both | The outside foot lands wide and side-on, at least far enough ahead to catch the balance point. He brakes to a stop at the plant push (`plantAcc`). The drive pose and the turn start building partway through the stop (`TURN.lead`, 0.12 s), so the stop flows into the drive. |
| Drive | outside only | Starts when he has stopped, a moment predicted when the plant begins. 0.25 s. The inside foot lifts and swings low toward the new direction. He pushes out **low** (rises under 5 cm), leaning 25–35° into the push with sprint-start arms. The pelvis turns the last ~90° tied to the push, and the plant foot pivots on its ball with it. Exits at about 1.9 m/s at the defaults (research 2.2). |
| Step out | inside | Lands out toward the new direction, just behind the COM; no flight. The gait clock restarts from this foot. The hard push fades over ~0.25 s into the normal jog pick-up. The crouch recovers over 0.7 s. |

- **Tuning:** the `TURN` block (line ~795) has every value, each marked `[est.]` or with its research source.
- **Plant push** = `g × shoe grip × lerp(0.68, 0.84, (agility − 25)/74)`.
- **Agility sweep** (exit speed / time to stop):
  - grip 0.8: agility 25 → 1.3 m/s / 0.47 s; agility 99 → 1.6 m/s / 0.39 s
  - grip 1.0: agility 25 → 1.6 m/s; agility 70 → 1.9 m/s; agility 99 → 2.1 m/s
  - grip 1.2: up to 2.2 m/s / 0.27 s

  All combinations pass. There is one borderline 0.80×-against-0.80× slip at agility 70, grip 0.8.
- **Open question for CJ:** at his default (agility 70, grip 1.0) the exit is 1.9 m/s, where an earlier version gave 2.1. He hasn't said whether 70 should sit nearer the top of the scale.

**Other fixes in that session:**
- **Knee aim:** knees now aim along the pelvis's forward direction, plus 0.3× the foot's direction. The outward tilt is used in Defense only; it used to bow the knees out by up to 50° mid-swing. The median knee angle is now 1–5° from straight ahead. A few brief moments mid-swing still reach 20–35°, when the swing foot tucks toward the midline.
- **Old cut code:** the hips' 60%→100% facing step at the plant now ramps over 0.15 s. Landing targets use a smoothed turn rate. `C.stopping` is no longer set inside a cut; it used to throw the swing foot to a stop's catch point for one tick (a 9–12× slip).

**Decisions CJ made (still standing from before):**
- Wingspan defaults to 1.06× height.
- Body mass is cosmetic; flag it before letting it affect physics.
- Ratings act through sprint speed, acceleration and Agility.
- The turn slow-down is intentional game feel and must stay labelled and tunable (`TUNE`/`TURN` and the Game feel sliders).
- The head-lead intention tell is cosmetic only.
- Direction changes are automatic from a left-stick-style wanted direction.
- The spin angle and juke form are deferred: ask when you reach steps 7 and 8.

## 5. Appearance contract (with the design chat)

- `buildRig()` and `drawJ(J)` are the only appearance entry points. Motion code stays out of them.
- `dims()` field names are stable: `thigh, shin, ankle, heel, ball, toe, hipW, spineB, lumbar, thor, shW, shY, neck, ua, fa, hand, headT, headD, headWd, headTop, headCY, headCZ, leg, stand, H`.
- `J` field names are in Part B of `skeleton-proportions.md`. Announce any change first.
- The body is the design chat's skinned low-poly mesh (`character-rig.js`, 19 bones). Install notes are in `character-rig-HANDOFF.md`.
- If shoe size changes, the `footPts()` support area must change to match.
- **For dunks:** a ball and a rim are new scene objects. The ball's look (and any hand pose for gripping it) is arguably appearance work. Ask CJ whether the design chat should supply them, or whether simple placeholders are fine for now.

## 6. Status

### The 10-step plan from the research

| Step | What | Status |
|---|---|---|
| 1–3 | Proportions and limits; gait clock; body motion | Done |
| 4 | Starts, stops, turns | Done. Sharp turns rebuilt as scripted footfalls (§4); 60–135° cuts still on the old code |
| 5 | Jump and landing | Done for standing jumps; running jump untested |
| 6 | Backflip | Not started (~12 m/s² mid-air cheat; spin starts after takeoff) |
| 7 | Spin | Not started (slips at ~2×) |
| 8 | Juke and defensive slide | Not started (juke slips at 1.8×) |
| 9 | Standing posture: sway, weight shifts | Not started |
| 10 | Inertialization, joint speed caps | Not started |
| **new** | **Live control and direction changes** | Next (§8) |
| **new** | Ball work, then dunks | After that (§9, §11) |

### Latest test results

These are headless, one fresh page per test, at 120 Hz, with the defaults: 1.98 m, wingspan 1.06, 98 kg, top speed 8.5 m/s, vertical 75 cm, agility 70, grip 1.0. Counts are logged events; joint hits under 5° aren't logged.

| Test | Result |
|---|---|
| Walk | 6 joint hits, worst 6° |
| Jog | 13 joint hits, worst 6° (was 17° at the start of the last session) |
| Sprint | 32 joint hits, worst 17° (hip extension at toe-off) |
| Defense | 1 bad step of 7 cm |
| Cuts | 2 slips (1.2× and 1.8×), both on old-code cuts. 69°: the gait clock lifts the plant foot mid-plant. 122°: the push-off asks a bit more than grip. |
| Jump | clean |
| Spin | 5 slips, worst 2.0× |
| Juke | 4 slips (1.8×), 1 bad step, worst joint hit 12° |
| Backflip | 10 mid-air cheats (12.6 m/s²) |

### Open problems, roughly in CJ's priority order

1. **Live control and direction changes** (next, §8), then the rest of the game-readiness list (§9).
2. **60–135° cuts on scripted footfalls,** like the 180° turn. This would fix the 69° and 122° Cuts slips. It changes how every cut looks, so it needs CJ's go.
3. **Standing tip-over:** when he stands, the ankles sit directly under the COM, whereas in a person the COM is about 4–6 cm ahead of the ankle. Move the standing feet back a few cm.
4. **Backflip** (step 6), **Spin and Juke** (steps 7–8; ask the deferred questions first).
5. **Small joint hits:** hip extension at toe-off (Sprint up to 17°); ankle toes-up 5–8°. Some knee bowing remains mid-swing.

## 7. Files in this folder (C:\Games\Claude\ZBall\Project\Animations)

| File | What |
|---|---|
| `HANDOFF-motion-sandbox.md` | this document |
| `research-brief-8-dunks.md` | draft research brief for Duet on dunks: for later (§11), not needed for the next chat |
| `index.html` | current sandbox source (published version `1797342560-8b6c`) |
| `zball-research-all-briefs.md` | Duet's research: 4 game briefs and 7 motion briefs. **For the next chat read:** motion brief 2 "Starting, stopping, turning and cutting" (~line 1894: turning while running, cutting, 180° on the spot, head lead) and brief 7 (~line 3359: how games blend procedural motion). **For dunks later:** motion brief 3 "Jumping and landing" (~line 2219: CMJ timing, arm swing, running vs standing jump, one foot vs two, flight, landing); game brief 4 §3 "Wingspan and standing reach" (~line 1009 onward; standing reach and max vertical by position near line 382); game brief 2 row on gather steps (~line 606) |
| `research-brief-motion.md`, `research-briefs-director.md` | earlier brief texts: copy their format and style rules (tables, a source on every row, conflicts side by side, "what this means for a procedural model") |
| `skeleton-proportions.md`, `character-rig.js`, `character-rig-HANDOFF.md` | skeleton and appearance contract; the design chat's body |
| `harness/` | headless test scripts (§10) |
| `frames/` | strips from the last session: the final 180° turn and the knee before and after |

## 8. Next: live control and direction changes

**Goal:** he can be steered by a live left stick, and every change of direction and speed looks right and passes the physics test. The stick can be the keyboard (WASD or the arrow keys) or a gamepad (the Gamepad API should work in the artifact). That covers starts, stops, curves, cuts of every angle, reversals, re-aims mid-turn and letting go mid-turn. Ratings must keep acting through sprint speed, acceleration and Agility, and the intentional turn slow-down must stay labelled and tunable.

**Ask CJ first:**
1. **Who controls movement?** This is the biggest decision, and it shapes everything else. Agree it with CJ and the game chat before building integration-facing code.
   - **Option A:** the sandbox's locomotion keeps deciding speed and turning, as now. The game passes a wanted direction and speed and reads the resulting position back.
   - **Option B:** the game's simulation moves the player, and the animation follows that path and only chooses poses and footfalls.
   - The intentional turn slow-down currently works by changing his actual speed, which only works under option A.
2. Controls: keyboard only, or gamepad too? Is a sprint a button or full stick tilt? Is walking a light tilt? Is direction relative to the camera or to the court?
3. When does a turn commit? Today a sharp turn (≥ 135°) locks its direction when it takes over at a touchdown; the older cuts are free to re-aim until their plant. What should happen when the stick reverses again, or is released, after the commit? (Suggest: finish the plant, then follow the new input.)
4. Should 60–135° cuts get scripted footfalls like the 180°? This was already proposed in the last session and fixes the remaining Cuts slips. Probably yes as part of this work.

**What exists to build on:**
- `readInput()` already returns a wanted direction and speed cap (`{dir, mode, cap}`) from the buttons, the shuttle and the course. That's the seam for a stick.
- `locomote()` handles speeding up, braking and curved running within a friction circle.
- `cutTick()` / `sharpTick()` handle direction changes (§4).
- `C.stopping` and the stop logic in `landTarget()` handle stops.
- `readInput()` has a hack for turning from standing ("turn first, then go"). That needs a proper turn on the spot (brief 2 §5 "On the spot").

**Known weak spots that steering will expose:**
- **The sharp turn can't change its mind:** `c.dir` is locked at takeover. Steering will need a re-aim or abort rule.
- **Turns of 135°+ are scripted only from ≥ 2.5 m/s.** Walking 180° turns and turns from a standstill still use the old code or the standing hack.
- **The 60–135° cuts still use the old cut code,** in which the gait clock keeps running through the plant. A 69° cut in the course slips at 1.8× because the plant foot gets lifted mid-plant.
- **No hysteresis around the cut threshold** (`TUNE.cutMinDeg` 30°). A stick wobbling around 30° could start and stop cuts.
- **Curved running** (`locomote`'s lateral grip limit) has only been seen in the course, not in long arcs or circles.
- **Chained changes:** a new cut can start 0.25 s after the last one ends (`cutEnd`). Rapid zigzags are untested.
- **The demo reel and the tests use `Math.random`** for move timing. Scripted stick tests should use a seeded random, so runs repeat exactly.

**Suggested step plan** (propose each step, wait for a go):
1. A stick input mode (keyboard and gamepad) feeding `readInput`, with on-screen stick feedback. Plus a **scripted-stick test** made of repeatable seeded traces: zigzags, reversals, figure-eights, circles, stop-starts, releases mid-turn, wobble around 30°. Add it to the test list so it runs headless like the others.
2. Run the scripted traces on the current code and list what breaks. That's the to-do list.
3. Turn on the spot from standing, and walking 180° turns.
4. 60–135° cuts as scripted footfalls, scaled from the 180° work using brief 2's 45° and 90° figures.
5. Re-aim and abort rules for turns, chained turns, threshold hysteresis.
6. Curves and arcs: lean into the turn (brief 2 "Turning while running") and the step-to-step side sway.

## 9. Game-readiness checklist (before handing to the main game chat)

These are agreed with CJ: the rig is not ready until all of these are done.

| # | Item | Status |
|---|---|---|
| 1 | **Who controls movement** agreed with the game chat (§8, question 1) | Not decided |
| 2 | **Live control and direction changes** under a stick, including re-aims and interruptions | Next chat |
| 3 | **The ball:** dribbling (game brief 1, the dribbling research is ready), catching, passing, shooting; then dunks (§11) | Not started |
| 4 | **Moves that still fail:** spin, juke (needed for basketball), backflip (maybe not needed: ask CJ), 60–135° cuts, standing tip-over | Open (§6) |
| 5 | **Standing still:** idle sway and weight shifts (step 9) | Not started |
| 6 | **Interruptions:** smooth blending when one action cuts off another (step 10); the game interrupts far more often than the demo reel | Not started |
| 7 | **A "game input" mode** where a stick or a scripted path supplies the wanted velocity the way the game would, with everything passing the physics test | Comes with item 2 |
| 8 | **Cost:** measured 16 Dec at about 0.04 ms per 120 Hz step per player, physics check included (≈ 4.5% of one core for 10 players, before rendering) | Fine |
| 9 | **Body and proportions:** stable contract with the design chat (§5) | Fine |
| 10 | **Ratings:** height, wingspan, sprint speed, vertical, agility and grip drive the motion | Fine; keep it that way |

## 10. Working method and test harness (`harness/`)

- **Setup in a cloud session:**
  - Copy `harness/` somewhere writable, `cd` into it and run everything from there: the scripts use paths relative to it, and the HTML path you pass in can be anywhere.
  - `npm i three@0.160.0` in the harness folder.
  - Python Playwright with Chromium (`/opt/pw-browsers` already had one).
  - `run.py` serves the HTML locally, routes the jsDelivr Three.js URLs to the local `node_modules/three`, blocks Google Fonts, and **disables `requestAnimationFrame`** so the sim only advances when a script calls `SB.step`.
  - Each test gets a **fresh page**. Results depend on the state earlier tests leave behind, so a shared page gives misleading comparisons.
  - Results are deterministic.
- `bash tests.sh <html> Jog,Cuts,…` gives a per-test summary of slips, tips, bad steps and joint hits, with times.
- `bash tr.sh <html>` traces one jog 180° turn every 0.05 s: phase, speed, facing, feet, knee angles, pelvis and COM height, grip needed. `trace.js` is the script.
- `python3 strip.py <html> <outprefix> "<title>" t0 t1 step cols` renders labelled side- and top-view frame strips (`capture.js`), with t = 0 when the turn leaves braking. Adapt the trigger in `capture.js` for other moves.
- `back.py` renders a behind view while jogging. `knee.js` measures knee aim. `sweep.js` runs the agility and grip sweep. `diag*.js` are ad-hoc tick-by-tick logs.
- **Lessons:**
  - When editing with Python string replacement, **never insert a `// comment` in the middle of a line**. It comments out the rest of the line. This happened twice and silently produced NaN (one test even "passed" on NaN). Put comments at line ends or on their own line.
  - After every edit, extract the module script and run `node --check`.
  - Trace a value before believing a fix. Grip spikes came from timing, not from the push itself, three times: a vertical deceleration while a foot is down, the pelvis spring lagging, and a target that jumped for one tick.
  - Physics test conventions: grip = horizontal COM acceleration / (g + vertical COM acceleration) against shoe grip, sustained 0.05 s. Balance and tip-over are only checked standing on two feet below 1 m/s. A landing foot must catch the balance point within 5 cm.
- **Publish** with `publish_files` (slug above, `base_version` = live version). Then send CJ the key frame strips with `SendUserFile` and a short report.

## 11. Later: dunks (parked until the ball exists)

Parked by CJ on 16 Dec: dunks need a ball, so they come after the live-control and ball work. The notes below and `research-brief-8-dunks.md` stay valid for when they're picked up.

**What already exists and should be reused:**
- `startJump` / `launch` / `startLanding` with a gravity-arc flight checked by the physics test ("Mid-air cheat").
- The running-jump flag (quick dip, 1.15× height, shed speed).
- Flight arms and legs (`armTarget` air branch; the airborne-feet block at the end of `step`).
- Landing absorption scaled by fall height.
- The sharp-turn script, as a pattern: scripted footfalls with the gait clock paused, planned COM height followed exactly, a planned acceleration (`sharpAcc`), a forward-predicted landing spot (`sharpPredict` / `sharpTarget`), and a hand-back to the gait at a real touchdown. A dunk approach (gather steps → takeoff) fits the same pattern.

**Known gap that decides whether he can dunk:** the sandbox's standing reach at 1.98 m is **2.45 m (1.24 × H)**: shoulder height 0.80 × H plus arm length from wingspan. NBA combine forwards of the same height average **about 2.65 m (1.33 × H)** (brief 4, combine table near line 382). The likely cause is that the shoulder doesn't rise when the arm goes overhead (scapula and clavicle elevation). The design chat has asked for a cosmetic clavicle, but this one is mechanical. Fix or account for it before judging reach to the rim. It is question 1 in the dunk brief.

**What's missing:**
- A rim (3.05 m) and a backboard in the scene.
- A ball, and hands that hold it. The ball has been deliberately absent so far.
- Gather steps (the rules allow 2 after the gather).
- One-foot and two-foot takeoff styles.
- Reach: the hand must get above the rim, so standing reach + jump height + arm swing must clear it.
- What happens at the rim: a quick release, or hanging on it.
- Landing from rim height, which is a deeper drop than an ordinary jump.

**Physics to keep honest:**
- In flight the COM follows gravity. The ball and the arm swing change the COM relative to the pelvis but not its path.
- Hanging on the rim is the one moment an outside force acts. The physics test currently treats any non-gravity acceleration in the air as a cheat, so rim contact must be added to the test explicitly, not bypassed.
- Whether he can reach the rim at all should fall out of height, wingspan and the vertical rating. A 1.75 m player with a low vertical shouldn't dunk.

**Ask CJ before building (he decides these):**
1. Which dunks first: a one-hand or two-hand standing-under dunk, or a running one-foot dunk? Likely the plainest running one first.
2. Ball and rim: placeholder geometry here, or ask the design chat?
3. Hang on the rim, or release immediately?
4. Should the sandbox gain a "Dunk" action button and test (5 reps like the other actions)? Does the approach start from a fixed spot, or from wherever he is?
5. Send `research-brief-8-dunks.md` to Duet first, or build a first pass from brief 3 and refine later? CJ has usually researched first.

**Suggested step plan** (propose each step, wait for a go):
1. Rim, backboard and ball placeholders, and a reach check: can he touch the rim from the given height, wingspan and vertical? Show this in the stats.
2. Physics-test the existing running jump, which has never been tested.
3. Gather and takeoff as scripted footfalls (approach → penultimate lowering → takeoff plant), one-foot first.
4. Flight to the rim: arm reach, ball carried to the rim, release.
5. Landing from dunk height (optionally a rim hang with the test extended).
6. Two-foot and other variants.
