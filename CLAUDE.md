# ZBall: notes for Claude

- Read `README.md` and `docs/design-principles.md` before changing how anything plays.
- **Inputs are respected (principle 9):** prefer physical, visible counters (position, reach, timing) to hidden
  probability overrides. Each side keeps real options; no tool hard-locks the other side out. Assists bend an input
  a little, never replace it, never make a body faster or higher than it is, and have a slider that can be 0.
- **The board:** backlog items, ponders and "not built yet" notes are GitHub issues with status labels
  (`ponder`, `backlog`, `in progress`, `on hold`). Index: issue #82. Follow `CONTRIBUTING.md`: search
  before filing, file every new ponder or follow-up as an issue, move what you start to `in progress`,
  and close it from the PR with `Closes #N`.
