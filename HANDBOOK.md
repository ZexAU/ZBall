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

## A verdict check: a topic with a checker and no researcher
Its brief is `briefs/NN-verdicts.md`. The Mediator has closed up to five tasks; you judge them again. There is no NN-data.md and no NN-conclusion.md, so the paragraphs above don't apply. You review and stop: no ideas, no rules, no tasks.
1. For each task, read only what was asked, without its Status, Result, Results and Verdict. In a copy of main called `game`: `awk '/^## M148:/{f=1} f&&/^Results \(Agent\)/{exit} f' game/mediator/TASKS-archive.md | grep -vE '^(Status|Result):'` (put your task's number in).
2. Get the game as it was when the task was closed: `git -C game fetch --depth 1 origin <commit>` and `git -C game worktree add --detach ../at-M148 FETCH_HEAD`, with the commit from your brief. Run it there. Judge from CJ's quoted words, the Spec and the "Passes if" whether it is met: met, partly, or not met, and what you ran or looked at. Say what you could only read, not run.
3. Write that in `results/NN-check.md` and push it after each task, so that nothing is lost and everybody can see how far you are (the commit message says only which task, no findings). With all five in, and only then, read each task's Results and Verdict (the same awk without the exit and the grep, up to the next `## M`).
4. Add, for each task: does the verdict agree with yours, and if not, why not; and whether you would have sent it back. Don't change what you wrote in step 3; if you were wrong, say so below it.
Never open the Mediator's notes (its rules, handoff and lists in `mediator/TASKS.md`), `docs/review-lessons.md` or an earlier check. Save `results/NN-check.md` and nothing else: the commands and their numbers go in it. Start it with five plain lines for CJ, then one line a task: agree or disagree, and why.

## Keeping it blind
Don't open the branches main (except the files your brief lists) or ideas, other topics' results, or past chats. They hold decisions and findings that would steer you. If you see some by accident, say so in your file. Keep findings out of commit messages.

## Findings
A finding is a fact with its place: a file and line, a source you opened, or a command and its numbers. Mark guesses as guesses, and say what you did not check. Start every result file with five plain lines for CJ.

## This project
ZBall is a basketball game in the browser (Three.js, Rapier physics, no build step): a realistic feel shown arcade style. Its code is on the branch main of https://github.com/ZexAU/ZBall (`src/`; the headless sim and tools in `sim/` and `tools/`).
- To run the game's code, take a separate copy of main: `git clone --depth 1 https://github.com/ZexAU/ZBall game`, then `cd game && npm ci` (add `--ignore-scripts` if the browser download is refused). Say in your file which commit of main you studied.
- Headless games: `node sim/cli.js` (for example `node sim/cli.js --rules full --team-size 5`); give every `--set` key in one, comma-separated (the sim reads only the first `--set`). `node tools/regression.js --node` plays the regression games. Never run a tool with `--help` to see its options: some start long runs; read the top of the file instead.
- Only open the files of main that your brief lists under Read.
- Never change main or the branch ideas, never push to them, and never change the game: a research thread only reads it and writes on this branch.
- The workspace has two cores: more than two heavy programs at once is slow, not broken.
