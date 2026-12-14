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
| **Play on this PC** | The game as it is on this PC, in your browser. |
| **Play online** | The online version (https://zexau.github.io/ZBall/), the one friends can join. |
| **Update** (small, top right) | Gets the newest ZBall and installs anything it needs. It also runs every time the launcher opens. |
| **Open the board** | Ideas, backlog and open questions (issue #82 on GitHub). |
| **Tune the bots overnight** | Start, Stop, and a table of how far each style has got and its score. Start carries on where it stopped. While it runs the PC won't go to sleep (the screen can still turn off). Same as `npm run tune:overnight`, with the hours and styles you pick. |
| **Export tuned bots** (in the tuning tile) | `npm run tune:export`: writes the tuned styles into `src\botprofiles.js`. **Show file** opens that folder so you can send the file to a Claude thread. |
| **Stats dashboard** | `npm run stats`: opens the stats dashboard. |
| **Run sims** | `npm run sim`: the shooting drill, or half- or full-court bot games, with how many, how long and which defender. |
| **More** | Every other `npm run` command (check, bench, calibrate…). Click one to run it, click again to stop it. |

Whatever you run shows its output at the bottom, one tab each. You can close the ZBall window and open it again from
the shortcut without stopping anything; only closing the console window (or **Quit the launcher**) stops things.

### Updating never loses anything

Update makes the folder match the newest ZBall on GitHub. Anything you changed there first is kept:

- a changed file (say `src\botprofiles.js` after an export) is copied to `launcher-backups\<date and time>\`,
- a commit made on this PC stays on a branch named `backup/<date and time>`,
- the `tune-runs` folder and anything else that isn't part of ZBall are never touched.

It won't update while something is running (tuning, a sim): stop that first. If the update changes the launcher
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
