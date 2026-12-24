# 29-researcher: a sprint that looks like one
`export GAME=<checkout of motion-oneshot, 9fa8dbd or later>` first. Results: `results/29-data.md`, `results/29-conclusion.md`.

Build
- `stride.js`, `sprint.js`, `cycle-data.js`: topic 27's; `sprint-l.js` is its sprint.js with its state kept on the man, so that a weird moment can be played again.
- `stride29.js`, `sprint29.js`: the new stride and start. `make-man29.js GAME` puts them in A6's man: `man-sprint29.js`.
- `ball29.js`: the ball at speed. `make-ball29.js GAME` makes `ball-sprint29.js`.
- `men29.js`, `balls29.js`: the men by name (K, L, N2, N and N with one part taken away). `sticks29.js`: the sticks.
- `build-page29.js GAME OUT.html`: the page (letters in LETTERS). Published from `out/the-sprint-2.html`.

Measure (most print what their columns are)
- `start29.js MEN` (FROM=stand|jog|back, TOP), `ball-run29.js MEN` (TOPS, STICK), `ball-turns29.js MEN` (TOP, ONLY="45;90"), `wild29.js MAN RUNS TOP`, `leaps29.js MAN RUNS OVER`, `ablate29.js`, `same29.js` (is L still L), `time29.js MEN`.
- `strip29.js OUT.json STICK FROM TO EVERY MEN` (BALL=1, TOP), then `python3 -I draw29.py OUT.json OUT.png SCALE GAP`: stills. Some are in `pictures/`.
- `page29.js PAGE.html THREE.module.min.js OUT-FOLDER [wide|phone|long]`: the page as claude.ai shows it, everything pressed.
