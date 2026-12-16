@echo off
rem Paper League overnight run 2 (17 Dec 2026): the same pool as run 1, but the bots decide ZBall's way (tendencies
rem inside each option's score, the best score wins), to compare with run 1 (the report's way: IQ narrows, tendencies
rem choose). 5v5 full court. Close the window to stop; each stage writes its files when it finishes.
rem Afterwards: node bundle.js runs\pickup-30k-score   and   node bundle.js runs\teams-30k-score
cd /d "%~dp0"
rem How many threads to use. 23 = every thread but one, flat out. 12 = about three quarters of the games, cooler and quieter.
set THREADS=23
node pool.js --threads %THREADS% --decide score --mode pickup --players 30000 --minutes 240 --batch 200 --out runs\pickup-30k-score
node analyze.js runs\pickup-30k-score
node pool.js --threads %THREADS% --decide score --mode teams --players 30000 --minutes 180 --batch 200 --out runs\teams-30k-score
node analyze.js runs\teams-30k-score
pause
