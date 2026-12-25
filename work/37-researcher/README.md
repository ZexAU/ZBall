# 37-researcher: a sprinter's legs
`export GAME=<checkout of motion-oneshot>` first (used: a264572; the man himself is taken out of git at 3ff27cb). Results: `results/37-data.md`, `results/37-conclusion.md`.

Build
- `sprint-legs.js`: the legs, a thing of its own. It is asked "how far through the air, how fast, how hard he is driving" and answers with thigh, knee and foot. Way one and way two are two settings of it.
- `make-man37.js`: the three places in `man.js` it is fastened to, and the text of the whole man. `men37.js`: the men by name (B, one, two).
- `lot.json` (drawn once), `page37.html`, `build-page37.js GAME OUTDIR COMMIT`: the page.

Measure
- `legs37.js` (the table), `first37.js` (first ten steps, strides that differ), `feet.sh` (slides, floor, leaps), `wild37.js MAN FROM`, `same37.js MAN FROM` (no R2: nothing changes), `plain37.js` (question 5). Outputs in `out/`.
- `real37.py`, `air37.py`, `fps37.py`: the ruler laid on the free recordings (AthleticsPose, not kept here: data.zip of github.com/SZucchini/AthleticsPose). `out/real.txt`, `out/air.txt`.
- `sheet37.js`, `film37.js OUTDIR MOMENT BALL`: stills and films. `films/`.
- `page-test37.js PAGEDIR OUTDIR` (SPRINT=1: only the six sprints), `replay37.js VISIT.json [FROM TO]`: a kept visit played again.
