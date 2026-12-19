@echo off
rem A night of learning on your graphics card (M120): bots that are told nothing but the score. One double-click; it asks for how many hours, stops by itself, and then judges what came of it.
rem Run court-setup.cmd once before it. Safe to close at any time: what was learned is kept (every two minutes) and the next double-click goes on from there. 0 hours: only the judge.
rem   court-night.cmd 8      eight hours, without asking
rem Everything it writes is in stall-runs\court\learn-...: report.txt, plays.html (double-click to watch), log.txt. This file does not update itself.
setlocal
cd /d "%~dp0court"
set "PY=%CD%\.python\tools\python.exe"
set "PYTHONHOME="
set "PYTHONPATH="
set "PYTHONNOUSERSITE=1"
if not exist ".python\ready.txt" goto missing
set "HOURS=%~1"
if not "%HOURS%"=="" goto go
echo.
echo  Bots learn to play on your graphics card, from points alone. The card is busy all the while: no games beside it.
echo  Set Windows not to sleep while it runs. You can close this window at any time; nothing is lost.
echo.
set /p "HOURS= How many hours? (Enter for 8) "
if "%HOURS%"=="" set "HOURS=8"
:go
set "OUT=%~dp0..\stall-runs\court"
if "%HOURS%"=="0" goto judge
"%PY%" learn.py --hours %HOURS% --out "%OUT%"
if errorlevel 1 goto failed
:judge
echo.
echo  Judging it: about ten minutes...
"%PY%" judge.py --out "%OUT%"
if errorlevel 1 goto failed
echo.
pause
exit /b 0
:missing
echo  Double-click tools\court-setup.cmd first (once).
pause
exit /b 1
:failed
echo.
echo  It stopped with an error. What it had learned is kept. Send a picture of this window.
echo.
pause
exit /b 1
