@echo off
rem Double-click before bed: updates ZBall from GitHub, then plays 5v5 bot games all night (docs/launcher.md has what each setting does), calm: a third of the PC's threads at once (M148). NIGHT, the folder's date, is read before the games.
rem Close this window to stop; what has finished is kept. In the morning, double-click tools\stall-hunt-summary.cmd.                                                 
cd /d "%~dp0.."
set /a PROCS=%NUMBER_OF_PROCESSORS%/3
if %PROCS% LSS 1 set PROCS=1
for /f %%d in ('node -e "process.stdout.write(new Date().toISOString().slice(0,10))"') do set "NIGHT=%%d"
node tools\stall-hunt.js --update --hours 8 --procs %PROCS% --builds average --sizes 5 --explore 0,0.2,0.5,0.5 --fine 30
echo.
node tools\stall-hunt-sum.js stall-runs\%NIGHT%
pause
