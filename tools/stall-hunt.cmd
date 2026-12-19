@echo off
rem Double-click before bed: updates ZBall from GitHub, then plays bot games all night looking for stalls and errors (docs/launcher.md, M60). Tonight every player is the same average 75-overall build (M73); a quarter of the games play normally, a quarter try another choice 1 in 5, half 1 in 2 (M106), and every game keeps where everyone was and what came of it (in the track folder of the night's results), 30 times a second round every shot, pass, rebound and loose ball (M137).
rem Close this window to stop; what has finished is kept. In the morning, double-click tools\stall-hunt-summary.cmd.
cd /d "%~dp0.."
node tools\stall-hunt.js --update --hours 8 --builds average --sizes 5 --explore 0,0.2,0.5,0.5 --fine 30
echo.
for /f %%d in ('node -e "process.stdout.write(new Date().toISOString().slice(0,10))"') do node tools\stall-hunt-sum.js stall-runs\%%d
pause
