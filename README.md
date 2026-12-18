# Recorded basketball games

Bot games of a basketball video game. All players are computer-controlled. Nothing here says what they are meant to do.

## games/  (where everybody was)
`game_5v5_31.csv.gz`: 5 against 5, number 31; `game_2v2_31.csv.gz`: 2 against 2. The first 5 minutes of game time, gzipped CSV, 60 rows a second, metres and seconds.
Columns: `t` seconds played; `clock` the game clock, counting down; `blue`, `red` the score; `ball_x, ball_y, ball_z` (y is height); `holder` who has the ball in his hands or is dribbling it, empty when it is in the air or loose;
`throw_in` (`fetching`, `held`, `thrown`) while a throw-in is going on, empty in play; `last_touch` the team that touched the ball last; then for each player `<name>_x, <name>_z, <name>_up` (up: feet off the floor, in metres).
The court is 28 x 15 m, its centre at 0, 0: end lines at x = -14 and 14, side lines at z = -7.5 and 7.5. The baskets are at x = -12.42 and 12.42, z = 0, height 3.05. Full court. Fouls are off. Everybody is 1.9 to 2 m tall and about equally good.
When the ball is out, the clock stops and the holder may stand outside the lines: that is a throw-in, not a mistake.

## film/  (what it looks like)
`sheet_00.jpg` ... 2 minutes of one 5 against 5 game from the sideline, 4 pictures a second, 16 pictures a sheet, left to right and top to bottom; the next sheet goes on where the last one ends. The time and the score are printed on each picture. Times differ from games/: it is another game.

Recorded 19 Dec 2026 from commit c257920 (games/) and d55225c (film/).
