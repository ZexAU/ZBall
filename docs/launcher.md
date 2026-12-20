# The ZBall launcher (Windows)

One window with a button for everything you do with ZBall: play, update, tune the bots overnight, export them, run
sims, open the stats dashboard and the board. It keeps ZBall up to date by itself, so you never type `git pull` or
`npm install` again.

## Set it up once

1. Open PowerShell: right-click the Start button and pick **Terminal** (or **Windows PowerShell**). Paste this line
   and press Enter:

   ```
   irm https://raw.githubusercontent.com/zexau/zball/main/tools/setup-windows.ps1 -OutFile $env:TEMP\zball-setup.ps1; powershell -ExecutionPolicy Bypass -File $env:TEMP\zball-setup.ps1
   ```

2. Say yes if Windows asks for permission to install Git or Node.js.

That's it. The setup:

- installs **Git** and **Node.js** if they aren't there (with winget, which comes with Windows 10 and 11),
- puts ZBall in **`C:\Games\Claude\ZBall`** (if that folder already has files in it, they stay),
- makes a **ZBall** shortcut on the desktop and in the Start menu, with a basketball icon,
- and opens ZBall. The first start installs the packages ZBall uses, which takes a minute or two.

Running it again is safe: it skips what's done and repairs the shortcuts. With ZBall already on the PC, you can also
double-click `tools\setup-windows.cmd` instead.

**Tuned bots from an older copy?** If you tuned bots in another ZBall folder before, copy its `tune-runs` folder into
`C:\Games\Claude\ZBall` and the launcher carries on from there.

## Use it

Double-click **ZBall** on the desktop. A small console window opens minimised (that is the launcher: closing it quits),
and the ZBall window opens.

