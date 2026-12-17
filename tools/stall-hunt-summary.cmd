@echo off
rem The morning summary of the newest stall hunt (tools\stall-hunt.cmd, M60). It is also saved as summary.txt in that night's folder.
cd /d "%~dp0.."
for /f "delims=" %%d in ('dir /b /ad /o-n stall-runs') do (
  node tools\stall-hunt-sum.js stall-runs\%%d > stall-runs\%%d\summary.txt
  type stall-runs\%%d\summary.txt
  goto done
)
:done
pause
