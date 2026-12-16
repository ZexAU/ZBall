# Draft modes: picking a team off a board

Written 16 Dec 2026 by the game-mode research chat (Agent project), for CJ. Research only: no task, no game change. Code references
are to `main` at commit a344efc.

## What CJ asked for (16 Dec 2026, his words)

"i see online a lot like the 'you have $10, who do you pick' and you're forced to pick players off a board who are valued at
different currency amounts. im thinking like a black top 3v3, maybe 5v5 kinda deal, where players draft from a board, high rated
players are valued highly, so you can only choose one and bad players, or have a team of medium players. i like the concept but im
not sure how to expand it enough to be interesting. the draw online is that you add controversial picks to different dollar
amounts to drum up interactions, but that doesn't fit with made up players. perhaps if you could research and propose other draft
style matches"

## Status: paused (CJ, 16 Dec 2026, 23:51)

"the online concept is the right direction, but falls flat in practice. it would need to be interesting enough drafting against a
bot, which at the current point in the design, it does and cannot. cool idea to sit on, can write it down and pause it for now"

So: written down, not pursued. What would reopen it is a draft against a bot that is interesting on its own, which needs at least
a bot that drafts with a plan (fit, counter-picks, the pundit's errors) and players distinct enough to be worth arguing over.
Sections 2 to 4 below are kept as they were written.

## Summary

The online "$15 starting five" works because people argue about whether real players are priced right. With invented players there
is nothing to argue about, so the tension has to come from somewhere else. Drafting games get it from four places, and ZBall can use
all four:

1. **An opponent drafting from the same pool** (snake, auction, pick and ban, pack passing): your pick takes a player away from them.
2. **Prices that are wrong on purpose** (a pundit's price against the measured value, or a market that moves with use): finding the
   steals is the skill, and the game shows afterwards who was right.
3. **Fit** (positions, bodies, chemistry): the best five players are not the best five-man team.
4. **Friends on the board**: in an online lobby, the players being priced can be your friends' own My Players. That brings back the
   real argument ("you priced me at $2?").

Recommendation: a **Blacktop Draft** mode. A tiered price board with a budget is the core (CJ's idea). On top of it go a head-to-head
snake draft against the opponent, a pundit's price shown next to the game's measured value, light chemistry, and a "winners stay on"
run of games. Auction and pack-passing drafts are the online variants for the 4-player lobby. Start at 2v2, which plays today; 3v3 and
5v5 come later.

## 1. What the formats are

### The "$N starting five" board

- The usual board has 25 players in five tiers priced $1 to $5, and a budget of $15 for a starting five, so two top-tier stars leave
  little for the other three ([FanSided](https://fansided.com/2018/06/14/building-best-nba-team-lebron-curry-antetokounmpo)). Bleacher Report ranked
  its top 25 and priced them in fives: Nos. 1 to 5 at $5, down to Nos. 21 to 25 at $1
  ([Bleacher Report](https://bleacherreport.com/articles/10051929-br-15-challenge-build-your-superstar-nba-lineup)).
- One interactive version gives the lineup a **team score** after the picks, the sum of an advanced stat (NBA's Player Impact
  Estimate), out of 100 ([Yahoo Sports](https://sports.yahoo.com/kd-steph-giannis-choose-who-leads-your-nba-dream-team-in-this-interactive-experience-152857397.html?src=rss)).
  A score at the end turns an argument into a result. ZBall can do better than a sum: it can play the lineup in the headless sim.

### Draft modes in games

| Format | Where | How it works | What it adds | ZBall version |
|---|---|---|---|---|
| Salary cap lineup | [NBA 2K MyTEAM Salary Cap](https://www.videogamer.com/?p=361136) | Every card has a salary; the whole lineup must fit under a cap. The cap is fixed for each two-week round, but each card's salary moves several times a week with how often it is used. | A market: popular picks get dearer, so the board never solves itself. | Prices move with how often a player is picked and how lineups with them do (the stats store). |
| Pick one of five per slot | [FUT Draft](https://www.futwiz.com/guides/fc-27-fut-draft) | Pick a formation from five, a captain first, then one of five for each position; chemistry comes from shared club, league or nation, and often matters more than rating. Up to four wins per run. | A run, a captain that sets the theme, and fit over raw rating. | Captain first, then one of 3 to 5 per seat; a run of games. |
| Pick one of three, equal power | [Hearthstone Arena](https://liquipedia.net/hearthstone/Arena) | Three random options at a time; a run ends at 12 wins or 3 losses. Since patch 10.4 the three options are of similar power ([PC Gamer](https://www.pcgamer.com/the-intention-isnt-to-make-arena-like-tavern-brawlhearthstones-iksar-on-recent-changes-to-drafting)). | Offers of equal power make the choice about fit, not about spotting the best card. | Offer three players of one price tier, so the question is which fits. |
| Snake draft | Fantasy sports, playground captains | Teams take turns picking from one pool; the order reverses each round ([NBC Sports](https://www.nbcsports.com/boston/nfl/fantasy-football-2019-auction-vs-snake-drafts-explained?b)). | Taking a player away from the opponent. | Head to head: you and the opponent's captain alternate picks off the board. |
| Auction draft | Fantasy sports | One manager nominates a player, everyone bids, the winner pays from the same budget everyone started with ([FantasyPros](https://www.fantasypros.com/2025/08/ultimate-fantasy-football-guide-to-master-auction-drafts)). Nominating a player you don't want, to drain others' budgets, is a known tactic ([FantasyPros](https://www.fantasypros.com/2025/08/auction-draft-advice-nomination-strategy-fantasy-football/amp/)). | Bluffing and bidding wars: the most social format. | Online lobby only: 2 to 4 humans bid; bots bid by a value model. |
| Pick and ban | [Dota 2 Captains Mode](https://teamsmurf.com/?p=17095) | Each team's captain alternates bans and picks in phases, all visible to both sides. | Denial and counter-picks. | Each side bans a player or an archetype before picking. |
| Pack passing | [Magic: The Gathering booster draft](https://magic.wizards.com/en/articles/archive/how-play-limited/what-booster-draft-and-how-it-done-2017-11-07) | Each player opens a pack, keeps one card and passes the rest; direction changes each pack. | Reading what the others are taking. | 4-player lobby: each opens a "pack" of 6 players, keeps one, passes. |
| Shared pick, losers first | [Teamfight Tactics carousel](https://www.wikipedia.org/wiki/TFT_Mobile) | Between rounds everyone picks from one shared rotation; the lowest health pick first, two at a time. | A visible comeback: losing earns first pick. | Between games of a run, the losing side picks a new player first. |
| Chemistry | [Mario Superstar Baseball](https://mariowiki.com/wiki/Chemistry) | Characters who like each other throw faster to each other; those who dislike each other throw slower and off line. | Relationships the player can see and plan around. | Links between players that change something visible (passes, catches), never a hidden make chance. |

## 2. The hook without real players

| Source of tension | How it works in ZBall | Why it fits |
|---|---|---|
| **The pundit's price against the true value** | Each board shows a price from an in-game pundit (a goofy character with opinions: hype, last game's highlights, height). The game also knows the measured value (the build's overall from `buildOverall`, `src/ratings.js`, priced in points per possession by `tools/rating-value.js`). Some players are deliberately overpriced, some are steals. After the games, a reveal shows the true values. | The argument moves from "is this real player worth $4" to "is the pundit right", and the game can answer it. |
| **A market that moves** | As in 2K's Salary Cap, a player's price goes up the more lineups pick them and the better those lineups do (the stats store, `src/stats.js`). | The board changes every week; the obvious picks get dearer. |
| **The opponent drafts too** | Snake or pick and ban: your pick is their loss. | Every pick is a decision about two teams. |
| **Fit over rating** | Seats and bodies matter in ZBall's physics: two 1.85 m guards against two 2.10 m bigs is a real matchup, not a number. Light chemistry adds pairs that work. | A team of medium players that fits can beat a star with filler, which is CJ's "one star and bad players, or a team of medium players" choice made real. |
| **Friends on the board** | In an online lobby, the pool includes each human's My Player builds, priced by the same value model. Friends can also re-price each other within a band. | The real-person argument comes back, between friends. |
| **A daily board** | One seeded board a day, the same for everyone on that day; your lineup's result is shareable. | A reason to come back, and a shared puzzle. |

## 3. Proposal: Blacktop Draft

| Part | Rule |
|---|---|
| Court and size | Half court, blacktop look; 2v2 first (it plays today), 3v3 and 5v5 when they exist. |
| Board | 16 to 25 invented players in 5 price tiers ($1 to $5), each with a name, a look, an archetype (from the gallery builds) and the pundit's one-liner. Budget: $3 per seat ($6 for 2v2, $9 for 3v3, $15 for 5v5), so one star means cheap help. |
| Draft | Snake against the opponent: coin flip for first pick, picks alternate and reverse, and the budget still applies. Optional: one ban each before picking. |
| Chemistry (light) | A few named pairs ("same crew", "big and shooter") give a small, visible effect on passing between them (`mateLead`, `mateCatch` already exist), shown as a link on the board. No hidden effect on make chances (principle 9). |
| Run | Winners stay on, as on a real blacktop: keep your team and face the next drafted team. Three losses end the run (Hearthstone Arena). After a loss, the loser picks first from a small refill of players (the TFT carousel). |
| The reveal | After each game, the board shows the true values next to the pundit's prices, and the steals and busts. |
| Bots | The bot captain drafts by the same value model; its IQ sets how well it judges fit and the pundit's errors. |

What it needs from the game: a player pool (the My Player gallery, `src/gallery.js`, already stores builds), a value model (`buildOverall` and `tools/rating-value.js` exist), a draft screen, bot drafting, and later 3v3 and 5v5 (5v5 full-court bots are issue #11, open). The headless sim can measure that no price tier or chemistry pair runs away with it, in points per possession, before it ships.

## 4. Variants and how they connect

| Variant | Players | When |
|---|---|---|
| Daily Board | 1, against bots | Single player; one board a day, same for everyone. |
| Auction Night | 2 to 4 humans in the lobby, bots fill | Online, once the 4-player lobby exists. |
| Pack Pass | 4 in the lobby | Online; the best for a group. |
| Captains (pick and ban) | 2 captains, any team size | Online or against a bot. |
| Season draft | The league | The seasons brief (`seasons.md`): a preseason draft can fill every team's roster. |
| Roguelike draft | 1 | The roguelike brief (`roguelike.md`): traits drafted like players, priced on the same board. |

## 5. Questions for CJ

1. Start with Blacktop Draft as proposed (board, snake against the opponent, pundit's prices, winners stay on), at 2v2 now?
2. The pundit: a character in the game, or just "the board's price"?
3. Should friends' My Players be draftable in the online lobby, and may friends re-price each other?
4. Chemistry: light and visible (passing only), or left out at first?
5. A daily board, the same for everyone: wanted, given the game has no server (it would be a shared seed, not a shared leaderboard)?

## Sources

- [FanSided: building the best $15 NBA team](https://fansided.com/2018/06/14/building-best-nba-team-lebron-curry-antetokounmpo)
- [Bleacher Report: $15 challenge](https://bleacherreport.com/articles/10051929-br-15-challenge-build-your-superstar-nba-lineup)
- [Yahoo Sports: interactive dream team (team score)](https://sports.yahoo.com/kd-steph-giannis-choose-who-leads-your-nba-dream-team-in-this-interactive-experience-152857397.html?src=rss)
- [VideoGamer: NBA 2K24 MyTEAM Salary Cap](https://www.videogamer.com/?p=361136)
- [NBA 2K24: MyTEAM game modes](https://nba.2k.com/2k24/myteam/game-modes)
- [FUTWIZ: FUT Draft guide](https://www.futwiz.com/guides/fc-27-fut-draft)
- [Liquipedia: Hearthstone Arena](https://liquipedia.net/hearthstone/Arena)
- [PC Gamer: Arena draft changes](https://www.pcgamer.com/the-intention-isnt-to-make-arena-like-tavern-brawlhearthstones-iksar-on-recent-changes-to-drafting)
- [NBC Sports: auction vs snake drafts](https://www.nbcsports.com/boston/nfl/fantasy-football-2019-auction-vs-snake-drafts-explained?b)
- [FantasyPros: auction drafts](https://www.fantasypros.com/2025/08/ultimate-fantasy-football-guide-to-master-auction-drafts)
- [FantasyPros: nomination strategy](https://www.fantasypros.com/2025/08/auction-draft-advice-nomination-strategy-fantasy-football/amp/)
- [Team Smurf: Dota 2 Captains Mode](https://teamsmurf.com/?p=17095)
- [Wizards of the Coast: what is booster draft](https://magic.wizards.com/en/articles/archive/how-play-limited/what-booster-draft-and-how-it-done-2017-11-07)
- [Teamfight Tactics (carousel)](https://www.wikipedia.org/wiki/TFT_Mobile)
- [Super Mario Wiki: Chemistry](https://mariowiki.com/wiki/Chemistry)
- ZBall: `src/ratings.js` (`buildOverall`), `tools/rating-value.js`, `src/gallery.js`, `src/stats.js`, `src/tuning.js` (`mateLead`, `mateCatch`), issue #11
