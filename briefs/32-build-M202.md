# 32: Does M202 do what it promises? The new man's shot answers your own timing, the hoop is in the picture, and he is Trial A6

A build check: one build that has no verdict yet. CJ is already trying it, and the Mediator's verdict waits for you. This brief says how to do it; where HANDBOOK.md says otherwise, this brief is right for this job. How to run the project is in HANDBOOK.md, "This project", and in the CLAUDE.md of the build.

Known: none.
Task: M202
The build: 27dc8bd9281789013babad68852e2b65fa96ef58 (branch main)
The version before: 43d806b7fc11809c503168789d378aafd3b098db (other tasks may have landed in between)
Read M202 at: 27dc8bd9281789013babad68852e2b65fa96ef58, in mediator/TASKS.md

Find out:
1. Is its "Passes if" met, judged from CJ's quoted words, the Spec and the "Passes if", and from using the build the way a player would?
2. The long checks this task asks for:
a. Line 1 on 200 shots a hold from random moments of the dribble, standing, jogging and out of the 180, and with the button.
b. Five minutes of dribbling and shooting about: does the camera swing, jump or hunt; is the rim there when the shot begins.
c. Ten minutes of random pad; the normal game with the switch off.
3. What else changed that nobody asked for, against the version before? If a number moved by more than a quarter, the reason, if you can find it.
4. Last: do its Results agree with you, and if not, why not?

How:
1. Note the time. Get both versions: git clone https://github.com/ZexAU/zball game, then git -C game worktree add --detach ../build 27dc8bd9281789013babad68852e2b65fa96ef58, and the version before the same way. Install as the build's CLAUDE.md says. Note the time you begin to check.
2. Read only what was asked: git -C game show 27dc8bd9281789013babad68852e2b65fa96ef58:mediator/TASKS.md | awk '/^## M202:/{f=1;print;next} f&&/^## /{exit} f&&/^Results \(Agent\)/{exit} f' | grep -vE '^(Status|Result|CJ):'
3. First use it as a player: do the action, hold still, let go early, press a little off, do it again, close it and open it again. Measure what moves that shouldn't, and how long he waits. Then the long checks. Look at pictures of what is drawn, and say what you only counted or only read.
4. Judge: met, partly or not met, with what you ran. Write it in results/32-check.md and push. Push at least every 30 minutes. Commit messages hold no findings.
5. Only then read its Results (the same command, from the Results line to the next ##), and add a last part, "Against the Results": where they agree with you and where not. Don't change what you wrote before; if you were wrong, say so below it.

results/32-check.md starts with this line: "Setup took <minutes> minutes before checking began; the check took <minutes>." Then five plain lines that sum it up, for the Mediator, who handles what you found. Then the findings, the worst first, each with its place: a command and its numbers, a file and line, or a picture. Then the tables.

You review and stop: no ideas, no rules, no tasks, and you change nothing in the project.
Read: M202 as above, and the code, tests and pictures of the two versions. Never the rest of mediator/, docs/DECISIONS.md, docs/review-lessons.md, docs/asked-for.md or an earlier check.
