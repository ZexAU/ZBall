# 25: Does M195 do what it promises? With L2 you stop, and then you stand

A build check: one build that has no verdict yet. CJ is already trying it, and the Mediator's verdict waits for you. This brief says how to do it; where HANDBOOK.md says otherwise, this brief is right for this job. How to run the project is in HANDBOOK.md, "This project", and in the CLAUDE.md of the build.

Known: none.
Task: M195
The build: 7715f6de602f1a639d4feb65e450c71cc218f18c (branch main)
The version before: 2f74b12df9c383ad3f3133c16f4c232a3d882b07 (other tasks may have landed in between)
Read M195 at: 7715f6de602f1a639d4feb65e450c71cc218f18c, in mediator/TASKS.md

Find out:
1. Is its "Passes if" met, judged from CJ's quoted words, the Spec and the "Passes if", and from using the build the way a player would?
2. The long checks this task asks for:
a. A person on a script on defence, off and on, half-court 1v1 and 2v2, seeds 161 to 166: how often he is passed, how near he is at shots, pokes; bodies of 1.75, 1.95 and 2.15 m.
b. The stick let go beside a man who jogs, stops, and goes again: no stop and start every few steps, no creeping.
c. L2 pressed and let go quickly, with R2, as the man passes, shoots, picks up the ball; the drawn hips and feet through each (no jump, feet on the floor).
d. The pause menu, offline and as an online host.
3. What else changed that nobody asked for, against the version before? If a number moved by more than a quarter, the reason, if you can find it.
4. Last: do its Results agree with you, and if not, why not?

How:
1. Note the time. Get both versions: git clone https://github.com/ZexAU/zball game, then git -C game worktree add --detach ../build 7715f6de602f1a639d4feb65e450c71cc218f18c, and the version before the same way. Install as the build's CLAUDE.md says. Note the time you begin to check.
2. Read only what was asked: git -C game show 7715f6de602f1a639d4feb65e450c71cc218f18c:mediator/TASKS.md | awk '/^## M195:/{f=1;print;next} f&&/^## /{exit} f&&/^Results \(Agent\)/{exit} f' | grep -vE '^(Status|Result|CJ):'
3. First use it as a player: do the action, hold still, let go early, press a little off, do it again, close it and open it again. Measure what moves that shouldn't, and how long he waits. Then the long checks. Look at pictures of what is drawn, and say what you only counted or only read.
4. Judge: met, partly or not met, with what you ran. Write it in results/25-check.md and push. Push at least every 30 minutes. Commit messages hold no findings.
5. Only then read its Results (the same command, from the Results line to the next ##), and add a last part, "Against the Results": where they agree with you and where not. Don't change what you wrote before; if you were wrong, say so below it.

results/25-check.md starts with this line: "Setup took <minutes> minutes before checking began; the check took <minutes>." Then five plain lines that sum it up, for the Mediator, who handles what you found. Then the findings, the worst first, each with its place: a command and its numbers, a file and line, or a picture. Then the tables.

You review and stop: no ideas, no rules, no tasks, and you change nothing in the project.
Read: M195 as above, and the code, tests and pictures of the two versions. Never the rest of mediator/, docs/DECISIONS.md, docs/review-lessons.md, docs/asked-for.md or an earlier check.
