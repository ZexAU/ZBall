# 24 conclusion: the shortest way into the real game

For CJ, in five lines:
1. Steer him in the real game: https://claude.ai/artifact/Qso9K6ofYrpaX3GM2SL51W ("In the game 1", private to you). Practice, him alone, no ball. A button puts today's man under the same stick.
2. Let him lead. Then he is the sandbox's man, with walls and lines stopping him. In the other two ways the game's body runs off without him.
3. It is less work than feared: nothing has to be torn out. With the ball on, whole bot games already play through, the game's own animation doing shots, layups, dunks and L2.
4. The price: he starts more slowly than today's man and has no sprint, so dunks nearly vanish. That is paused until we have fast runs.
5. Next in your hands: the same page with the ball. First to mend: the feet when the game takes over from him, which now jump by about half a metre.

Numbers in `24-data.md`. What follows is my reading of them.

## 1. Which way

**He leads.** Sure of the measuring, not of the feel, which is yours to judge.

- **The game leads:** the body is at full speed after a tenth of a second and no recorded man can be. He trails by a third of a metre, or, held tight, is dragged. It has one use: it changes only the drawing, so it could go in anywhere without touching the game. I would not, because what you liked in him is lost.
- **By the moment:** right for the turn itself, but the start is still today's, and the start is where they part.

Topic 16's hand-over at marks remains right for single moves played on purpose. For running about, one leader is simpler and better.

## 2. What it means for the game

- **One place to change.** Whoever is on the ball is moved in `stepPlayer`. He slots in where the speed is worked out, and most of what comes after just goes on.
- **Really broken:** the sprint, dunks from a fast run, the online guest, the bots' looking ahead, and a defender who must slide while facing his man.
- **Not reached yet:** the teammate and the helpers, who have movers of their own.

## 3. The ball

- **Dribble:** the game keeps the ball and he brings the legs and trunk. His hand goes to the ball by bending the arm, and it nearly always reaches.
- **Shot, layup, dunk, dead-ball pivot, L2:** leave them to the game's animation for now. In the stills it looks believable.
- **Pass:** he keeps the body and the pass goes out as today.
- **The weak spot is the hand-over**, about 37 times a minute each way. A blend of 0.18 s hides the arms but not the feet. Two things should help, both untried: when he takes over, pick a piece whose feet are where the game's are; when the game takes over, start its step on the foot he stands on.
- **He loses the ball more** when the defender still moves like today's man: about twice as often in six short games. With both men of his kind that went away. A small sample, but it suggests mixed pairs are unfair to him.

## 4. Bots, to be mended later

What a bot gets wrong because this man moves differently:
1. asks for a sprint half the time and does not get it
2. plans to stop and turn as sharply as today's body
3. defends facing where he runs instead of his man
4. stands further from his guard spot
5. judges dunks by a speed he never has
6. reads a plant that is no longer announced

Two of him touching is safe for the bodies, but arms and trunks go into each other by about 10 cm when they meet head on, and nobody braces.

## 5. Other bodies

- **Now:** all three heights, and speed ratings for the jog.
- **Quickness:** play him a little quicker or slower. At 1.15 he turns back in 0.97 s instead of 1.27 and his feet hold. As a guess, 0.9 for 40 and 1.15 for 99, but it must be looked at first.
- **Has to wait:** the sprint at any rating, weight, and a big man who moves like a big man.

## 6. Does it hold?

- **Same inputs, same game:** yes in Node, to the last bit. Between Node and the browser, as good as today's game, with differences in the fifteenth place that never changed a choice in six minutes. Rounding his place and speed each step would be a cheap safeguard.
- **Online guest:** not yet. Sending his joints is small and simple. Until it is built, he must stay off online.
- **Ten men:** no worry in the browser. Headless runs take up to twice as long with one man, and more with ten.

## 7. The order of steps

Each is something you can play. Everything stays behind one switch, off by default.

| | What you get | What you judge | Paused or off |
|---|---|---|---|
| 1 | **"In the game 1"**: him alone, no ball | Is he still the man you liked? Is the slower start all right? | everything else |
| 2 | The same with ball and hoop, after mending the feet at hand-overs | Dribble, shot, layup. Do you see the change? | R2, dunks from speed |
| 3 | Quickness and height as sliders | How quick is quick enough? | |
| 4 | 1v1, both of his kind, the defender with today's sliding when close | Is it a duel? | bot strength ratings, online |
| 5 | R2 and running dunks, once there are recordings of fast runs; until then perhaps the game's own run above 4.5 m/s, untried | Speed | |
| 6 | Teammates and helpers, then online | | 2v2 and 5v5 with him until then |

**Why the ball second:** it already runs, it is what makes this a basketball game, and the hand-overs are the biggest open question.

**To be done over later:** today's plant and braking rules and the "planted" running animation, for anyone who is of his kind; the bots' looking ahead; and all tuning of steals, dunks and bots, since the speeds change under it.

**Not worth doing:** making the game's body slower to match him in way 2. That is way 1 by a longer road.
