# 26 conclusion: one against one

For CJ, in five lines:
1. Steer it first, both letters, attacking and guarding: https://claude.ai/artifact/7GScjtpv6G851jttNrdkWo ("One against one 1", private to you). What follows would colour what you see.
2. Take way (b) first: plain running is his, near his man the game's own slide takes over. It is the only one that stays in front when a person guards with L2.
3. Way (a), searched all the time, may look more like a man guarding, but he cannot go backwards fast enough. The recordings hold less than a second of it.
4. It is not fair yet. The attacker gets by about one time in three; in today's 1v1 it is one in 25. Most of that comes from the new attacker, not from the new guard.
5. First to mend is one line on main: a ball knocked out of his hand forgets the knock.

Numbers in `26-data.md`. What follows is my reading of them. The letters' meaning is only at the end of that file.

## 1. Which guard

**Way (b), for now.** Sure about who stays in front with L2, not about the look, which is yours to judge.

- **With L2 in a person's hand** the two are far apart: by him 8% in (b), 96% in (a). Letting him open up and run on his own did not help. Not holding L2 at all did better (59%), which would make the button useless.
- **Between bots** the two are level, about one in three. So bot games alone would have hidden this.
- **By move:** no single move breaks way (a). In (b) the change of hands gets by most, 42%, and only its gap to the stop is clearly more than chance.
- **Why (a) fails:** he starts about half a second late and slides at about 2 m/s against a man at 4. He holds his ground only by standing half a metre further off.
- **The price of (b):** near his man he is mostly today's guard, about 80% of the time in play. It is a bridge, not the new man guarding.

**What would make (a) work:** recordings of a guard going backwards and dropping his hip at speed. That is a guess from what is missing; no setting I tried got round it.

## 2. Bodies that meet

**Tell the search three things:** the speed he really has after the touch, how much of the stick can still go into the other man, and that he must look for a new piece now. Without them, two men who run at each other slip past at full speed.

- **His feet cope.** They slide a few centimetres in the second after a bump, not more.
- **Weight now counts.** A heavy man moves a light one about two and a half times as far as the other way round, and about as far as today. A light man moves a heavy one more than today (0.55 against 0.11 m).
- **Still wrong:** he does not brace or stagger. When bumped in way (a) he bends far over, and heads and hands go through the other.

## 3. The ball

**A hand may take it whenever the game's own poke would,** in the hand or in the air. At that touch his hidden help ends and it is the game's free ball. That worked without a visible leap.

- **It comes back to the dribbler too easily:** about three times in four in (a), nine in ten in (b). It is often free for a quarter of a second only. I read that as him being nearest and both reacting equally fast.
- **In (b) his ball mostly hits the guard's body,** about every second round. He should dribble away from a man that near. He does not know of him yet.

## 4. Is it fair

**No, but the side does not matter much.** Red and blue came out alike, except once with a mixed pair, which I would run again before believing it.

- **The new attacker is the bigger part.** Against today's guard he already gets by 26%, where today's attacker gets by 4%. The guard was made for a man who moves differently.
- **Points tell a milder story:** 61 for 100 rounds in (a), 93 in (b), 74 today. In (a) the guard takes the ball ten times as often as in (b).
- All of this is my simple bot. A person will find other ways, so the checker's own sticks matter here.

## 5. The order of steps, the smallest first

1. **Mend the lost knock** on main: his dribble may place the ball only while he still has it (`src/loop.js:17`). One condition, no change today.
2. **Today's guard in the visit,** against you with the new man: his pokes, the ball off his body, picking up a loose ball without the rules. You can steer that already.
3. **Tell the man with the ball about bodies,** the three things above.
4. **Way (b) for the guard,** you against the simple bot, both roles. That is the page, made part of the visit.
5. **Keep the arms their length** in fades.
6. **Make it fair:** the guard's distance and his reaction against the new attacker, and a dribble that shields the ball from a near man.
7. **Better guarding recordings,** then way (a) again beside (b).
8. **After that:** the game's own bot with the ball, fouls, the sprint, teammates, online.

Steps 1 to 4 are written in the copy and measured, though not to the main game's standard. The rest is open.
