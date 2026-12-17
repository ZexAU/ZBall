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
- Port 8770 taken by something else? Set the environment variable `ZBALL_LAUNCHER_PORT` to another number.
- `npm run launcher` starts it on any system (macOS and Linux too, without the setup script).

## Hunt for stalls overnight (M60)

Before bed, double-click **`tools\stall-hunt.cmd`** in the ZBall folder (`C:\Games\Claude\ZBall\tools`). It updates ZBall from GitHub
first (the same way the launcher's Update does: anything changed here is kept), then plays bot games all night, 2v2 and 5v5 full court,
one game at a time on every core but one, for 8 hours. The window shows one line that keeps counting: minutes, games, stalls, errors.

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
- **The results** are in `stall-runs\<date>\` in the ZBall folder (one `games-N.jsonl` file per core, plus `summary.txt`). Send the
  `summary.txt` (or the whole folder) to Claude.

On this machine a game takes about 25 to 30 s per core, so 8 hours on a PC with 8 cores (7 used) plays roughly 7 x 8 x 3600 / 30, about
6,700 games; the run reads your core count when it starts and simply keeps going until the 8 hours are up.
