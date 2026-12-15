# ZBall handoff (16 Dec 2026)

Cold-start record for a new chat (ZBall works one on one since 16 Dec: one chat with CJ, no coordinator; `CLAUDE.md` "How we work"). Everything the old project knew is meant to be
here or in the docs this file points to. Read this, then `CLAUDE.md`, `docs/DECISIONS.md`, `docs/TASKS.md` (start at its
"Status index at handoff") and the spec for the area you touch.

## What ZBall is

A basketball game with a realistic feel (real ball, rim, body and reach numbers, FIBA sizes) shown arcade style (isometric
camera, stick-skeleton players). It runs in the browser: Three.js, Rapier physics, lil-gui, no build step. CJ (the owner,
GitHub `ZexAU`) plays mostly on PC with a PlayStation-style controller, sometimes on mobile. Modes: Play (Quick Game, Practice),
Multiplayer (host-authoritative PeerJS, one friend, lobby up to 4 humans is not built), a bot game behind the main menu.
`CLAUDE.md` has the modes, the systems list and the working rules; `docs/design-principles.md` has the standing design rules.

## Run it

- Online: https://zexau.github.io/ZBall/ (GitHub Pages). **This is the main link and where CJ tests.**
- Test build of the `Animation` branch: https://zexau.github.io/ZBall/test/ (TEST BUILD label, planted gait on).
- Secondary copy: https://claude.ai/artifact/Cw8xdZ859gCFtmscL2pLEA (cannot do online play). Republish it after a merge with
  `publish_files` from up-to-date main: `index.html`, `css/style.css` and every `src/*.js` at their repo paths, mode `replace`.
  Never publish `dist/zball.html` as `index.html`. Optional; CJ plays on Pages.
- Locally: `npm install`, then `npm run serve` and open http://localhost:8080. The launcher for Windows is `ZBall.cmd`
  (`docs/launcher.md`). Headless sim: `docs/headless-sim.md`.
- Checks: `npm run check` is the main gate (regression, menu, pose, reference, dribble, snapshot, limits and more).
  `npm run sim:test` for gameplay, physics or AI; `npm run check:online` for networking. The test tiers by change type are in
  `CLAUDE.md` "Testing".

## How deploys work

