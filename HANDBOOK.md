# ZBall research: handbook

Read this first, then only what your job lists.

## Your job, start to finish
1. Get this branch alone: git clone --single-branch --branch lab https://github.com/ZexAU/ZBall lab
2. python3 job.py next takes the top job that is ready, marks it Taken, pushes that, and lists the files you may read. If CJ named a job, use python3 job.py take <job>.
3. Do that one job. Save results in results/ and scripts and raw output in work/<job>/. Push as you go: this thread will be deleted.
4. python3 job.py done <job>. If you can't finish, or need an answer from CJ, push what you have, then python3 job.py stuck <job> "the whole question", with no findings in it.
5. Say in one line that the job is saved, without the findings, and stop. One job per thread.

## Two jobs a topic
The researcher saves NN-data.md (methods, tables, how sure, no interpretation) and NN-conclusion.md (what it means).
The checker reads NN-data.md only. It rebuilds the two or three most important numbers with its own code before it reads the researcher's scripts, then looks for mistakes in them, and says of each table: holds up, holds up with a warning, or does not hold up. It saves NN-check.md and pushes it. Only then does it open NN-conclusion.md, and it adds a last part to NN-check.md, "Against the conclusion": which answers the data supports.

## A build check
The brief says how to do it, in full. Where it and this file disagree, the brief is right for that job.

## Keeping it blind
Don't open the branches main (except the files your brief lists) or ideas, other topics' results, or past chats. They hold decisions and findings that would steer you. If you see some by accident, say so in your file. Keep findings out of commit messages.

## Findings
A finding is a fact with its place: a file and line, a source you opened, or a command and its numbers. Mark guesses as guesses, and say what you did not check. Start every result file with five plain lines for CJ.

## A page for CJ
Publish it private to him and, if your tools can, file it at once in his folder ZBall > Play now (move_to_folder, folder_id 24abe636-8cc7-4d99-ad8f-8d7460c96209). A second version of the same page is published over the first, not beside it. Test pages of your own that he is not meant to open: don't publish them. Delete nothing of his; the Mediator moves a page on to "Trials, done" once he has judged it.

Before you publish a page made from the game, open it once as claude.ai shows it: with `window.RTCPeerConnection` taken away (an init script in Playwright), press every button on it, and read back that what the page is about is really switched on. (24 Dec: "In the game 1" showed CJ the old man all along.)

**A page writes down the whole visit by itself** (CJ, 24 Dec: "no remarks, it's really hard to time then and explain"): stick, buttons and letter from first to last, so that his words in chat are enough to find the moment. Marking is never asked of him.

**A page he plays on needs a camera he can use, before anything else is on it** (24 Dec: two 1v1 pages in a row could not be judged for want of one). The first view is the game's own isometric one, as he plays every day. He can turn it and zoom it from the pad and with keys, and the page says how. Press each of these for a second on the finished page and compare the pictures before and after: a number that changes while the picture stays the same is a dead button. His pad is an Xbox pad to the browser (no touchpad button), his browser is Firefox on Windows, 2560 wide.

## This project
ZBall is a basketball game in the browser (Three.js, Rapier physics, no build step): a realistic feel shown arcade style. Its code is on the branch main of https://github.com/ZexAU/ZBall (`src/`; the headless sim and tools in `sim/` and `tools/`).
- To run the game's code, take a separate copy of main: `git clone --depth 1 https://github.com/ZexAU/ZBall game`, then `cd game && npm ci` (add `--ignore-scripts` if the browser download is refused). Say in your file which commit of main you studied.
- Headless games: `node sim/cli.js` (for example `node sim/cli.js --rules full --team-size 5`); give every `--set` key in one, comma-separated (the sim reads only the first `--set`). `node tools/regression.js --node` plays the regression games. Never run a tool with `--help` to see its options: some start long runs; read the top of the file instead.
- Only open the files of main that your brief lists under Read.
- Never change main or the branch ideas, never push to them, and never change the game: a research thread only reads it and writes on this branch.
- The workspace has two cores: more than two heavy programs at once is slow, not broken.
- A build check: the switch named in the task gives the version before without a second copy (`--set <switch>=0`). Staged cases with a person: his usual seat is Blue 1, so the bot against him is Red's; try both sides, Red's and Blue's bots do not play alike. Pictures: `CHROMIUM_PATH` set to the browser under `/opt/pw-browsers/`.
