# Reference trajectories

Numbers a move is judged against, with their source. Read by `tools/traj-check.js` (whole-curve check), `tools/traj-why.js`
(why a channel misses) and `tools/ref.js` (validator, `npm run check:ref`, part of `npm run check`).

**Rule: no number without a source id.** `sources.json` lists the ids (`lab`, `league`, `coaching`, `fiba`). A number with no
published source gets `COACH` and a note saying it is a theorised stand-in; replace it when a measured one is found.

## One file per move: `<move>.json`

```
{ "move": "jumpshot", "entry": "jumper",        viewer entry the check plays
  "samples": 101,                               samples on the phase axis 0..1
  "marks": {"dip":0, "set":0.4, "release":0.62, "land":1},   phase of the move's events (dip, set, off, release, apex, land)
  "sources": ["OR18","COACH"],
  "channels": { "<channel>": { "unit":"deg"|"stature", "plane":"sagittal|frontal|transverse|3d", "source":"OR18", "note":"...",
                               "mean":[101], "sd": number|[101]      OR      "lo":[101], "hi":[101] } },
  "scalars":  { "<name>": { "unit":"m", "value":0.9  OR  "min":..,"max":.., "source":"id", "kind":"measured|derived|authored", "note":"..." } } }
```

`null` in an array means "no claim at this sample" (event-only data from a paper is bands at the marks and null elsewhere).
The checker looks 2 samples (about one frame) either side of a sample, because a fast joint can sit a frame off its mark.

## Channels

- `angle.<joint>`: included angle in degrees, 180 = straight (`knee`, `hip`, `elbowShoot`, `elbowGuide`, `shoulderShoot`, `shoulderGuide`, `wristShoot`, `trunkTilt`).
- `pos.<point>.x|y|z`: stature units. x and z from the pelvis (x toward the shooting side, z forward), y up from the lowest ankle.
  Points are the drawn skeleton's joints with the **shooting side called R** (a left-hander is mirrored), plus `ball`, `shootHand`, `guideHand` (palms).
- `rel.<name>.x|y|z`: a difference of two points (`rel.guideBelowShoot.y` is the shooting palm minus the guide palm).

New channels go in `measures()` in `tools/traj.js`; the check fails with "the recorder has no such measure" until they do.

## Files

- `jumpshot.json`: motion-capture curves (CMU 124_05) written by `tools/mocap/build-shot.js` (the mocap thread). Positions.
- `jumpshot-lab.json`: published angle bands (Okazaki and Rodacki 2018, Cabarkapa et al. 2022) at the marks, plus theorised coaching
  rules (`COACH`) such as how far the guide hand sits below the shooting hand after the release.

## Adding a move

1. Put the sourced numbers in `<move>.json` (copy the closest file), add new sources to `sources.json`.
2. `npm run check:ref`.
3. If the move needs a recorder other than the jump shot, add it to `tools/traj.js` (`record()` plays a viewer entry; `measures()` names the channels).
