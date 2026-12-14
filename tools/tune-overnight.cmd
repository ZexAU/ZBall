@echo off
rem Double-click to tune the bots overnight (docs/bot-tuning.md). Close the window to stop; run it again to carry on.
cd /d "%~dp0.."
call npm.cmd run tune:overnight
call npm.cmd run tune -- --status
pause
