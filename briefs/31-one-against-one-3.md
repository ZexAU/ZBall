# 31: One against one, third round: a guard who believes less, and stands up to a man who backs in

Built on guard **L** of topic 30 (today's guard, the standing rule, the ball kept away from a near man, arms eased). J and K are done with.

CJ, 24 Dec 2026, steering topic 30's page:
- 20:23, on L: "L feels much better. blocks seem possible. it's very fun to feint a sprint forward, hold L2, turn, then put up a shot. it feels like im manually controlling a pump fake instead of tapping a stick like 2k"
- 20:27: "L feels much better for easy steals, they often get around you which opens up blocks, which i thought didnt exist in J K cause of how rare we got there"
- 20:12, on J and K: "both way to oeasy to knock the ball loose, and he appears to input read so you press the sprint button, he expects a sprint and starts moving, but you've not moved so you can step back for easy open looks every shot"
- 20:19, on J and K: "they both use the old L2 system where if you hold it on offense, they just walk to their basket for you"
- 20:30, on L: "from behind are basically impossible, his hands are in front and your hands go straight up in a block attempt"; "L backs down exactly the same. he turns his back completely and walks to the basket with me"
- 19:59, on guarding: "no defender can stay in L2 stance, you need to pivot between normal movements"

Known (measured by the Mediator, `work/31-mediator/`, topic 30's copy at 20:20, five starting places, only the attacker's stick):
- **He does not read the button:** the same stick with and without R2 gives the same steps to the last digit; he gives his first 10 cm at 0.33 s, always after the man (0.13 s). What CJ sees is how much he makes of a small start. Stick at the rim for 0.2 s, then pulled back: the man went 0.36 m; J and K fell back 1.07 m, the gap grew from 1.3 to 2.95 m; L 0.74 m and 2.38 m.
- **L2 with the ball, backing in, still walks L to his own basket:** from 7.5 m, 4 s: the man makes 6.3 m (J, K 7.0), the guard goes ahead of him, they touch in 33% of that time, nearly all of it under the rim. With no stick nobody moves. **He has his back to the man all that time:** L's chest is turned away by 180 degrees from 0.5 s to about 2.8 s, J's to 3.5 s, and he walks at the man's own 1.8 m/s (`back.js`). A guard who slides goes back faster than that with his chest to his man, so nothing forces him to turn: find what opens him there (`defOpenDist`, `defStance*` in src/defender.js, or the place he is sent to being always just ahead of him) and mend that, wherever else it makes him turn his back to a slow man with the ball. A post-up counts only within `postRange` 4.5 m and a metre (`postUpBy`, `postSpot`, src/contact.js).
- Topic 30: a person who guards without L2 is passed about 4 times in 10, with or without the rule, which reaches him only through L2.

Added 21:21, from the check of topic 30 (results/30-check.md):
- L changes two things at once: the guard's rule and the attacker's ball. On the new page the letters differ in the guard only; the shielded ball is in all of them.
- **For a person who guards the rule gives nothing yet** (passed 41 in 100 with L, 32 with J, near the edge of chance). So question 4, the help while he runs, weighs more than it looks.
- L stands body to body at 78 of 100 shots. Is that what it feels like too? The distances 1.3 and 0.95 m may not change it near the rim; the 1.5 m line does.
- Today's guard recovers because he runs 7 to 8 m/s against the new attacker's 5. The attacker's sprint comes (M203, 7 m/s): say how each answer changes when he has it.

Find out:
1. **How much ground does a small start deserve?** What can he know at that moment: speed seen for how long, how far can the man be by the time he could answer? He corrects himself as soon as he sees the man stop. His brakes and legs stay the game's own: CJ on a guard who was too real: "it just doesn't function".
2. **The fake by hand stays** (run at him, L2, turn, shoot), and does not work every time. How often does it make a shot free now, and with question 1 mended? Tried five times in a row, does he stay nearer the fourth time, from what he has seen and not from a dice roll? If that needs a memory he does not have, say what it would take.
3. **Backing in on L2:** he meets it with his chest where he stands and holds; strength and weight (`contactForce`) say who gives and how fast. Slow and safe for the man with the ball, a few hard steps at a time, not a free ride. What does a person who guards do there? Beside it: what beats it (he steps away, he reaches)?
4. **A person who guards and runs without L2:** a small help toward his place that bends his stick and never takes it over, 0 when he steers away. How much less often is he passed? A slider at 0 in the test must give today's play.
5. **A block from behind or beside.** Today the arm goes straight up (`armRaiseTip`), so it never comes to a ball held out in front of a man who has gone by. A chaser reaches forward and over or round him for the ball: with the arm he has, from where he is, at a hand's speed, toward where the ball will be let go; the body between them stays solid, and a hand through the man is a foul where fouls are on. Pressed too early or too far away it gets nothing. A layup from close behind should be in danger, a man a full step clear safe. How often is a person passed, how often does he now reach the shot, before and after, and whose is the ball then? From in front nothing changes.

Deliver: "One against one 3", private, new letters by lot: L as he was, and L with 1 to 5 (a third letter with only some of them if you doubt one). The camera and log of topic 30's page, as they are.

How: about four hours; questions 3, 1 and 5 first, in that order, on the page within the first hour and a half. Look at `git log` and this brief again at every push: CJ steers early pages, and what he says is written here.

Read: as in brief 30, results 30 with its check.

The checker steers the page first, both sides, then rebuilds questions 1, 3 and 4 with sticks of his own.
