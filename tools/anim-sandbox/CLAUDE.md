# ZBall motion sandbox: notes for Claude

This folder is the lab for ZBall's new body motion: one procedurally animated player with feet planted on the floor, tested
against physics (grip, balance, no mid-air cheats). It moved here from an untracked folder on 16 Dec 2026 so it can load the
game's own code from `src/`. The work is task **T30** in `mediator/TASKS-archive.md`.

## How this fits the game (main game chat, 16 Dec 2026)

- **One system, not two.** Code the game runs goes in `src/`, replacing or extending `anim.js`, `skeleton.js`, `moves.js` and
  `stance.js`. This sandbox loads those files from `src/` rather than keeping its own copy of the motion. Its `index.html`
  still holds the original standalone copy until that motion is ported (T30, step 3).
- **The game moves the body; animation only draws it** (`docs/movement-animation.md`, ground rules). The sandbox's own
  locomotion (speed, braking, the turn slow-down) does not carry into the game as movement. In the game the new body
  follows the game's path and chooses footfalls, poses and plants from it.
- **The classic walk stays selectable** until CJ has compared the two.
- **Animation changes pass `npm run check:pose`**, with contact sheets from `npm run sheet` attached to the report, and are
  checked in live games (`docs/DECISIONS.md`: animation review gate). Foot skate is measured with `npm run check:footskate`
  against motion capture (`docs/research/foot-skate.md`).
- **Git:** commit and push only to the `Animation` branch, never to `main`. Open a pull request when a piece is ready; the
  project lead checks it in live games before it merges.
- Follow the repo-root `CLAUDE.md`, `docs/DECISIONS.md` and `mediator/TASKS-archive.md` like every other game thread.

## Working with CJ on motion

- **Small steps: propose first, then wait for a go.** Say what will change and how it will look.
- **CJ's eye wins over the numbers.** Physics passing is necessary, not enough. When he asks for a third-party check, use a
  reviewer that sees only frames and the research.
- **Intentional slow-downs are labelled and tunable** (`TUNE`/`TURN` and the Game feel sliders in the sandbox).

## Files

- `HANDOFF-motion-sandbox.md`: the full state of the motion work (read it first). Sections written before 16 Dec describe
  the isolated sandbox; the note at its top says what changed.
- `index.html`: the standalone sandbox page (Three.js 0.160 from jsDelivr). Live copy:
  https://claude.ai/artifact/4GP74GhkPXRNfnPwPTBfb9 (slug `1a7131e2-8cfd-49e0-9e5c-c0e7210ca584`).
- `harness/`: headless test scripts (handoff section 10). They need Chromium and Playwright and run on a copy.
- `character-rig.js`, `character-rig-HANDOFF.md`, `skeleton-proportions.md`: the design chat's body and the skeleton contract.
- `zball-research-all-briefs.md`, `research-brief-*.md`, `research-briefs-director.md`: the research and brief texts.
- `frames/`: frame strips from the last sandbox session.
