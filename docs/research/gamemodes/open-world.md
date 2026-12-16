# The season city: an open world shared with the season's bots

Written 16 Dec 2026 by the game-mode research chat (Agent project), for CJ. Research note: CJ's idea and first thoughts, no task,
no game change.

## CJ's idea (16 Dec 2026, his words)

"season integrated open world. like how 2K fails to properly provide. a condensed city, with player courts in the middle, various
player buildings surround it. eventual clothing stores, accessories, game mode buildings, story buildings.

but the shining spark is our season bots exist in the same open world on and off. you might find one that lives at the game mode
booth, or one that never stops playing the courts in the middle. the season goal is personalities, dynamic growth, individuality
with stats and tendencies, and this should extend off the court too.

i imagine when you're not playing a season game, you can bum around in the open world to extend the duration of a season without
making them play more professional games."

## Short answer

It is a strong idea, and the spark is the right one. 2K's city is criticised for being a shop, not a place. What makes a hub worth
walking around is people with lives of their own, and ZBall's season bots can be exactly that: the same named players you face in
league games, found on the street courts, at the booths, training, with the same ratings and tendencies on and off the court. The
risk is the one 2K fell into: a city that exists to stretch time. Every reason to walk around has to be a game worth playing, and
the season must stay playable by someone who never leaves the menu.

## What 2K gets wrong, and right