| Button | What it does |
|---|---|
| **Play on this PC** | The game as it is on this PC, with any bots you trained here. |
| **Play online** | The online version (https://zexau.github.io/ZBall/), the one friends can join. |
| **Stats** | `npm run stats`: charts of how the bots play and how their training is going (its Bots tab follows a training run live). **Watch the bots learn** in the training tile opens the same thing. |
| **Open the board** | Ideas, plans and open questions (issue #82 on GitHub). |
| **Runs for Claude** | The long runs Claude asks for, a row each (M134): **Play games** (1 hour, 2, or all night; **Calm**, a third of the PC's threads, or **Full**, all but one: M148; your last choice stays), **Graphics card test**, **Learning night**. Start gets the newest ZBall first, then runs; the row says in one line how it is going, and afterwards what came out, also the next time you open ZBall. One run at a time. Closing the ZBall window stops nothing; closing the console window does (its title says so). Nothing to copy or send: Claude reads the answer from the PC. |
| **Train the bots** | Start (or Carry on) and Stop, with how long to run. Shows one plain line ("Training · generation 42 · bots improving") and a line per style. Runs `npm run tune` on all three styles; the PC won't go to sleep while it runs (the screen can still turn off). When the run ends by itself, the new bots go into the game automatically (`npm run tune:export`). |
| **Use the new bots now** | The same, if you stopped early: tests the trained bots against the originals and puts the ones that win into the game. |
| **Update** (small, top right) | Gets the newest ZBall and installs anything it needs. It also runs every time the launcher opens. |

**Developer tools** (folded away at the bottom) is for checking the game, mostly by Claude threads: sims (the
shooting drill and bot-vs-bot games), the training files and status, every `npm run` command, and the output of
whatever ran.

Whatever you run shows its output at the bottom, one tab each. You can close the ZBall window and open it again from
the shortcut without stopping anything; only closing the console window (or **Quit the launcher**) stops things.

### Updating never loses anything

Update makes the folder match the newest ZBall on GitHub. Anything you changed there first is kept:

- a changed file is copied to `launcher-backups\<date and time>\`,
- bots you trained here (`src\botprofiles.js`) stay in your game, unless the update brings new bots of its own (then yours are in that copy),
- a commit made on this PC stays on a branch named `backup/<date and time>`,
- the `tune-runs` folder and anything else that isn't part of ZBall are never touched.

It won't update while something is running (training, a sim): stop that first. If the update changes the launcher
itself, the launcher restarts and the window reconnects by itself.

## How it works

- `ZBall.cmd` starts `launcher/server.js`: plain Node.js, no packages, so it works before `npm install` has run. It
  serves the launcher page on http://localhost:8770/launcher/ and the game on http://localhost:8770/, only to this
  PC. The window is Microsoft Edge in app mode (no tabs or address bar); without Edge it opens in the default browser.
- Each button runs a fixed command (`npm run …`) as a child process and shows its output; Stop ends the process and
  everything it started. Nothing typed on the page is run as a command: the numbers and choices are checked first.
- Update: `git fetch`, keep local changes as above, `git checkout -f -B main origin/main`, then `npm install` only when
  `package-lock.json` changed since the last install.
- New commands show up by themselves under **More** once they are in `package.json`. A command that deserves its own
  big button gets one in `launcher/index.html` and an action in `launcher/server.js` (`ACTIONS`).
- **Runs for Claude** (`launcher/runs.js`, M134). What a run does is written only in its `.cmd` in `tools/` (`stall-hunt.cmd`, `court-bench.cmd`, `court-night.cmd`): the launcher
  reads the command from that file each time, so change settings there and nowhere else. It puts in the hours picked on the page and, for the games, how many at once (`--procs`, calm or full, M148), and leaves out `--update`, because it has updated
  itself just before (and started again if it changed; the run asked for then starts by itself, once). It follows `set`, `cd /d`, `%~dp0`, `%CD%`, `%1`, `set /p` (answered with the hours) and
  `if ... set` lines, and takes the last `node` or `"...python.exe"` line. A row is hidden while its `.cmd` is missing.
  - `launcher/runs.json`: `"learn": "ready"` lets the learning night start; until then its row shows `learnWaitsFor`.
  - `stall-runs/latest.txt`: one line for each ended run, newest last: time | which | ended, stopped or failed | folder | hours asked, how long it ran, version | answer.
    `stall-runs/launcher.json` is the launcher's own memory (the last calm or full choice too, `pace`).
  - Games an hour in the row: the games of this run by the time from the end of the two check games to the last game that ended; shown from two rounds of games on.
  - The games counted are those of this run only, also when the day's folder already had some. When the games end by themselves the summary is saved as `summary.txt` in their folder.
  - The graphics card runs do `court-setup.cmd` first if it was never done; the row says how much it downloads before you press.
  - Check: `node launcher/runs-test.js` (Linux, about 15 minutes on two cores; `--only cmd` for the command lines alone, seconds; run that after changing one of these `.cmd` files).
- Port 8770 taken by something else? Set the environment variable `ZBALL_LAUNCHER_PORT` to another number.
- `npm run launcher` starts it on any system (macOS and Linux too, without the setup script).

## Hunt for stalls overnight (M60)

(Since M134 the same run is **Play games** in the ZBall window, under Runs for Claude; the file still works.) Before bed, double-click **`tools\stall-hunt.cmd`** in the ZBall folder (`C:\Games\Claude\ZBall\tools`). It updates ZBall from GitHub
first (the same way the launcher's Update does: anything changed here is kept), then plays bot games all night, 5v5 full court,
on a third of the PC's threads at once (calm, M148; Full is in the ZBall window), for 8 hours. The window shows one line that keeps counting: minutes, games, stalls, errors.

- **To stop early**, close the window. Every game that finished is kept.
- **In the morning**, double-click **`tools\stall-hunt-summary.cmd`**. It shows the newest night's summary and saves it as `summary.txt`
  in that night's folder: games played, every stall by kind and by the line that kept it going, every error, and the warnings, each with
  the game size, seed and time so it can be replayed.
- **Teleports (M62).** Every game also counts placements: a step (1/120 s) in which a player's body moves more than 0.5 m, which no run
  can do (a sprint covers under 0.1 m a step). Each game's line in the `.jsonl` file carries `placeN` (how many), `placeMax` (the largest,
  m), `placeInPlay` (how many had no inbound or check ball in that step) and up to 40 of them in `places`, those in play first (time, who, role before and after, distance, from and to, whether an inbound or check ball was given
  in that step, seconds since the last make, the log lines around it). The summary's **Placements** section groups them by kind: at a
  restart (which inbound) or in play (then the last rules line before it), and the role, with game size, seed, time and distance.
  The stderr line for each game adds the count, the largest and how many were in play. On main at 19708c9, 5v5 seeds 1 to 10 gave
  928 placements: 923 at restarts, placing the four 2v2 players, and 5 in play, from the teammate's catch plan (M62 Results).
  A placement listed as "in play, no restart" is the one to look at first.
- **Is it real? (M75).** The summary first checks itself. **Attempts:** the box score's field-goal attempts against the shot record (every
  shot the log saw leave the hand, free throws taken out), by kind; the difference must be 0, and if it is not, every rate below is marked
  biased. **Identical runs:** the hunt plays seed 1 of each size twice before anything else (`repeat-a.jsonl`, `repeat-b.jsonl`, not
  counted with the night's games); the two must be the same, or a difference between runs could be mistaken for a real one. Then, for each
  size, the signs of one play or one player taking over: **plays in use** (the effective number of first choices a team uses: 1 means one
  play every time), the **shot mix** (at the rim, dunks, threes, other twos) and **pace** (attempts a team per game minute) beside the
  NBA's where the repo has a sourced figure (rim 22.6%, dunks 6.1%, 1.86 attempts a minute: `bbr-nba-2025`), **possession length** and
  **usage** (the largest share of a team's attempts and turnovers one player takes). `--no-repeat` skips the two repeat games.
- **Builds (M73).** `tools\stall-hunt.cmd` runs with `--builds average`: every seat is the same player, the balanced preset's spread
  scaled to 75 overall by the rating budget (ratings 72, block and perimeter defence 48, strength 58), 1.98 m tall with the typical
  wingspan (2.09 m) and weight (97 kg) for that height, and every bot the same (hand-tuned balanced, IQ 100), so the night measures the
  choices and rules rather than one body. 5v5's six placeholders get the same body but are not bots, so they have no profile or IQ.
  The summary's first line says which builds were used and lists the build once. `--builds default` is today's builds.
- **Trying other choices (M100).** `tools\stall-hunt.cmd` runs with `--explore 0.2`: in every second 5v5 game (the even seeds) a bot that has to decide takes another option than its
  favourite one time in five, likelier the better it scores; the other games are the normal game. The summary's **Trying other choices** section sets the two halves side by side: frozen
  games, points a possession, shots at 5% or less, and for each choice the points when it was the favourite, when it was tried, and when it was on offer and passed over. The bots do not learn from it. 2v2 makes none of these choices, so the double-click file plays 5v5 only (`--sizes 5`). What is tried is worth trying (M103): never a shot they give 5% or less, or a throw-in they see a defender reaching; off the ball mostly other places to run to.
- **Choices (M64).** The summary opens, above the stalls, with what the bots chose, read from their own log lines (the game is not
  changed). For each game size and for each profile and IQ level: how often they drove, attacked, passed, shot, held; which shots
  (dunk, layup, two, three, or a finish dropped before the shot); on defence how often they protected the rim, left it, helped, ran
  back, reached in, went up or stayed down at a finish; loose balls chased or let go (counted per ball from the bot's own counters,
  because the log writes a line only when a bot changes its mind); spins round a box-out. Under each group, **points per possession by
  first choice**: the team's first logged decision in a possession and the points it scored before the other team got the ball (the
  count is in brackets). Then the three **least** and **most varied** bots (how many of the kinds they used, and their most-used choice),
  and the kinds **no bot chose all night**. 5v5's six placeholders only ever "run back"; that is all they do today.
  **Not readable from the logs, so not counted:** whether a bot defender jumps at a jump shot (the log says "Jump pressed" without a
  name); who a defender guards (only the 1v1 defender logs it, unnamed); off-the-ball cuts and spot-ups (only one cut case is logged;
  where a bot stands is not); the pass type and who it goes to (pass lines carry no name); dunk or layup chosen at take-off (finish
  lines carry no name); a post-up (the bots have no post-up choice); shot quality (not in the possession record). Adding a name to those
  lines would make them countable; that is a change in `src/` for a later task.
  `node tools/stall-find.js --sizes 2 --seeds 1-1 --log FILE` writes one game's whole log beside the record, to check the counts by hand.
- **The results** are in `stall-runs\<date>\` in the ZBall folder (one `games-N.jsonl` file per core, plus `summary.txt`). Send the
  `summary.txt` (or the whole folder) to Claude.

On this machine a game takes about 25 to 30 s per core, so 8 hours on a PC with 8 cores (7 used) plays roughly 7 x 8 x 3600 / 30, about
6,700 games; the run reads your core count when it starts and simply keeps going until the 8 hours are up.
