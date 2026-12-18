@echo off
rem Double-click before bed: updates ZBall from GitHub, then plays bot games all night looking for stalls and errors (docs/launcher.md, M60). Tonight every player is the same average 75-overall build (M73).
rem Close this window to stop; what has finished is kept. In the morning, double-click tools\stall-hunt-summary.cmd.
cd /d "%~dp0.."
node tools\stall-hunt.js --update --hours 8 --builds average --sizes 5 --explore 0.2
echo.
for /f %%d in ('node -e "process.stdout.write(new Date().toISOString().slice(0,10))"') do node tools\stall-hunt-sum.js stall-runs\%%d
pause
