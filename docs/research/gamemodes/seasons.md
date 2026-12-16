# Seasons: a weekly timetable that grows into the career mode

Written 16 Dec 2026 by the game-mode research chat (Agent project), for CJ. Research only: no task, no game change. Code references
are to `main` at commit 1048597.

## What CJ asked for (16 Dec 2026, his words)

- "research seasons and how they might play out. as a foundation, a weekly timetable of games that mimic a basketball season
  loosely. this will eventually become the career mode so keep expansion and scalability in mind."
- Weeks: **game weeks** (an in-game calendar played at the player's own pace), not real-life weeks.
- Length: "let the research decide".
- Role: "start with one player on a team, but keep in the notes that player influenced decisions are a stretch goal".
- Formats: "the season itself should be a standard 5v5 career. although this shouldn't restrict what is done throughout. ie. pick
  up games, side missions, practice, training, can all be variable, but the season itself focuses around the 5v5".

## Summary

A season is a calendar of **weeks**. Each week has seven day slots, and each slot holds one **event**: a league game (always 5v5),
or an activity in any format (practice, a training drill, a pick-up game, a side mission, rest). The league games come from a
generated fixture list; everything else is what the player chooses to fill the week with. Every game the player does not play
is simulated from the same ratings.

Recommended default: a **10-team league**, each team playing every other team twice (**18 games**), over **13 weeks**: a preseason
week, 9 weeks of two games, a mid-season break week, and 2 playoff weeks. That is NBL-sized, about one evening a week of real
time at short quarters, and short enough to finish. Two presets stretch it: Short (6 teams, 10 games, 8 weeks) and Long (an
NBA-like 82 with simulation for most games). All three are the same data with different numbers.

The biggest dependency is 5v5 itself: ZBall plays 1v1 and 2v2 today, and 5v5 full-court bots are issue #11 (open). The season
layer (calendar, league, fixtures, simulation of other games, saves) can be built and tested in the headless sim before 5v5
exists; the 5v5 games plug into it later.

## 1. How real leagues shape a season

| League | Teams | Games per team | Regular season | Games per week | Postseason | Notes |
|---|---|---|---|---|---|---|
| NBA 2025-26 | 30 | 82 (41 home, 41 away) | 21 Oct to 12 Apr, about 25 weeks | about 3.3 | Play-In, then four best-of-seven rounds into June | 2 of the 82 games depend on the in-season NBA Cup; about 15 back-to-backs per team |
| NBL 2025-26 (Australia) | 10 | 33 (was 28 to 29) | 18 Sep to 20 Feb, 22 rounds | about 1.5 | Top 6: play-in, then finals in March | 165 games in 155 days; the new Ignite Cup adds Wednesday games that count in the standings |
| EuroLeague 2025-26 | 20 | 38 (home and away vs everyone) | 30 Sep to 17 Apr, 38 rounds | about 1.3, with 9 double weeks | Play-in, best-of-five playoffs, Final Four | A clean double round robin |
| NCAA Division I | hundreds, in conferences | up to 31 (32 from 2026-27) | November to March, about 18 weeks | about 1.7 | Conference tournaments, then the national tournament | 28 or 29 set games plus a multi-team event |

What carries over to ZBall:

- **A double round robin is the simplest fair fixture list** (EuroLeague does exactly this). The circle method (Kirkman, 1847)
  generates one round robin for any number of teams; mirroring it gives home and away.
- **Seasons have shape, not just length:** a preseason, an in-season cup (NBA Cup, NBL Ignite Cup), a mid-season break (All-Star),
  a run-in, a play-in, a playoff. Each is a week type in the calendar, so adding one later is data, not code.
- **Rest matters, a little:** studies of NBA schedules find teams win more often with one day of rest than on a back-to-back, and
  one finds teams "rusty" after three or more days off. A small fatigue and rhythm effect is realistic; a big one is not.

## 2. How career games handle a season

| Game | What it does with the season | Lesson for ZBall |
|---|---|---|
| NBA 2K MyCareer | The full 82-game NBA season; one season is reported at around 50 hours. Players can play every game, only the key games, or sim to the end of a game. | A full season is too long for most people. Offer shorter seasons and a sim, and let the player choose which games to play. |
| NBA 2K MyNBA | Separate quarter lengths for played and simulated games, an option to scale played stats to the simulated length, and action points that move time forward when used up. | Quarter length is the main lever on real time. Stats from short quarters need scaling, or the league leaders look wrong. |
| MLB The Show, March to October | Plays only the key moments of a 162-game season and simulates the rest; a full season takes 10 to 15 hours. Success in the moments raises a momentum that helps the simulated games. | "Key moments" is the best answer to a long season. Its momentum boost to simulated games is a hidden bonus, so it clashes with principle 9; if used, show it. |
| MLB The Show, Road to the Show | One player's career, high school to Hall of Fame; you can sim parts of it, and in the 2026 edition simulated results follow your form, not only your overall rating. | Simulated games should come from the player's real state (form, fatigue), the same model as played games. |
| EA FC Player and Manager Career | A weekly training plan trades fitness against sharpness, and sharpness gives a small boost in matches. Growth is driven by performance and minutes, not only by potential. | The week between games is where choices live: train hard (sharper, more tired) or rest (fresher, less sharp). Growth from what you do, not a timer. |

## 3. The recommended season

### Size presets

All three are the same structure with different numbers. Time per game assumes 4 quarters of 5 minutes (ZBall's game clock is
one 10-minute period today, `gameMinutes`), which is about 30 minutes of real time with stoppages.

| Preset | Teams | League games | Weeks | Games a week | Playoffs | Real time if every game is played |
|---|---|---|---|---|---|---|
| Short | 6 | 10 (double round robin) | 8 | 1 to 2 | Top 4, single games | about 6 to 7 hours |
| **Standard (recommended)** | 10 | 18 (double round robin) | 13 | 2 | Top 6: play-in, then best-of-three semis and final | about 10 to 12 hours |
| Long | 30 in 2 conferences | 82 | 25 | 3 to 4 | NBA-shaped | 40+ hours: meant to be mostly simulated, with key games |

Why Standard: 10 teams is the NBL's size, 18 games is close to a college conference schedule, two games a week leaves room in
each week for the activities that make a career mode, and 10 to 12 hours is a season people finish.

### The calendar

| Week | Type | League games | What it adds |
|---|---|---|---|
| 1 | Preseason | 0 (1 to 2 friendlies) | Try-outs, settle the rotation, early training |
| 2 to 6 | Regular season | 2 a week | One cup night a week later (expansion: an in-season cup) |
| 7 | Mid-season break | 0 | All-Star style events: skills challenge, 3-point contest, dunk contest (side missions on ZBall's drills) |
| 8 to 11 | Regular season | 2 a week | One back-to-back week as a fatigue test |
| 12 | Play-in and semis | 1 to 3 | Best of three |
| 13 | Final | 1 to 3 | Best of three; season review |

### A normal week

Seven day slots. Two are league games; the player fills the rest, or leaves them to an automatic plan.

| Day | Slot | Format | Feeds |
|---|---|---|---|
| Mon | Rest or recovery | none | Fatigue down |
| Tue | Team practice | 5v5 scrimmage or a set drill | Team chemistry (stretch), rotation spot |
| Wed | **League game** | 5v5 | Standings, stats, form |
| Thu | Training | Any drill: shooting, lane agility, finishing | Rating growth (small), fatigue up |
| Fri | Free slot | Pick-up 1v1, 2v2 or 3v3, a side mission, or rest | Form, rewards, story |
| Sat | **League game** | 5v5 | Standings, stats, form |
| Sun | Free slot | As Friday | |

Back-to-back weeks put the two games on consecutive days; break weeks have none.

### The player's state between weeks

First version (CJ, 16 Dec, answer 5): these exist and scripted scenarios can set them, but the season does not simulate them
yet. The later, simulated version, kept small and visible, every value a slider (principle 7):

- **Fatigue** (0 to 100): goes up with games, minutes and hard training; down with rest. It lowers top speed and acceleration a
  little through the existing movement values, a physical effect, not dice. Real basis: back-to-backs cost a little.
- **Form** (sharpness): goes up with games and practice, down after long idle spells (the "rusty after 3+ days" finding). It
  moves the shot green's width a little (`greenSizePerPoint` already exists), never the make roll directly.
- **Growth:** ratings rise from what the player does (training sessions and in-game production), capped by the real-limit ceilings
  (`ratingCeiling`) and the build budget. No growth on a timer.

## 4. Games the player does not play

A Standard season has 90 league games; the player plays 18. The other 72, and any the player skips, need results.

| Option | How | Cost | Use for |
|---|---|---|---|
| Full headless sim | The real game in Node (`docs/headless-sim.md`): about 7 s of CPU per 10-minute match today, on 1v1/2v2; 5v5 will be slower | Seconds per game, too slow for a whole league week in a browser | The player's own skipped games, so they are judged by the real game |
| Box-score model | A fast statistical game from the two rosters' ratings (possessions, shot mix and make rates from `src/shotmodel.js`, the measured sim rates) | Milliseconds | Every other game in the league |
| Key moments | Play only the last few minutes of a close game, or one quarter (March to October style) | Short | A middle ground for the player's own games |

The rule that keeps it honest: every simulated result comes from the same ratings and the player's real state (fatigue, form),
calibrated against the headless sim so a simulated season and a played one give the same averages. No hidden momentum or
rubber-banding (principle 9). As MyNBA does, scale stats from short quarters so the league leaders read like a real season.

## 5. Built to grow: the data

Everything above is data the game reads, so a later feature adds records, not rewrites.

- **League:** teams, conferences (optional), rules (quarter length, playoff format, roster size), a season preset.
- **Team:** name, colours (the existing kit system, `src/kit.js`), a roster of player ids (5 to 13).
- **Player:** a build (the existing gallery and ratings), state (fatigue, form), season stats, and later a contract and history.
- **Season:** a list of weeks, each with a type (preseason, regular, break, cup, playoff) and seven day slots.
- **Event:** a type (league game, cup game, friendly, practice, training, pick-up, side mission, rest), a format (1v1 to 5v5), the
  participants, and a result. Activities can use any format; league games are always 5v5.
- **Fixtures:** generated by the circle method (double round robin by mirroring, home and away balanced), then placed into week
  slots.
- **Saves:** one versioned object in `localStorage`, like the gallery (`GP`, `v: 1`); finished games go through the existing stats
  store (`src/stats.js`), so the stats dashboard already covers a season.

Expansion this leaves room for, in rough order: multiple seasons with ageing and retirement; the draft and trades; an in-season
cup; the 4-player online lobby as a shared league (host owns the save); and, as CJ's **stretch goal**, decisions the player
influences: asking for a trade, picking plays, choosing the rotation, team chemistry and relationships.

## 6. What the game needs first

| Need | Status in the repo | Note |
|---|---|---|
| 5v5 games | Not built: 1v1 and 2v2 only (`teamSize`), 5v5 full-court bots are issue #11 (open) | The largest piece. Rosters, substitutions, minutes and fatigue come with it. |
| 10 players on the court | Physics and drawing are per player; the bots run 4 today | Performance in the browser and the headless sim needs measuring at 10. |
| Full court | Rules have half and full court (`rulesMode`) | Already there. |
| A box-score model | Not built | Small; calibrated from the headless sim. |
| Fixture generator, calendar, save | Not built | Small, pure data, testable in Node. |

## 7. CJ's answers (16 Dec 2026, 23:39)

| # | Question | CJ's answer | What it means for the design |
|---|---|---|---|
| 1 | Standard (10 teams, 18 games, 13 weeks) as the default, Short and Long as options? | "yes" | Section 3 stands as written. |
| 2 | Quarter length in season games | "5min as you propose" | 4 x 5-minute quarters, about 30 minutes a game. |
| 3 | Real teams and leagues, or invented ones? | "im hoping for goofy versions of real ones at to keep it legally distinct" | Parody teams and leagues that nod to real cities and clubs, with their own names, colours and badges; no real logos, marks or player names. Whether a given name is distinct enough is a legal question, not one this brief can settle. |
| 4 | Start as a bench rookie or a starter? | "i'd like to let the player choose, with a permanent reward for those who take the longer path" | Two starts: straight in as a starter, or the long road (bench, earn minutes). The long road pays something that lasts the whole career. Candidates, for CJ to pick later: a few extra build-budget points over the cap, a named trait (for example \"Grinder\"), or cosmetics. A ratings reward should stay inside the real-limit ceilings. |
| 5 | Fatigue and form in the first version? | "it should be mentioned and possible, potentially in scripted scenarios but not simulated yet" | Fatigue and form are in the data model and can be set by scripted scenarios (for example a back-to-back event that starts you tired), but the season does not build them up or wear them down by itself yet. Section 3's "player's state" describes the later, simulated version. |
| 6 | A 2v2 prototype season before 5v5? | "i think that's a good idea, however the season itself is still a very long way away, so we might make it to 5v5 before the 2v2 season is built" | No separate 2v2 season is planned. The season layer is written so a league game's format is a setting (5v5 by default), so it could run on 2v2 if 5v5 is late, at no extra cost. |

## Sources

- [NBA: 2025-26 regular season schedule](https://pr.nba.com/2025-26-nba-regular-season-schedule)
- [NBC Sports: 2025-26 NBA schedule, back-to-backs](https://www.nbcsports.com/fantasy/basketball/news/2025-26-nba-regular-season-schedule-released-fantasy-impact)
- [FOX LA: NBA 2025-26 schedule (average back-to-backs, end dates)](https://foxla.com/sports/nba-releases-2025-26-schedule-all-teams-getting-least-two-national-tv-games)
- [NBL: NBL26 schedule FAQ](https://www.nbl.com.au/news/nbl26-schedule-the-burning-questions)
- [ESPN: NBL 2025-26 schedule and Ignite Cup](https://africa.espn.com/nbl/story/_/id/45548525/nbl-releases-schedule-2025-26-season-key-match-ups-hoopsfest-season-tournament)
- [2025-26 NBL season (165 games, 22 rounds)](https://wiki.sizzltek.com/content/wikipedia_en_all_maxi_2025-08/2025%E2%80%9326_NBL_season)
- [NBL26 Finals play-in explainer](https://nbl.com.au/news/the-nbl26-finals-format-explained)
- [EuroLeague: 2025-26 season calendar](https://www.euroleaguebasketball.net/euroleague/news/euroleague-unveils-2025-2026-season-calendar)
- [Eurobasket: EuroLeague expands to 20 teams (double weeks)](https://www.eurobasket.com/Euroleague/news/949038/EuroLeague-Expands-to-20-Teams-for-2025-26-Season)
- [NCAA: 32-game maximum proposal](https://www.ncaa.org/news/media-center-mens-and-womens-basketball-oversight-committees-propose-32-game-maximum-contest-limits/)
- [CBS Sports: NCAA approves 32 games from 2026-27](https://www.cbssports.com/college-basketball/news/ncaa-set-to-allow-college-basketball-schedules-increase-to-32-game-season-beginning-in-2026-27)
- [Lambrechts et al.: round robins by the circle method](https://lirias.kuleuven.be/retrieve/384373)
- [Chiarandini: sport timetabling, circle method plus mirroring](https://imada.sdu.dk/u/march/Teaching/Fall2008/DM87/Slides/dm87-lec15-2x2.pdf)
- [Frontiers in Psychology: NBA match congestion cycles](https://pmc.ncbi.nlm.nih.gov/articles/PMC7925613)
- [UNC: Rested or Rusty? NBA schedules and performance](https://our.unc.edu/wp-content/uploads/sites/1148/2023/04/TeamJuliusPeppers.pdf)
- [Deltia's Gaming: NBA 2K26 MyCareer length](https://deltiasgaming.com/?p=340663)
- [NBA 2K26: MyCareer game guide (Key Games)](https://nba.2k.com/2k26/game-guide/game-modes/mycareer/)
- [NBA 2K MyNBA settings explained](https://nba2kw.com/nba-2k23-mynba-eras-settings-explained)
- [NLSC: simulated stats in 2K](https://www.nba-live.com/mto-sim-heads-inaccurate-stats/)
- [GameSpot: MLB The Show 19 (March to October length)](https://www.gamespot.com/videos/mlb-the-show-19-quick-review-video/2300-6449052/)
- [Operation Sports: March to October momentum](https://www.operationsports.com/march-to-october-what-can-sony-do-with-it)
- [Xbox Wire: MLB The Show 26 tips (simulate when hot)](https://news.xbox.com/en-us/2026/03/17/mlb-the-show-26-expert-tips-and-tricks-for-the-biggest-game-modes/)
- [Dexerto: EA FC 25 training plans, sharpness and fitness](https://dexerto.com/ea-sports-fc/best-training-plans-ea-fc-25-career-mode-sharpness-fitness-2913374)
- [Space Coast Daily: FC 25 player growth system](https://spacecoastdaily.com/2025/04/fc-25-career-mode-gets-smarter-how-the-new-player-growth-system-works/)
- ZBall: `docs/headless-sim.md`, `src/tuning.js` (`gameMinutes`, `teamSize`, `rulesMode`), `src/gallery.js`, `src/stats.js`, issue #11
