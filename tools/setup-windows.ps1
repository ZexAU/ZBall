# setup-windows.ps1: one-time setup of ZBall on a Windows PC (docs/launcher.md).
#
# Installs Git and Node.js if they are missing, puts ZBall in C:\Games\Claude\ZBall (or the folder given), and makes a "ZBall"
# shortcut on the desktop and in the Start menu. Safe to run again: it skips what is already done and repairs the
# shortcuts. Without ZBall on the PC yet, open PowerShell (Win+X, Terminal) and paste:
#
#   irm https://raw.githubusercontent.com/zexau/zball/main/tools/setup-windows.ps1 -OutFile $env:TEMP\zball-setup.ps1; powershell -ExecutionPolicy Bypass -File $env:TEMP\zball-setup.ps1
#
# (It downloads this file and runs it with -File. Piping it into iex broke on Windows PowerShell 5.1.)
# Keep this file ASCII with CRLF line ends, and Windows PowerShell 5.1 syntax (no ??, ternaries or &&).
# With the repo: double-click tools\setup-windows.cmd.
# The folder is the first argument (tools\setup-windows.cmd passes its own ZBall folder), else C:\Games\Claude\ZBall.
$Dir = if ($args.Count -gt 0 -and $args[0]) { [IO.Path]::GetFullPath($args[0]) } else { 'C:\Games\Claude\ZBall' }
$Repo = 'https://github.com/ZexAU/ZBall.git'
# Git and npm print progress on stderr; that is not an error, so check results instead of stopping on it.
$ErrorActionPreference = 'Continue'

function Say($text, $color = 'White') { Write-Host $text -ForegroundColor $color }
function Done($text) { Say ('  OK  ' + $text) 'Green' }
function Stop-Setup($text) { Say ''; Say $text 'Red'; Say ''; Read-Host 'Press Enter to close'; exit 1 }

# A program winget just installed isn't on this window's PATH yet: read PATH again from the registry.
function Update-Path {
  $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
}
function Has($cmd) { [bool](Get-Command $cmd -ErrorAction SilentlyContinue) }
function Install-WithWinget($id, $name, $url) {
  if (-not (Has 'winget')) {
    Start-Process $url
    Stop-Setup "$name is not installed, and this PC has no winget to install it. Your browser is open at $url : install it (keep the default options), then run this setup again."
  }
  Say "  Installing $name (Windows may ask for permission)..." 'Yellow'
  winget install --id $id -e --source winget --accept-package-agreements --accept-source-agreements --silent
  Update-Path
}

Say ''
Say '  ZBall setup' 'Cyan'
Say '  -----------' 'Cyan'
Say ''

# 1. Git
Update-Path
if (-not (Has 'git')) { Install-WithWinget 'Git.Git' 'Git' 'https://git-scm.com/download/win' }
if (-not (Has 'git')) { Stop-Setup 'Git did not install. Restart the PC and run this setup again.' }
Done ('Git ' + ((git --version) -replace 'git version ', ''))

# 2. Node.js 22 or newer
$nodeMajor = 0
if (Has 'node') { $nodeMajor = [int]((node --version) -replace '^v(\d+).*', '$1') }
if ($nodeMajor -lt 22) {
  Install-WithWinget 'OpenJS.NodeJS.LTS' 'Node.js' 'https://nodejs.org/en/download'
  if (Has 'node') { $nodeMajor = [int]((node --version) -replace '^v(\d+).*', '$1') }
}
if ($nodeMajor -lt 22) { Stop-Setup 'Node.js 22 or newer did not install. Restart the PC and run this setup again.' }
Done ('Node.js ' + (node --version))

# 3. The code, in $Dir
if (Test-Path (Join-Path $Dir '.git')) {
  Done "ZBall is already in $Dir (the launcher updates it every time it opens)"
} else {
  New-Item -ItemType Directory -Force -Path $Dir | Out-Null
  if (@(Get-ChildItem -Force $Dir).Count -eq 0) {
    Say "  Downloading ZBall into $Dir..." 'Yellow'
    git clone $Repo $Dir
  } else {
    # The folder has files but isn't a clone: make it one, keeping every file that isn't part of ZBall.
    Say "  $Dir has files in it already: turning it into a ZBall folder (your other files stay)..." 'Yellow'
    git -C $Dir init -q
    if (-not (git -C $Dir remote)) { git -C $Dir remote add origin $Repo }
    git -C $Dir fetch origin main
    git -C $Dir checkout -f -B main origin/main
    git -C $Dir branch --set-upstream-to=origin/main main | Out-Null
  }
  if (-not (Test-Path (Join-Path $Dir 'ZBall.cmd'))) { Stop-Setup 'Downloading ZBall failed. Check the internet connection and run this setup again.' }
  Done "ZBall downloaded to $Dir"
}

# 4. Shortcuts: desktop and Start menu. The launcher's console starts minimised; the ZBall window is the app.
$shell = New-Object -ComObject WScript.Shell
$places = @([Environment]::GetFolderPath('Desktop'), (Join-Path ([Environment]::GetFolderPath('Programs')) ''))
foreach ($place in $places) {
  $lnk = $shell.CreateShortcut((Join-Path $place 'ZBall.lnk'))
  $lnk.TargetPath = Join-Path $Dir 'ZBall.cmd'
  $lnk.WorkingDirectory = $Dir
  $lnk.WindowStyle = 7
  $lnk.IconLocation = (Join-Path $Dir 'launcher\zball.ico') + ',0'
  $lnk.Description = 'ZBall: play, update, tune the bots, sims and stats'
  $lnk.Save()
}
Done 'ZBall shortcut on the desktop and in the Start menu'

Say ''
Say '  All set. Opening ZBall now: the first start installs a few things, which takes a minute or two.' 'Cyan'
Say '  From now on, just double-click ZBall on the desktop.' 'Cyan'
Say ''
Start-Process -FilePath (Join-Path $Dir 'ZBall.cmd') -WorkingDirectory $Dir -WindowStyle Minimized
Start-Sleep 3
