@echo off
rem ZBall launcher: double-click it (or the desktop shortcut). Keep this window open; close it to quit.
rem It updates ZBall, then opens a window with a button for everything. See docs/launcher.md.
title ZBall launcher
cd /d "%~dp0"
where node >nul 2>nul || (
  echo Node.js is not installed. Run tools\setup-windows.cmd once, then open ZBall again.
  pause
  exit /b 1
)
node launcher\server.js %*
rem Code 3: an update changed the launcher itself, so it starts again (the window it opened reconnects).
:again
if not %errorlevel%==3 exit /b
node launcher\server.js --no-open --no-update
goto again
