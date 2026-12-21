# Contributing to ZBall

Mostly for the Claude threads that build ZBall, and for anyone else who picks up work.

## The board: nothing gets lost

Every idea, open question and "not built yet" note lives as a GitHub issue. The index is
[issue #82](https://github.com/zexau/zball/issues/82), with live lists for each column.

Give each issue **one status label** and at least one area label.

| Status label | Use it for |
|---|---|
| `ponder` | Undecided design: an idea or question CJ hasn't settled. Write down the idea and the open questions. |
| `backlog` | Decided, not started. |
| `in progress` | A thread is building it now. |
| `on hold` | CJ parked it. Say why in the issue. |
| *(closed)* | Done. Close as completed, or as not planned / duplicate. |

Area labels: `gameplay`, `animation`, `physics`, `online`, `engine`, `AI`.

### What every thread does

1. **Before filing, search the open issues** so the same idea isn't filed twice. Add to the existing
   issue instead.
2. **When you start work** on something that has an issue, move it to `in progress`. If it has no
   issue and is more than a quick fix, file one.
3. **Every ponder, follow-up and "not yet"** that comes up while you work (from CJ, from a task's
   Results, from a doc's "Next steps") becomes an issue
   with `ponder` or `backlog`. A note that only lives in a chat gets lost.
4. **The commit that finishes an item** says `Closes #N`. If it only does part, comment on the issue
   with what's left.
5. **Keep the index current**: add new items to the snapshot in #82 when you file them, and move
   ones whose status changes.

## Checks before a push

Work goes straight to `main`, with no pull request, and is live on CJ's link at once.

`npm run check` (browser and headless sim against the regression baseline) and `npm run sim:test`.
Online changes also run `npm run check:online`. See "Checking a change" in the README.
