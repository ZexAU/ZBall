# Basketball game recordings

Four games played by computer players in a basketball video game: 5 v 5, full court, first 5 minutes of each.
One row 60 times a second. Plain CSV, gzipped. Nothing to install: any language that reads text will do.

- `t`: seconds since the game began. `clock`: game clock, seconds left. `blue`, `red`: the score.
- `ball_x, ball_y, ball_z`: the ball's centre in metres. y is height. `holder`: who has the ball (empty: nobody).
  `throw_in`: empty in normal play; `fetching` (the ball is dead, a player is going to take it out), `held` (he has it out of bounds, 5 seconds to pass from then), `thrown`.
  `last_touch`: the team that touched the ball last.
- `blue1_x, blue1_z, blue1_up` and so on: each player's position on the floor in metres, and the height of the middle of the body
  (about 0.97 when standing on the floor).
- The court is 28 m long (x from -14 to 14) and 15 m wide (z from -7.5 to 7.5). The rims are near x = 12.4 and x = -12.4, z = 0, 3.05 m up.
  Blue attacks the basket at +x, red the one at -x.

Not recorded: what the game looks like on screen, the controls, why a computer player did something.
