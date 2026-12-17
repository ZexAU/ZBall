# Threat: how a defence decides who to worry about

Research note, 17 Dec 2026. CJ's idea; this room's thoughts. No action required: a task, if any, is the Mediator's.

## CJ's words

"that's a really good stat that im pretty certain 2K ignores completely, Threat. 2k only see's a player who's on a
streak and starts aimlessly double teaming. instead, Threat can skew a teams decisions from the start, while leaving
room to adjust as the game goes on. like yay we locked down their star, but we left another decent role player over so
now they're scoring like a star"

It came from the Paper League's first overnight run: stars ended 50 to 90% of possessions because no defender ever
leaned toward the biggest threat (`paperleague/README.md`, overnight run 1, finding 1).

## The idea in one line

Every defence carries a **threat estimate** for each attacker, and a fixed **attention budget** to spend on them.
Attention given to one player is taken from the others, so a defence that locks down the star opens someone else, and
the attack's job is to find that someone.

## How it could work

1. **Threat estimate.** For each attacker, the points he is likely to produce if left alone: from what the defence knows
   before the game (scouting: ratings, tendencies, recent form) and what it sees during it (makes, misses, who has the
   ball, where he stands). Start of game: the prior. During the game: updated from evidence, so a role player who hits
   three open shots climbs the list. How well the estimate tracks the truth, and how fast it updates, is defensive IQ:
   a sharp defence notices the role player after two shots, a poor one after six, or never.
2. **Attention budget.** The defence has a fixed amount of help to give (a fraction of each defender's position that
   can lean away from his own man). It spends it in proportion to threat: the star's defender plays him tighter, help
   defenders shade toward him when he has the ball, a double comes only when his threat is far above the rest. Every
   unit of attention spent on him is a unit taken from someone else, so the cost is visible on the court: an open
   shooter, a lane with no helper.
3. **The attack answers.** Attackers see where the attention went (offensive IQ: advantage recognition, passing reads)
   and move the ball to the man left open. Whether he makes them pay depends on his ratings, so the "decent role player
   scoring like a star" happens only if he is actually decent.
4. **It changes through the game.** The estimate drifts with evidence, the coach (or the team's IQ) can reset it at a
   timeout, and a defence can be fooled for a while (a hot streak from a poor shooter is noise, and a good defence
   should know it).

## Why it fits ZBall's rules

- **Principle 9 (counters, not dice):** attention is a position on the floor, so its cost is visible and the attack can
  read it. Nothing is hidden.
- **Principle 6 (your input decides what you attempt):** a human attacker sees the help shading and chooses; a human
  defender's own positioning is his attention, the threat only advises his bot teammates.
- **No hard lock:** a star can still score through attention; it just costs more, and his teammates get more.

## What already exists

- The game: IQ component `scouting` (`src/botiq.js`: "sags off a poor shooter, crowds a great one") is a one-man version
  for 1v1: the on-ball defender's distance by the shooter's three-point rating. Threat generalises it to a team,
  adds updating, and spends it as help, not only as on-ball distance.
- The Paper League: help defence is fixed by help IQ and the handler's distance; there is no threat yet. It is the place
  to try the budget first, because the hero-ball numbers give a direct measure: usage by overall should fall toward the
  NBA's (highest about 35%), assists should rise toward 64% of baskets, and a role player's value should rise when his
  team has a star.

## What to measure (in either engine)

- **Usage by overall:** does the star's share fall when the defence spends attention on him?
- **Attention share:** how much help each attacker drew, against his threat.
- **Punish rate:** points scored by the attacker left with the least attention, per possession.
- **Read speed:** how many possessions a defence takes to move attention to a role player who gets hot, by defensive IQ.
- **The trade:** team defensive rating with threat on and off, against the same attacks.

## Open questions (for CJ, when relevant)

- Should a human player see his team's threat list (a scouting report on the screen), or only feel it?
- Should a coach choice exist (a game plan: "stop their star", "make the role players beat us")?
