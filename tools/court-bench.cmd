@echo off
rem How many possessions a second the fast court plays on your graphics card (M119): three runs of a minute, the lowest counts. Run court-setup.cmd once before it.
rem The line is also written to stall-runs\court\bench.txt. Close other games first. This file does not update itself.
setlocal
cd /d "%~dp0court"
set "PY=%CD%\.python\tools\python.exe"
set "PYTHONHOME="
set "PYTHONPATH="
set "PYTHONNOUSERSITE=1"
if not exist ".python\ready.txt" goto missing
echo  About four minutes...
"%PY%" bench.py --out "%~dp0..\stall-runs\court"
echo.
pause
exit /b 0
:missing
echo  Double-click tools\court-setup.cmd first (once).
pause
exit /b 1
