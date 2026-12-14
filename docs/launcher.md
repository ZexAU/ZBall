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
