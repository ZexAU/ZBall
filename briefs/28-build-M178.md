# 28: Does M178 do what it promises? The man of Trial A5, whole, on the real court: Practice, you alone, with the ball and the hoop

A build check: one build that has no verdict yet. CJ is already trying it, and the Mediator's verdict waits for you. This brief says how to do it; where HANDBOOK.md says otherwise, this brief is right for this job. How to run the project is in HANDBOOK.md, "This project", and in the CLAUDE.md of the build.

Known: none.
Task: M178
The build: 1d1b028eb532121a9cedaf884207b5267052982e (branch main)
The version before: a721973f20dac23465a2b9bb538bee75f7fd21e2 (other tasks may have landed in between)
Read M178 at: 1d1b028eb532121a9cedaf884207b5267052982e, in mediator/TASKS.md

Find out:
1. Is its "Passes if" met, judged from CJ's quoted words, the Spec and the "Passes if", and from using the build the way a player would?
2. The long checks this task asks for:
a. Line 2 on sticks of its own, near walls and lines too, and at 30, 60 and 144 pictures a second.
b. Two hundred hand-overs of each kind from random moments: leaps, feet, balls that get stuck or lost.
c. Ten minutes of random pad in Practice: errors, a ball or man out of the world, a state nothing leads out of.
d. The normal game, 1v1, 2v2 and online, with the switch off.
3. What else changed that nobody asked for, against the version before? If a number moved by more than a quarter, the reason, if you can find it.
4. Last: do its Results agree with you, and if not, why not?

How:
1. Note the time. Get both versions: git clone https://github.com/ZexAU/zball game, then git -C game worktree add --detach ../build 1d1b028eb532121a9cedaf884207b5267052982e, and the version before the same way. Install as the build's CLAUDE.md says. Note the time you begin to check.
2. Read only what was asked: git -C game show 1d1b028eb532121a9cedaf884207b5267052982e:mediator/TASKS.md | awk '/^## M178:/{f=1;print;next} f&&/^## /{exit} f&&/^Results \(Agent\)/{exit} f' | grep -vE '^(Status|Result|CJ):'
3. First use it as a player: do the action, hold still, let go early, press a little off, do it again, close it and open it again. Measure what moves that shouldn't, and how long he waits. Then the long checks. Look at pictures of what is drawn, and say what you only counted or only read.
4. Judge: met, partly or not met, with what you ran. Write it in results/28-check.md and push. Push at least every 30 minutes. Commit messages hold no findings.
5. Only then read its Results (the same command, from the Results line to the next ##), and add a last part, "Against the Results": where they agree with you and where not. Don't change what you wrote before; if you were wrong, say so below it.

results/28-check.md starts with this line: "Setup took <minutes> minutes before checking began; the check took <minutes>." Then five plain lines that sum it up, for the Mediator, who handles what you found. Then the findings, the worst first, each with its place: a command and its numbers, a file and line, or a picture. Then the tables.

You review and stop: no ideas, no rules, no tasks, and you change nothing in the project.
Read: M178 as above, and the code, tests and pictures of the two versions. Never the rest of mediator/, docs/DECISIONS.md, docs/review-lessons.md, docs/asked-for.md or an earlier check.
