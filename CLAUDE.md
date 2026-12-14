# ZBall: context for every thread

Read this whole file first, then the spec for the area you touch (index at the bottom). Build to the whole picture,
not just the brief. Keep this file short: long detail belongs in `docs/`.

## What ZBall is

A basketball game: a **realistic feel** (real ball, rim, body and reach numbers) shown **arcade style** (isometric
camera, stick-skeleton players). Played in the browser (Three.js, Rapier physics, lil-gui, no build step).
CJ plays mostly on **PC with a controller** (PlayStation pad names; keyboard keys are admin and test tools), sometimes
on **mobile**. The main link is **GitHub Pages** (https://zexau.github.io/ZBall/, deploys from main on every merge);
the claude.ai play link is a secondary copy that cannot do online (it blocks WebRTC).
Design rules that always hold: `docs/design-principles.md` (outcomes predictable, ball lost only by another player's
action, your input decides what you attempt, every feel value a slider, inputs respected).

## Modes, and what is valid in each

Everything starts from the main menu (`src/menu.js`). **`docs/menu-spec.md` and `docs/menu-spec-play.md` are the approved source of truth for
every menu** (approved by CJ, 14 Dec): where this list and the spec differ, the spec wins; update the spec in the same PR as any
menu change (or say "no spec change" in the PR body). Short version: Play (Quick Game, Practice) is offline only and never offers a
friend; there is no Watch Bots menu entry (a bot game plays behind the main menu, Select/Tab steps into it, watch settings live in the watch pause menu); online lives in Multiplayer; every slot (Blue 1/2, Red 1/2) is a row.
- **Free play:** sandbox, no rules; you, an optional teammate bot, an optional defender. Tuning sliders live here.
- **Versus bots:** **1v1** or **2v2** with the rules on (half or full court, score, shot clock, fouls). In 1v1 there is
  **no teammate**. In 2v2 you have **one teammate and two opponents**: always offer two opponent slots.
- **Watch bots:** bots on both sides, you spectate (watch speed option).
- **Online multiplayer (built, 1 friend):** the host picks Teammate or Against you (red, 1v1) for the friend; the
  friend joins by room code or `?join=CODE`. The host's game is the real one; the guest sends pad input and sees
  snapshots. **Online options only exist in multiplayer**: show "online friend" for a slot only when hosting or in a
  lobby, never in plain offline modes.
- **Lobby (upcoming, not built):** up to **4 humans** across both teams, **bots fill** the empty slots, host owns
  settings. Design menus, netcode and slot logic so a slot is "human, bot or empty" rather than "you + one friend".
- **Guest lockout:** a guest has no tuning panel, game menu, mouse throws or admin keys; only the host changes
  settings. Any new setting or admin tool must respect this (and must never hard-lock the other side out in play).

## Key systems (one line each, with where)

- **Physics and ball** (`src/physics.js`, `ball.js`, `hoop.js`, `tuning.js`): Rapier, real FIBA numbers (`docs/ball-physics.md`);
  every value is a slider in `tuning.js`.
- **Players and builds** (`src/players.js`, `player.js`, `ratings.js`): each player keeps their own body and colour all game.
  Ratings 0 to 99 in five categories; a build's **overall** is the sum of rating prices against a soft **cap of 99**
  (`docs/rating-budget.md`). Presets: balanced, sharpshooter, slasher, big, unicorn (over the cap on purpose).
- **Keyframed moves** (`moves.js`, used by `finishing.js`): a move is Hermite tracks plus named marks, built from a plan so anything can ask "where is the hand/ball at t, when is the release". Dunk and layup (`dunkMove`, `layupMove`, `finishTimeline(pd)`), the jump-shot gather (`shotMove`, `shotTimeline`) and the raised block arm (`armRaiseTip`) use it; other moves adopt it later (`docs/movement-animation.md`).
- **Motion-capture pipeline** (`tools/mocap/`, `src/shotref.js` (generated), `src/shotpose.js`, `docs/mocap-pipeline.md`): the jump shot in the air is posed from a CMU capture retargeted onto our skeleton, and `npm run check:shotref` compares every drawn joint to it by RMS and max error (numbers, not pictures), in the viewer and in live games (`tools/mocap/shot-live.js`: dribbled first, on the move, both hands, several builds; ball leaves the shooting hand, no step in the handoff, no arm spikes after the release). Every primary jump shot uses `P.shootHand` (default right), not the dribbling hand. New moves (layup, dunk, gait, pivot) follow the same steps; every deviation from the capture is a listed correction.
- **Movement, stance, dribble, pivot** (`stance.js`, `dribble.js`, `handling.js`, `pivot.js`, `anim.js`, `skeleton.js`). With rules on a caught ball has a pivot foot too (same code as a picked-up dribble): the stick only steps, Circle starts the dribble (`docs/rules.md`).
- **Dribble hand** (`playerHandPos` in `handling.js`, tuning `dribbleRelease`, `dribbleArmMax`): animation only, the ball physics anchors are unchanged. The hand follows the ball down to a share of the player's own height and tucks in so the elbow stays bent; `npm run check:dribblescale` measures it across heights and wingspans (`npm run sheet:dribblescale` draws it).
- **Shooting and finishing** (`shooting.js`, `shotmodel.js`, `finishing.js`, `scoring.js`): meter green depends on hold time only. A finish starts with a **gather** (`stepFinishGather`: ball secured, hips sink, plant brakes, `data/reference/dunk-approach.json`; `npm run check:gather` follows the drawn pelvis through it, `npm run sheet:gather` draws it). A dunk's hand goes up over the head, then out over the rim at the top (`dunkMove`); `npm run check:dunk` sweeps approaches and checks the ball path numerically.
- **Reach and contact** (`reach.js`, `contact.js`, `defender.js`, `pdefense.js`): shared reach state for rebounds, pokes, blocks;
  weight and strength decide pushes, box-outs, post-ups.
- **Bots and IQ** (`bot.js`, `botiq.js`, `intercept.js` (loose-ball look-ahead: predicted ball path and earliest intercept; `icIntercept` is reusable), `botprofiles.js`, `teammate.js`): weighted decisions; basketball IQ (22 components, incl. block read: shot selection asks the block model whether this defender would block it; `docs/iq-spec.md`) Rookie to Hall of
  Fame sets difficulty; tendencies tuned from sim games (`docs/bot-tuning.md`). A bot defender reaches for a dribble that is out on its side (`reachIn`, `botSteal*` sliders): that is where bot steals come from.
- **Rules** (`rules.js`, `fouls.js`): possessions, shot clock, fouls, pivot/travel, dead ball, out of bounds. Runs inside the
  physics step so browser and headless sim play identically.
- **Online** (`net.js`, `docs/online.md`): PeerJS/WebRTC, host-authoritative. Anything that changes game state must be
  in the snapshot or the host's settings, or the guest will desync. Test with `npm run check:online`; `npm run check:snapshot` (part of `npm run check`) draws guest frames from host snapshots mid-shot, dunk and pivot with no browser, so it catches a state the guest cannot draw in every PR.
- **Stats** (`stats.js`, `statsdash.js`, `docs/stats.md`): every game is recorded; `stats.js` only reads the game (no
  `Math.random`, no `log`). A new stat goes in the record plus a line in `MEASURES` in `statsdash.js`; a new tool that plays
  games saves them with `tools/stats/store.js`.
- **Bug log** (`buglog.js`, `docs/bug-log.md`): records the last 60 s always. Ask, don't guess (below).
- **Menus and UI** (`menu.js`, `gallery.js` (My Player gallery, Play Now list), `menurules.js`, `ui.js`, `panel.js`, `help.js`, `input.js`): one menu flow for pad and keyboard.
  Who is in a game is four seats (Blue 1, Blue 2, Red 1, Red 2) in `menurules.js`, with a validity table; no loose teammate/opponent
  fields. Friend and Open exist only in an online lobby. `npm run check:menu` guards it (part of `npm run check`).
- **Animation viewer** (`animview.js`, Tools > Animations): scripted-bot demos of every move, with cameras, slow motion and a debug readout (phase, time, game log). A scenario stages what it needs with `avStart(spot, {rules, mate, mateBall, def})`: rules on, the teammate bot, the defender bot. A move is a generator; `animViewRegister({id, group, label, note, run})` lists a new one, and dribble moves come from `MOVES` by themselves.
  **Animation PRs** (anything in `anim.js`, `skeleton.js`, `moves.js`, `finishing.js` poses, or the viewer) must pass `npm run check:pose` (every entry, every frame, 3 loops with restarts: hips not on the floor, nothing through the floor, bones keep their length; generic rules only, never style rules) and must also be **looked at**: run `npm run sheet`, open the contact sheets it writes, and attach them to the report.
- **Dribble moves demo** (`demo/dribble/`, `docs/dribble-demo.md`): standalone prototype, not in the game. Ball-first model (solved flights, hand carried on the ball), IK body with a PD momentum layer; `npm run check:dribble`, `npm run sheet:dribble`. Reference targets in `data/reference/dribble-*.json`.
- **Headless sim and tools** (`tools/`, `docs/headless-sim.md`): the same game in Node, used for checks, tuning and stats.

## Working rules

- **Inputs are respected (principle 9):** prefer physical, visible counters (position, reach, timing) to hidden
  probability overrides. Each side keeps real options; no tool hard-locks the other side out. Assists bend an input
  a little, never replace it, never make a body faster or higher than it is, and have a slider that can be 0.
- **Keep the docs true:** when a change alters how the game works, update this file and the relevant spec in the same PR.
- **The board:** backlog items, ponders and "not built yet" notes are GitHub issues with status labels
  (`ponder`, `backlog`, `in progress`, `on hold`). Index: issue #82. Follow `CONTRIBUTING.md`: search
  before filing, file every new ponder or follow-up as an issue, move what you start to `in progress`,
  and close it from the PR with `Closes #N`.
- **Glitches: ask for a bug log, don't guess (docs/bug-log.md).** For a glitch you can't reproduce, ask CJ to mark it
  (touchpad click, L3 + R3, or N) and send the file from Export bug log (game menu, online panel or Shift+N; online, from
  both players), then read it with `node tools/buglog.js FILE`. If the file lacks what you need, add a column rather than guess.

## Testing (CJ's rule, to keep turnaround fast)

- **UI, menus, HUD, layout, text, colours, settings** (things CJ can check by eye): `npm run check` plus at most one quick
  pass of the changed screen. Skip bot sims and the two-tab online test; merge and let CJ test.
- **Gameplay, physics or AI:** run the full regression sims (`npm run check`, `npm run sim:test`; see "Checking a change" in the README).
- **Networking or online code:** also `npm run check:online`.
- **Docs-only:** no sims or tests.
- Merging: CJ gave standing permission to merge your own PR once required checks pass. Then republish the play link.

## Republishing the play link

https://claude.ai/artifact/Cw8xdZ859gCFtmscL2pLEA: republish with `publish_files` from up-to-date main
(`git fetch origin main` first), sending `index.html`, `css/style.css` and every `src/*.js` at their repo paths, in
`replace` mode. Never publish the single-file online build (`dist/zball.html`) as `index.html`: that shipped stale builds.
GitHub Pages deploys from main automatically and needs no republish. The play link declares the `downloads` capability
(Export bug log saves through it); a republish keeps it.

## Spec and doc index

- `README.md`: controls, menus, ratings, how everything plays today (long).
- `CONTRIBUTING.md`: the board and PR checklist.
- `docs/menu-spec.md`: the menu flow, screens and what each mode offers (approved; with `docs/menu-spec-play.md` for the Play flow and `docs/menu-spec-players.md` for the My Player gallery).
- `docs/design-principles.md`: the standing design rules.
- `docs/rules.md`: possessions, fouls, pivot, dead ball.
- `docs/online.md`: online play, netcode, guest limits.
- `docs/ball-physics.md`, `reach.md`, `contact.md`: ball numbers, reaching for the ball, body pushes.
- `docs/stance-and-movement.md`, `movement-animation.md`: stance, slides, animation rig.
- `docs/shooting-stats.md`: shot model and measured make rates.
- `docs/rating-budget.md`: how rating prices were set.
- `docs/physical-limits.md`: real body and athletic limits by height (combine data, envelopes, dunk feasibility); proposal, not built. Data in `data/reference/physical-limits.json`, `node tools/physical-limits.js`.
- `docs/ai-architecture.md`, `bot-iq.md`, `bot-tuning.md`: bots, IQ, learned tendencies.
- `docs/review-lessons.md`: what CJ sent back and the check that stops it; add a row per rejection, read it before reporting.
- `data/reference/README.md`: sourced reference trajectories (no number without a source id); `npm run check:traj` plays a move against them, `npm run traj:why` explains a deviation.
- `docs/tooling-review.md`: ranked recommendations on checks, reference data and process (items 1, 3, 4 built; the rest CJ picks).
- `docs/stats.md`, `bug-log.md`, `headless-sim.md`, `launcher.md`: stats dashboard, bug log, Node sim, Windows launcher.
