# Research brief 8 (draft): dunks for a procedural skeleton

Draft for Duet, written 16 Dec 2026. CJ hasn't approved sending it yet: show it to him first.

Context for the researcher: this continues the motion briefs for the ZBall sandbox. It's a Three.js page with one procedurally animated basketball player (default 1.98 m, wingspan 1.06 × height). Nothing is keyframed. Every pose comes from formulas and a physics check. In flight the centre of mass (COM) must follow a pure gravity arc, foot pushes must stay within shoe grip, and landings must catch the balance point. Ratings (height, wingspan, vertical, sprint speed, agility) map to real quantities, so we need relationships we can scale, not single clips. The sandbox already has standing and running jumps and landings built from brief 3. This brief is about what a **dunk** adds: the gather, the takeoff toward a rim, the reach and the ball, contact with the rim, and landing from rim height.

As before, for every question:
- Give numbers in tables, with units, sample sizes and a source on every row (a paper, a dataset, or frame-measured video with link and timestamp).
- Mark anything estimated or inferred, and say how.
- Where sources disagree, show both side by side. Don't average them silently.
- Prefer values as functions of approach speed, height, standing reach or vertical, over single values.
- End with a short "what this means for a procedural model" section: the formulas, curves or ranges you'd use.

Basketball-specific data first. Where there is none, use volleyball spike approaches, high jump or long jump, and say so.

## Questions

1. **Can he dunk at all?** The height the hand (and the ball) must reach to dunk, against rim height (3.05 m). The fingertip margin above the rim for a one-hand and a two-hand dunk. The ball's diameter and where it sits in the hand. Standing reach against height and wingspan, as regressions, and how much the shoulder rises (scapula and clavicle elevation) when the arm goes fully overhead. That last value is the one we most need. Max reach from a running jump against a standing jump.
2. **The gather and approach:**
   - steps after the gather (the rules allow 2)
   - approach speed into a dunk, by style
   - step lengths and contact times of the last two steps
   - penultimate-step lowering
   - where takeoff happens relative to the rim (horizontal distance at takeoff, by style and speed)
3. **One-foot against two-foot takeoff for dunks:**
   - jump height and reach for each
   - contact time
   - horizontal speed kept
   - knee and hip angles at touchdown and takeoff
   - which leg takes off relative to the dunking hand
   - how style choice depends on approach speed and on the player (bigs against guards)
4. **Flight to the rim:**
   - time from takeoff to ball release or rim contact, as a share of flight time (before or after the apex)
   - arm path: when the ball is brought up, one or two hands, the elbow angle at the top
   - trunk lean and leg position (knee tuck, trail leg) in flight for one-foot and two-foot dunks
   - head orientation
5. **At the rim:**
   - how long the hand is in contact for a plain dunk
   - forces on the rim
   - hang time and body swing for a dunk with a hang
   - what the rim force does to the body's motion: how hanging slows the fall and changes the landing
6. **Landing from a dunk:**
   - fall height to landing
   - one-foot against two-foot landings
   - peak knee flexion and time to it
   - pelvis drop
   - horizontal travel after landing
   - recovery time to a ready stance
   - how all of these change when he hangs on the rim first
7. **Ratings and variation:**
   - how dunk ability (rate, styles available) relates to height, standing reach and max vertical in NBA or college players
   - any data on the minimum vertical needed by height to dunk

## Placeholders to check (current sandbox values)

| Quantity | Current value | Note |
|---|---|---|
| Standing reach (fingertip, arm straight up) | 2.45 m at H = 1.98 m (1.24 × H) | Computed from shoulder height 0.80 × H plus arm length from wingspan; the shoulder doesn't rise overhead. NBA combine forwards of this height average about 2.65 m (1.33 × H) (brief 4 table), so we think the model is about 20 cm short |
| Running jump height | 1.15 × standing vertical (default 75 cm → 86 cm) | Brief 3 gives run-up 0.62–0.78 m against standing 0.38–0.55 m in different groups |
| Running jump plant (dip) | 0.05 × H, 0.07 s | Not researched for a dunk gather |
| Takeoff contact | dip 0.07 s + push 2(d + 0.06·H)/v0 | Brief 3: one-foot 0.18–0.23 s, two-foot 0.30–0.36 s |
| Horizontal speed at takeoff | Running plant sheds speed within grip, about 0.55× | Brief 3: two-foot 3.0 → 1.6 m/s |
| Arm upswing in flight | Peak about 2.5–2.7 rad shoulder flexion about 0.1 s into flight | Ordinary jump, no ball |
| Landing | Deepest knee bend 32° + 0.65·h(cm) + 28°·s at 0.2 s, back to standing over 0.5 s | Brief 3, ordinary jumps up to about 0.5 m |
| Rim | 3.05 m; not yet in the sandbox | — |
| Ball | 0.239 m diameter (used in game brief 3); not yet in the sandbox | — |
