# work/04-checker: how to repeat it
Needs numpy, scipy, pillow. Recordings are not saved here: ACCAD zips from accad.osu.edu (unzipped into rec/x/NAME), the CMU library from github.com/una-dinosauria/cmu-mocap (rec/cmu). Paths to them are in the commands or at the top of fall_cmu.py.
- check_lib.py: own readers (BVH, C3D), speed by a line fitted over 0.4 s, strides, fall. No code shared with work/04-researcher or the project's tools.
- runs_bvh.py, runs_c3d.py SIZE FILE: the three main runs (bvh-top.txt, bvh-more.txt, c3d-top.txt). whole_body.py: body's middle beside the hips (whole-body.txt).
- scan_all.py OUT DIR...: every file (cmu-scan.tsv at the rate written in the file, accad-scan.tsv).
- fall_cmu.py, fall_one.py: pictures a second (cmu-fall-check.txt, fall-one.txt).
- starts.py, changes.py, path.py: tables 3 and 4 (starts.txt, changes.txt). style.py: four files of 100STYLE (style.txt). strip.py: strips/.