GitHub Pages deploys from `main` on every merge (`.github/workflows/pages.yml`). The same workflow builds the `Animation` branch
under `/test/` (on a push to `Animation`, plus a 30-minute schedule). CJ has standing permission for you to merge your own PR once
`npm run check` and the required checks pass (the `Animation` branch waits for CJ's live check).
Open PRs with the attribution lines the platform gives you, assigned to and reviewed by `ZexAU`. Branch names are per task.

## Branches

- `main`: the game. Everything below is merged here unless noted.
- `Animation` (PR 284 open, issue #283): task T30, CJ's planted gait and new character, built from his local animation chat in
  `C:\Games\Claude\ZBall`; since 16 Dec it continues in the one main chat. **Do not merge to main until CJ has checked it in live games.** It must merge `main` once so pushes
  redeploy /test/. Its `docs/TASKS.md` holds the full T30 text.
- Many old `claude/project-thread-*` and `claude/*` branches are finished threads; they are safe to ignore or delete.

## Doc map

| Need | File |
|---|---|
| Rules of the project, modes, systems | `CLAUDE.md`, `README.md` (controls, ratings, how it plays) |
| CJ's current answers | `docs/DECISIONS.md` (read before asking him anything) |
| Open and finished work | `docs/TASKS.md` (status index at the top) |
| Lessons from CJ's rejections | `docs/review-lessons.md` (add a row per rejection) |
| Menus (approved source of truth) | `docs/menu-spec.md`, `menu-spec-play.md`, `menu-spec-players.md`, QA list `docs/handoff-assets/menu-rebuild/QA-list.md` |
| Design rules | `docs/design-principles.md` |
| Gameplay specs | `rules.md`, `dunk-design.md`, `ball-physics.md`, `reach.md`, `contact.md`, `shooting-stats.md`, `online.md`, `stats.md` |
| Movement and animation | `stance-and-movement.md`, `movement-animation.md`, `mocap-pipeline.md`, `crossover-hand.md`, `dribble-demo.md`, `research/foot-skate.md` |
| Bots | `ai-architecture.md`, `bot-iq.md`, `iq-spec.md`, `bot-tuning.md` |
| Ratings and limits | `rating-budget.md`, `physical-limits.md`, `data/reference/README.md` |
| Diagnoses | `research/shooting-diagnosis.md`, `research/foot-skate.md`, `tooling-review.md` |
| Research briefs (sourced real-world numbers) | `docs/handoff-assets/research-briefs/` (briefs 1, 3, 4, 5 and the brief list), `docs/handoff-assets/rig-brief/zball-animation-brief.md` |
| Bug reports | `docs/bug-log.md` (ask CJ for an Export bug log, read it with `node tools/buglog.js FILE`) |
| The board | GitHub issues, index issue #82; `CONTRIBUTING.md` |

## How CJ works (his words are in `docs/DECISIONS.md`, Part B)

- His eye is the judge and he tests on the Pages link. Before he plays, say what he should expect to see. If his game disagrees,
  the theory was wrong: record it.
- One fix at a time. Menu and UX requests go on a written QA list so none gets missed ("the menu pass was essentially not even
  done"). He wants every menu cohesive, functional first, polish in later specific UX passes.
- Real-world accuracy over convenience: numbers over pictures, sourced reference data in `data/reference/`, pass lines judged
  against reality and never tuned to. Fix the real cause, not the check (no clamps, thresholds or timers to turn a check green;
  every report says whether the fix is a root cause or a workaround).
- His descriptions ("dunk at the peak or slightly after") are direction, not literal specs.
- Read `docs/DECISIONS.md` before asking him anything. Ask only about what the game should feel like, goals and what cannot be
  undone. Technical choices and bug fixes are yours.
- Animation work is checked in live games (builds, hands, approach angles, transitions), not only in the viewer, with contact
  sheets (`npm run sheet`). A separate checker only when CJ asks for one.
- Models: Fable is off (usage limits); CJ picks the model. One long-running chat, not a fresh thread per topic.
- Propose first and wait for his go; small steps, one push each. Larger jobs get a task in `docs/TASKS.md` (Why in his words,
  what to build, pass lines) that the working chat writes and may revise openly.

## Prioritised open list

Details, state and next step for each are in the `docs/TASKS.md` index.

1. **T30**: the planted gait and the sandbox's character on `Animation` (/test/). As of 16 Dec, 04:10: feet, body, hips, trunk,
   arms, pelvis roll, knees, head and a turn-rate limit are ported, and CJ's night reports (gallop, arm swing, sideways lean, spin
   whip) are fixed; planted-foot skate is under 1 cm median everywhere, about 3 to 5 cm at p90 in watched games. Open items and
   numbers: `docs/TASKS.md` T30 on the `Animation` branch. Push to `Animation`, then dispatch the Pages workflow on `main` so /test/
   updates (a push to `Animation` alone does not deploy).
2. **Menus, redone from scratch (T34, issue #290)**: next after T30, as one session. CJ, 16 Dec: "there's no cohesiveness between
   menus and it needs to be redone from scratch". T33 fixed structure only; T34 redesigns every screen to one look (mockups first).
3. **Shooting realism (T21, Brief 3)**: three questions for CJ (shooting level, scoring pace, contest cost), then fix the "open
   after restart" bot bug (3P% 26% to 41%) and build T5.
4. **Dunks**: T29, T27, T26, then T24 and T25.
5. **Smaller**: T15 flaky `shot-live` check, T16 lane drill, T17 reach decision, crossover issues #260 and #261, the animation
   viewer's missing moves (status unknown, check), T2, T4, T6, and the board (issue #82).

## What could not be verified when this was written

- Whether CJ has seen the rebuilt menus or T19's pivot fix in his games (he had not reported either).
- The animation viewer's "missing moves" thread: its last message was about the floor-sit fix; whether every move is listed
  is unchecked.
- The `Animation` branch head moves under CJ's local chat; the figures above are as of 5194cda.
- Research brief 2 (block data, needed by T25) and the crowd/swish comparison files were in the old shared folder and are not in
  the repo. Large images, contact sheets, bot-game data (`*.jsonl.gz`) and the menu screenshots were not copied.
