# 09: What does a bot guard get wrong when his man catches a pass and goes at once?

CJ, 22 Dec 2026, 20:38: "Yes", to guards who no longer act on an old picture of the floor after a catch. He wants a guard who ends up in front of his man: standing if the man stands, going with him if he goes. Nobody wants a guard who can't be beaten off the dribble.

This topic finds the cause. It builds nothing and does not say what to build.

Known (all from `mediator/checks/new-guard.js`, at commit 9e3b863aa9405afeb8c2fa4e2346ba1141ac0d9d of main; a person on a script catches a pass and sprints to the rim after 0.25 s; the count is of catches where he got past, with the rim ahead):
- The guard on a bot's stick (`BD=1`), today's settings, seeds 931 to 933: 10 of 11 when he goes away from the guard, 27 of 28 when he goes to the guard's side, 1 of 16 when he goes straight.
- The same with `freshEyes=0` and `guardArrive=0`: 2 of 21 away, 13 of 22 to the guard's side.
- With `freshEyes=1` and `guardArrive=0`: 20 of 21 away, 4 of 22 to the guard's side (1 of 28 in another run).
- Red 1's own guarding (`BD=0`, the other code: `stepDefender`): 10 of 24 away, 6 of 15 to the guard's side, 3 of 44 straight.
- Many of these spells end within 0.6 s of the catch. Nobody has looked at how they end.
- The scenes are few and much alike. Whether the script itself makes the drive easier than a person could is not known.

Find out:
1. Is the count fair? How do the spells end (basket, steal, bump, pick-up, change of guard)? Does "past him" mean what it says? Stage at least two other catches (another spot, another way he was running, a man half as quick to go) and say whether the picture is the same.
2. Follow one quick drive to each side step by step (120 a second), the bot's stick beside Red 1's own guarding from the same moment: what each knows of the man and when, where he means to stand, which way he pushes, how fast his body can answer, when he turns, when he plants a foot. Say at which moment they part, and because of which fact or line of code.
3. Name every cause you can show, and how much each is worth: change one thing at a time in your own copy and count again. A cause that only looks likely is marked so.
4. What does a real defender manage in the same half second (closing out at 3 to 4 m/s, his man goes at once)? Two or three sourced numbers. By them, how often should the man get past?
5. What would argue against your own answer to 2? Try it.

Read, on main at that commit: `mediator/checks/new-guard.js`, `src/bot.js`, `src/defender.js`, `src/movereal.js`, `src/stance.js`, `src/pivot.js`, `src/player.js`, `src/control.js`, `src/tuning.js`, and `sim/`. Not `mediator/TASKS.md` or its archive, not `docs/bot-iq.md`, not commit texts: they hold what others believe.

The checker rebuilds the counts of question 3 with staging of its own, and tries to show that the cause named in question 2 is wrong. About two hours each. Run no whole games beyond what the staging needs.
