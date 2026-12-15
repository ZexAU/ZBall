# Research task: a standalone skeletal-motion sandbox

## Goal
Build a self-contained sandbox for experimenting with skeletal rigs and making them move realistically, and research the techniques worth putting in it. This is not for any particular game or sport. It should be a neutral lab: a humanoid skeleton on a flat floor, a set of motion techniques you can switch between, and tools to measure how real the result is.

The aim is to learn which approaches produce natural, non-rigid motion, and to gather numbers that prove it, not to make one polished animation.

## Part 1: research (written report)
Survey how realistic character motion is produced today, and for each approach say what it is good and bad at, how hard it is to build, and what it costs to run in a browser in real time.

Cover at least:
1. **Procedural animation:** keyframes, sine/phase-driven cycles, and why they look stiff.
2. **Inverse kinematics:** two-bone analytic IK, FABRIK, CCD, full-body IK; foot and hand targeting; joint limits.
3. **Foot planting and contact:** how feet are locked to the floor during stance, how stride length and cadence are derived from speed, and how foot skate is detected and removed.
4. **Balance and weight:** centre of mass, support polygon, pelvis bob and sway, lean into acceleration and turns.
5. **Secondary motion:** arm swing, spine counter-rotation, overlap and follow-through, spring/damper smoothing.
6. **Blending and transitions:** crossfades, inertialization, phase-matched blending, avoiding pops.
7. **Data-driven methods:** motion matching, motion graphs, retargeting mocap onto a different skeleton, learned controllers. Name free, openly licensed mocap datasets and their formats (for example BVH).
8. **Physics-based characters:** ragdolls, PD-controlled joints, active ragdoll, hybrid kinematic plus physics.
9. **Proportions:** how to scale motion correctly when the same skeleton is made taller, shorter, heavier or lighter.

For every claim give a source (paper, talk, docs, dataset), and mark which numbers are measured from real human motion versus rule of thumb.

**Real-human reference numbers** to collect, with sources: walk and run stride length and cadence against speed and height, foot ground-contact time, how far a planted foot moves during stance, pelvis vertical travel, arm swing range, joint angle ranges (hip, knee, ankle, shoulder, elbow, spine) during walking, running, stopping, turning and jumping, and jump take-off and landing timings.

## Part 2: the sandbox (runnable)
- A single HTML file (three.js or plain WebGL is fine) that runs in a browser with no install.
- A humanoid skeleton of about 20 to 30 joints, drawn as simple shapes, with editable proportions (height, limb lengths, mass).
- A set of motion modes that can be switched live, each built a different way where possible: idle with weight shifts, walk, jog, sprint, start, stop, sharp turn, side shuffle, backpedal, crouch, jump and land, reach for a target with a hand.
- Controls: drive the character with keyboard or gamepad, plus a mode that plays it automatically along a set path so runs are repeatable.
- Toggles to switch individual techniques on and off (foot locking, IK, secondary motion, blending method), so their effect can be compared side by side.
- Debug views: joint axes, foot contact markers, centre of mass and support area, trails of feet and hands, slow motion and frame stepping.

## Part 3: data the sandbox must record
Per frame, exportable as CSV or JSON: time, every joint's world position and rotation, root velocity, which feet are in contact, foot slip distance while in contact, centre of mass, and the active mode and settings.

Summary metrics per run, compared against the real-human reference from Part 1:
- Foot skate (cm of slip per stance phase).
- Stride length and cadence against speed.
- Joint angles out of real range (count and how far).
- Pelvis travel and arm swing range.
- Pops: frames where a joint's speed jumps sharply during a transition.

## Deliverables
1. The report from Part 1, with sources and a reference-numbers table.
2. The sandbox HTML file from Part 2.
3. A short results section: each technique toggled on and off, with the Part 3 metrics, and a ranked recommendation of which combination gives the most realistic motion for the effort.

## Out of scope
No game rules, sports moves, art style or characters. Keep it generic so any project can learn from it.
