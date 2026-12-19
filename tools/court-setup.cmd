@echo off
rem Once, before court-bench.cmd (M119): gives the fast court its own Python and PyTorch, in tools\court\.python and nowhere else. No administrator, nothing in the registry,
rem and a Python you may already have is neither used nor changed. Delete the folder tools\court\.python to undo it. This file does not update itself.
setlocal
rem Windows' own tools, by their full path: a program of the same name on the PATH (Git has a tar that cannot open a zip) must not be taken for them.
set "SYS=%SystemRoot%\System32"
cd /d "%~dp0court"
set "PY=%CD%\.python\tools\python.exe"
set "PYTHONHOME="
set "PYTHONPATH="
set "PYTHONNOUSERSITE=1"
set "PIP_CONFIG_FILE=nul"
set "PIP_NO_CACHE_DIR=1"
set "PIP_DISABLE_PIP_VERSION_CHECK=1"
if exist ".python\ready.txt" goto check
echo.
echo  This gets Python 3.12 and PyTorch for your graphics card, for the fast court only.
echo.
echo    Download: about 2.8 GB (PyTorch 2.75 GB, Python 15 MB).
echo    On the disk: about 4.7 GB, and 8 GB free while it installs.
echo    Where: %CD%\.python
echo.
echo  Press a key to start, or close this window to leave it.
pause >nul
if not exist ".python\tmp" mkdir ".python\tmp"
set "TEMP=%CD%\.python\tmp"
set "TMP=%CD%\.python\tmp"
if exist "%PY%" goto torch
echo  Getting Python...
set "STEP=downloading Python (curl)"
"%SYS%\curl.exe" -L -f --retry 3 -o ".python\python.zip" https://www.nuget.org/api/v2/package/python/3.12.10
if errorlevel 1 goto failed
set "STEP=checking the Python download (certutil, findstr)"
"%SYS%\certutil.exe" -hashfile ".python\python.zip" SHA256 | "%SYS%\findstr.exe" /i 0eb85c2dfccccf1b17352de4c397f69194035b7d37149eacc16f1147d93de3b8 >nul
if errorlevel 1 goto failed
set "STEP=unpacking Python (tar)"
"%SYS%\tar.exe" -xf ".python\python.zip" -C ".python"
if errorlevel 1 goto failed
if not exist "%PY%" goto failed
del ".python\python.zip"
:torch
echo  Getting PyTorch (2.75 GB; this is the long part)...
set "STEP=getting PyTorch (pip)"
"%PY%" -m pip install torch==2.11.0 numpy --index-url https://download.pytorch.org/whl/cu128
if errorlevel 1 goto failed
echo ok> ".python\ready.txt"
:check
set "STEP=starting PyTorch"
"%PY%" -c "import torch; ok = torch.cuda.is_available(); print(); print(' PyTorch', torch.__version__, 'sees your card:', torch.cuda.get_device_name() if ok else 'none'); raise SystemExit(0 if ok else 3)"
if errorlevel 3 goto nocard
if errorlevel 1 goto failed
echo  Done. Now double-click tools\court-bench.cmd.
echo.
pause
exit /b 0
:nocard
echo.
echo  Everything is here, but it finds no graphics card it can use. Update the NVIDIA driver (570 or later), then run this again.
echo.
pause
exit /b 1
:failed
echo.
echo  It stopped before it was finished. The step that failed: %STEP%.
echo  Nothing outside tools\court\.python was touched.
echo  Run it again to go on; if it stops at the same place, send a picture of this window.
echo.
pause
exit /b 1
