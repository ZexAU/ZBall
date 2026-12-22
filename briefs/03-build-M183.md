# 03: Does M183 do what it promises? After a check ball a bot looks at the floor as it is now before he acts

A build check (HANDBOOK.md, "A build check"). CJ, 23 Dec 2026, 00:49: "the agent builds, the mediator confirms, the checker does the long crap".

Known: none.
Task: M183. Commit to test: 20549b1b0d3a47af1e2e65e0c0076827eb0fa5cb
Seeds its builder used (use others): 31, 32, 33

Find out:
1. Is its "Passes if" met? Judge from CJ's quoted words, the Spec and the "Passes if", and from using the game the way a player would, before you read its Results.
2. The long runs this task asks for:
a. `placeSee` off and on, ten games of 2v2 and six of 1v1, half court, and four of 5v5; seeds 111 to 120; 10-minute games, IQ 100, `explore` 0, the same seeds off and on.
b. Shots within 1 s and within 3 s of a check ball: how many, how open each was, how many went in.
c. The first 3 s after a check, off and on: shot, drive, pass, dunk, blocked, lost; points of that possession; how long he stands still, in seconds (his reaction and decision time together are about 0.4 s).
d. A game: points a possession, passes, steals, turnovers, shots by kind.
e. Six checks as strips, off beside on, looked at; a person standing right in front of the bot at the check, and a person 2 m off.
3. What else changed in play that nobody asked for, with the switch off and on? A count that moves by more than a quarter: the reason, if you can find it.
4. Then read its Results: do they agree with you, and if not, why not?

Read: M183 in `mediator/TASKS.md` on main, and the game's code. Never the rest of that file, `docs/review-lessons.md`, `docs/asked-for.md` or earlier checks.