- GameSpot's NBA 2K24 review: "In The City, players make purchases, not memories" ([GameSpot](https://Www.Gamespot.com/reviews/nba-2k24-review-breaking-ankles-breaking-banks/1900-6418117/)).
  Game Informer on 2K27: levelling a MyCareer player needs VC even in single player ([Game Informer](https://gameinformer.com/review/nba-2k27/double-edge)).
- Size: 2K shrank The City for 2K25 after feedback that it was too big and nudged players to buy vehicles ([GameSkinny](https://gameskinny.com/?p=218428));
  Operation Sports calls the condensed version "less really is more" ([Operation Sports](https://operationsports.com/nba-2k25-review-stellar-gameplay-continues-to-contend-with-pesky-microtransactions)).
  One long-time player still finds it empty, "a hub to artificially extend playtime" ([The Outer Haven](https://theouterhaven.net/?p=287009)).
- What it does right: one place where you meet friends, take on challenges and move between activities and MyCareer games without menus
  (GameSpot, above). And 2K24 let players skip the city between games and just play ([ComicBook](https://comicbook.com/gaming/news/nba-2k24-review)).

Lessons: condensed, nothing for sale for real money, nothing required, and people worth meeting.

## What makes characters worth finding

| Precedent | What it does | ZBall version |
|---|---|---|
| [Stardew Valley](https://destructoid.com/?p=180664) | Every villager has a weekly schedule that changes with the season; players learn where to find people, and the town feels like it has a life of its own. | Each season bot has a home spot and a weekly routine in the city (the gym rat on the centre courts every evening, the joker at the game-mode booth, the vet at the gym on rest days). |
| [Middle-earth: Shadow of Mordor](https://www.gamespot.com/articles/shadow-of-mordor-s-nemesis-system-was-inspired-by-/1100-6423740/) | Enemies remember past encounters and bring them up; the system was built partly on lessons from **sports games**. Characters keep acting (missions, promotions) while you are away. | Bots remember you: a player you beat on the street wants a rematch, a teammate you fed brings it up, a rival trash-talks before the league game. |
| Halo, from the engagement note (`engagement.md`) | Personality as a readable caricature. | Each bot a clear type you can describe in four words. |

**A legal caution:** Warner Bros. holds a US patent titled "Nemesis characters, nemesis forts, social vendettas and followers in
computer games", granted in 2021 and reported to run to 2035 or 2036 ([Game Developer](https://gamedeveloper.com/business/-i-shadow-of-war-i-publisher-warner-bros-has-patented-the-series-nemesis-system),
[TechRadar](https://www.techradar.com/gaming/shadow-of-mordors-nemesis-system-will-remain-warner-bros-property-until-2036)). A ZBall
memory system should be designed from basketball needs, not copied from Mordor, and anything close to it is worth a check by
someone qualified before it ships. This note is not legal advice.

## How it fits what ZBall already is

- **One set of people.** A season bot is one record (build, ratings, tendencies, personality, IQ) used in league games, pick-up games
  in the city, and conversations. What it does on court and off comes from the same numbers: the gym rat's form is high, the party
  type's fatigue shows on Monday. Fatigue and form are already in the seasons brief (scripted first, CJ's answer 5).
- **The city is the week's free slots.** The seasons brief gives each week seven day slots, two of them league games. The rest can be
  spent in the city: pick-up games, training, side missions, or nothing. That is how the city "extends the season without more
  professional games", as CJ put it, while a player who skips it still has a complete season.
- **Pick-up formats are free.** The centre courts run 1v1, 2v2, 3v3, whatever the people there want; only league games are 5v5 (CJ's
  answer on formats). ZBall plays 1v1 and 2v2 today, so the courts work before 5v5 does.
- **Buildings start as doors.** The game-mode booth is the roguelike, the gym is training and drills, the clothing store is the
  kit editor (`src/kit.js`). Each building can first open the menu that already exists, and become a place later.
- **Online later.** The host's city could be the shared lobby: friends walk in, the courts fill with humans and bots (the 4-seat
  lobby design, `CLAUDE.md`).
- **Principle 9 holds off court too.** Relationships change what is visible (who wants a rematch, who passes to you), never a hidden
  make chance.

## A possible order

| Step | What CJ would see | Depends on |
|---|---|---|
| 1. The courts | A small isometric plaza with two or three street courts; walk up to a court and a pick-up game starts with whoever is there. | The current game (1v1, 2v2) and camera |
| 2. Named people | Season bots with names, looks and a home spot; the same people appear in league games. | The seasons data model (`seasons.md` section 5) |
| 3. Routines | Bots move between spots by in-game day: courts, gym, booth, home. | A week clock (seasons) |
| 4. Memory | Bots remember results and speak to them: rematches, rivalries, teammates. | Step 2, a dialogue line system |
| 5. Buildings | Booths and stores open their screens, then become rooms. | The menu rework (T34) |
| 6. Growth | Bots train and grow across the season, visibly. | Season growth rules |

Steps 1 and 2 already give the spark: meeting the people you play in the league, off the clock.

## CJ's answers (17 Dec 2026, 00:23)

| # | Question | CJ's answer | What it means |
|---|---|---|---|
| 1 | Camera in the city | "i like in 2K how they do over the shoulder to give a break from the broadcast style camera of a real game" | An over-the-shoulder follow camera off court; the isometric camera stays for games. |
| 2 | Day clock | "short day/night cycle, approximately long enough for 2-3 street games, and one further at night. enough to give the player a semblence that sometimes when they pop out of a career game, it's different, and long enough that a player can be playing from sun up to sun down without wasting hours at a time." | A short day: roughly three street games of daylight plus one at night. Coming out of a league game, the city may be at a different time of day. |
| 3 | Money | "agree, no purchases ever. in game sponsors can give credits, salary based on performance, bonuses for specific missions etcetc" | No real-money purchases ever. In-game credits from sponsors, a performance salary and mission bonuses. |
| 4 | Bot talk | "talking is cool but a hard concept to lock down" | Open. Start with no dialogue, or very short lines; show personality through behaviour first. |
| 5 | Courts before seasons | "probably not, but the concept is good to have" | The courts wait for the season layer; the concept is kept. |

Next research step CJ asked for: how each bot becomes "their own package" whose stats, tendencies and IQ grow from what they did in the season. See `growth.md`.

## Sources

- [GameSpot: NBA 2K24 review](https://Www.Gamespot.com/reviews/nba-2k24-review-breaking-ankles-breaking-banks/1900-6418117/)
- [Game Informer: NBA 2K27 review](https://gameinformer.com/review/nba-2k27/double-edge)
- [GameSkinny: NBA 2K25 City changes](https://gameskinny.com/?p=218428)
- [Operation Sports: NBA 2K25 review](https://operationsports.com/nba-2k25-review-stellar-gameplay-continues-to-contend-with-pesky-microtransactions)
- [The Outer Haven: The City](https://theouterhaven.net/?p=287009)
- [ComicBook: NBA 2K24 review](https://comicbook.com/gaming/news/nba-2k24-review)
- [Destructoid: Stardew Valley review (weekly schedules)](https://destructoid.com/?p=180664)
- [GameSpot: Nemesis system inspired by sports games](https://www.gamespot.com/articles/shadow-of-mordor-s-nemesis-system-was-inspired-by-/1100-6423740/)
- [Game Developer: Warner Bros. patents the Nemesis system](https://gamedeveloper.com/business/-i-shadow-of-war-i-publisher-warner-bros-has-patented-the-series-nemesis-system)
- [TechRadar: Nemesis patent until 2036](https://www.techradar.com/gaming/shadow-of-mordors-nemesis-system-will-remain-warner-bros-property-until-2036)
- ZBall: `docs/research/gamemodes/seasons.md`, `engagement.md`, `src/kit.js`, `CLAUDE.md` (lobby)
