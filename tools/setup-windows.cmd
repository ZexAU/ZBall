@echo off
rem Double-click to (re)do the one-time ZBall setup: Git, Node.js, the desktop shortcut. See docs/launcher.md.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup-windows.ps1" "%~dp0.."
pause
