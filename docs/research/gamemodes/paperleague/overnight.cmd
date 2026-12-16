@echo off
rem Paper League overnight run (17 Dec 2026). 5v5 full court, 12-minute quarters. Uses every core but one. Close the
rem window to stop; each run writes its files when it finishes. Results: runs\  Read one with: node analyze.js runs\NAME
cd /d "%~dp0"
node pool.js --mode pickup --players 3000 --minutes 240 --batch 200 --out runs\pickup-3000
node analyze.js runs\pickup-3000
node pool.js --mode teams --players 3000 --minutes 180 --batch 200 --out runs\teams-3000
node analyze.js runs\teams-3000
node pool.js --mode pickup --players 3000 --minutes 60 --batch 200 --base game --out runs\pickup-3000-gamerates
node analyze.js runs\pickup-3000-gamerates
pause
