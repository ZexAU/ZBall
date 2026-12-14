# ZBall: notes for Claude

- Read `README.md` and `docs/design-principles.md` before changing how anything plays.
- **Menus: `docs/menu-spec.md` (and `docs/menu-spec-play.md` for the Play flow) is the source of truth (draft until CJ approves).** Read it (principles §4, validity matrix §8) before
  touching `src/menu.js`, the online panel or any pre-game option, and update it in the same PR (or say "no spec change" in the PR body).
  Offline Play never offers a friend; online lives in Multiplayer only; every slot (Blue 1/2, Red 1/2) is a row.
- **Inputs are respected (principle 9):** prefer physical, visible counters (position, reach, timing) to hidden
  probability overrides. Each side keeps real options; no tool hard-locks the other side out. Assists bend an input
  a little, never replace it, never make a body faster or higher than it is, and have a slider that can be 0.
- **The board:** backlog items, ponders and "not built yet" notes are GitHub issues with status labels
  (`ponder`, `backlog`, `in progress`, `on hold`). Index: issue #82. Follow `CONTRIBUTING.md`: search
  before filing, file every new ponder or follow-up as an issue, move what you start to `in progress`,
  and close it from the PR with `Closes #N`.
- **Glitches: ask for a bug log, don't guess (docs/bug-log.md).** The game records the last 60 s all the time
  (`src/buglog.js`). For a glitch you can't reproduce, ask CJ to mark it (touchpad click, L3 + R3, or N) and send the
  file from Export bug log (game menu, online panel or Shift+N; online, from both players), then read it with
  `node tools/buglog.js FILE`. If the file lacks what you need, add a column rather than guess.
- **Stats (docs/stats.md):** every game is recorded by `src/stats.js`, which only reads the game (no `Math.random`, no `log`). A new stat
  goes in the record and gets a line in `MEASURES` in `src/statsdash.js`; a new tool that plays games saves them with `tools/stats/store.js`.
- **Republishing the play link** (https://claude.ai/artifact/Cw8xdZ859gCFtmscL2pLEA): republish with
  `publish_files` from up-to-date main (`git fetch origin main` first), sending `index.html`, `css/style.css` and
  every `src/*.js` at their repo paths, in `replace` mode. Never publish the single-file online build
  (`dist/zball.html` from `npm run build:online`) as `index.html`: that shipped stale builds. Online play lives on
  GitHub Pages, which deploys from main automatically, so it needs no republish. The play link declares the `downloads`
  capability (Export bug log saves through it); a republish keeps it.
