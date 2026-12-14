# Basketball IQ

Bots have a basketball IQ, a rating of its own that sits apart from their physical and shooting ratings and from
their tendencies (`src/botiq.js`). Ratings say how well a player does something. Tendencies say what they like to
do. IQ says how well they judge what to do. A smart poor shooter knows not to shoot. A low-IQ star takes bad shots,
misreads the defence and notices the shot clock late.

IQ never changes what the body can do. It changes what the bot believes and how it chooses, plus one execution trait, composure, which sets how steady its shot release is. The shot still goes
through the meter and the shot model like anyone's, so principle 1 (predictable outcomes) holds for bots too.

## The traits

IQ is seven named traits, each 0 to 100. A spec can be one number (every trait that value), a level name, or a
profile: `{ overall: 70, vision: 95, shotIQ: 30 }` is a sharp passer who has no idea of his own range.

| Trait | What a low value does |
|---|---|
| `shotIQ` | Overrates its own shooting: a fixed ego of up to `iqEgo` rating points, plus a random error per range of up to `iqSelfSpread`, drawn once per bot. Thinks it hits the green more often than it does. Doesn't avoid the long two. Forces the shot it planned even with a hand in its face (a smart bot drops that bonus as the contest rises, `iqForce`). |
| `reads` | Misses part of a closeout (sees up to 60% less contest), sees lanes as more open than they are, ignores a defender smothering its jumper, sees the defender up to `iqReadLag` later, and takes up to `iqDecideLag` longer to switch to a better option. Reads its own shot in the air badly: crashes at its usual rate whatever the shot, straight at the rim (a smart bot crashes short shots, gets back after long ones and crashes to the likely rebound spot, `iqCrashRead`). |
| `poise` | Adds random error (spread up to `iqNoise` expected points) to every option's score, so close calls go wrong more often. |
| `clock` | Feels the shot clock late: at 0 it acts as if twice the time were left. |
| `vision` | Passes into lanes up to half as open as a smart bot needs, and values the pass less. |
| `composure` | Releases its shot further from the green's centre: its timing spread is up to `1 + iqTiming` (2.8x) its rating's at 0. The one trait that touches execution, so a low difficulty misses more, not only chooses worse. |
| `defense` | Sees the handler up to `iqDefLag` later, so it slides and jumps at shots late. A smart defender scouts: it sags off a poor three-point shooter out past 6 m (up to `iqScout` m) and crowds a great one. |

IQ 100 judges everything it can see exactly. That is how the bot played before IQ existed, with one change: it no
longer forces its planned shot over a contest (`iqForce` 0 brings the old bot back). Full IQ draws no random numbers.

Every bot, whatever its IQ, also takes a moment to change its mind: once another option becomes the best, it keeps
doing what it was doing for its decision time (`botDecide`, 0.2 s ±30%, a person's 150 to 300 ms) and then switches
to whatever is best by then. Low reads add up to `iqDecideLag` on top. This is what makes a bot feel less like a bot:
it can be caught by a quick change of direction instead of answering it on the same frame. On top of that, every bot
already sees the other player as they were its reaction time ago (`react`, 0.18 s).

**A shot in the air.** Bots no longer stand and watch until the ball hits the rim. From the release, after their
reaction and decision time, the shooter either crashes the glass or gets back (to the top in half court, past half
court in full court). A smart one crashes short shots and gets back after long ones, and crashes to where the
rebound is likely to land: about 0.4 of the shot's distance out, toward the weak side for an angled shot. The
defender boxes out the crasher (`src/contact.js`). Once the ball comes off the rim, both go for it as before.

Every strength is a slider in the tuning panel's Bot IQ folder (design principle 7).

## Difficulty

Difficulty is the opponent's IQ (`P.oppIQ`), not its ratings. The Builds screen (Play step 2, or the pause menu) has a Difficulty row
(Rookie 25, Pro 50, All-Star 70, Superstar 85, Hall of Fame 100) and a Basketball IQ slider for anything in between.
The opponent's build and ratings stay what you picked, but a low IQ's composure widens its shot timing, so it hits the green less often: in 12 bot games each, the home bot shot 23% on Rookie, 29% on Pro and 42% on Hall of Fame against the same defender. The default is Hall of Fame: the opponent you already played
against.

## The proof: `npm run iq-study`

Each row is a home bot with a shooting build and an IQ, playing half-court 1v1 games against the same opponent (a
balanced build with 75 everywhere, IQ 70), on the same seeds. The poor shooter has 30 from three and 40 from
mid-range, but finishes like anyone (75 close and dunk). The good shooter has 88 from three and 85 from mid-range.

40 games of 5 minutes per row (`npm run iq-study -- --games 40`):

| Home bot | Pts/poss | Margin | Win% | 3PA share | Rim share | FG% | 3P% | Contest | TOV% |
|---|---|---|---|---|---|---|---|---|---|
| Poor shooter, IQ 20 | 0.639 | -33.1 | 0% | 37% | 55% | 28.7% | 6.2% | 0.5 | 21.1% |
| Poor shooter, IQ 50 | 0.722 | -22.1 | 0% | 18% | 76% | 37.5% | 5.9% | 0.57 | 25.1% |
| Poor shooter, IQ 100 | 0.896 | -6 | 13% | 0% | 96% | 34.9% | 0% | 0.6 | 4.5% |
| Good shooter, IQ 20 | 0.957 | -17.9 | 5% | 57% | 26% | 33.2% | 26% | 0.59 | 14% |
| Good shooter, IQ 50 | 1.087 | -8.8 | 18% | 50% | 23% | 37.1% | 29.3% | 0.57 | 6.8% |
| Good shooter, IQ 100 | 1.058 | -2.7 | 33% | 28% | 31% | 39.3% | 36% | 0.55 | 2.7% |

Read it like this:

- **IQ changes the outcome on its own.** The same poor shooter scores far more points per possession with high IQ,
  because it stops shooting threes and goes to the rim, where its ratings are fine. With low IQ it believes it can
  shoot and keeps firing.
- **Ratings still set the ceiling.** A smart poor shooter can't become a good shooter. It can only stop wasting
  possessions.
- **Low IQ costs possessions too.** Low reads drive into a shut lane and get stripped or run out of bounds.
- Rows are 40 games each, so differences of about 0.05 points per possession between neighbouring rows are noise.

## In code

- `src/botiq.js`: `IQ_TRAITS`, `IQ_LEVELS`, `iqTraits(spec)` and the `BotIQ` class. Each judgement the bot makes goes
  through one small method (`ratings`, `contest`, `lane`, `noise`, `planBonus`, `scout`, ...), so a new trait or a
  new use of one is one method and one call site.
- `src/bot.js`: `new Bot({ iq })`. `iq: 'opp'` reads the menu's `P.oppIQ` live. The bot logs its IQ, and what it
  believes about its own shooting, under `BOT` the first time it decides.
- The headless sim: `npm run sim -- --rules half --home-iq 30 --away-iq overall=80,shotIQ=100`, and `homeBot` /
  `awayBot: { iq }` in `runMatch`.

## Kept apart from the rating budget

IQ is not part of the player rating budget for now: it sits outside it, like a coach's read of the game. Whether it
should cost budget points is an open question for CJ on the board.
