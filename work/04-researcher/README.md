# work/04-researcher: how to repeat it
    sh fetch.sh DIR                                      # the recordings (never saved here)
    git clone the branch motion-oneshot at 3b89a2d into MOTION (see the brief)
    node cmu-open.js MOTION DIR/cmu OUT 102_10 ...        # CMU on the 1.90 m man, by the project's real.js
    python3 bvh-open.py OUT .01 ACCAD 0 DIR/accad/Male1_bvh/Male1_C03_Run.bvh ...     # ACCAD skeletons (30 a second); ericrun.bvh@1-215 = only its real pictures
    python3 c3d-open.py OUT M1_C3 "DIR/accad/Male1Running_c3d/Run C3 - Run.c3d" (same file) DIR/accad/Male1_bvh/Male1_C03_Run.bvh      # ACCAD markers (120 a second)
    python3 amc-open.py OUT DIR/hdm DIR/hdm/HDM_mm_05-03_03_120.amc      # HDM05
    python3 look.py OUT strips $(cat parts.txt)           # numbers (opened.txt) and strips
    python3 air.py OUT id ...                             # fall while in the air, time over 4.5 to 6 m/s (hold.txt)
Searches: scan.py (…-speeds.tsv: hips' speed of every file, own size, rate as written in the file), fall.js (cmu-fall.tsv), find.py (found.txt: starts and changes of speed).
Needs numpy, pillow and node. zip-part.py takes single files out of a big zip on a server.
